import { PlayerStats } from "./PlayerStats.js";
import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";

export class PlayersStats {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;

        this.maxLives = GAME_CONSTANTS.PLAYERS.MAX_LIVES;
        this.players = [];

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
        const normalizedPlayers = players.map((player) => ({
            ...player,
            position:
                player.position ??
                (player.slot !== undefined ? player.slot + 1 : undefined),
            lives: player.lives ?? this.maxLives,
        }));

        const isTeamsGame = normalizedPlayers.some((player) => player.team);

        if (!isTeamsGame) {
            this.players = normalizedPlayers;
            this.render();
            return;
        }

        const teamColors = {
            red: "#e05252",
            blue: "#3498db",
        };

        this.players = ["red", "blue"]
            .map((team, index) => {
                const members = normalizedPlayers.filter(
                    (player) => player.team === team,
                );

                if (members.length === 0) {
                    return null;
                }

                return {
                    position: index + 1,
                    name: `${team[0].toUpperCase()}${team.slice(1)} Team`,
                    color: teamColors[team],
                    lives: members[0].lives,
                    maxLives: this.maxLives,
                };
            })
            .filter(Boolean);

        this.render();
    }

    setMaxLives(maxLives) {
        this.maxLives = maxLives;
        this.positions.forEach((position) => position.setMaxLives(maxLives));
        this.players.forEach((player) => {
            player.lives = player.lives ?? maxLives;
        });
        this.render();
    }

    render() {
        this.positions.forEach((position, index) => {
            const posNum = index + 1;
            const player = this.players.find(
                (player) => player.position === posNum,
            );

            if (player) {
                position.setPlayer(player);
            } else {
                position.clear();
            }
        });
    }
}
