export class GameMap {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;
    }

    renderPlayers(players, localPlayerId) {
        this.element.replaceChildren();

        for (const player of players) {
            const tank = document.createElement("div");

            tank.className = "tank";
            tank.dataset.playerId = player.id;
            tank.textContent = player.id === localPlayerId ? "You" : "T";

            tank.style.transform = `translate(${player.x}px, ${player.y}px)`;

            if (player.id === localPlayerId) {
                tank.classList.add("local-player");
            }

            this.element.append(tank);
        }
    }
}
