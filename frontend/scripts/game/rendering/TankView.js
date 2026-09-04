export class TankView {
    constructor(playerId) {
        this.isAlive = null;
        this.element = document.createElement("div");
        this.element.className = "tank";
        this.element.dataset.playerId = playerId;

        this.visual = document.createElement("div");
        this.visual.className = "tank-visual";

        this.body = document.createElement("img");
        this.body.className = "tank-body";
        this.body.src = "/assets/tank/tank-body.png";

        this.bodyColor = document.createElement("div");
        this.bodyColor.className = "tank-body-color";

        this.turret = document.createElement("img");
        this.turret.className = "tank-turret";
        this.turret.src = "/assets/tank/tank-turret.png";

        this.turretColor = document.createElement("div");
        this.turretColor.className = "tank-turret-color";

        this.visual.append(
            this.body,
            this.bodyColor,
            this.turret,
            this.turretColor,
        );
        this.position = {
            x: 0,
            y: 0,
        };

        this.cooldown = 0;
        this.cooldownProgress = 100;
        this.cooldownBar = document.createElement("div");
        this.cooldownBar.classList.add("cooldown-bar");
        this.cooldownBar.style.setProperty(
            "--progress",
            `${this.cooldownProgress}%`,
        );
        this.cooldownBar.hidden = this.cooldownProgress >= 100;
        this.cooldownBar.addEventListener("animationend", () => {
            this.cooldownBar.classList.remove("cooldown-bar-alert");
        });
        this.cooldownAnimationId = null;

        this.explosion = document.createElement("div");
        this.explosion.className = "tank-explosion";

        this.element.append(this.visual, this.explosion, this.cooldownBar);
    }

    setPosition(x, y) {
        this.element.style.transform = `translate(${x}px, ${y}px)`;
        this.position = {
            x,
            y,
        };
    }

    setColor(color) {
        this.element.style.setProperty("--tank-color", color);
    }

    setTurretAngle(angle) {
        this.element.style.setProperty("--turret-angle", `${angle}deg`);
    }

    setBodyAngle(angle) {
        this.element.style.setProperty("--body-angle", `${angle}deg`);
    }

    setProtected(isProtected) {
        this.element.style.opacity = isProtected ? "0.5" : "1";
    }

    setVisible(isVisible) {
        this.element.hidden = !isVisible;
    }

    startCooldown(cooldownInMs) {
        if (this.cooldownAnimationId !== null) {
            cancelAnimationFrame(this.cooldownAnimationId);
        }

        this.cooldownBar.classList.remove("cooldown-bar-alert");

        const startedAt = performance.now();

        this.cooldownBar.hidden = false;
        this.cooldownBar.style.setProperty("--progress", "0%");

        const updateProgress = (currentTime) => {
            const elapsed = currentTime - startedAt;

            const progress = Math.min((elapsed / cooldownInMs) * 100, 100);

            this.cooldownBar.style.setProperty("--progress", `${progress}%`);

            if (progress < 100) {
                this.cooldownAnimationId =
                    requestAnimationFrame(updateProgress);
            } else {
                this.cooldownBar.hidden = true;
                this.cooldownAnimationId = null;
            }
        };

        this.cooldownAnimationId = requestAnimationFrame(updateProgress);
    }

    isCooldownActive() {
        return this.cooldownAnimationId !== null;
    }

    flashCooldown() {
        this.cooldownBar.classList.remove("cooldown-bar-alert");

        void this.cooldownBar.offsetWidth;

        this.cooldownBar.classList.add("cooldown-bar-alert");
    }

    remove() {
        this.element.remove();
    }
}
