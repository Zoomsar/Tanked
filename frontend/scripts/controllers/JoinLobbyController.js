import { SocketClient } from "../network/SocketClient.js";
import { JoinLobbyMenu } from "../ui/JoinLobbyMenu.js";

export class JoinLobbyController {
    /**
     * @param {JoinLobbyMenu} joinLobbyMenu
     * @param {SocketClient} socketClient
     * @param {() => void} showMainMenu
     */
    constructor(joinLobbyMenu, socketClient, showMainMenu) {
        this.joinLobbyMenu = joinLobbyMenu;
        this.socketClient = socketClient;
        this.showMainMenu = showMainMenu;

        this.socketClient.onLobbiesUpdated((lobbies) => {
            this.joinLobbyMenu.applyLobbies(lobbies);
        });

        this.joinLobbyMenu.onJoinLobby((lobbyId) => {
            console.log("Join lobby:", lobbyId);
        });

        this.joinLobbyMenu.onJoinByCode((code) => {
            console.log("Join lobby by code:", code);
        });

        this.joinLobbyMenu.onBack(() => {
            this.showMainMenu();
        });

        this.joinLobbyMenu.onRefresh(() => {
            console.log("Refresh lobbies");
        });

        this.joinLobbyMenu.applyLobbies([]);
    }
}
