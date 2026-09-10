import { AuthController } from "./controllers/AuthController.js";
import { AuthModal } from "./ui/AuthModal.js";
import { LobbyMenu } from "./ui/LobbyMenu.js";
import { JoinLobbyMenu } from "./ui/JoinLobbyMenu.js";
import { MainMenu } from "./ui/MainMenu.js";
import { ChatBox } from "./ui/ChatBox.js";
import { SocketClient } from "./network/SocketClient.js";
import { PauseMenuModal } from "./ui/PauseMenuModal.js";
import { GameScreen } from "./ui/gameScreen/GameScreen.js";
import { GameController } from "./controllers/GameController.js";
import { TankController } from "./controllers/TankController.js";
import { JoinLobbyController } from "./controllers/JoinLobbyController.js";
import { LobbyMenuController } from "./controllers/LobbyMenuController.js";
import { InputHandler } from "./inputs/InputHandler.js";
import { Tank } from "../../shared/game/Tank.js";
import { GameLoop } from "../core/GameLoop.js";
import { loadHtml } from "../html/loadHtml.js";
import { SettingsModal } from "./ui/SettingsModal.js";
import { setupSettings } from "./ui/settings/setupSettings.js";
import { SoundEffects } from "../audio/SoundEffects.js";
import { StatisticsModal } from "./ui/StatisticsModal.js";
import { getMapLayout } from "../../shared/constants/mapLayouts.js";
import { GameStateRenderer } from "./game/rendering/GameStateRenderer.js";

/** @typedef {import("../../shared/types.js").GameSnapshot} GameSnapshot */

// ===== APP initialization =====

const app = document.querySelector("#app");

if (!(app instanceof HTMLElement)) {
    throw new Error("App element not found");
}

const parts = await Promise.all([
    loadHtml("/html/game.html"),
    loadHtml("/html/main-menu.html"),
    loadHtml("/html/lobby-menu.html"),
    loadHtml("/html/join-lobby-menu.html"),
    loadHtml("/html/auth-modal.html"),
    loadHtml("/html/pause-menu.html"),
    loadHtml("/html/chat-box.html"),
    loadHtml("/html/settings-modal.html"),
    loadHtml("/html/statistics-modal.html"),
]);

app.innerHTML = parts.join("");

const soundEffects = new SoundEffects();

/** @type {GameStateRenderer | null} */
let gameStateRenderer = null;

// ===== UI initialization =====

const mainMenu = new MainMenu(document.querySelector("#main-menu"));

const lobbyMenu = new LobbyMenu(document.querySelector("#create-lobby-menu"));

const joinLobbyMenu = new JoinLobbyMenu(
    document.querySelector("#join-lobby-menu"),
);
const chatBox = new ChatBox(document.querySelector("#chat-box"));

const chatToggle = document.querySelector('[data-action="open-chat"]');

if (!(chatToggle instanceof HTMLButtonElement)) {
    throw new Error("Chat toggle button not found");
}

const authModal = new AuthModal(document.querySelector("#auth-modal"));

const authButton = /** @type {HTMLButtonElement} */ (
    document.querySelector(`[data-action="show-auth-modal"]`)
);

if (!(authButton instanceof HTMLButtonElement)) {
    throw new Error("Auth button not found");
}

const pauseMenuModal = new PauseMenuModal(
    document.querySelector("#pause-menu"),
);

const gameScreenElement = document.querySelector("#game");

if (!(gameScreenElement instanceof HTMLElement)) {
    throw new Error("Game screen not found");
}

const gameScreen = new GameScreen(gameScreenElement);

const fpsCounter = document.querySelector(".fps-counter");

if (!(fpsCounter instanceof HTMLOutputElement)) {
    throw new Error("FPS counter not found");
}

const pingCounter = /** @type {HTMLOutputElement | null} */ (
    document.querySelector(".ping-counter")
);

if (pingCounter === null) {
    throw new Error("Ping counter not found");
}

const settingsModal = new SettingsModal(
    document.querySelector("#settings-modal"),
);

const statisticsModal = new StatisticsModal(
    document.querySelector("#statistic-modal"),
);

const screens = [mainMenu, joinLobbyMenu, lobbyMenu, gameScreen];

function showScreen(screen) {
    screens.forEach((screen) => {
        screen.hide();
    });
    screen.show();

    authButton.hidden = screen !== mainMenu;
}

function showMainMenu() {
    lobbyMenu.clearChatMessages();
    showScreen(mainMenu);
}

// Network <-> UI bindings

const socketClient = new SocketClient();

