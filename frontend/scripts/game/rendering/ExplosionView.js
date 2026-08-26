import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";

export class ExplosionView {
    constructor(position) {
        this.position = position;
        this.frames = this.getFrames();
        this.framesDelay = 100;
    }

    getFrames() {
        let frames = [];
        for (let index = 1; index < 11; index++) {
            const frame = new Image();
            frame.src = `/assets/explosion-v2/${index}.png`;
            frames.push(frame);
        }
        return frames;
    }

    applyAnimation(size) {
        console.log("animation started");

        this.element = document.createElement("img");
        this.element.style.width = `${size * 1.75}px`;
        this.element.style.height = `${size * 1.75}px`;
        this.element.className = "explosion";
        this.element.style.transform = `translate(${this.position.x + size / 2}px, ${this.position.y + size / 2}px) translate(-50%, -50%)`;
        for (let index = 0; index < this.frames.length; index++) {
            setTimeout(() => {
                this.element.src = this.frames[index].src;
            }, this.framesDelay * index);
        }
        setTimeout(
            () => {
                this.element.remove();
            },
            this.framesDelay * this.frames.length + 100,
        );
        return this.element;
    }
}
