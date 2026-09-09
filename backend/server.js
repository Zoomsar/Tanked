import express from "express";
import authRoutes from "./routes/authRoutes.js";
import http from "node:http";
import cookieParser from "cookie-parser";
import { Server } from "socket.io";
import { instrument } from "@socket.io/admin-ui";
import { moveTank } from "../shared/game/movement.js";
import { GAME_CONSTANTS } from "../shared/constants/gameConstants.js";
import {
    DEFAULT_MAP_ID,
    getMapLayout,
    isMapSelection,
    RANDOM_MAP_ID,
    resolveMapId,
} from "../shared/constants/mapLayouts.js";
import { PLAYER_COLORS } from "../shared/constants/playerColors.js";
import {
    tankOverlap,
    bulletHitsTank,
    bulletHitsWall,
    bulletHitsBullet,
    tankCollectsPowerUp,
    wallOverlap,
} from "../shared/game/collision.js";
import {
    getPlayerStatistics,
    recordMatchStatistics,
} from "./services/statisticService.js";
import { socketAuthMiddleware } from "./middleware/socketAuthMiddleware.js";
import { SocketClient } from "../frontend/scripts/network/SocketClient.js";

/** @typedef {import("../shared/types.js").GameSnapshot} GameSnapshot */

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: true,
        methods: ["GET", "POST"],
        credentials: true,
    },
    transports: ["websocket", "polling"],
});
const TICK_RATE_MS = GAME_CONSTANTS.SERVER.TICK_INTERVAL_MS;
let serverTick = 0;
const lobbies = new Map();
const hostedLobbyBySocket = new Map();
const lobbyBySocket = new Map();
const POWERUP_SIZE = 40;
const PRE_GAME_COUNTDOWN_MS = 5000;

const POWER_UP_TYPES = [
    "TANK_SPEED_BOOST",
    "BULLET_SPEED_BOOST",
    "INVINCIBILITY",
    "SPAM_ROCKETS",
];

app.use(express.json());
app.use(cookieParser());
app.use(express.static("frontend"));
app.use("/shared", express.static("shared"));
app.use("/auth", authRoutes);

app.get("/", (req, res) => {
    res.sendFile("html/index.html", { root: "frontend" });
});

// Helper funcs
function broadcastConnectedCount() {
    io.emit("connected-count", io.sockets.sockets.size);
}
/**
 * @typedef {Object} GameNotification
 * @property {string} playerName
 * @property {string} playerColor
 * @property {string} messageText
 * @property {number} timestamp
 */
function broadcastGameState({ lobby, tick, serverTime }) {
    /** @type {GameSnapshot} */
    const snapshot = {
        tick,
        serverTime,
        players: Array.from(lobby.playerStates.values()),
        bullets: Array.from(lobby.bullets.values()),
    };

    io.to(lobby.code).emit("game-state-updated", snapshot);
}

function broadcastPlayers() {
    for (const lobby of lobbies.values()) {
        if (!lobby.isGameActive || lobby.isPaused) {
            continue;
        }

        io.to(lobby.code).emit(
            "players-updated",
            Array.from(lobby.playerStates.values()),
        );
    }
}

function broadcastBullets(lobby) {
    io.to(lobby.code).emit(
        "bullets-updated",
        Array.from(lobby.bullets.values()),
    );
}

function broadcastBulletBounce(ownerId) {
    const lobbyCode = lobbyBySocket.get(ownerId);

    if (!lobbyCode) {
        return;
    }

    io.to(lobbyCode).emit("bullet-bounced");
}

function broadcastBulletDestruction(ownerId) {
    const lobbyCode = lobbyBySocket.get(ownerId);

    if (!lobbyCode) {
        return;
    }

    io.to(lobbyCode).emit("bullet-destroyed");
}

function broadcastTankDestruction(lobbyCode, playerId) {
    if (!lobbyCode) {
        return;
    }

    io.to(lobbyCode).emit("tank-destroyed", { playerId });
}

function broadcastPowerUp(lobby) {
    io.to(lobby.code).emit(
        "power-ups-updated",
        lobby.powerUp.active ? [lobby.powerUp] : [],
    );
}

function broadcastLobbies() {
    io.emit("lobbies-updated", Array.from(lobbies.values(), toPublicLobby));
}

function toPublicLobby(lobby) {
    return {
        id: lobby.id,
        code: lobby.code,
        name: lobby.name,
        hostId: lobby.hostId,
        host: lobby.host,
        mode: lobby.mode,
        map: lobby.map,
        activeMapId: lobby.activeMapId,
        maxPlayers: lobby.maxPlayers,
        gameTime: lobby.gameTime,
        lives: lobby.lives,
        isGameActive: lobby.isGameActive,
        isStarting: Boolean(lobby.gameStartTimer),
        isPaused: lobby.isPaused,
        hasUsedPause: lobby.hasUsedPause,
        gameStartsAt: lobby.gameStartsAt ?? null,
        gameEndsAt: lobby.gameEndsAt ?? null,
        pauseEndsAt: lobby.pauseEndsAt ?? null,
        players: lobby.players.map((player) => ({
            id: player.id,
            name: player.name,
            color: player.color,
            isReady: player.isReady,
        })),
    };
}

function broadcastLobbyMap(lobby) {
    io.to(lobby.code).emit("game-map-updated", lobby.activeMapId);
}

