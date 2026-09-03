import { SettingToggle } from "./SettingToggle.js";
import { SettingSlider } from "./SettingSlider.js";
import { SettingSelect } from "./SettingSelect.js";

export function setupSettings(
    settingsModal,
    soundEffects,
    fpsCounter,
    pingCounter,
) {
    settingsModal.addSetting(
        new SettingToggle("Show FPS", {
            firstValue: false,
            secondValue: true,
            defaultValue: false,
            onChange: (shouldShowFps) => {
                fpsCounter.hidden = !shouldShowFps;
                pingCounter.hidden = !shouldShowFps;
            },
        }),
    );

    settingsModal.addSetting(
        new SettingSlider("Master volume", {
            minValue: 0,
            maxValue: 100,
            defaultValue: 80,
            isPercentage: true,
            onChange: (value) => soundEffects.setMasterVolume(value / 100),
        }),
    );
}
