import { SocketClient } from "../network/SocketClient.js";
import { LobbyMenu } from "../ui/LobbyMenu.js";

export class LobbyMenuController {
    constructor(lobbyMenu, socketClient) {
        this.lobbyMenu = /** @type {LobbyMenu} */ (lobbyMenu);
        this.socketClient = /** @type {SocketClient} */ (socketClient);

        this.lobbyMenu.onToggleReady((isReady) => {
            // @ts-ignore
            this.socketClient.setLobbyPlayerReady(isReady); 
        });

        this.lobbyMenu.onColorChange((color) => {
            // @ts-ignore
            this.socketClient.setLobbyPlayerColor(color);
        });

        // @ts-ignore
        this.socketClient.onLobbyUpdated((lobby) => {
            this.lobbyMenu.applyLobby(lobby, this.socketClient.getId());
        });
    }
}
