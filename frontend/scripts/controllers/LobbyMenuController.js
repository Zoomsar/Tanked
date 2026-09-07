import { SocketClient } from "../network/SocketClient.js";
import { LobbyMenu } from "../ui/LobbyMenu.js";
import { SoundEffects } from "../../audio/SoundEffects.js";
import { PauseMenuModal } from "../ui/PauseMenuModal.js";

export class LobbyMenuController {
    /**
     * @param {LobbyMenu} lobbyMenu
     * @param {PauseMenuModal} pauseMenuModal 
     * @param {SocketClient} socketClient
     * @param {() => void} showMainMenu
     * @param {(gameTime?: number, lives?: number, gameEndsAt?: number) => void} showGameScreen
     * @param {SoundEffects} soundEffects
     
     */
    constructor(
        lobbyMenu,
        pauseMenuModal,
        socketClient,
        showMainMenu,
        showGameScreen,
        soundEffects,
    ) {
        this.lobbyMenu = /** @type {LobbyMenu} */ (lobbyMenu);
        this.pauseMenuModal = pauseMenuModal;
        this.socketClient = /** @type {SocketClient} */ (socketClient);
        this.showMainMenu = showMainMenu;
        this.showGameScreen = showGameScreen;
        this.soundEffects = soundEffects;

        this.lobby = null;
        this.currentPlayerId = null;

        this.addSocketListeners();
        this.addMenuListeners();
    }

    addSocketListeners() {
        this.socketClient.onLobbiesUpdated((lobbies) => {
            if (!this.lobby) {
                return;
            }

            const updatedLobby = lobbies.find(
                (lobby) => lobby.code === this.lobby.code,
            );

            if (!updatedLobby) {
                return;
            }

            this.lobby = updatedLobby;
            this.renderLobby();
        });

        this.socketClient.onLobbyChatMessage((message) => {
            this.lobbyMenu.addChatMessage(message);
            this.soundEffects.play("message-notification");
        });

        this.socketClient.onLobbySystemMessage((message) => {
            this.lobbyMenu.addSystemMessage(message);
        });

        this.socketClient.onGameStarted((data) => {
            const gameTime = data?.gameTime ?? this.lobby?.gameTime ?? 180;
            const lives = data?.lives ?? this.lobby?.lives ?? 5;
            const gameEndsAt = data?.gameEndsAt;
            this.pauseMenuModal.startGame({
                isHost: this.socketClient.getId() === this.lobby.hostId,
            });
            this.showGameScreen?.(gameTime, lives, gameEndsAt);
        });
    }

    addMenuListeners() {
        this.lobbyMenu.onChatSend((text) => {
            this.socketClient.sendLobbyChatMessage(text);
        });

        this.lobbyMenu.onToggleReady((isReady) => {
            this.socketClient.setReady(isReady);
        });

        this.lobbyMenu.onSettingsChange((settings) => {
            this.socketClient.updateLobbySettings(settings);
        });

        this.lobbyMenu.onStartGame(() => {
            this.socketClient.startGame();
        });

        this.lobbyMenu.onBackToMain(() => {
            this.socketClient.leaveLobby();
            this.lobbyMenu.clearChatMessages();
            this.showMainMenu();
        });
    }

    async createLobby(lobby, hostName, currentPlayerId) {
        const { lobby: serverLobby } = await this.socketClient.createLobby({
            hostName,
            maxPlayers: lobby.maxPlayers,
            map: lobby.map,
        });

        this.setLobby(serverLobby, currentPlayerId);
    }

    setLobby(lobby, currentPlayerId) {
        this.lobby = lobby;
        this.currentPlayerId = currentPlayerId;
        this.renderLobby();
    }

    renderLobby() {
        if (!this.lobby || this.currentPlayerId == null) {
            return;
        }

        this.lobbyMenu.applyLobby(this.lobby, this.currentPlayerId);
    }
}
