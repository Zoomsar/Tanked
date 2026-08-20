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
            { id: 1, position: 1, lives: 3 },
            { id: 2, position: 2, lives: 4 },
            { id: 3, position: 3, lives: 1 },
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

        this.render();
    }

    setPlayers(players) {
        this.players = players;
        this.render();
    }

    render() {
        this.positions.forEach((position, index) => {
            const player = this.players[index];

            if (player) {
                position.setPlayer(player);
            } else {
                position.clear();
            }
        });
    }
}
