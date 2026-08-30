import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";

export class PlayerStats {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;
        this.maxLives = GAME_CONSTANTS.PLAYERS.MAX_LIVES;
    }

    setMaxLives(maxLives) {
        this.maxLives = maxLives;
    }

    setPlayer(player) {
        this.element.textContent = "";

        this.position = player.position;
        this.lives = player.lives ?? this.maxLives;

        const p = document.createElement("span");
        p.textContent = `P${this.position}`;

        const heartsWrapper = document.createElement("div");
        heartsWrapper.setAttribute("class", "hearts-wrapper");

        const fullHearts = document.createElement("span");
        const emptyHearts = document.createElement("span");

        const currentLives = Math.max(0, this.lives);
        fullHearts.textContent = "◆".repeat(currentLives);
        emptyHearts.textContent = "◆".repeat(
            Math.max(0, this.maxLives - currentLives),
        );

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
