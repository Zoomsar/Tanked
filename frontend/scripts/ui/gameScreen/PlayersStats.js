import { PlayerStats } from "./PlayerStats.js";

export class PlayersStats {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;

        this.players = [];

        // Placeholder
        this.players = [
            { id: 1, position: 1, lives: 5 },
            { id: 2, position: 2, lives: 5 },
            { id: 3, position: 3, lives: 5 },
            { id: 4, position: 4, lives: 5 },
        ];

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
