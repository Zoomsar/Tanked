export class InputHandler {
    constructor() {
        this.pressedKeys = new Set();

        document.addEventListener("keydown", (event) => {
            this.pressedKeys.add(event.code);
        });

        document.addEventListener("keyup", (event) => {
            this.pressedKeys.delete(event.code);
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

        if (
            this.pressedKeys.has("KeyD") ||
            this.pressedKeys.has("ArrowRight")
        ) {
            x += 1;
        }

        if (this.pressedKeys.has("KeyA") || this.pressedKeys.has("ArrowLeft")) {
            x -= 1;
        }

        if (this.pressedKeys.has("KeyS") || this.pressedKeys.has("ArrowDown")) {
            y += 1;
        }

        if (this.pressedKeys.has("KeyW") || this.pressedKeys.has("ArrowUp")) {
            y -= 1;
        }

        return { x, y };
    }
}
