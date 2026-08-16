import { Menu } from "./Menu.js";

export class CreateLobbyMenu extends Menu {
    constructor(element) {
        super(element);

        this.createButton = element.querySelector(`[data-action="create"]`);

        this.backButton = element.querySelector(`[data-action="back"]`);
    }

    onCreate(callback) {
        this.createButton.addEventListener("click", callback);
    }

    onBack(callback) {
        this.backButton.addEventListener("click", callback);
    }
}
