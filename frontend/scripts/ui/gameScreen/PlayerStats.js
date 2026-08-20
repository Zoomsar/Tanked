import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";

export class PlayerStats {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;

        this.maxLives = GAME_CONSTANTS.PLAYERS.MAX_LIVES;
    }

    setPlayer(player) {
        this.position = player.position;
        this.lives = player.lives;

        const p = document.createElement("span");
        p.textContent = `P${this.position}`;

        const heartsWrapper = document.createElement("div");
        heartsWrapper.setAttribute("class", "hearts-wrapper");

        const fullHearts = document.createElement("span");
        const emptyHearts = document.createElement("span");

        fullHearts.textContent = "◆".repeat(this.lives);
        emptyHearts.textContent = "◆".repeat(this.maxLives - this.lives);

        fullHearts.classList.add("hearts-full");
        emptyHearts.classList.add("hearts-empty");

        heartsWrapper.appendChild(fullHearts);
        heartsWrapper.appendChild(emptyHearts);

        this.element.appendChild(p);
        this.element.appendChild(heartsWrapper);

        this.element.hidden = false;
    }

    clear() {
        this.element.hidden = true;
        this.element.textContent = "";
    }
}
