import { Menu } from "./Menu";

export class MainMenu extends Menu {
    constructor(element) {
        super(element);

        this.createLobbyButton = element.querySelector(
            `[data-action="create-lobby"]`,
        );

        this.joinLobbyButton = element.querySelector(
            `[data-action="join-lobby"]`,
        );
    }
    
    onCreateLobby(callback) {
        this.createLobbyButton.addEventListener("click", callback);
    }

    onJoinLobby(callback) {
        this.joinLobbyButton.addEventListener("click", callback);
    }
}
