export class Setting {
    constructor(name, props) {
        this.element = document.createElement("div");
        this.element.classList.add("setting");

        this.element.dataset.setting = this.toSettingId(name);

        this.props = props;
        this.defaultValue = props.defaultValue;
        this.value = props.value ?? this.defaultValue;
        this.savedValue = this.value;
    }
    toSettingId(name) {
        return name.trim().toLowerCase().replace(/\s+/g, "-");
    }

    setValue(value) {
        this.value = value;
        this.update();
        this.props.onChange?.(value);
    }
    update() {
        throw new Error("Setting.update() must be implemented");
    }

    saveValue() {
        this.savedValue = this.value;
    }

    toSavedValue() {
        this.setValue(this.savedValue);
    }

    resetValueToDefault() {
        this.setValue(this.defaultValue);
    }
}
