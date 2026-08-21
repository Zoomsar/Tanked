import { GAME_CONSTANTS } from "../constants/gameConstants.js";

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

    const newXCoord = currentPosition.x + normalizedX * tankSpeed * deltaTime;

    const newYCoord = currentPosition.y + normalizedY * tankSpeed * deltaTime;

    // Clamp tank position within world boundaries
    const actualXCoord = clamp(newXCoord, 0, worldWidth - tankWidth);

    const actualYCoord = clamp(newYCoord, 0, worldHeight - tankHeight);

    return {
        x: actualXCoord,
        y: actualYCoord,
    };
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
