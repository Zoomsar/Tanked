import { GAME_CONSTANTS } from "../constants/gameConstants.js";
import { wallOverlap } from "./collision.js";

export function moveTank(currentPosition, direction, deltaTime) {
    const worldWidth = GAME_CONSTANTS.WORLD.WIDTH;
    const worldHeight = GAME_CONSTANTS.WORLD.HEIGHT;

    const tankSpeed = GAME_CONSTANTS.TANK.SPEED;
    const tankWidth = GAME_CONSTANTS.TANK.WIDTH;
    const tankHeight = GAME_CONSTANTS.TANK.HEIGHT;

    const length = Math.hypot(direction.x, direction.y);

    if (length === 0) {
        return currentPosition;
    }

    const normalizedX = direction.x / length;
    const normalizedY = direction.y / length;

    let newXCoord = currentPosition.x + normalizedX * tankSpeed * deltaTime;
    let newYCoord = currentPosition.y + normalizedY * tankSpeed * deltaTime;

    // Clamp tank position within world boundaries
    const actualXCoord = clamp(newXCoord, 0, worldWidth - tankWidth);
    const actualYCoord = clamp(newYCoord, 0, worldHeight - tankHeight);

    for (const wall of GAME_CONSTANTS.WALLS) {
        const nextXTank = {
            x: newXCoord,
            y: currentPosition.y,
            width: tankWidth,
            height: tankHeight,
        };

        if (wallOverlap(nextXTank, wall)) {
            newXCoord = currentPosition.x;
        }

        const nextYTank = {
            x: currentPosition.x,
            y: newYCoord,
            width: tankWidth,
            height: tankHeight,
        };

        if (wallOverlap(nextYTank, wall)) {
            newYCoord = currentPosition.y;
        }
    }

    return {
        x: actualXCoord,
        y: actualYCoord,
    };
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
