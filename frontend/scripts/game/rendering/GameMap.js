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

        document.addEventListener("mousemove", (event) => {
            this.rotateLocalTurret(event);
        });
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

        const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);

        tankView.setTurretAngle(angle - 90);
    }

    renderPlayers(players, localPlayerId) {
        this.localPlayerId = localPlayerId;
        const scale = this.element.clientWidth / GAME_CONSTANTS.WORLD.WIDTH;

        const activePlayerIds = new Set();

        for (const player of players) {
            activePlayerIds.add(player.id);

            let tankView = this.tanks.get(player.id);

            if (!tankView) {
                tankView = new TankView(player.id);

                this.tanks.set(player.id, tankView);
                this.element.append(tankView.element);
            }

            tankView.element.style.width = `${GAME_CONSTANTS.TANK.WIDTH * scale}px`;

            tankView.element.style.height = `${GAME_CONSTANTS.TANK.HEIGHT * scale}px`;

            tankView.setPosition(player.x * scale, player.y * scale);

            tankView.setColor(
                player.id === localPlayerId ? "#63A889" : "#e05252",
            );

            tankView.setBodyAngle(player.bodyAngle);
        }

        for (const [playerId, tankView] of this.tanks) {
            if (!activePlayerIds.has(playerId)) {
                tankView.remove();
                this.tanks.delete(playerId);
            }
        }
    }
}