function getActiveMapIdForSocket(socketId) {
    const lobbyCode = lobbyBySocket.get(socketId);
    const lobby = lobbies.get(lobbyCode);

    return lobby?.activeMapId ?? DEFAULT_MAP_ID;
}

function emitTankMovementChanged(lobbyCode, playerId, isMoving) {
    if (!lobbyCode) return;

    io.to(lobbyCode).emit("tank-movement-changed", {
        playerId,
        isMoving,
    });
}

async function leaveLobby(payload) {
    if (!payload || typeof payload !== "object") {
        return;
    }

    const { socketId, reason } = payload;

    const code = lobbyBySocket.get(socketId);
    if (!code) return;

    const lobby = lobbies.get(code);
    lobbyBySocket.delete(socketId);
    hostedLobbyBySocket.delete(socketId);
    io.sockets.sockets.get(socketId)?.leave(code);

    if (!lobby) return;

    for (const [bulletId, bullet] of lobby.bullets) {
        if (bullet.ownerId === socketId) {
            lobby.bullets.delete(bulletId);
        }
    }

    const slot = lobby.socketToSlot.get(socketId);

    if (slot !== undefined) {
        lobby.spawnSlots[slot] = null;
        lobby.socketToSlot.delete(socketId);
    }

    const leavingPlayer = lobby.players.find(
        (player) => player.id === socketId,
    );
    const leavingPlayerState = lobby.playerStates.get(socketId);

    if (
        lobby.isGameActive &&
        leavingPlayerState?.userId &&
        !lobby.statisticsRecorded
    ) {
        try {
            await recordMatchStatistics([leavingPlayerState], [], false);
        } catch (error) {
            console.error(
                "Unable to record leaving player's statistics:",
                error,
            );
        }
    }

    lobby.playerStates.delete(socketId);

    lobby.players = lobby.players.filter((player) => player.id !== socketId);

    if (leavingPlayer) {
        io.to(code).emit("lobby-system-message", {
            text: `${leavingPlayer.name} left the lobby.`,
            playerName: leavingPlayer.name,
            playerColor: leavingPlayer.color,
            reason,
        });
    }

    if (lobby.players.length === 0) {
        if (lobby.gameStartTimer) {
            clearTimeout(lobby.gameStartTimer);
            lobby.gameStartTimer = null;
        }

        if (lobby.gameEndTimer) {
            clearTimeout(lobby.gameEndTimer);
            lobby.gameEndTimer = null;
        }

        if (lobby.pauseTimer) {
            clearTimeout(lobby.pauseTimer);
            lobby.pauseTimer = null;
        }

        lobbies.delete(code);
        broadcastLobbies();
        return;
    }

    if (lobby.isGameActive) {
        const activeTeams = new Set(
            lobby.players
                .map((lobbyPlayer) => lobby.playerStates.get(lobbyPlayer.id))
                .filter(
                    (player) => player && (player.isAlive || player.lives > 0),
                )
                .map((player) => player.team ?? player.id),
        );

        if (activeTeams.size <= 1) {
            endGame(lobby, "elimination");
        } else {
            broadcastPlayers();
        }

        return;
    }

    if (lobby.hostId === socketId) {
        const newHost = lobby.players[0];
        lobby.hostId = newHost.id;
        lobby.host = newHost.name;
        lobby.name = `${newHost.name}'s Lobby`;
        hostedLobbyBySocket.set(newHost.id, code);
    }

    broadcastLobbies();
}

async function endGame(lobby, reason) {
    if (!lobby?.isGameActive || lobby.statisticsRecorded) return;

    lobby.statisticsRecorded = true;
    lobby.isGameActive = false;

    const isTeamGame = lobby.mode === "teams";

    if (isTeamGame && !lobby.teamLives) return;

    if (lobby.gameStartTimer) {
        clearTimeout(lobby.gameStartTimer);
        lobby.gameStartTimer = null;
    }

    if (lobby.gameEndTimer) {
        clearTimeout(lobby.gameEndTimer);
        lobby.gameEndTimer = null;
    }

    const lobbyPlayers = lobby.players
        .map((lobbyPlayer) => lobby.playerStates.get(lobbyPlayer.id))
        .filter(Boolean);

    let isDraw = false;
    let winningTeam = null;
    let winner = null;

    if (isTeamGame) {
        if (reason === "elimination") {
            winner = lobbyPlayers.find((player) => player.isAlive);
            winningTeam = winner?.team ?? null;
        } else {
            const teamLives = lobby.teamLives;
            const highestLives = Math.max(teamLives.red, teamLives.blue);
            const winningTeams = ["red", "blue"].filter(
                (team) => teamLives[team] === highestLives,
            );

            isDraw = winningTeams.length > 1;
            winningTeam = winningTeams[0] ?? null;
            winner = lobbyPlayers.find((player) => player.team === winningTeam);
        }
    } else {
        const highestLives = Math.max(
            ...lobbyPlayers.map((player) => player.lives ?? 0),
        );
        const leadingPlayers = lobbyPlayers.filter(
            (player) => (player.lives ?? 0) === highestLives,
        );

        isDraw = reason === "timeout" && leadingPlayers.length > 1;
        winner = isDraw ? null : (leadingPlayers[0] ?? null);
    }

    if (!winner && !isDraw) return;

    const winnerIds = isDraw
        ? []
        : isTeamGame
          ? lobbyPlayers
                .filter((player) => player.team === winningTeam)
                .map((player) => player.id)
          : [winner.id];

    io.to(lobby.code).emit("game-ended", {
        winnerId: winner?.id ?? null,
        winnerIds,
        isDraw,
        isTeamGame,
        name: isDraw ? null : winningTeam ? `${winningTeam} team` : winner.name,
        color: isDraw
            ? null
            : winningTeam === "red"
              ? "#e05252"
              : winningTeam === "blue"
                ? "#3498db"
                : winner.color,
        kills: isDraw ? null : (winner.kills ?? 0),
        deaths: isDraw ? null : (winner.deaths ?? 0),
    });

    try {
        await recordMatchStatistics(lobbyPlayers, winnerIds, isDraw);

        for (const player of lobbyPlayers) {
            const playerSocket = io.sockets.sockets.get(player.id);

            if (!playerSocket) {
                continue;
            }

            const statistics = await getPlayerStatistics(player.userId);
            playerSocket.emit("statistics-updated", statistics);
        }
    } catch (error) {
        console.error("Unable to record or send match statistics:", error);
    }

    broadcastPlayers();

    for (const lobbyPlayer of lobby.players) {
        lobbyBySocket.delete(lobbyPlayer.id);
        hostedLobbyBySocket.delete(lobbyPlayer.id);
        io.sockets.sockets.get(lobbyPlayer.id)?.leave(lobby.code);
    }

    lobbies.delete(lobby.code);
    broadcastLobbies();
}

