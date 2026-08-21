export class GameLoop {
    constructor() {
        this.updateHandlers = [];
        this.animationFrameId = null;
    }

    add(handler) {
        this.updateHandlers.push(handler);
    }

    start() {
        const loop = () => {
            this.updateHandlers.forEach((handler) => {
                handler.update();
            });

            this.animationFrameId = requestAnimationFrame(loop);
        };

        this.animationFrameId = requestAnimationFrame(loop);
    }

    stop() {
        cancelAnimationFrame(this.animationFrameId);
        this.animationFrameId = null;
    }
}
