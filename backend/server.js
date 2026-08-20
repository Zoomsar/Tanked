import express from "express";
import authRoutes from "./routes/authRoutes.js";
import http from "node:http";
import cookieParser from "cookie-parser";
import { Server } from "socket.io";
import { instrument } from "@socket.io/admin-ui";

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

app.use(express.json());
app.use(cookieParser());

app.use(express.static("frontend"));
app.use("/shared", express.static("shared"));

app.use("/auth", authRoutes);

function broadcastConnectedCount() {
    io.emit("connected-count", io.sockets.sockets.size);
}

io.on("connection", (socket) => {
    broadcastConnectedCount();

    socket.on("send-message", (message) => {
        socket.broadcast.emit("receive-message", message);
    });

    socket.on("disconnect", () => {
        broadcastConnectedCount();
    });
});

instrument(io, { auth: false });

server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