function createPowerUp(mapId) {
    const type =
        POWER_UP_TYPES[Math.floor(Math.random() * POWER_UP_TYPES.length)];

    return {
        x: 0,
        y: 0,
        width: POWERUP_SIZE,
        height: POWERUP_SIZE,
        active: true,
        respawnAt: null,
        mapId,
        type,
    };
}

function placePowerUp(powerUp) {
    const mapLayout = getMapLayout(powerUp.mapId);
    const mapMargin = GAME_CONSTANTS.TANK.WIDTH;

    const minX = mapMargin;
    const maxX = GAME_CONSTANTS.WORLD.WIDTH - mapMargin - POWERUP_SIZE;
    const minY = mapMargin;
    const maxY = GAME_CONSTANTS.WORLD.HEIGHT - mapMargin - POWERUP_SIZE;

    for (let attempts = 0; attempts < 100; attempts += 1) {
        const candidate = {
            x: minX + Math.random() * (maxX - minX),
            y: minY + Math.random() * (maxY - minY),
            width: POWERUP_SIZE,
            height: POWERUP_SIZE,
        };

        if (!mapLayout.walls.some((wall) => wallOverlap(candidate, wall))) {
            powerUp.x = candidate.x;
            powerUp.y = candidate.y;
            return;
        }
    }
}

function addPlayerState(lobby, socket, name, color) {
    const slot = lobby.spawnSlots.findIndex((occupant) => occupant === null);

    if (slot === -1) {
        return null;
    }

    lobby.spawnSlots[slot] = socket.id;
    lobby.socketToSlot.set(socket.id, slot);

    const spawn = lobby.spawnPoints[slot];
    const player = {
        id: socket.id,
        userId: socket.data.user.id,
        username: socket.data.user.username,
        name,
        color,
        slot,
        spawnX: spawn.x,
        spawnY: spawn.y,
        x: spawn.x,
        y: spawn.y,
        direction: { x: 0, y: 0 },
        bodyAngle: 0,
        turretAngleRad: -Math.PI / 2,
        lastShotAt: 0,
        isAlive: true,
        respawnAt: null,
        spawnProtectedUntil: null,
        speedBoostUntil: null,
        bulletSpeedBoostUntil: null,
        invincibilityUntil: null,
        spamRocketsUntil: null,
    };

    lobby.playerStates.set(socket.id, player);
    return player;
}

// Socket
io.use(socketAuthMiddleware);

