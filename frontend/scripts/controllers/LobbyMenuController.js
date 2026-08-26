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

        this.lobbyMenu.onToggleReady((isReady) => {
            this.socketClient.setReady(isReady);
        });

        this.lobbyMenu.onSettingsChange((settings) => {
            this.socketClient.updateLobbySettings(settings);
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