gameScreen.gameMap.bindSocket(socketClient);

chatBox.onSend((text) => {
    const message = {
        time: new Date().toLocaleTimeString("en-GB"),
        user: socketClient.getId(),
        text,
    };

    socketClient.sendMessage(message);
    chatBox.addMessage(message);
    chatBox.clearInput();
});

socketClient.onMessage((message) => {
    chatBox.addMessage(message);
});

socketClient.onLobbySystemMessage((message) => {
    if (
        !isGameSessionActive ||
        typeof message?.playerName !== "string" ||
        typeof message.playerColor !== "string" ||
        typeof message.reason !== "string"
    ) {
        return;
    }
    gameScreen.gameNotifications.addMessage({
        playerName: message.playerName,
        playerColor: message.playerColor,
        messageText: message.reason,
        timestamp: Date.now(),
    });
});

socketClient.onUsersUpdated((users) => {
    chatBox.renderUsers(users);
});

/** @type {GameSnapshot[]} */
const snapshots = [];
const MAX_SNAPSHOTS = 30;

socketClient.onGameStateUpdated((snapshot) => {
    const lastSnapshot = snapshots.at(-1);

    if (lastSnapshot && snapshot.tick <= lastSnapshot.tick) {
        return;
    }

    snapshots.push(snapshot);

    if (snapshots.length > MAX_SNAPSHOTS) {
        snapshots.shift();
    }

    if (!isGameActive || !gameStateRenderer) return;

    const { walls } = getMapLayout(gameScreen.gameMap.mapId);
    gameStateRenderer.acceptSnapshot({ snapshot, walls });
});

socketClient.onPlayersUpdated((players) => {
    const localPlayer = players.find(
        (player) => player.id === socketClient.getId(),
    );

    if (localPlayer?.isAlive && !wasLocalPlayerAlive) {
        tankController.resetDirection();
    }

    wasLocalPlayerAlive = localPlayer?.isAlive ?? false;

    gameScreen.gameHud.playersStats.setPlayers(players);
});

socketClient.onPowerUpsUpdated((powerUps) => {
    gameScreen.gameMap.renderPowerUps(powerUps);
});

socketClient.onPowerUpCollected(() => {
    soundEffects.play("power-up");
});

socketClient.onShootSound(() => {
    soundEffects.play("shoot");
});

socketClient.onBulletBounced(() => {
    soundEffects.play("bullet-bounce");
});

socketClient.onBulletDestroyed(() => {
    soundEffects.play("bullet-destruction");
});

socketClient.onTankDestroyed(() => {
    soundEffects.play("tank-destruction");
});

socketClient.onCooldownStarted(({ playerId, cooldownMs }) => {
    if (playerId === socketClient.getId()) {
        gameScreen.gameMap.startCooldown(playerId, cooldownMs);
    }
});

socketClient.onGamePaused(({ pauseEndsAt, playerName, playerColor }) => {
    if (!isGameSessionActive || connectionLostDuringGame) {
        return;
    }

    isGameActive = false;
    tankController.isEnabled = false;
    gameScreen.gameMap.isEnabled = false;
    gameScreen.gameMap.applyPauseState(true);
    gameScreen.gameHud.timer.runGameTimerUntil(pauseEndsAt);
    pauseMenuModal.disableHostPause();

    pauseMenuModal.applyPauseState({ isPaused: true });
    gameScreen.gameHud.applyPauseState({ isPaused: true });

    gameScreen.gameNotifications.addMessage({
        playerName,
        playerColor,
        messageText: "paused the game",
        timestamp: Date.now(),
    });
});

socketClient.onGameResumed(({ gameEndsAt, playerName, playerColor }) => {
    if (!isGameSessionActive || connectionLostDuringGame) {
        return;
    }

    isGameActive = true;
    tankController.isEnabled = true;
    gameScreen.gameMap.isEnabled = true;
    gameScreen.gameMap.applyPauseState(false);
    gameScreen.gameHud.timer.runGameTimerUntil(gameEndsAt);

    pauseMenuModal.applyPauseState({ isPaused: false });
    gameScreen.gameHud.applyPauseState({ isPaused: false });
    pauseMenuModal.hide();

    gameScreen.gameNotifications.addMessage({
        playerName,
        playerColor,
        messageText: "resumed the game",
        timestamp: Date.now(),
    });
});

/** @type {Set<string>} */
const movingTankIds = new Set();
let movementSoundStopTimeoutId = null;

