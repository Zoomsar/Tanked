export class BulletView {
    constructor(bulletId) {
        this.element = document.createElement("img");
        this.element.className = "bullet";
        this.element.src = "/assets/bullet/bullet.png";
        this.element.alt = "";
        this.element.draggable = false;
        this.element.dataset.bulletId = bulletId;

        this.x = 0;
        this.y = 0;
        this.size = 0;
    }

    setPosition(x, y) {
        this.element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(var(--bullet-angle, 0deg))`;
        this.x = x;
        this.y = y;
    }

    setSize(size) {
        this.element.style.width = `${size * (182 / 97)}px`;
        this.element.style.height = `${size}px`;
        this.size = size;
    }

    setDirection(vx, vy) {
        if (vx === 0 && vy === 0) {
            return;
        }

        const angle = Math.atan2(vy, vx) * (180 / Math.PI);
        this.element.style.setProperty("--bullet-angle", `${angle}deg`);
    }

    remove() {
        this.element.remove();
    }
}
