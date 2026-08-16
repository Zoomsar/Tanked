import { Menu } from "./Menu.js";

export class JoinLobbyMenu extends Menu {
    constructor(element) {
        super(element);

        this.joinButton = element.querySelector(`[data-action="join"]`);

        this.backButton = element.querySelector(`[data-action="back"]`);
    }

    onJoin(callback) {
        this.joinButton.addEventListener("click", callback);
    }

    onBack(callback) {
        this.backButton.addEventListener("click", callback);
    }
}