io.on("connection", (socket) => {
    function generateLobbyCode(length = 6) {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let code;
        do {
            code = Array.from(
                { length },
                () => chars[Math.floor(Math.random() * chars.length)],
            ).join("");
        } while (lobbies.has(code));
        return code;
    }

    getPlayerStatistics(socket.data.user.id)
        .then((statistics) => {
            socket.emit("statistics-updated", statistics);
        })
        .catch((error) => {
            console.error("Unable to load player statistics:", error);
        });

    broadcastConnectedCount();
    broadcastPlayers();

    socket.on("send-message", (message) => {
        socket.broadcast.emit("receive-message", message);
    });

    socket.on("move-player", (direction) => {
        if (!direction || typeof direction !== "object") return;

        const lobbyCode = lobbyBySocket.get(socket.id);
        const lobby = lobbies.get(lobbyCode);
        const player = lobby?.playerStates.get(socket.id);

        if (
            !player ||
            !player.isAlive ||
            !lobby?.isGameActive ||
            lobby.isPaused
        )
            return;

        const wasMoving = player.direction.x !== 0 || player.direction.y !== 0;

        const nextDirection = {
            x: Number.isFinite(direction.x) ? direction.x : 0,
            y: Number.isFinite(direction.y) ? direction.y : 0,
        };

        const isMoving = nextDirection.x !== 0 || nextDirection.y !== 0;

        player.direction = nextDirection;
        if (wasMoving !== isMoving) {
            if (lobbyCode) {
                emitTankMovementChanged(lobbyCode, socket.id, isMoving);
            }
        }

        const isHorizontal =
            Math.abs(nextDirection.x) > Math.abs(nextDirection.y);

        if (nextDirection.x !== 0 || nextDirection.y !== 0) {
            player.bodyAngle = isHorizontal ? 90 : 0;
        }
    });

    socket.on("aim-player", (payload) => {
        if (!payload || typeof payload !== "object") return;

        const { angleRad } = payload;

        const lobbyCode = lobbyBySocket.get(socket.id);
        const lobby = lobbies.get(lobbyCode);
        const player = lobby?.playerStates.get(socket.id);

        if (
            !player ||
            !player.isAlive ||
            !lobby?.isGameActive ||
            lobby.isPaused
        )
            return;
        if (!Number.isFinite(angleRad)) return;
        player.turretAngleRad = angleRad;
    });

    socket.on("shoot-player", () => {
        const lobbyCode = lobbyBySocket.get(socket.id);
        const lobby = lobbies.get(lobbyCode);
        const player = lobby?.playerStates.get(socket.id);

        if (
            !player ||
            !player.isAlive ||
            !lobby?.isGameActive ||
            lobby.isPaused
        )
            return;

        const now = Date.now();
        if (player.spawnProtectedUntil && now < player.spawnProtectedUntil)
            return;

        const isSpamming =
            player.spamRocketsUntil && now < player.spamRocketsUntil;

        const cooldownMs = isSpamming
            ? GAME_CONSTANTS.POWER_UPS.SPAM_ROCKETS.COOLDOWN_MS
            : GAME_CONSTANTS.BULLET.COOLDOWN_MS;

        if (now - player.lastShotAt < cooldownMs) return;
        player.lastShotAt = now;

        const bulletSpeedMultiplier =
            player.bulletSpeedBoostUntil && now < player.bulletSpeedBoostUntil
                ? GAME_CONSTANTS.POWER_UPS.BULLET_SPEED_BOOST.SPEED_MULTIPLIER
                : 1;

        const angle = player.turretAngleRad ?? -Math.PI / 2;
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);

        const x =
            player.x +
            GAME_CONSTANTS.TANK.WIDTH / 2 +
            dx * GAME_CONSTANTS.BULLET.MUZZLE_OFFSET;

        const y =
            player.y +
            GAME_CONSTANTS.TANK.HEIGHT / 2 +
            dy * GAME_CONSTANTS.BULLET.MUZZLE_OFFSET;

        const bulletId = `${socket.id}-${now}-${Math.random().toString(36).slice(2, 7)}`;

        lobby.bullets.set(bulletId, {
            id: bulletId,
            ownerId: socket.id,
            mapId: getActiveMapIdForSocket(socket.id),
            x,
            y,
            vx: dx * GAME_CONSTANTS.BULLET.SPEED * bulletSpeedMultiplier,
            vy: dy * GAME_CONSTANTS.BULLET.SPEED * bulletSpeedMultiplier,
            bouncesLeft: GAME_CONSTANTS.BULLET.MAX_BOUNCES,
            lifespan: GAME_CONSTANTS.BULLET.LIFESPAN_SECONDS,
            ownerArmTime: GAME_CONSTANTS.BULLET.OWNER_ARM_TIME_SECONDS,
        });
        io.to(lobbyCode).emit("cooldown-started", {
            playerId: socket.id,
            cooldownMs,
        });
        io.to(lobbyCode).emit("shoot-sound");
    });

    socket.on("create-lobby", async (payload, callback) => {
        if (!payload || typeof payload !== "object") return;

        const { maxPlayers, map = RANDOM_MAP_ID } = payload;
        const hostName = socket.data.user.username;
        const respond = typeof callback === "function" ? callback : () => {};

        const mapSelection = isMapSelection(map) ? map : RANDOM_MAP_ID;
        const existingCode = hostedLobbyBySocket.get(socket.id);

        if (existingCode && lobbies.has(existingCode)) {
            const existingLobby = lobbies.get(existingCode);
            existingLobby.host = hostName;
            existingLobby.name = `${hostName}'s Lobby`;
            existingLobby.maxPlayers = maxPlayers;
            existingLobby.map = mapSelection;
            existingLobby.activeMapId = resolveMapId(mapSelection);
            existingLobby.powerUp = createPowerUp(existingLobby.activeMapId);
            placePowerUp(existingLobby.powerUp);
            socket.join(existingCode);

            broadcastPowerUp(existingLobby);
            broadcastLobbies();
            broadcastLobbyMap(existingLobby);
            respond({ lobby: toPublicLobby(existingLobby) });
            return;
        }

        if (lobbyBySocket.has(socket.id)) {
            await leaveLobby({
                socketId: socket.id,
                reason: "left",
            });
        }

        const code = generateLobbyCode();
        const activeMapId = resolveMapId(mapSelection);

        const lobby = {
            id: code,
            code,
            name: `${hostName}'s Lobby`,
            hostId: socket.id,
            host: hostName,
            mode: "ffa",
            map: mapSelection,
            activeMapId,
            powerUp: createPowerUp(activeMapId),
            maxPlayers,
            gameTime: 180,
            lives: 5,
            isGameActive: false,
            isPaused: false,
            gameStartTimer: null,
            gameEndTimer: null,
            pauseTimer: null,
            hasUsedPause: false,
            players: [
                {
                    id: socket.id,
                    name: hostName,
                    color: PLAYER_COLORS[0],
                    isReady: false,
                },
            ],
            playerStates: new Map(),
            bullets: new Map(),
            spawnSlots: Array(GAME_CONSTANTS.PLAYERS.MAX_PLAYERS).fill(null),
            socketToSlot: new Map(),
            spawnPoints: [
                { x: 0, y: 0 },
                {
                    x: GAME_CONSTANTS.WORLD.WIDTH - GAME_CONSTANTS.TANK.WIDTH,
                    y: 0,
                },
                {
                    x: 0,
                    y: GAME_CONSTANTS.WORLD.HEIGHT - GAME_CONSTANTS.TANK.HEIGHT,
                },
                {
                    x: GAME_CONSTANTS.WORLD.WIDTH - GAME_CONSTANTS.TANK.WIDTH,
                    y: GAME_CONSTANTS.WORLD.HEIGHT - GAME_CONSTANTS.TANK.HEIGHT,
                },
            ],
        };

        lobbies.set(code, lobby);
        addPlayerState(lobby, socket, hostName, PLAYER_COLORS[0]);
        placePowerUp(lobby.powerUp);
        hostedLobbyBySocket.set(socket.id, code);
        lobbyBySocket.set(socket.id, code);
        socket.join(code);

        broadcastPowerUp(lobby);
        broadcastLobbies();
        broadcastLobbyMap(lobby);
        respond({ lobby: toPublicLobby(lobby) });
    });

    socket.on("get-lobbies", (callback) => {
        if (typeof callback === "function") {
            callback(Array.from(lobbies.values(), toPublicLobby));
        }
    });

    socket.on("join-lobby", async (payload, callback) => {
        if (!payload || typeof payload !== "object") return;

        const { lobbyId } = payload;
        const playerName = socket.data.user.username;
        const respond = typeof callback === "function" ? callback : () => {};

        const lobby = lobbies.get(lobbyId);

        if (!lobby) {
            respond({ error: "Lobby not found" });
            return;
        }

        if (lobby.isGameActive || lobby.gameStartTimer) {
            respond({ error: "Game already started" });
            return;
        }

        if (lobby.players.some((player) => player.id === socket.id)) {
            respond({ code: lobby.code });
            return;
        }

        if (
            Array.from(lobby.playerStates.values()).some(
                (player) => player.userId === socket.data.user.id,
            )
        ) {
            respond({ error: "You are already in this lobby." });
            return;
        }

        if (
            lobby.players.length >= lobby.maxPlayers ||
            lobby.playerStates.size >= GAME_CONSTANTS.PLAYERS.MAX_PLAYERS
        ) {
            respond({ error: "Lobby is full" });
            return;
        }

        const usedColors = new Set(lobby.players.map((player) => player.color));
        const color =
            PLAYER_COLORS.find((color) => !usedColors.has(color)) ??
            PLAYER_COLORS[0];
        const currentLobbyCode = lobbyBySocket.get(socket.id);

        if (currentLobbyCode && currentLobbyCode !== lobby.code) {
            await leaveLobby({
                socketId: socket.id,
                reason: "left",
            });
        }

        lobby.players.push({
            id: socket.id,
            name: playerName,
            color,
            isReady: false,
        });

        addPlayerState(lobby, socket, playerName, color);
        lobbyBySocket.set(socket.id, lobby.code);
        socket.join(lobby.code);
        socket.emit("game-map-updated", lobby.activeMapId);
        socket.emit(
            "power-ups-updated",
            lobby.powerUp.active ? [lobby.powerUp] : [],
        );

        io.to(lobby.code).emit("lobby-system-message", {
            text: `${playerName} joined the lobby.`,
        });

        broadcastLobbies();
        respond({ lobby: toPublicLobby(lobby) });
    });

    socket.on("set-ready", (isReady) => {
        if (typeof isReady !== "boolean") return;

        const code = lobbyBySocket.get(socket.id);
        const lobby = lobbies.get(code);
        if (!lobby) return;

        const player = lobby.players.find((player) => player.id === socket.id);
        if (!player) return;

        player.isReady = isReady;
        broadcastLobbies();
    });

    socket.on("update-lobby-settings", (settings) => {
        if (!settings || typeof settings !== "object") return;

        const code = lobbyBySocket.get(socket.id);
        const lobby = lobbies.get(code);
        if (!lobby) return;
        if (lobby.hostId !== socket.id) return;

        if (
            Number.isFinite(settings.maxPlayers) &&
            settings.maxPlayers >= lobby.players.length
        ) {
            lobby.maxPlayers = settings.maxPlayers;
        }

        if (typeof settings.mode === "string") {
            lobby.mode = settings.mode;
        }

        if (isMapSelection(settings.map)) {
            lobby.map = settings.map;
            lobby.activeMapId = resolveMapId(settings.map);
            broadcastLobbyMap(lobby);
        }

        if (Number.isFinite(settings.gameTime)) {
            lobby.gameTime = settings.gameTime;
        }

        if (Number.isFinite(settings.lives)) {
            lobby.lives = settings.lives;
        }

        broadcastLobbies();
    });

    socket.on("lobby-chat-message", (text) => {
        if (typeof text !== "string" || text.trim().length === 0) return;

        const code = lobbyBySocket.get(socket.id);
        const lobby = lobbies.get(code);
        if (!lobby) return;

        const player = lobby.players.find((playah) => playah.id === socket.id);
        if (!player) return;

        io.to(code).emit("lobby-chat-message", {
            time: new Date().toLocaleTimeString("en-GB"),
            user: player.name,
            text: String(text).slice(0, 200),
        });
    });

    socket.on(
        "leave-lobby",
        () =>
            void leaveLobby({
                socketId: socket.id,
                reason: "left",
            }),
    );

    socket.on("start-game", () => {
        const code = lobbyBySocket.get(socket.id);
        const lobby = lobbies.get(code);

        if (!lobby) return;
        if (lobby.hostId !== socket.id) return;
        if (lobby.mode === "teams" && lobby.players.length !== 4) return;

        if (
            lobby.mode === "ffa" &&
            (lobby.players.length < 2 || lobby.players.length > 4)
        ) {
            return;
        }

        if (!lobby.players.every((player) => player.isReady)) {
            return;
        }

        const initialLives = lobby.lives ?? GAME_CONSTANTS.PLAYERS.MAX_LIVES;
        lobby.isGameActive = false;
        lobby.isPaused = false;
        lobby.hasUsedPause = false;

        if (lobby.mode === "teams") {
            lobby.teamLives = {
                red: initialLives,
                blue: initialLives,
            };
        } else {
            lobby.teamLives = null;
        }

        for (const [index, lobbyPlayer] of lobby.players.entries()) {
            const player = lobby.playerStates.get(lobbyPlayer.id);
            if (player) {
                player.team =
                    lobby.mode === "teams"
                        ? index < 2
                            ? "red"
                            : "blue"
                        : null;
                player.position = index + 1;
                player.name = lobbyPlayer.name;
                player.color =
                    lobby.mode === "teams"
                        ? player.team === "red"
                            ? "#e05252"
                            : "#3498db"
                        : (lobbyPlayer.color ??
                          PLAYER_COLORS[index % PLAYER_COLORS.length]);

                player.lives = initialLives;
                player.isAlive = true;
                player.respawnAt = null;
                player.spawnProtectedUntil = null;
                player.x = player.spawnX;
                player.y = player.spawnY;
                player.direction = { x: 0, y: 0 };
                player.bodyAngle = 0;
                player.turretAngleRad = -Math.PI / 2;
                player.kills = 0;
                player.deaths = 0;
                player.speedBoostUntil = null;
                player.bulletSpeedBoostUntil = null;
                player.invincibilityUntil = null;
                player.spamRocketsUntil = null;
            }
        }

        if (lobby.gameStartTimer) {
            clearTimeout(lobby.gameStartTimer);
            lobby.gameStartTimer = null;
        }

        if (lobby.gameEndTimer) {
            clearTimeout(lobby.gameEndTimer);
            lobby.gameEndTimer = null;
        }

        const gameTime = lobby.gameTime ?? 180;
        const gameStartsAt = Date.now() + PRE_GAME_COUNTDOWN_MS;
        const gameEndsAt = gameStartsAt + gameTime * 1000;

        lobby.gameStartsAt = gameStartsAt;
        lobby.gameEndsAt = gameEndsAt;

        io.to(code).emit("game-started", {
            gameTime,
            lives: initialLives,
            gameStartsAt,
            gameEndsAt,
        });

        lobby.gameStartTimer = setTimeout(() => {
            lobby.gameStartTimer = null;
            lobby.isGameActive = true;

            lobby.gameEndTimer = setTimeout(() => {
                endGame(lobby, "timeout");
            }, gameTime * 1000);
        }, PRE_GAME_COUNTDOWN_MS);

        broadcastLobbies();

        lobby.powerUp = createPowerUp(lobby.activeMapId);
        placePowerUp(lobby.powerUp);

        broadcastPlayers();
        broadcastPowerUp(lobby);
    });

    socket.on("disconnect", async () => {
        await leaveLobby({
            socketId: socket.id,
            reason: "disconnected",
        });

        broadcastConnectedCount();
        broadcastPlayers();
    });

    socket.on("latency-ping", (acknowledge) => {
        if (typeof acknowledge === "function") {
            acknowledge();
        }
    });

    socket.on("pause-game", () => {
        const code = lobbyBySocket.get(socket.id);
        const lobby = lobbies.get(code);
        const PAUSE_DURATION_MS = 15_000;

        if (!lobby?.isGameActive) return;
        if (lobby.hostId !== socket.id) return;
        if (lobby.isPaused || lobby.hasUsedPause) return;

        const hostPlayer = lobby.players.find(
            (player) => player.id === socket.id,
        );

        lobby.isPaused = true;
        lobby.hasUsedPause = true;

        const remainingGameTimeMs = Math.max(0, lobby.gameEndsAt - Date.now());

        if (lobby.gameEndTimer) {
            clearTimeout(lobby.gameEndTimer);
            lobby.gameEndTimer = null;
        }

        lobby.pausedGameTimeMs = remainingGameTimeMs;
        lobby.pauseEndsAt = Date.now() + PAUSE_DURATION_MS;

        io.to(code).emit("game-paused", {
            pauseEndsAt: lobby.pauseEndsAt,
            playerName: hostPlayer?.name ?? "Unknown",
            playerColor: hostPlayer?.color ?? "#fff",
        });

        lobby.pauseTimer = setTimeout(() => {
            lobby.pauseTimer = null;
            lobby.isPaused = false;

            lobby.gameEndsAt = Date.now() + lobby.pausedGameTimeMs;
            lobby.gameEndTimer = setTimeout(() => {
                endGame(lobby, "timeout");
            }, lobby.pausedGameTimeMs);

            io.to(code).emit("game-resumed", {
                gameEndsAt: lobby.gameEndsAt,
                playerName: hostPlayer?.name ?? "Unknown",
                playerColor: hostPlayer?.color ?? "#fff",
            });
        }, PAUSE_DURATION_MS);
    });
});

