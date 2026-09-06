import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";

export class ExplosionView {
    constructor(position) {
        this.position = position;
        this.frames = this.getFrames();
        this.framesDelay = 100;
    }

    getFrames() {
        let frames = [];
        for (let index = 1; index < 9; index++) {
            const frame = new Image();
            frame.src = `/assets/explosion/${index}.png`;
            frames.push(frame);
        }
        return frames;
    }

    applyAnimation(size) {
        this.element = document.createElement("img");

        this.element.style.width = `${size * 1.75}px`;
        this.element.style.height = `${size * 1.75}px`;
        
        this.element.className = "explosion";
        this.element.style.transform = `translate(${this.position.x}px, ${this.position.y}px) translate(-50%, -50%)`;
        
        let frameIndex = 0;
        let previousTime = 0;
        const frameDuration = 100;

        const animate = (currentTime) => {
            if (!previousTime) {
                previousTime = currentTime;
            }

            if (currentTime - previousTime >= frameDuration) {
                frameIndex += 1;
                previousTime = currentTime;
            }

            if (frameIndex >= this.frames.length) {
                this.element.remove();
                return;
            }

            this.element.src = this.frames[frameIndex].src;
            this.animationId = requestAnimationFrame(animate);
        };

        this.animationId = requestAnimationFrame(animate);

        return this.element;
    }
}
