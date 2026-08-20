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

        this.timer = new Timer(this.topElement.querySelector(".game-timer"));
        this.playersStats = new PlayersStats(
            this.bottomElement.querySelector(".game-player-stats"),
        );
    }
}
