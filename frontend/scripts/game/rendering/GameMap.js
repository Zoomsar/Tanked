import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";
import { TankView } from "./TankView.js";

export class GameMap {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;
        this.tanks = new Map();
        this.localPlayerId = null;
        this.socketClient = null;
        this.bullets = new Map();

        document.addEventListener("mousemove", (event) => {
            this.rotateLocalTurret(event);
        });

        document.addEventListener("mousedown", (event) => {
            if (event.button !== 0) return;
            const target = event.target;
            if (!(target instanceof Node)) return;

            if (!this.element.contains(target)) return;
            this.socketClient?.shootPlayer();
        });
    }

    bindSocket(socketClient) {
        this.socketClient = socketClient;
    }

    rotateLocalTurret(event) {
        const tankView = this.tanks.get(this.localPlayerId);

        if (!tankView) {
            return;
        }

        const rect = tankView.element.getBoundingClientRect();

        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const deltaX = event.clientX - centerX;
        const deltaY = event.clientY - centerY;

        const angleRad = Math.atan2(deltaY, deltaX);
        const angleDegree = angleRad * (180 / Math.PI);

        tankView.setTurretAngle(angleDegree - 90);
        this.socketClient?.aimPlayer(angleRad);
    }

    renderPlayers(players, localPlayerId) {
        this.localPlayerId = localPlayerId;
        const scale = this.element.clientWidth / GAME_CONSTANTS.WORLD.WIDTH;

        const activePlayerIds = new Set();

        for (const player of players) {
            activePlayerIds.add(player.id);

            let tankView = this.tanks.get(player.id);
            const turretAngleDegree =
                ((player.turretAngleRad ?? -Math.PI / 2) * 180) / Math.PI - 90;
            const isAlive = player.isAlive ?? true;

            if (!tankView) {
                tankView = new TankView(player.id);

                this.tanks.set(player.id, tankView);
                this.element.append(tankView.element);
            }

            tankView.setVisible(isAlive);

            tankView.element.style.width = `${GAME_CONSTANTS.TANK.WIDTH * scale}px`;
            tankView.element.style.height = `${GAME_CONSTANTS.TANK.HEIGHT * scale}px`;

            tankView.setPosition(player.x * scale, player.y * scale);
            tankView.setColor(
                player.id === localPlayerId ? "#63A889" : "#e05252",
            );
            tankView.setBodyAngle(player.bodyAngle);
            tankView.setTurretAngle(turretAngleDegree);
        }

        for (const [playerId, tankView] of this.tanks) {
            if (!activePlayerIds.has(playerId)) {
                tankView.remove();
                this.tanks.delete(playerId);
            }
        }
    }

    renderBullets(bullets) {
        const scale = this.element.clientWidth / GAME_CONSTANTS.WORLD.WIDTH;
        const activeBulletIds = new Set();

        for (const bullet of bullets) {
            activeBulletIds.add(bullet.id);

            let bulletElement = this.bullets.get(bullet.id);
            if (!bulletElement) {
                bulletElement = document.createElement("div");
                bulletElement.className = "bullet";
                this.element.append(bulletElement);
                this.bullets.set(bullet.id, bulletElement);
            }

            const size = GAME_CONSTANTS.BULLET.RADIUS * 2 * scale;
            bulletElement.style.width = `${size}px`;
            bulletElement.style.height = `${size}px`;
            bulletElement.style.transform = `translate(${bullet.x * scale}px, ${bullet.y * scale}px) translate(-50%, -50%)`;
        }

        for (const [id, bulletElement] of this.bullets) {
            if (!activeBulletIds.has(id)) {
                this.explodeBullet(bulletElement);
                this.bullets.delete(id);
            }
        }
    }

    explodeBullet(bulletElement) {
        // todo
    }
}
