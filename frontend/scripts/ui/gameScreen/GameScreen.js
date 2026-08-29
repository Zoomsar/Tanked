import { GameHud } from "./GameHud.js";
import { GameMap } from "../../game/rendering/GameMap.js";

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
}
