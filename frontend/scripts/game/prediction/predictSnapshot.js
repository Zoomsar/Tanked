/** @typedef {import("../../../../shared/types.js").GameSnapshot} GameSnapshot */

import { predictPlayerPosition } from "./predictPlayerPosition.js";

/**
 * @param {Object} options
 * @param {GameSnapshot} options.snapshot
 * @param {Array<{x: number, y: number, width: number, height: number}>} options.walls
 * @returns {GameSnapshot}
 */
export function predictedSnapshot({ snapshot, walls }) {
    const predictedSnapshot = {
        ...snapshot,
        players: snapshot.players.map((player) => ({ ...player })),
        bullets: snapshot.bullets.map((bullet) => ({ ...bullet })),
    };

    const players = snapshot.players;
    const bullets = snapshot.bullets;

    const updatedPlayers = predictedSnapshot.players.map((player) => {
        if (!player.isAlive) {
            return player;
        }
        const predictedPlayerPosition = predictPlayerPosition({
            player,
            players,
            serverTime: snapshot.serverTime,
            walls,
        });

        return { ...player, ...predictedPlayerPosition };
    });

    return predictedSnapshot;
}
