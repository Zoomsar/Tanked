import { JoinLobbyMenu } from "../ui/JoinLobbyMenu.js";

export class JoinLobbyController {
    /**
     * @param {JoinLobbyMenu} joinLobbyMenu
     */
    constructor(joinLobbyMenu) {
        this.joinLobbyMenu = joinLobbyMenu;

        this.joinLobbyMenu.onJoinLobby((lobbyId) => {
            console.log("Join lobby:", lobbyId);
        });

        this.joinLobbyMenu.onJoinByCode((code) => {
            console.log("Join lobby by code:", code);
        });

        this.joinLobbyMenu.onBack(() => {
            console.log("Back to main menu");
        });

        this.joinLobbyMenu.onRefresh(() => {
            console.log("Refresh lobbies");
        });
    }
}
