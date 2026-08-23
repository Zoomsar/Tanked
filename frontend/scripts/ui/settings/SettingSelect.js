import { Setting } from "./Setting.js";

export class SettingSelect extends Setting {
    constructor(name, props) {
        const options = props.options ?? [];
        const defaultValue = props.defaultValue ?? options[0]?.value;

        super(name, {
            ...props,
            defaultValue,
            options,
        });

        this.element.innerHTML = `
            <div class="setting-wrapper">
                <h3 class="setting-name">${name}</h3>
                <select class="select">
                </select>
            </div>
        `;

        this.select = this.element.querySelector(".select");

        if (!(this.select instanceof HTMLSelectElement)) {
            throw new Error("Can't find select object");
        }

        options.forEach((option) => {
            const optionElement = document.createElement("option");

            optionElement.value = option.value;
            optionElement.textContent = option.label;

            this.select.appendChild(optionElement);
        });

        this.select.addEventListener("change", () => {
            this.setValue(this.select.value);
        });

        this.update();
    }

    update() {
        this.select.value = String(this.value);
    }
}
