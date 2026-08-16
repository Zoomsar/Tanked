export class MainMenu {
    constructor(element) {
        this.element = element;

        this.createLobbyButton = element.querySelector(
            `[data-action="create-lobby"]`,
        );

        this.joinLobbyButton = element.querySelector(
            `[data-action="join-lobby"]`,
        );
    }

    show() {
        this.element.hidden = false;
    }

    hide() {
        this.element.hidden = true;
    }

    onCreateLobby(callback) {
        this.createLobbyButton.addEventListener("click", callback);
    }

    onJoinLobby(callback) {
        this.joinLobbyButton.addEventListener("click", callback);
    }
}
