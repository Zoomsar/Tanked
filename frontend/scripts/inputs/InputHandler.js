export class InputHandler {
    constructor() {
        this.pressedKeys = new Set();

        document.addEventListener("keydown", (event) => {
            this.pressedKeys.add(event.key.toLowerCase());
        });

        document.addEventListener("keyup", (event) => {
            this.pressedKeys.delete(event.key.toLowerCase());
        });

        window.addEventListener("blur", () => {
            this.pressedKeys.clear();
        });

        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "hidden") {
                this.pressedKeys.clear();
            }
        });
    }

    getDirection() {
        let x = 0;
        let y = 0;

        if (this.pressedKeys.has("d") || this.pressedKeys.has("arrowright")) {
            x += 1;
        }

        if (this.pressedKeys.has("a") || this.pressedKeys.has("arrowleft")) {
            x -= 1;
        }

        if (this.pressedKeys.has("s") || this.pressedKeys.has("arrowdown")) {
            y += 1;
        }

        if (this.pressedKeys.has("w") || this.pressedKeys.has("arrowup")) {
            y -= 1;
        }

        return { x, y };
    }
}
