export class PlayersStats {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;

        this.players = []
    }

    setPlayers(players) {
        this.players = players;
        this.render();
    }

    render() {
        // Implementation for rendering player stats
    }

    addPlayer(player) {
        this.players.push(player);
        this.render();
    }

    removePlayer(playerId) {
        this.players = this.players.filter(player => player.id !== playerId);
        this.render();
    }
}
