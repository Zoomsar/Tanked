import { PlayersStats } from "./PlayersStats.js";
import { Timer } from "./Timer.js";

export class GameHud {
    /**
     * @param {HTMLDivElement} topElement
     * @param {HTMLDivElement} bottomElement
     */
    constructor(topElement, bottomElement) {
        this.topElement = topElement;
        this.bottomElement = bottomElement;

        const timerElement = this.topElement.querySelector(".game-timer");
        if (!(timerElement instanceof HTMLDivElement)) {
            throw new Error("Game timer element not found");
        }

        this.timer = new Timer(timerElement);
        this.playersStats = new PlayersStats(
            this.bottomElement.querySelector(".game-player-stats"),
        );
    }
}
