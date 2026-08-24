import { SocketClient } from "../network/SocketClient.js";
import { LobbyMenu } from "../ui/LobbyMenu.js";

export class LobbyMenuController {
    constructor(lobbyMenu, socketClient) {
        this.lobbyMenu = /** @type {LobbyMenu} */ (lobbyMenu);
        this.socketClient = /** @type {SocketClient} */ (socketClient);

        this.lobbyMenu.onToggleReady((isReady) => {
            this.socketClient.setLobbyPlayerReady(isReady);
        });

        this.lobbyMenu.onColorChange((color) => {
            this.socketClient.setLobbyPlayerColor(color);
        });

        this.socketClient.onLobbyUpdated((lobby) => {
            this.lobbyMenu.applyLobby(lobby, this.socketClient.getId());
        });
    }
}
