import { GameHud } from "./GameHud.js";
import { GameMap } from "../../game/rendering/GameMap.js";
import { GameResultOverlay } from "./GameResultOverlay.js";

export class GameScreen {
    /**
     * @param {HTMLElement} element
     */
    constructor(element) {
        this.element = element;

        const overlayElement = this.element.querySelector(".countdown-overlay");
        const topHudElement = this.element.querySelector(".game-hud-top");
        const bottomHudElement = this.element.querySelector(".game-hud-bottom");
        const gameMapElement = this.element.querySelector(".game-map");
        const resultOverlayElement = this.element.querySelector(
            ".game-result-overlay",
        );

        if (!(topHudElement instanceof HTMLDivElement)) {
            throw new Error("Top game HUD not found");
        }

        if (!(bottomHudElement instanceof HTMLDivElement)) {
            throw new Error("Bottom game HUD not found");
        }

        if (!(gameMapElement instanceof HTMLDivElement)) {
            throw new Error("Game map not found");
        }

        if (!(resultOverlayElement instanceof HTMLDialogElement)) {
            throw new Error("Game result overlay not found");
        }

        this.gameHud = new GameHud(
            topHudElement,
            bottomHudElement,
            overlayElement instanceof HTMLDivElement ? overlayElement : null,
        );
        this.gameMap = new GameMap(gameMapElement);
        this.gameResultOverlay = new GameResultOverlay(resultOverlayElement);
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

    /**
     * @param {{name: string | null, color: string | null, kills?: number | null, deaths?: number | null, isDraw?: boolean, isTeamGame?: boolean}} result
     */
    showResult(result) {
        this.gameResultOverlay.applyWinner(
            result.name,
            result.color,
            result.isDraw,
            result.isTeamGame,
        );
        this.gameResultOverlay.setKills(result.kills ?? "");
        this.gameResultOverlay.setDeaths(result.deaths ?? "");
        this.gameResultOverlay.show();
    }

    hideResult() {
        this.gameResultOverlay.hide();
    }

    onBackToMenu(callback) {
        this.gameResultOverlay.onBackToMenu(callback);
    }
}
