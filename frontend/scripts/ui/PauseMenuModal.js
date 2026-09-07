export class PauseMenuModal {
    /**
     * @param {HTMLDialogElement} element
     */
    constructor(element) {
        this.element = element;
        this.canBeOpened = false;

        this.pauseHeader = element.querySelector(".pause-title");
        if (!(this.pauseHeader instanceof HTMLHeadingElement)) {
            throw new Error("Pause header not found");
        }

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

        this.hostActionButton = null;
        this.hostPauseCallback = null;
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
        if (!this.canBeOpened) {
            return;
        }
        this.isOpen() ? this.hide() : this.show();
    }

    enableEscapeToggle() {
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                if (!this.canBeOpened) {
                    return;
                }
                event.preventDefault();
                this.toggle();
            }
        });
    }

    onOpenSettings(callback) {
        this.settingsButton.addEventListener("click", callback);
    }

    startGame({ isHost }) {
        this.canBeOpened = true;

        if (!isHost || this.hostActionButton) {
            return;
        }

        this.hostActionButton = document.createElement("button");
        this.hostActionButton.type = "button";
        this.hostActionButton.className = "pause-pause-game";
        this.hostActionButton.textContent = "Pause game";

        this.hostActionButton.addEventListener("click", () => {
            this.hostPauseCallback?.();
        });

        this.element.insertBefore(this.hostActionButton, this.resumeButton);
    }

    endGame() {
        this.canBeOpened = false;
        this.hide();

        this.hostActionButton?.remove();
        this.applyPauseState({ isPaused: false });
        this.hostActionButton = null;
    }

    onHostPause(callback) {
        this.hostPauseCallback = callback;
    }

    applyPauseState({ isPaused }) {
        this.pauseHeader.hidden = !isPaused;
    }

    disableHostPause() {
        if (this.hostActionButton) {
            this.hostActionButton.disabled = true;
        }
    }

    onLeaveGame(callback) {
        this.leaveGameButton.addEventListener("click", () => {
            this.endGame();
            callback();
        });
    }
}
