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
    POWER_UPS: {
        TANK_SPEED_BOOST: {
            SPEED_MULTIPLIER: 2,
            DURATION_MS: 10000,
        },
        BULLET_SPEED_BOOST: {
            SPEED_MULTIPLIER: 1.5,
            DURATION_MS: 15000,
        },
        INVINCIBILITY: {
            DURATION_MS: 10000,
        },
        SPAM_ROCKETS: {
            DURATION_MS: 7000,
            COOLDOWN_MS: 200,
        },
    },
    SERVER: {
        TICK_RATE,
        TICK_INTERVAL_MS: 1000 / TICK_RATE,
        DELTA_TIME: 1 / TICK_RATE,
    },
});
