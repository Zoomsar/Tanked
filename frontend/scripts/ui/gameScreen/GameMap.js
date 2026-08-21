import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";

export class GameMap {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;
    }

    renderPlayers(players, localPlayerId) {
        this.element.replaceChildren();

        const scale = this.element.clientWidth / GAME_CONSTANTS.WORLD.WIDTH;

        for (const player of players) {
            const tank = document.createElement("div");

            tank.className = "tank";
            tank.dataset.playerId = player.id;
            tank.textContent = player.id === localPlayerId ? "You" : "T";

            tank.style.width = `${GAME_CONSTANTS.TANK.WIDTH * scale}px`;

            tank.style.height = `${GAME_CONSTANTS.TANK.HEIGHT * scale}px`;

            tank.style.fontSize = `${GAME_CONSTANTS.TANK.WIDTH * scale * 0.3}px`;

            tank.style.transform = `translate(${player.x * scale}px, ${player.y * scale}px)`;

            this.element.append(tank);
        }
    }
}
