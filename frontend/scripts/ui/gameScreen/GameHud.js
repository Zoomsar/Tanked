import { PlayersStats } from "./PlayersStats.js";
import { Timer } from "./Timer.js";

export class GameHud {
    /**
     * @param {HTMLDivElement} topElement
     * @param {HTMLDivElement} bottomElement
     * @param {HTMLDivElement | null} [overlayElement]
     */
    constructor(topElement, bottomElement, overlayElement) {
        this.topElement = topElement;
        this.bottomElement = bottomElement;

        const timerElement = this.topElement.querySelector(".game-timer");
        if (!(timerElement instanceof HTMLDivElement)) {
            throw new Error("Game timer element not found");
        }

        this.timer = new Timer(timerElement, overlayElement ?? undefined);
        this.playersStats = new PlayersStats(
            this.bottomElement.querySelector(".game-player-stats"),
        );
    }
}