function updateMovementSound() {
    if (movingTankIds.size > 0) {
        if (movementSoundStopTimeoutId !== null) {
            window.clearTimeout(movementSoundStopTimeoutId);
            movementSoundStopTimeoutId = null;
        }

        soundEffects.play("move");
        return;
    }

    if (movementSoundStopTimeoutId !== null) {
        return;
    }

    movementSoundStopTimeoutId = window.setTimeout(() => {
        movementSoundStopTimeoutId = null;

        if (movingTankIds.size === 0) {
            soundEffects.stop("move");
        }
    }, 300);
}

socketClient.onTankMovementChanged(({ playerId, isMoving }) => {
    if (isMoving) {
        movingTankIds.add(playerId);
    } else {
        movingTankIds.delete(playerId);
    }

    updateMovementSound();
});

socketClient.onGameMapUpdated((mapId) => {
    gameScreen.gameMap.setMap(mapId);
});

/**
 * @param {{winnerId: string | null, winnerIds?: string[], name: string | null, color: string | null, kills?: number | null, deaths?: number | null, isDraw?: boolean, isTeamGame?: boolean}} result
 */
function handleGameEnded(result) {
    gameScreen.gameHud.timer.stopCountdown();
    endGameSession();

    if (result.isDraw) {
        soundEffects.play("game-draw");
    } else {
        const currentPlayerId = socketClient.getId();
        const isWinner = result.winnerIds
            ? result.winnerIds.includes(currentPlayerId)
            : result.winnerId === currentPlayerId;

        soundEffects.play(isWinner ? "game-win" : "game-loss");
    }

    gameController.handleGameEnded(result);
}

socketClient.onGameEnded(handleGameEnded);

socketClient.onStatisticsUpdated((statistics) => {
    statisticsModal.updateStatistics(
        Object.entries(statistics).map(([key, value]) => ({
            key,
            value,
        })),
    );
});

// ===== Controller initialization =====

const inputHandler = new InputHandler();

const playerTank = new Tank("local-player", { x: 100, y: 100 });

const authController = new AuthController(authModal, authButton, socketClient);

const gameController = new GameController(
    gameScreen,
    showMainMenu,
    pauseMenuModal,
);

const tankController = new TankController(
    playerTank,
    inputHandler,
    socketClient,
);

let isGameActive = false;
let isGameSessionActive = false;
let currentMaxLives = 5;
let connectionLostDuringGame = false;
let wasLocalPlayerAlive = false;

function handleConnectionLost() {
    if (!isGameSessionActive) {
        return;
    }

    connectionLostDuringGame = true;
    isGameActive = false;
    pauseMenuModal.endGame();
    tankController.isEnabled = false;
    gameScreen.gameMap.isEnabled = false;
    gameScreen.gameHud.timer.stopCountdown();

    movingTankIds.clear();
    soundEffects.stop("move", 0.15);
    gameScreen.showConnectionLost();
}

socketClient.onDisconnected(handleConnectionLost);
socketClient.onConnectError(handleConnectionLost);

socketClient.onReconnected(() => {
    if (connectionLostDuringGame) {
        gameScreen.showConnectionRestored();
    }
});

function endGameSession() {
    isGameSessionActive = false;
    isGameActive = false;
    connectionLostDuringGame = false;
    wasLocalPlayerAlive = false;
    tankController.isEnabled = false;
    gameScreen.gameHud.timer.stopCountdown();
    pauseMenuModal.endGame();
    gameScreen.gameMap.applyEndGame();

    movingTankIds.clear();

    if (movementSoundStopTimeoutId !== null) {
        window.clearTimeout(movementSoundStopTimeoutId);
        movementSoundStopTimeoutId = null;
    }

    soundEffects.stop("move", 0.15);
}

gameScreen.onConnectionBack(() => {
    endGameSession();
    socketClient.leaveLobby();
    gameScreen.hideConnectionStatus();
    showMainMenu();
});

function startGameSession(durationInSeconds = 180, maxLives = 5, gameEndsAt) {
    gameStateRenderer = new GameStateRenderer({
        gameMap: gameScreen.gameMap,
        localPlayerId: socketClient.getId(),
    });
    snapshots.length = 0;

    isGameSessionActive = true;
    connectionLostDuringGame = false;
    gameScreen.hideConnectionStatus();
    showScreen(gameScreen);
    currentMaxLives = maxLives;
    gameScreen.gameHud.playersStats.setMaxLives(maxLives);
    gameScreen.gameMap.applyStartGame();
    gameScreen.gameHud.timer.startCountdown(
        durationInSeconds,
        () => {
            isGameActive = false;
            tankController.isEnabled = false;
            gameScreen.gameMap.isEnabled = false;
        },
        () => {
            soundEffects.play("game-start");
            isGameActive = true;
            tankController.resetDirection();
            tankController.isEnabled = true;
            gameScreen.gameMap.isEnabled = true;
        },
        () => {
            soundEffects.play("countdown-tick");
        },
        gameEndsAt,
    );
}

