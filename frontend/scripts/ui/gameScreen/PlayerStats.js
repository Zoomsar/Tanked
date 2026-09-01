import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";
import { PLAYER_COLORS } from "../../../../shared/constants/playerColors.js";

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
        const maxLives = player.maxLives ?? this.maxLives;

        const colorIndex = Number.isInteger(this.position)
            ? this.position - 1
            : 0;
        const playerColor =
            player.color ??
            PLAYER_COLORS[colorIndex % PLAYER_COLORS.length] ??
            PLAYER_COLORS[0];

        this.element.style.setProperty("--player-color", playerColor);

        const playerName = document.createElement("span");
        playerName.className = "player-stats-name";
        playerName.textContent = player.name ?? `P${this.position}`;
        playerName.title = playerName.textContent;

        const heartsWrapper = document.createElement("div");
        heartsWrapper.setAttribute("class", "hearts-wrapper");

        const fullHearts = document.createElement("span");
        const emptyHearts = document.createElement("span");

        const currentLives = Math.max(0, this.lives);
        fullHearts.textContent = "◆".repeat(currentLives);
        emptyHearts.textContent = "◆".repeat(
            Math.max(0, maxLives - currentLives),
        );

        fullHearts.classList.add("hearts-full");
        emptyHearts.classList.add("hearts-empty");

        heartsWrapper.appendChild(fullHearts);
        heartsWrapper.appendChild(emptyHearts);

        this.element.appendChild(playerName);
        this.element.appendChild(heartsWrapper);

        this.element.hidden = false;
    }

    clear() {
        this.element.hidden = true;
        this.element.textContent = "";
        this.element.style.removeProperty("--player-color");
    }
}
