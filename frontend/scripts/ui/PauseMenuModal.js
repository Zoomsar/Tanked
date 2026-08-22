export class PauseMenuModal {
    /**
     * @param {HTMLDialogElement} element
     */
    constructor(element) {
        this.element = element;

        this.resumeButton = element.querySelector(`[data-action="resume"]`);
        this.settingsButton = element.querySelector(
            `[data-action="open-settings"]`,
        );
        this.leaveGameButton = element.querySelector(
            `[data-action="leave-game"]`,
        );

        if (
            !(this.resumeButton instanceof HTMLButtonElement) ||
            !(this.settingsButton instanceof HTMLButtonElement) ||
            !(this.leaveGameButton instanceof HTMLButtonElement)
        ) {
            throw new Error("Pause menu elements not found");
        }

        this.resumeButton.addEventListener("click", () => {
            this.hide();
        });

        this.element.addEventListener("cancel", (event) => {
            event.preventDefault();
            this.hide();
        });
    }

    show() {
        this.element.showModal();
    }

    hide() {
        this.element.close();
    }

    isOpen() {
        return this.element.open;
    }

    toggle() {
        this.isOpen() ? this.hide() : this.show();
    }

    enableEscapeToggle() {
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                this.toggle();
            }
        });
    }

    onOpenSettings(callback) {
        this.settingsButton.addEventListener("click", callback);
    }

    onLeaveGame(callback) {
        this.leaveGameButton.addEventListener("click", callback);
    }
}
