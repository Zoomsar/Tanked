import { Setting } from "./Setting.js";

export class SettingToggle extends Setting {
    constructor(name, props) {
        const defaultValue = props.defaultValue ?? props.firstValue;

        super(name, {
            ...props,
            defaultValue,
        });

        this.firstValue = props.firstValue;
        this.secondValue = props.secondValue;

        this.element.innerHTML = `
            <div class="setting-wrapper">
                <h3 class="setting-name">${name}</h3>
                <label class="switch">
                    <input type="checkbox">
                    <span class="slider"></span>
                </label>
            </div>
        `;

        this.input = this.element.querySelector("input");

        this.input.addEventListener("change", () => {
            this.setValue(
                this.input.checked ? this.secondValue : this.firstValue,
            );
        });

        this.update();
    }

    update() {
        this.input.checked = this.value === this.secondValue;
    }
}
