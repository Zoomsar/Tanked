/** @typedef {import("../../../shared/types.js").GameSnapshot} GameSnapshot */

export class SocketClient {
    constructor() {
        this.socket = io({ autoConnect: false });

        this.socket.on("connect_error", (error) => {
            console.error("Socket connection failed:", error.message);
        });
    }

    connect() {
        this.socket.connect();
    }

    disconnect() {
        this.socket.disconnect();
    }

    getId() {
        return this.socket.id;
    }

    onConnectError(callback) {
        this.socket.on("connect_error", callback);
    }

    /**
     * @param {(reason: string) => void} callback
     */
    onDisconnected(callback) {
        this.socket.on("disconnect", callback);
    }

    /**
     * Called after Socket.IO restores a lost connection.
     *
     * @param {() => void} callback
     */
    onReconnected(callback) {
        this.socket.io.on("reconnect", callback);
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

    /**
     * @param {(snapshot: GameSnapshot) => void} callback
     */
    onGameStateUpdated(callback) {
        this.socket.on("game-state-updated", callback);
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

    onGameMapUpdated(callback) {
        this.socket.on("game-map-updated", callback);
    }

    createLobby(lobbyData) {
        return new Promise((resolve) => {
            this.socket.emit(
                "create-lobby",
                {
                    maxPlayers: lobbyData.maxPlayers,
                    map: lobbyData.map,
                },
                resolve,
            );
        });
    }

    onLobbiesUpdated(callback) {
        this.socket.on("lobbies-updated", callback);
    }

    leaveLobby() {
        this.socket.emit("leave-lobby");
    }

    joinLobby(lobbyId) {
        return new Promise((resolve) => {
            this.socket.emit("join-lobby", { lobbyId }, resolve);
        });
    }

    setReady(isReady) {
        this.socket.emit("set-ready", isReady);
    }

    updateLobbySettings(settings) {
        this.socket.emit("update-lobby-settings", settings);
    }

    getLobbies() {
        return new Promise((resolve) => {
            this.socket.emit("get-lobbies", resolve);
        });
    }

    sendLobbyChatMessage(text) {
        this.socket.emit("lobby-chat-message", text);
    }

    onLobbyChatMessage(callback) {
        this.socket.on("lobby-chat-message", callback);
    }

    onLobbySystemMessage(callback) {
        this.socket.on("lobby-system-message", callback);
    }

    startGame() {
        this.socket.emit("start-game");
    }

    onGameStarted(callback) {
        this.socket.on("game-started", callback);
    }

    onGameEnded(callback) {
        this.socket.on("game-ended", callback);
    }

    onPowerUpsUpdated(callback) {
        this.socket.on("power-ups-updated", callback);
    }

    onPowerUpCollected(callback) {
        this.socket.on("power-up-collected", callback);
    }

    onShootSound(callback) {
        this.socket.on("shoot-sound", callback);
    }

    onBulletBounced(callback) {
        this.socket.on("bullet-bounced", callback);
    }

    onBulletDestroyed(callback) {
        this.socket.on("bullet-destroyed", callback);
    }

    onTankDestroyed(callback) {
        this.socket.on("tank-destroyed", callback);
    }

    onTankMovementChanged(callback) {
        this.socket.on("tank-movement-changed", callback);
    }

    onStatisticsUpdated(callback) {
        this.socket.on("statistics-updated", callback);
    }

    getPing() {
        return new Promise((resolve) => {
            const sentAt = performance.now();

            this.socket.timeout(2000).emit("latency-ping", (error) => {
                resolve(error ? null : Math.round(performance.now() - sentAt));
            });
        });
    }

    onCooldownStarted(callback) {
        this.socket.on("cooldown-started", callback);
    }

    pauseGame() {
        this.socket.emit("pause-game");
    }

    onGamePaused(callback) {
        this.socket.on("game-paused", callback);
    }

    onGameResumed(callback) {
        this.socket.on("game-resumed", callback);
    }
}
