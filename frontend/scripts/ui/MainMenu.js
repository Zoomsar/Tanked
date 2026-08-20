import { Menu } from "./Menu.js";

export class MainMenu extends Menu {
    constructor(element) {
        super(element);

        this.createLobbyButton = element.querySelector(
            `[data-action="create-lobby"]`,
        );

        this.joinLobbyButton = element.querySelector(
            `[data-action="join-lobby"]`,
        );

        this.statsButton = element.querySelector(`[data-action="open-stats"]`);

        this.settingsButton = element.querySelector(
            `[data-action="open-settings"]`,
        );
    }

    onCreateLobby(callback) {
        this.createLobbyButton.addEventListener("click", callback);
    }

    onJoinLobby(callback) {
        this.joinLobbyButton.addEventListener("click", callback);
    }

    onStats(callback) {
        this.statsButton.addEventListener("click", callback);
    }

    onSettings(callback) {
        this.settingsButton.addEventListener("click", callback);
    }
}
