import { GameHud } from "./GameHud.js";
import { GameMap } from "../../game/rendering/GameMap.js";
import { GameResultOverlay } from "./GameResultOverlay.js";

export class GameScreen {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;

        const overlayElement = this.element.querySelector(".countdown-overlay");

        this.gameHud = new GameHud(
            this.element.querySelector(".game-hud-top"),
            this.element.querySelector(".game-hud-bottom"),
            overlayElement instanceof HTMLDivElement ? overlayElement : null,
        );
        this.gameMap = new GameMap(this.element.querySelector(".game-map"));

        this.gameResultOverlay = new GameResultOverlay(
            this.element.querySelector(".game-result-overlay"),
        );
    }

    show() {
        this.element.hidden = false;
    }

    hide() {
        this.element.hidden = true;
    }

    startTimer(durationInSeconds) {
        this.gameHud.timer.startCountdown(durationInSeconds);
    }

    showResult() {
        this.gameResultOverlay.show();
    }

    hideResult() {
        this.gameResultOverlay.hide();
    }

    onBackToMenu(callback) {
        this.gameResultOverlay.onBackToMenu(callback);
    }
}
