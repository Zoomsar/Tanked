export class SocketClient {
    constructor() {
        this.socket = io();
    }

    getId() {
        return this.socket.id;
    }

    onConnectedCount(callback) {
        this.socket.on("connected-count", callback);
    }

    sendMessage(message) {
        this.socket.emit("send-message", message);
    }

    onMessage(callback) {
        this.socket.on("receive-message", callback);
    }

    onUsersUpdated(callback) {
        this.socket.on("users-updated", callback);
    }

    onPlayersUpdated(callback) {
        this.socket.on("players-updated", callback);
    }

    movePlayer(direction) {
        this.socket.emit("move-player", direction);
    }

    aimPlayer(angleRad) {
        this.socket.emit("aim-player", { angleRad });
    }

    shootPlayer() {
        this.socket.emit("shoot-player");
    }

    onBulletsUpdated(callback) {
        this.socket.on("bullets-updated", callback);
    }
}
