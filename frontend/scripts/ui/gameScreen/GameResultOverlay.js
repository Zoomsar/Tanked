export class GameResultOverlay {
    /**
     * @param {HTMLDialogElement} element
     */
    constructor(element) {
        this.element = element;

        this.playerNameElement = /** @type {HTMLHeadingElement} */ (
            element.querySelector(".player-name")
        );

        this.killsElement = element.querySelector(".player-kills");
        this.deathElement = element.querySelector(".player-deaths");

        this.backToMenuButton = element.querySelector(
            `[data-actions="back-to-menu"]`,
        );
    }

    show() {
        this.element.showModal();
    }

    hide() {
        this.element.close();
    }

    applyWinner(name, color) {
        this.playerNameElement.textContent = "WINNER ".concat(
            name.toUpperCase(),
        );
        this.playerNameElement.style.color = color;
    }

    setKills(kills) {
        this.killsElement.textContent = String(kills);
    }

    setDeaths(deaths) {
        this.deathElement.textContent = String(deaths);
    }

    onBackToMenu(callback) {
        this.backToMenuButton.addEventListener("click", () => {
            callback();
        });
    }
}
