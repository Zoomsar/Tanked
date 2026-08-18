export class SocketClient {
    constructor() {
        this.socket = io();
    }

    getId() {
        return this.socket.id;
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
}
