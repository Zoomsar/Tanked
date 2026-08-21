import express from "express";
import authRoutes from "./routes/authRoutes.js";
import http from "node:http";
import cookieParser from "cookie-parser";
import { Server } from "socket.io";
import { instrument } from "@socket.io/admin-ui";
import { moveTank } from "../shared/game/movement.js";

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

app.use(express.json());
app.use(cookieParser());
app.use(express.static("frontend"));
app.use("/shared", express.static("shared"));
app.use("/auth", authRoutes);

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

        const nextPosition = moveTank(
            { x: player.x, y: player.y },
            {
                x: direction.x ?? 0,
                y: direction.y ?? 0,
            },
        );

        player.x = nextPosition.x;
        player.y = nextPosition.y;

        broadcastPlayers();
    });

    socket.on("disconnect", () => {
        players.delete(socket.id);

        broadcastConnectedCount();
        broadcastPlayers();
    });
});

instrument(io, { auth: false });

server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
