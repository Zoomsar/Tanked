const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { instrument } = require("@socket.io/admin-ui");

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

app.use(express.static("frontend"));

io.on("connection", (socket) => {
    socket.on("send-message", (message) => {
        socket.broadcast.emit("receive-message", message);
    });
});

instrument(io, { auth: false });

server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
