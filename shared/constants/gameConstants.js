const TICK_RATE = 60;

export const GAME_CONSTANTS = Object.freeze({
    // Game logic should use world units, not pixels.
    WORLD: {
        WIDTH: 1600,
        HEIGHT: 900,
    },
    TANK: {
        WIDTH: 100,
        HEIGHT: 100,
        SPEED: 200,
    },
    BULLET: {
        SPEED: 700,
        RADIUS: 8,
        COOLDOWN_MS: 3000,
        MAX_BOUNCES: 1,
        LIFESPAN_SECONDS: 5,
        MUZZLE_OFFSET: 42,
        OWNER_ARM_TIME_SECONDS: 0.2,
    },
    PLAYERS: {
        MAX_PLAYERS: 4,
        MAX_LIVES: 5,
    },
    // temp
    WALLS: [
        { x: 350, y: 180, width: 220, height: 80 },
        { x: 820, y: 330, width: 170, height: 110 },
        { x: 620, y: 580, width: 260, height: 80 },
    ],
    // maybe keep maps in constants aswell
    MAPS: [
        {
            id: "map-1",
            walls: [
                { x: 350, y: 180, width: 220, height: 80 },
                { x: 820, y: 330, width: 170, height: 110 },
                { x: 620, y: 580, width: 260, height: 80 },
            ],
        },
        {
            id: "map-2",
            walls: [
                { x: 350, y: 180, width: 220, height: 80 },
                { x: 820, y: 330, width: 170, height: 110 },
                { x: 620, y: 580, width: 260, height: 80 },
            ],
        },
        {
            id: "map-3",
            walls: [
                { x: 350, y: 180, width: 220, height: 80 },
                { x: 820, y: 330, width: 170, height: 110 },
                { x: 620, y: 580, width: 260, height: 80 },
            ],
        },
    ],
    //
    SERVER: {
        TICK_RATE,
        TICK_INTERVAL_MS: 1000 / TICK_RATE,
        DELTA_TIME: 1 / TICK_RATE,
    },
});
