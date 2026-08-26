import { SocketClient } from "../network/SocketClient.js";
import { JoinLobbyMenu } from "../ui/JoinLobbyMenu.js";
import { AuthController } from "./AuthController.js";

export class JoinLobbyController {
    /**
     * @param {JoinLobbyMenu} joinLobbyMenu
     * @param {SocketClient} socketClient
     * @param {() => void} showMainMenu
     * @param {(lobby: object) => void} onLobbyJoined
     * @param {AuthController} authController
     */
    constructor(
        joinLobbyMenu,
        socketClient,
        showMainMenu,
        onLobbyJoined,
        authController,
    ) {
        this.joinLobbyMenu = joinLobbyMenu;
        this.socketClient = socketClient;
        this.showMainMenu = showMainMenu;
        this.onLobbyJoined = onLobbyJoined;
        this.authController = authController;

        this.socketClient.onLobbiesUpdated((lobbies) => {
            this.joinLobbyMenu.applyLobbies(lobbies);
        });

        this.joinLobbyMenu.onJoinLobby(async (lobbyId) => {
            const playerName =
                this.authController.currentUser?.username ?? "Guest";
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
            const playerName =
                this.authController.currentUser?.username ?? "Guest";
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

        this.joinLobbyMenu.onRefresh(async () => {
            const lobbies = await this.socketClient.getLobbies();
            this.joinLobbyMenu.applyLobbies(lobbies);
        });

        this.joinLobbyMenu.applyLobbies([]);
    }
}
