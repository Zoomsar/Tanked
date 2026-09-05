import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";
import { PLAYER_COLORS } from "../../../../shared/constants/playerColors.js";

export class PlayerStats {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;
        this.maxLives = GAME_CONSTANTS.PLAYERS.MAX_LIVES;

        this.nameElement = document.createElement("span");
        this.heartsWrapper = document.createElement("div");
        this.fullHearts = document.createElement("span");
        this.emptyHearts = document.createElement("span");

        this.heartsWrapper.append(this.fullHearts, this.emptyHearts);
        this.element.append(this.nameElement, this.heartsWrapper);

        this.fullHearts.classList.add("hearts-full");
        this.emptyHearts.classList.add("hearts-empty");
    }

    setMaxLives(maxLives) {
        this.maxLives = maxLives;
    }

    setPlayer(player) {
        const maxLives = player.maxLives ?? this.maxLives;
        const currentLives = Math.max(
            0,
            Math.min(player.lives ?? maxLives, maxLives),
        );

        const colorIndex = Number.isInteger(player.position)
            ? player.position - 1
            : 0;
        const playerColor =
            player.color ??
            PLAYER_COLORS[colorIndex % PLAYER_COLORS.length] ??
            PLAYER_COLORS[0];

        this.element.style.setProperty("--player-color", playerColor);

        this.nameElement.textContent = player.name;
        this.fullHearts.textContent = "◆".repeat(currentLives);
        this.emptyHearts.textContent = "◆".repeat(
            Math.max(0, maxLives - currentLives),
        );

        this.element.hidden = false;
    }

    clear() {
        this.element.hidden = true;
        this.element.style.removeProperty("--player-color");
    }
}
