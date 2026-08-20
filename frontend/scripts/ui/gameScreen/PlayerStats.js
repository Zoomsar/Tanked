export class PlayerStats {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;
    }

    setPlayer(player) {
        this.element.textContent = `P${player.position} - ${player.lives}`;
        this.element.hidden = false;
    }

    clear() {
        this.player = null;
    }
}
