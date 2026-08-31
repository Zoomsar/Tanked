import { GAME_CONSTANTS } from "../constants/gameConstants.js";
import { wallOverlap } from "./collision.js";

export function moveTank(
    currentPosition,
    direction,
    deltaTime,
    walls = [],
    speedMultiplier = 1,
) {
    const worldWidth = GAME_CONSTANTS.WORLD.WIDTH;
    const worldHeight = GAME_CONSTANTS.WORLD.HEIGHT;

    const tankSpeed = GAME_CONSTANTS.TANK.SPEED * speedMultiplier;
    const tankWidth = GAME_CONSTANTS.TANK.WIDTH;
    const tankHeight = GAME_CONSTANTS.TANK.HEIGHT;

    const length = Math.hypot(direction.x, direction.y);

    if (length === 0) {
        return currentPosition;
    }

    const normalizedX = direction.x / length;
    const normalizedY = direction.y / length;

    let nextX = currentPosition.x + normalizedX * tankSpeed * deltaTime;
    let nextY = currentPosition.y + normalizedY * tankSpeed * deltaTime;

    nextX = clamp(nextX, 0, worldWidth - tankWidth);
    nextY = clamp(nextY, 0, worldHeight - tankHeight);

    for (const wall of walls) {
        const nextXTank = {
            x: nextX,
            y: currentPosition.y,
            width: tankWidth,
            height: tankHeight,
        };

        if (wallOverlap(nextXTank, wall)) {
            nextX = currentPosition.x;
        }

        const nextYTank = {
            x: currentPosition.x,
            y: nextY,
            width: tankWidth,
            height: tankHeight,
        };

        if (wallOverlap(nextYTank, wall)) {
            nextY = currentPosition.y;
        }
    }

    return {
        x: nextX,
        y: nextY,
    };
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
