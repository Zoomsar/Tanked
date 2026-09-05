import { SocketClient } from "../network/SocketClient.js";
import { JoinLobbyMenu } from "../ui/JoinLobbyMenu.js";

export class JoinLobbyController {
    /**
     * @param {JoinLobbyMenu} joinLobbyMenu
     * @param {SocketClient} socketClient
     * @param {() => void} showMainMenu
     * @param {(lobby: object) => void} onLobbyJoined
     * @param {() => string} getPlayerName
     */
    constructor(
        joinLobbyMenu,
        socketClient,
        showMainMenu,
        onLobbyJoined,
        getPlayerName,
    ) {
        this.joinLobbyMenu = joinLobbyMenu;
        this.socketClient = socketClient;
        this.showMainMenu = showMainMenu;
        this.onLobbyJoined = onLobbyJoined;
        this.getPlayerName = getPlayerName;

        this.socketClient.onLobbiesUpdated((lobbies) => {
            this.joinLobbyMenu.applyLobbies(lobbies);
        });

        this.joinLobbyMenu.onJoinLobby(async (lobbyId) => {
            const playerName = this.getPlayerName();
            const result = await this.socketClient.joinLobby(
                lobbyId,
                playerName,
            );

            if (result.error) {
                console.warn(result.error);
                return;
            }

            this.onLobbyJoined(result.lobby);
        });

        this.joinLobbyMenu.onJoinByCode(async (code) => {
            const playerName = this.getPlayerName();
            const result = await this.socketClient.joinLobby(code, playerName);

            if (result.error) {
                this.joinLobbyMenu.applyCodeError(result.error);
                return;
            }

            this.onLobbyJoined(result.lobby);
        });

        this.joinLobbyMenu.onBack(() => {
            this.showMainMenu();
        });

        this.joinLobbyMenu.onRefresh(() => {
            void this.refreshLobbies();
        });

        this.refreshLobbies();
    }

    async refreshLobbies() {
        try {
            const lobbies = await this.socketClient.getLobbies();
            this.joinLobbyMenu.applyLobbies(lobbies);
        } catch (error) {
            console.warn("Could not load lobbies", error);
        }
    }
}
