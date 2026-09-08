import { moveTank } from "../../../../shared/game/movement.js";
import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";
import { tankOverlap } from "../../../../shared/game/collision.js";

/** @typedef {import("../../../../shared/types.js").PlayerState} PlayerState */

/**
 * @param {{ player: PlayerState, players: PlayerState[], serverTime: number, walls: unknown[], }} params
 */
export function predictPlayerPosition({ player, players, serverTime, walls }) {
    let position = { x: player.x, y: player.y };
    let simulationTime = serverTime;
    const stepSeconds = GAME_CONSTANTS.SERVER.DELTA_TIME;
    const stepMs = GAME_CONSTANTS.SERVER.TICK_INTERVAL_MS;

    simulationTime += stepMs;

    const speedMultiplier =
        player.speedBoostUntil && simulationTime < player.speedBoostUntil
            ? GAME_CONSTANTS.POWER_UPS.TANK_SPEED_BOOST.SPEED_MULTIPLIER
            : 1;

    const predictedTank = moveTank(
        position,
        player.direction,
        stepSeconds,
        walls,
        speedMultiplier,
    );

    const predictedPosition = { x: predictedTank.x, y: predictedTank.y };

    const isBlocked = players.some((otherPlayer) => {
        if (otherPlayer.id === player.id || !otherPlayer.isAlive) {
            return false;
        }

        const otherPlayerPosition = { x: otherPlayer.x, y: otherPlayer.y };

        return tankOverlap(
            predictedPosition,
            otherPlayerPosition,
            GAME_CONSTANTS.TANK.WIDTH,
            GAME_CONSTANTS.TANK.HEIGHT,
        );
    });

    return isBlocked ? position : predictedPosition;
}
