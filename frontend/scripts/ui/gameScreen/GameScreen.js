import { GameHud } from "./GameHud.js";
import { GameMap } from "../../game/rendering/GameMap.js";
import { GameResultOverlay } from "./GameResultOverlay.js";
import { GameNotifications } from "./GameNotifications.js";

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
        const connectionOverlayElement = this.element.querySelector(
            ".connection-overlay",
        );
        const gameNotificationsElement = this.element.querySelector(
            ".game-system-messages",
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

        if (!(connectionOverlayElement instanceof HTMLDivElement)) {
            throw new Error("Connection overlay not found");
        }

        const connectionTitle =
            connectionOverlayElement.querySelector(".connection-title");
        const connectionMessage = connectionOverlayElement.querySelector(
            ".connection-message",
        );
        const connectionBackButton = connectionOverlayElement.querySelector(
            '[data-action="connection-back-to-menu"]',
        );

        if (
            !(connectionTitle instanceof HTMLHeadingElement) ||
            !(connectionMessage instanceof HTMLParagraphElement) ||
            !(connectionBackButton instanceof HTMLButtonElement)
        ) {
            throw new Error("Connection overlay elements not found");
        }

        if (!(gameNotificationsElement instanceof HTMLDivElement)) {
            throw new Error("Game notifications element not found");
        }
        this.gameHud = new GameHud(
            topHudElement,
            bottomHudElement,
            overlayElement instanceof HTMLDivElement ? overlayElement : null,
        );
        this.gameMap = new GameMap(gameMapElement);
        this.gameResultOverlay = new GameResultOverlay(resultOverlayElement);
        this.connectionOverlay = connectionOverlayElement;
        this.connectionTitle = connectionTitle;
        this.connectionMessage = connectionMessage;
        this.connectionBackCallback = null;

        connectionBackButton.addEventListener("click", () => {
            this.connectionBackCallback?.();
        });
        this.gameNotifications = new GameNotifications(
            gameNotificationsElement,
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

    showConnectionLost() {
        this.connectionTitle.textContent = "Connection lost";
        this.connectionMessage.textContent =
            "The connection to the game server was lost.";
        this.connectionOverlay.hidden = false;
    }

    showConnectionRestored() {
        this.connectionTitle.textContent = "Connection restored";
        this.connectionMessage.textContent =
            "Return to the main menu to start or join a game again.";
        this.connectionOverlay.hidden = false;
    }

    hideConnectionStatus() {
        this.connectionOverlay.hidden = true;
    }

    onConnectionBack(callback) {
        this.connectionBackCallback = callback;
    }

    onBackToMenu(callback) {
        this.gameResultOverlay.onBackToMenu(callback);
    }
}
