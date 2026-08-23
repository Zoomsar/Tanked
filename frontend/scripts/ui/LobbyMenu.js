import { Menu } from "./Menu.js";

export class LobbyMenu extends Menu {
    constructor(element) {
        super(element);

        this.createButton = element.querySelector(`[data-action="create"]`);

        this.backButton = element.querySelector(`[data-action="back"]`);
    }

    onBack(callback) {
        this.backButton.addEventListener("click", callback);
    }
}
