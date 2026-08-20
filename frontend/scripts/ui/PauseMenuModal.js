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
    }

    show() {
        this.element.showModal();
    }

    hide() {
        this.element.close();
    }

    onResume(callback) {
        this.resumeButton.addEventListener("click", callback);
    }

    onOpenSettings(callback) {
        this.settingsButton.addEventListener("click", callback);
    }

    onLeaveGame(callback) {
        this.leaveGameButton.addEventListener("click", callback);
    }
}
