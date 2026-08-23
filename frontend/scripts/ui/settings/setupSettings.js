import { SettingToggle } from "./SettingToggle.js";
import { SettingSlider } from "./SettingSlider.js";
import { SettingSelect } from "./SettingSelect.js";

export function setupSettings(settingsModal) {
    settingsModal.addSetting(
        new SettingToggle("Show FPS", {
            firstValue: false,
            secondValue: true,
            defaultValue: false,
        }),
    );

    settingsModal.addSetting(
        new SettingSlider("Master volume", {
            minValue: 0,
            maxValue: 100,
            defaultValue: 80,
            isPercentage: true,
        }),
    );

    settingsModal.addSetting(
        new SettingSelect("Game mode", {
            options: [
                { value: "ffa", label: "Free for all" },
                { value: "teams", label: "Teams" },
            ],
            defaultValue: "ffa",
        }),
    );
}
