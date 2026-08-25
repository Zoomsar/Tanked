import { SocketClient } from "../network/SocketClient.js";
import { LobbyMenu } from "../ui/LobbyMenu.js";

export class LobbyMenuController {
    /**
     * @param {LobbyMenu} lobbyMenu
     * @param {SocketClient} socketClient
     * @param {() => void} showMainMenu
     */
    constructor(lobbyMenu, socketClient, showMainMenu) {
        this.lobbyMenu = /** @type {LobbyMenu} */ (lobbyMenu);
        this.socketClient = /** @type {SocketClient} */ (socketClient);
        this.showMainMenu = showMainMenu;

        this.lobby = null;
        this.currentPlayerId = null;

        this.lobbyMenu.onToggleReady((isReady) => {
            const currentPlayer = this.lobby?.players.find(
                (player) => player.id === this.currentPlayerId,
            );

            if (!currentPlayer) {
                return;
            }

            currentPlayer.isReady = isReady;
            this.renderLobby();
        });

        this.lobbyMenu.onMaxPlayersChange((maxPlayers) => {
            if (!this.lobby) {
                return;
            }

            this.lobby.maxPlayers = maxPlayers;
            this.renderLobby();
        });

        this.lobbyMenu.onStartGame(() => {
            console.log("Start game");
        });

        this.lobbyMenu.onBackToMain(() => {
            this.showMainMenu();
        });

        this.lobbyMenu.onLeave(() => {
            this.socketClient.leaveLobby();
            this.showMainMenu();
        });
    }

    async createLobby(lobby, hostName, currentPlayerId) {
        const { code } = await this.socketClient.createLobby({
            hostName,
            maxPlayers: lobby.maxPlayers,
        });

        this.applyLobby({ ...lobby, code }, currentPlayerId);
    }

    applyLobby(lobby, currentPlayerId) {
        this.lobby = lobby;
        this.currentPlayerId = currentPlayerId;
        this.renderLobby();
    }

    renderLobby() {
        if (!this.lobby || !this.currentPlayerId) {
            return;
        }

        this.lobbyMenu.applyLobby(this.lobby, this.currentPlayerId);
    }
}
