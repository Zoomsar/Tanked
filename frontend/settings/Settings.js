import { DEFAULT_SETTINGS } from "./defaultSettings.js";

export class Settings {
    constructor() {
        this.values = {
            ...DEFAULT_SETTINGS,
        };
    }

    get(key) {
        return this.values[key];
    }

    set(key, value) {
        this.values[key] = value;
    }

    reset() {
        this.values = {
            ...DEFAULT_SETTINGS,
        };
    }
}
