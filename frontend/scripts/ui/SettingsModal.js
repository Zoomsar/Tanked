export class SettingsModal {
    /**
     * @param {HTMLDialogElement} element
     */
    constructor(element) {
        this.element = element;

        this.content = element.querySelector(".settings-content");

        this.saveButton = element.querySelector(
            `[data-action="save-settings"]`,
        );
        this.discardButton = element.querySelector(
            `[data-action="discard-settings"]`,
        );
        this.resetButton = element.querySelector(
            `[data-action="reset-settings"]`,
        );
        this.closeButton = element.querySelector(
            `[data-action="close-settings"]`,
        );

        this.settings = [];

        this.element.addEventListener("cancel", (event) => {
            event.preventDefault();

            this.restoreSavedValues();
            this.hide();
        });

        this.closeButton.addEventListener("click", () => {
            this.restoreSavedValues();
            this.hide();
        });

        this.saveButton.addEventListener("click", () => {
            this.saveValues();
            this.hide();
        });

        this.discardButton.addEventListener("click", () => {
            this.restoreSavedValues();
        });

        this.resetButton.addEventListener("click", () => {
            this.resetValues();
        });
    }

    show() {
        this.element.showModal();
    }

    hide() {
        this.element.close();
    }

    addSetting(setting) {
        this.settings.push(setting);
        this.content.appendChild(setting.element);
    }

    saveValues() {
        this.settings.forEach((setting) => {
            setting.saveValue();
        });
    }

    restoreSavedValues() {
        this.settings.forEach((setting) => {
            setting.toSavedValue();
        });
    }

    resetValues() {
        this.settings.forEach((setting) => {
            setting.resetValueToDefault();
        });
    }
}
