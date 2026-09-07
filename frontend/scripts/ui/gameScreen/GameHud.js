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

        this.timerElement = this.topElement.querySelector(".game-timer");
        if (!(this.timerElement instanceof HTMLDivElement)) {
            throw new Error("Game timer element not found");
        }

        this.pauseIndicator = this.topElement.querySelector(".pause-indicator");
        if (!(this.pauseIndicator instanceof HTMLSpanElement)) {
            throw new Error("Pause indicator nou found");
        }

        this.timer = new Timer(this.timerElement, overlayElement ?? undefined);
        this.playersStats = new PlayersStats(
            this.bottomElement.querySelector(".game-player-stats"),
        );
    }

    applyPauseState({ isPaused }) {
        this.timerElement.hidden = isPaused;
        this.pauseIndicator.hidden = !isPaused;
    }
}
