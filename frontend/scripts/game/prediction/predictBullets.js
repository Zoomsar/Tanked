import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";
import { bulletHitsWall } from "../../../../shared/game/collision.js";

/** @typedef {import("../../../../shared/types.js").BulletState} BulletState */
/** @typedef {{x: number, y: number, width: number, height: number}} Wall */

/**
 * @param {{bullets: BulletState[], walls: Wall[]}} params
 * @returns {BulletState[]}
 */
export function predictBullets({ bullets, walls }) {
    const deltaTime = GAME_CONSTANTS.SERVER.DELTA_TIME;
    const radius = GAME_CONSTANTS.BULLET.RADIUS;
    const maxX = GAME_CONSTANTS.WORLD.WIDTH - radius;
    const maxY = GAME_CONSTANTS.WORLD.HEIGHT - radius;

    const predictedBullets = [];

    for (const bullet of bullets) {
        const lifespan = bullet.lifespan - deltaTime;
        if (lifespan <= 0) continue;

        const predictedBullet = {
            ...bullet,
            lifespan,
            x: bullet.x + bullet.vx * deltaTime,
            y: bullet.y + bullet.vy * deltaTime,
            ownerArmTime: Math.max(0, bullet.ownerArmTime - deltaTime),
        };

        const hitWall = walls.find((wall) =>
            bulletHitsWall(predictedBullet, wall),
        );

        if (hitWall) {
            if (predictedBullet.bouncesLeft <= 0) continue;

            const left = hitWall.x - radius;
            const right = hitWall.x + hitWall.width + radius;
            const top = hitWall.y - radius;
            const bottom = hitWall.y + hitWall.height + radius;

            const nearestEdge = [
                {
                    axis: "x",
                    position: left,
                    distance: predictedBullet.x - left,
                },
                {
                    axis: "x",
                    position: right,
                    distance: right - predictedBullet.x,
                },
                {
                    axis: "y",
                    position: top,
                    distance: predictedBullet.y - top,
                },
                {
                    axis: "y",
                    position: bottom,
                    distance: bottom - predictedBullet.y,
                },
            ].reduce((nearest, edge) =>
                edge.distance < nearest.distance ? edge : nearest,
            );

            if (nearestEdge.axis === "x") {
                predictedBullet.x = nearestEdge.position;
                predictedBullet.vx *= -1;
            } else {
                predictedBullet.y = nearestEdge.position;
                predictedBullet.vy *= -1;
            }

            predictedBullet.bouncesLeft -= 1;
            predictedBullets.push(predictedBullet);

            continue;
        }

        const outsideX = predictedBullet.x < radius || predictedBullet.x > maxX;
        const outsideY = predictedBullet.y < radius || predictedBullet.y > maxY;

        if (outsideX || outsideY) {
            if (predictedBullet.bouncesLeft <= 0) continue;

            if (outsideX) {
                predictedBullet.x = Math.max(
                    radius,
                    Math.min(maxX, predictedBullet.x),
                );
                predictedBullet.vx *= -1;
            }

            if (outsideY) {
                predictedBullet.y = Math.max(
                    radius,
                    Math.min(maxY, predictedBullet.y),
                );
                predictedBullet.vy *= -1;
            }

            predictedBullet.bouncesLeft -= 1;
        }

        predictedBullets.push(predictedBullet);
    }

    return predictedBullets;
}
