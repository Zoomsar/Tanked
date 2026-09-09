/** @typedef {import("../../../../shared/types.js").GameSnapshot} GameSnapshot */
/** @typedef {import("../../../../shared/types.js").Wall} Wall */

import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";
import { predictBullets } from "./predictBullets.js";
import { predictPlayerPosition } from "./predictPlayerPosition.js";

/**
 * @param {Object} options
 * @param {GameSnapshot} options.snapshot
 * @param {Wall[]} options.walls
 * @param {string} options.localPlayerId
 * @param {{x: number, y: number}} options.localDirection
 * @returns {GameSnapshot}
 */
export function predictSnapshot({
    snapshot,
    walls,
    localPlayerId,
    localDirection,
}) {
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

        const playerToPredict =
            player.id === localPlayerId
                ? { ...player, direction: { ...localDirection } }
                : player;

        const predictedPlayerPosition = predictPlayerPosition({
            player: playerToPredict,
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
