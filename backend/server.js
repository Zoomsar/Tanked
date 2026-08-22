import express from "express";
import authRoutes from "./routes/authRoutes.js";
import http from "node:http";
import cookieParser from "cookie-parser";
import { Server } from "socket.io";
import { instrument } from "@socket.io/admin-ui";
import { moveTank } from "../shared/game/movement.js";
import { GAME_CONSTANTS } from "../shared/constants/gameConstants.js";
import { tankOverlap } from "../shared/game/collision.js";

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
const players = new Map();
const TICK_RATE = GAME_CONSTANTS.SERVER.TICK_RATE;
const TICK_RATE_MS = GAME_CONSTANTS.SERVER.TICK_INTERVAL_MS;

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

function broadcastPlayers() {
    io.emit("players-updated", Array.from(players.values()));
}

// Socket
io.on("connection", (socket) => {
    players.set(socket.id, {
        id: socket.id,
        x: 0,
        y: 0,
        direction: { x: 0, y: 0 },
    });

    broadcastConnectedCount();
    broadcastPlayers();

    socket.on("send-message", (message) => {
        socket.broadcast.emit("receive-message", message);
    });

    socket.on("move-player", (direction) => {
        const player = players.get(socket.id);

        if (!player) {
            return;
        }

        player.direction = {
            x: Number.isFinite(direction?.x) ? direction.x : 0,
            y: Number.isFinite(direction?.y) ? direction.y : 0,
        };

        const isHorizontal = Math.abs(direction.x) > Math.abs(direction.y);

        if (direction.x !== 0 || direction.y !== 0) {
            player.bodyAngle = isHorizontal ? 90 : 0;
        }
    });

    socket.on("disconnect", () => {
        players.delete(socket.id);

        broadcastConnectedCount();
        broadcastPlayers();
    });
});

// Movement
setInterval(() => {
    for (const player of players.values()) {
        const nextPosition = moveTank(
            { x: player.x, y: player.y },
            player.direction,
            GAME_CONSTANTS.SERVER.DELTA_TIME,
        );

        const blocked = Array.from(players.values()).some(
            (otherPlayer) =>
                otherPlayer.id !== player.id &&
                tankOverlap(
                    nextPosition,
                    otherPlayer,
                    GAME_CONSTANTS.TANK.WIDTH,
                    GAME_CONSTANTS.TANK.HEIGHT,
                ),
        );

        if (!blocked) {
            player.x = nextPosition.x;
            player.y = nextPosition.y;
        }
    }

    broadcastPlayers();
}, TICK_RATE_MS);

instrument(io, { auth: false });

server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
