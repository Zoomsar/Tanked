export class PlayerStats {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;
    }

    setPlayer(player) {
        this.player = player;
    }

    clear() {
        this.player = null;
    }
}