const lobbyMenuController = new LobbyMenuController(
    lobbyMenu,
    pauseMenuModal,
    socketClient,
    () => showScreen(mainMenu),
    (gameTime, maxLives, gameEndsAt) => {
        startGameSession(gameTime, maxLives, gameEndsAt);
    },
    soundEffects,
);

const joinLobbyController = new JoinLobbyController(
    joinLobbyMenu,
    socketClient,
    () => showScreen(mainMenu),
    (lobby) => {
        lobbyMenuController.setLobby(lobby, socketClient.getId());
        showScreen(lobbyMenu);
    },
    () => authController.currentUser?.username ?? "Guest",
);

// ===== Main menu events =====

const mockLobby = {
    code: "ABC123",
    hostId: "player-1",
    map: "random",
    maxPlayers: 4,
    players: [
        {
            id: "player-1",
            name: "Guest",
            color: "#2ecc5f",
            isReady: false,
        },
    ],
};

document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
        return;
    }

    const button = event.target.closest("button");

    if (button && button.dataset.sfx !== "none") {
        soundEffects.play("button-click");
    }
});

mainMenu.onCreateLobby(async () => {
    if (!authController.isLoggedIn()) {
        authModal.show();
        return;
    }

    mockLobby.players[0].name =
        authController.currentUser?.username ?? mockLobby.players[0].name;
    mockLobby.players[0].id = socketClient.getId();
    mockLobby.hostId = socketClient.getId();

    await lobbyMenuController.createLobby(
        mockLobby,
        mockLobby.players[0].name,
        socketClient.getId(),
    );
    showScreen(lobbyMenu);
});

mainMenu.onJoinLobby(() => {
    if (!authController.isLoggedIn()) {
        authModal.show();
        return;
    }

    showScreen(joinLobbyMenu);
    void joinLobbyController.refreshLobbies();
});

mainMenu.onStats(() => {
    statisticsModal.show();
});

mainMenu.onSettings(() => {
    settingsModal.show();
});

// ===== Game events =====

// ===== Chat box events =====

chatBox.onMinimize(() => {
    chatBox.hide();
    chatToggle.hidden = false;
});

chatToggle.addEventListener("click", () => {
    chatBox.show();
    chatToggle.hidden = true;
});

// ===== Pause menu events =====

pauseMenuModal.onHostPause(() => {
    socketClient.pauseGame();
});

pauseMenuModal.onLeaveGame(() => {
    pauseMenuModal.hide();
    socketClient.leaveLobby();
    endGameSession();
    showMainMenu();
});

pauseMenuModal.onOpenSettings(() => {
    settingsModal.show();
});

// ===== App start =====

pauseMenuModal.enableEscapeToggle();
chatBox.hide();
showScreen(mainMenu);
chatToggle.hidden = false;
setupSettings(settingsModal, soundEffects, fpsCounter, pingCounter);

const game = new GameLoop();

let framesSinceLastFpsUpdate = 0;
let lastFpsUpdateAt = performance.now();

game.add({
    update() {
        framesSinceLastFpsUpdate += 1;

        const now = performance.now();
        const elapsedMilliseconds = now - lastFpsUpdateAt;

        if (elapsedMilliseconds < 1000) {
            return;
        }

        const fps = Math.round(
            (framesSinceLastFpsUpdate * 1000) / elapsedMilliseconds,
        );

        fpsCounter.value = `${fps} FPS`;
        fpsCounter.textContent = `${fps} FPS`;

        framesSinceLastFpsUpdate = 0;
        lastFpsUpdateAt = now;
    },
});

game.add({
    update() {
        if (!isGameActive || !gameStateRenderer) return;

        gameStateRenderer.update(inputHandler.getDirection());
        gameStateRenderer.render(socketClient.getId());
    },
});

async function updatePingCounter() {
    const ping = await socketClient.getPing();

    const text = ping === null ? "Ping: -- ms" : `Ping: ${ping} ms`;
    pingCounter.value = text;
    pingCounter.textContent = text;
}

window.setInterval(updatePingCounter, 1000);
updatePingCounter();

game.add(tankController);
game.start();

// == Placeholders ==

socketClient.onConnectedCount((count) => {
    chatBox.setConnectedCount(count);
});
