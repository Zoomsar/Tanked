import { GAME_CONSTANTS } from "../constants/gameConstants.js";

export function tankOverlap(tank1, tank2, width, height) {
    return (
        tank1.x < tank2.x + width &&
        tank1.x + width > tank2.x &&
        tank1.y < tank2.y + height &&
        tank1.y + height > tank2.y
    );
}

export function wallOverlap(tank, wall) {
    return (
        tank.x < wall.x + wall.width &&
        tank.x + tank.width > wall.x &&
        tank.y < wall.y + wall.height &&
        tank.y + tank.height > wall.y
    );
}

export function bulletHitsTank(bullet, tank) {
    const tankLeft = tank.x;
    const tankTop = tank.y;
    const tankRight = tank.x + GAME_CONSTANTS.TANK.WIDTH;
    const tankBottom = tank.y + GAME_CONSTANTS.TANK.HEIGHT;
    const closestX = Math.max(tankLeft, Math.min(bullet.x, tankRight));
    const closestY = Math.max(tankTop, Math.min(bullet.y, tankBottom));

    const dx = bullet.x - closestX;
    const dy = bullet.y - closestY;

    return (
        dx * dx + dy * dy <=
        GAME_CONSTANTS.BULLET.RADIUS * GAME_CONSTANTS.BULLET.RADIUS
    );
}

export function bulletHitsWall(
    bullet,
    wall,
    radius = GAME_CONSTANTS.BULLET.RADIUS,
) {
    const closestX = Math.max(wall.x, Math.min(bullet.x, wall.x + wall.width));
    const closestY = Math.max(wall.y, Math.min(bullet.y, wall.y + wall.height));
    const dx = bullet.x - closestX;
    const dy = bullet.y - closestY;

    return dx * dx + dy * dy <= radius * radius;
}

export function bulletHitsBullet(bullet1, bullet2) {
    const dx = bullet1.x - bullet2.x;
    const dy = bullet1.y - bullet2.y;
    const diameter = GAME_CONSTANTS.BULLET.RADIUS * 2;

    return dx * dx + dy * dy <= diameter * diameter;
}

export function tankCollectsPowerUp(tank, powerUp) {
    return (
        tank.x < powerUp.x + powerUp.width &&
        tank.x + GAME_CONSTANTS.TANK.WIDTH > powerUp.x &&
        tank.y < powerUp.y + powerUp.height &&
        tank.y + GAME_CONSTANTS.TANK.HEIGHT > powerUp.y
    );
}