// Server tick
setInterval(() => {
    serverTick += 1;
    const now = Date.now();

    for (const lobby of lobbies.values()) {
        if (!lobby.isGameActive || lobby.isPaused) {
            continue;
        }

        const powerUp = lobby.powerUp;

        if (
            !powerUp.active &&
            powerUp.respawnAt !== null &&
            now >= powerUp.respawnAt
        ) {
            powerUp.type =
                POWER_UP_TYPES[
                    Math.floor(Math.random() * POWER_UP_TYPES.length)
                ];
            placePowerUp(powerUp);
            powerUp.active = true;
            powerUp.respawnAt = null;
            broadcastPowerUp(lobby);
        }

        for (const player of lobby.playerStates.values()) {
            const powerUp = lobby.powerUp;

            if (!player.isAlive) {
                if (
                    player.lives > 0 &&
                    player.respawnAt !== null &&
                    Date.now() >= player.respawnAt
                ) {
                    player.x = player.spawnX;
                    player.y = player.spawnY;
                    player.isAlive = true;
                    player.respawnAt = null;
                    player.spawnProtectedUntil = Date.now() + 2000;
                }
                continue;
            }

            const mapLayout = getMapLayout(getActiveMapIdForSocket(player.id));

            const speedMultiplier =
                player.speedBoostUntil && now < player.speedBoostUntil
                    ? GAME_CONSTANTS.POWER_UPS.TANK_SPEED_BOOST.SPEED_MULTIPLIER
                    : 1;

            const nextPosition = moveTank(
                { x: player.x, y: player.y },
                player.direction,
                GAME_CONSTANTS.SERVER.DELTA_TIME,
                mapLayout.walls,
                speedMultiplier,
            );

            const blockedByOtherTank = Array.from(
                lobby.playerStates.values(),
            ).some(
                (otherPlayer) =>
                    otherPlayer.id !== player.id &&
                    tankOverlap(
                        nextPosition,
                        otherPlayer,
                        GAME_CONSTANTS.TANK.WIDTH,
                        GAME_CONSTANTS.TANK.HEIGHT,
                    ),
            );

            if (!blockedByOtherTank) {
                player.x = nextPosition.x;
                player.y = nextPosition.y;
            }

            if (powerUp.active && tankCollectsPowerUp(player, powerUp)) {
                powerUp.active = false;
                powerUp.respawnAt = now + 20_000;

                switch (powerUp.type) {
                    case "TANK_SPEED_BOOST":
                        player.speedBoostUntil =
                            now +
                            GAME_CONSTANTS.POWER_UPS.TANK_SPEED_BOOST
                                .DURATION_MS;
                        break;
                    case "BULLET_SPEED_BOOST":
                        player.bulletSpeedBoostUntil =
                            now +
                            GAME_CONSTANTS.POWER_UPS.BULLET_SPEED_BOOST
                                .DURATION_MS;
                        break;
                    case "INVINCIBILITY":
                        player.invincibilityUntil =
                            now +
                            GAME_CONSTANTS.POWER_UPS.INVINCIBILITY.DURATION_MS;
                        break;
                    case "SPAM_ROCKETS":
                        player.spamRocketsUntil =
                            now +
                            GAME_CONSTANTS.POWER_UPS.SPAM_ROCKETS.DURATION_MS;
                        break;
                }
                io.to(player.id).emit("power-up-collected");
                broadcastPowerUp(lobby);
            }
        }

        for (const [id, bullet] of lobby.bullets) {
            bullet.lifespan -= GAME_CONSTANTS.SERVER.DELTA_TIME;
            if (bullet.lifespan <= 0) {
                broadcastBulletDestruction(bullet.ownerId);
                lobby.bullets.delete(id);
                continue;
            }

            bullet.x += bullet.vx * GAME_CONSTANTS.SERVER.DELTA_TIME;
            bullet.y += bullet.vy * GAME_CONSTANTS.SERVER.DELTA_TIME;

            bullet.ownerArmTime = Math.max(
                0,
                bullet.ownerArmTime - GAME_CONSTANTS.SERVER.DELTA_TIME,
            );

            let removedByHit = false;
            // bullet hit bullet
            for (const [otherId, otherBullet] of lobby.bullets) {
                if (otherId === id) continue;

                if (bulletHitsBullet(bullet, otherBullet)) {
                    lobby.bullets.delete(id);
                    lobby.bullets.delete(otherId);
                    removedByHit = true;
                    break;
                }
            }

            if (removedByHit) continue;

            // bullet hit tank logic
            for (const tank of lobby.playerStates.values()) {
                const isOwner = tank.id === bullet.ownerId;

                if (isOwner && bullet.ownerArmTime > 0) {
                    continue;
                }

                const shooter = lobby.playerStates.get(bullet.ownerId);

                if (shooter?.team && shooter.team === tank.team) {
                    continue;
                }

                if (!tank.isAlive) {
                    continue;
                }

                if (
                    tank.spawnProtectedUntil &&
                    Date.now() < tank.spawnProtectedUntil
                ) {
                    continue;
                }

                if (
                    tank.invincibilityUntil &&
                    Date.now() < tank.invincibilityUntil
                ) {
                    continue;
                }

                if (bulletHitsTank(bullet, tank)) {
                    broadcastBulletDestruction(bullet.ownerId);
                    const lobbyCode = lobbyBySocket.get(tank.id);
                    const lobby = lobbies.get(lobbyCode);
                    const isTeamsGame = lobby?.mode === "teams";
                    const team = tank.team;

                    if (isTeamsGame && team) {
                        lobby.teamLives[team] = Math.max(
                            0,
                            lobby.teamLives[team] - 1,
                        );

                        for (const lobbyPlayer of lobby.players) {
                            const teammate = lobby.playerStates.get(
                                lobbyPlayer.id,
                            );

                            if (teammate?.team === team) {
                                teammate.lives = lobby.teamLives[team];
                            }
                        }
                    } else {
                        tank.lives = Math.max(
                            0,
                            (tank.lives ?? GAME_CONSTANTS.PLAYERS.MAX_LIVES) -
                                1,
                        );
                    }
                    tank.isAlive = false;
                    tank.direction = { x: 0, y: 0 };
                    tank.bodyAngle = 0;
                    tank.turretAngleRad = -Math.PI / 2;

                    broadcastTankDestruction(lobbyCode, tank.id);
                    emitTankMovementChanged(lobbyCode, tank.id, false);

                    if (tank.lives > 0) {
                        tank.respawnAt = Date.now() + 3000;
                    } else {
                        tank.respawnAt = null;
                    }

                    const shooter = lobby.playerStates.get(bullet.ownerId);

                    if (shooter && shooter.id !== tank.id) {
                        shooter.kills = (shooter.kills ?? 0) + 1;
                    }

                    tank.deaths = (tank.deaths ?? 0) + 1;

                    if (lobby?.isGameActive) {
                        const activeTeams = new Set(
                            lobby.players
                                .map((lobbyPlayer) =>
                                    lobby.playerStates.get(lobbyPlayer.id),
                                )
                                .filter(
                                    (player) =>
                                        player &&
                                        (player.isAlive || player.lives > 0),
                                )
                                .map((player) => player.team ?? player.id),
                        );

                        if (activeTeams.size <= 1) {
                            endGame(lobby, "elimination");
                        }
                    }
                    lobby.bullets.delete(id);
                    removedByHit = true;
                    break;
                }
            }

            if (removedByHit) {
                continue;
            }

            // bullet hit obstacle
            let wallBounceHandled = false;
            const radius = GAME_CONSTANTS.BULLET.RADIUS;

            const mapLayout = getMapLayout(bullet.mapId);

            for (const wall of mapLayout.walls) {
                if (!bulletHitsWall(bullet, wall)) continue;

                if (bullet.bouncesLeft > 0) {
                    const left = wall.x - radius;
                    const right = wall.x + wall.width + radius;
                    const top = wall.y - radius;
                    const bottom = wall.y + wall.height + radius;
                    const nearestEdge = [
                        {
                            axis: "x",
                            position: left,
                            distance: bullet.x - left,
                        },
                        {
                            axis: "x",
                            position: right,
                            distance: right - bullet.x,
                        },
                        { axis: "y", position: top, distance: bullet.y - top },
                        {
                            axis: "y",
                            position: bottom,
                            distance: bottom - bullet.y,
                        },
                    ].reduce((nearest, edge) =>
                        edge.distance < nearest.distance ? edge : nearest,
                    );

                    if (nearestEdge.axis === "x") {
                        bullet.x = nearestEdge.position;
                        bullet.vx *= -1;
                    } else {
                        bullet.y = nearestEdge.position;
                        bullet.vy *= -1;
                    }
                    bullet.bouncesLeft -= 1;
                    broadcastBulletBounce(bullet.ownerId);
                    wallBounceHandled = true;
                    break;
                }

                broadcastBulletDestruction(bullet.ownerId);
                lobby.bullets.delete(id);
                wallBounceHandled = true;
                break;
            }

            if (wallBounceHandled) {
                continue;
            }

            const minX = radius;
            const maxX = GAME_CONSTANTS.WORLD.WIDTH - radius;
            const minY = radius;
            const maxY = GAME_CONSTANTS.WORLD.HEIGHT - radius;

            let bounced = false;

            if (bullet.x < minX || bullet.x > maxX) {
                if (bullet.bouncesLeft > 0) {
                    bullet.vx *= -1;
                    bullet.x = Math.max(minX, Math.min(maxX, bullet.x));
                    bounced = true;
                } else {
                    broadcastBulletDestruction(bullet.ownerId);
                    lobby.bullets.delete(id);
                    continue;
                }
            }

            if (bullet.y < minY || bullet.y > maxY) {
                if (bullet.bouncesLeft > 0) {
                    bullet.vy *= -1;
                    bullet.y = Math.max(minY, Math.min(maxY, bullet.y));
                    bounced = true;
                } else {
                    broadcastBulletDestruction(bullet.ownerId);
                    lobby.bullets.delete(id);
                    continue;
                }
            }

            if (bounced) {
                bullet.bouncesLeft -= 1;
                broadcastBulletBounce(bullet.ownerId);
            }
        }
    }

    broadcastPlayers();

    for (const lobby of lobbies.values()) {
        if (!lobby.isGameActive || lobby.isPaused) {
            continue;
        }

        broadcastGameState({
            lobby,
            tick: serverTick,
            serverTime: now,
        });

        broadcastBullets(lobby);
    }
}, TICK_RATE_MS);

instrument(io, { auth: false });

process.on("uncaughtException", (error) => {
    console.error("Uncaught exception:", error);
});

server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
