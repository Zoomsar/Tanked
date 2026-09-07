export class GameResultOverlay {
    /**
     * @param {HTMLDialogElement} element
     */
    constructor(element) {
        this.element = element;

        const playerNameElement = element.querySelector(".player-name");
        const killsElement = element.querySelector(".player-kills");
        const deathsElement = element.querySelector(".player-deaths");
        const backToMenuButton = element.querySelector(
            `[data-action="back-to-menu"]`,
        );
        const statsElement = element.querySelector(".game-result-stats");

        if (!(playerNameElement instanceof HTMLHeadingElement)) {
            throw new Error("Winner name element not found");
        }

        if (!(killsElement instanceof HTMLElement)) {
            throw new Error("Winner kills element not found");
        }

        if (!(deathsElement instanceof HTMLElement)) {
            throw new Error("Winner deaths element not found");
        }

        if (!(backToMenuButton instanceof HTMLButtonElement)) {
            throw new Error("Back to menu button not found");
        }

        if (!(statsElement instanceof HTMLDivElement)) {
            throw new Error("Game result stats element not found");
        }

        this.playerNameElement = playerNameElement;
        this.killsElement = killsElement;
        this.deathElement = deathsElement;
        this.backToMenuButton = backToMenuButton;
        this.statsElement = statsElement;

        document.addEventListener(
            "keydown",
            (event) => {
                if (event.key !== "Escape" || !this.element.open) {
                    return;
                }

                event.preventDefault();
                event.stopImmediatePropagation();
            },
            true,
        );
        
        this.element.addEventListener("cancel", (event) => {
            event.preventDefault();
        });
    }

    show() {
        this.element.showModal();
    }

    hide() {
        this.element.close();
    }

    applyWinner(name, color, isDraw = false, isTeamGame = false) {
        this.statsElement.hidden = isDraw || isTeamGame;

        if (isDraw) {
            this.playerNameElement.textContent = "Draw!";
            return;
        }

        this.playerNameElement.textContent = "WINNER: ".concat(
            name.toUpperCase(),
        );
        this.playerNameElement.style.color = color;
    }

    /** @param {number | string} kills */
    setKills(kills) {
        this.killsElement.textContent = String(kills);
    }

    /** @param {number | string} deaths */
    setDeaths(deaths) {
        this.deathElement.textContent = String(deaths);
    }

    /** @param {() => void} callback */
    onBackToMenu(callback) {
        this.backToMenuButton.addEventListener("click", callback);
    }
}
