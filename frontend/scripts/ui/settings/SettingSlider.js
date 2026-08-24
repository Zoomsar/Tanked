import { Setting } from "./Setting.js";

export class SettingSlider extends Setting {
    constructor(name, props) {
        const defaultValue = props.defaultValue ?? props.minValue;

        super(name, {
            ...props,
            defaultValue,
        });

        this.minValue = props.minValue;
        this.maxValue = props.maxValue;

        this.isPercentage = props.isPercentage ?? false;

        this.element.innerHTML = `
            <div class="setting-wrapper">
                <h3 class="setting-name">${name}</h3>
                <div class="slider-container">
                    <input type="range" min=${this.minValue} max=${this.maxValue} class="slider">
                    <span class="slider-value"></span>
                </div>
            </div>
        `;

        this.slider = this.element.querySelector("input");
        this.valueElement = this.element.querySelector(".slider-value");

        this.slider.addEventListener("input", () => {
            this.setValue(Number(this.slider.value));
        });

        this.update();
    }

    update() {
        this.slider.value = String(this.value);
        this.valueElement.textContent = `${this.value}${this.isPercentage ? "%" : ""}`;
    }
}
