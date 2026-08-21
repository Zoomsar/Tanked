const TICK_RATE = 60;

export const GAME_CONSTANTS = Object.freeze({
    // Game logic should use world units, not pixels.
    WORLD: {
        WIDTH: 1600,
        HEIGHT: 900,
    },
    TANK: {
        WIDTH: 50,
        HEIGHT: 50,
        SPEED: 100,
    },
    PLAYERS: {
        MAX_PLAYERS: 4,
        MAX_LIVES: 5,
    },
    SERVER: {
        TICK_RATE,
        TICK_INTERVAL_MS: 1000 / TICK_RATE,
        DELTA_TIME: 1 / TICK_RATE,
    },
});
