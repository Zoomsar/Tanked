import { PlayerStats } from "./PlayerStats.js";

export class PlayersStats {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;

        this.players = []

        this.positions = [
            new PlayerStats(
                element.querySelector('[data-player-position="1"]'),
            ),
            new PlayerStats(
                element.querySelector('[data-player-position="2"]'),
            ),
            new PlayerStats(
                element.querySelector('[data-player-position="3"]'),
            ),
            new PlayerStats(
                element.querySelector('[data-player-position="4"]'),
            ),
        ];
    }

    setPlayers(players) {
        this.players = players;
        this.render();
    }

    render() {
        // Implementation for rendering player stats
    }
}
