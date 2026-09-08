/** @typedef {import("../../../../shared/types.js").GameSnapshot} GameSnapshot */

import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";
import { predictBullets } from "./predictBullets.js";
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

    const updatedBullets = predictBullets({ bullets, walls });

    return {
        ...predictedSnapshot,
        players: updatedPlayers,
        bullets: updatedBullets,
        tick: snapshot.tick + 1,
        serverTime:
            snapshot.serverTime + GAME_CONSTANTS.SERVER.TICK_INTERVAL_MS,
    };
}
