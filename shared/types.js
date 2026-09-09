/**
 * @typedef {Object} GameSnapshot
 * @property {number} tick
 * @property {number} serverTime
 * @property {PlayerState[]} players
 * @property {BulletState[]} bullets
 */

/**
 * @typedef {Object} PlayerState
 * @property {string} id
 * @property {string | number} userId
 * @property {string} username
 * @property {string} name
 * @property {string} color
 * @property {number} slot
 * @property {number} spawnX
 * @property {number} spawnY
 * @property {number} x
 * @property {number} y
 * @property {{x: number, y: number}} direction
 * @property {number} bodyAngle
 * @property {number} turretAngleRad
 * @property {number} lastShotAt
 * @property {boolean} isAlive
 * @property {number | null} respawnAt
 * @property {number | null} spawnProtectedUntil
 * @property {number | null} speedBoostUntil
 * @property {number | null} bulletSpeedBoostUntil
 * @property {number | null} invincibilityUntil
 * @property {number | null} spamRocketsUntil
 * @property {"red" | "blue" | null} [team]
 * @property {number} [position]
 * @property {number} [lives]
 * @property {number} [kills]
 * @property {number} [deaths]
 */

/**
 * @typedef {Object} BulletState
 * @property {string} id
 * @property {string} ownerId
 * @property {string} mapId
 * @property {number} x
 * @property {number} y
 * @property {number} vx
 * @property {number} vy
 * @property {number} bouncesLeft
 * @property {number} lifespan
 * @property {number} ownerArmTime
 */

/**
 * @typedef {Object} Wall
 * @property {number} x
 * @property {number} y
 * @property {number} width
 * @property {number} height
 */

export {};
