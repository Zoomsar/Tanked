import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";
import { TankView } from "./TankView.js";

export class GameMap {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;
        this.tanks = new Map();
    }

    renderPlayers(players, localPlayerId) {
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
        }

        for (const [playerId, tankView] of this.tanks) {
            if (!activePlayerIds.has(playerId)) {
                tankView.remove();
                this.tanks.delete(playerId);
            }
        }
    }
}
