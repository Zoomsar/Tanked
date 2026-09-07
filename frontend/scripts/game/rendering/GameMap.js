import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";
import {
    DEFAULT_MAP_ID,
    getMapLayout,
} from "../../../../shared/constants/mapLayouts.js";
import { PLAYER_COLORS } from "../../../../shared/constants/playerColors.js";
import { BulletView } from "./BulletView.js";
import { ExplosionView } from "./ExplosionView.js";
import { TankView } from "./TankView.js";

export class GameMap {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;

        this.tanks = new Map();
        this.bullets = new Map();
        this.powerUps = new Map();
        this.walls = new Map();

        this.currentPlayers = [];
        this.currentBullets = [];
        this.currentPowerUps = [];

        this.localPlayerId = null;
        this.socketClient = null;
        this.mapId = DEFAULT_MAP_ID;
        this.scale = 1;
        this.isEnabled = true;
        this.isPaused = false;

        this.element.dataset.mapId = this.mapId;

        this.pendingAim = null;
        this.aimFrameId = null;
        document.addEventListener("mousemove", (event) => {
            if (!this.isEnabled) {
                return;
            }

            this.pendingAim = {
                x: event.clientX,
                y: event.clientY,
            };

            if (this.aimFrameId !== null) {
                return;
            }

            this.aimFrameId = requestAnimationFrame(() => {
                this.aimFrameId = null;

                if (!this.isEnabled || !this.pendingAim) {
                    return;
                }

                const { x, y } = this.pendingAim;
                this.pendingAim = null;

                this.rotateLocalTurret(x, y);
            });
        });

        document.addEventListener("mousedown", (event) => {
            if (!this.isEnabled || event.button !== 0) {
                return;
            }

            const target = event.target;

            if (!(target instanceof Node)) {
                return;
            }

            if (!this.element.contains(target)) {
                return;
            }

            const tankView = this.tanks.get(this.localPlayerId);

            if (tankView?.isCooldownActive()) {
                tankView.flashCooldown();
            }

            this.socketClient?.shootPlayer();
        });

        this.resizeObserver = new ResizeObserver(() => {
            this.updateScale();
            this.renderWalls();
            this.renderPlayers(this.currentPlayers, this.localPlayerId);
            this.renderBullets(this.currentBullets);
            this.renderPowerUps(this.currentPowerUps);
        });

        this.resizeObserver.observe(this.element);
    }

    bindSocket(socketClient) {
        this.socketClient = socketClient;
    }

    updateScale() {
        this.scale = this.element.clientWidth / GAME_CONSTANTS.WORLD.WIDTH;
    }

    setMap(mapId) {
        const mapLayout = getMapLayout(mapId);

        this.mapId = mapLayout.id;
        this.element.dataset.mapId = mapLayout.id;

        this.updateScale();
        this.renderWalls();
    }

    rotateLocalTurret(mouseX, mouseY) {
        if (!this.isEnabled) {
            return;
        }

        const tankView = this.tanks.get(this.localPlayerId);

        if (!tankView) {
            return;
        }

        const rect = tankView.element.getBoundingClientRect();

        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const deltaX = mouseX - centerX;
        const deltaY = mouseY - centerY;

        const angleRad = Math.atan2(deltaY, deltaX);
        const angleDegree = angleRad * (180 / Math.PI);

        tankView.setTurretAngle(angleDegree - 90);
        this.socketClient?.aimPlayer(angleRad);
    }

    renderWalls() {
        const activeWallIds = new Set();
        const mapLayout = getMapLayout(this.mapId);

        for (const wall of mapLayout.walls) {
            const wallId = wall.id;
            let wallView = this.walls.get(wallId);

            if (!wallView) {
                wallView = document.createElement("div");
                wallView.className = "wall";
                wallView.setAttribute("aria-hidden", "true");

                this.element.append(wallView);
                this.walls.set(wallId, wallView);
            }

            wallView.dataset.wallVariant = wall.variant;
            wallView.style.left = `${wall.x * this.scale}px`;
            wallView.style.top = `${wall.y * this.scale}px`;
            wallView.style.width = `${wall.width * this.scale}px`;
            wallView.style.height = `${wall.height * this.scale}px`;

            activeWallIds.add(wallId);
        }

        for (const [wallId, wallView] of this.walls) {
            if (!activeWallIds.has(wallId)) {
                wallView.remove();
                this.walls.delete(wallId);
            }
        }
    }

    renderPlayers(players, localPlayerId) {
        this.currentPlayers = players;
        this.localPlayerId = localPlayerId;

        const activePlayerIds = new Set();

        for (const player of players) {
            activePlayerIds.add(player.id);

            let tankView = this.tanks.get(player.id);

            if (!tankView) {
                tankView = new TankView(player.id);
                this.tanks.set(player.id, tankView);
                this.element.append(tankView.element);
            }

            const turretAngleDegree =
                ((player.turretAngleRad ?? -Math.PI / 2) * 180) / Math.PI - 90;

            const isAlive = player.isAlive ?? true;
            const isProtected = Boolean(
                this.isPaused ||
                (player.spawnProtectedUntil &&
                    Date.now() < player.spawnProtectedUntil) ||
                (player.invincibilityUntil &&
                    Date.now() < player.invincibilityUntil),
            );

            const wasAlive = tankView.isAlive;
            const wasDestroyed = wasAlive === true && isAlive === false;

            if (wasDestroyed) {
                const centerX =
                    (player.x + GAME_CONSTANTS.TANK.WIDTH / 2) * this.scale;

                const centerY =
                    (player.y + GAME_CONSTANTS.TANK.HEIGHT / 2) * this.scale;

                const tankWidth = GAME_CONSTANTS.TANK.WIDTH * this.scale;
                const tankHeight = GAME_CONSTANTS.TANK.HEIGHT * this.scale;

                this.createExplosion(
                    centerX,
                    centerY,
                    Math.max(tankWidth, tankHeight),
                );
            }

            tankView.isAlive = isAlive;
            tankView.setVisible(isAlive);
            tankView.setProtected(isProtected);

            tankView.element.style.width = `${
                GAME_CONSTANTS.TANK.WIDTH * this.scale
            }px`;

            tankView.element.style.height = `${
                GAME_CONSTANTS.TANK.HEIGHT * this.scale
            }px`;

            tankView.setPosition(player.x * this.scale, player.y * this.scale);

            const playerPosition =
                player.position ??
                (player.slot !== undefined ? player.slot + 1 : 1);

            const playerColor =
                player.color ??
                PLAYER_COLORS[(playerPosition - 1) % PLAYER_COLORS.length];

            tankView.setColor(playerColor);
            tankView.setBodyAngle(player.bodyAngle);
            tankView.setTurretAngle(turretAngleDegree);
        }

        for (const [playerId, tankView] of this.tanks) {
            if (!activePlayerIds.has(playerId)) {
                tankView.remove();
                this.tanks.delete(playerId);
            }
        }
    }

    createExplosion(x, y, size) {
        const explosionView = new ExplosionView({ x, y });

        this.element.append(explosionView.applyAnimation(size));
    }

    startCooldown(playerId, cooldownMs) {
        const tankView = this.tanks.get(playerId);
        tankView?.startCooldown(cooldownMs);
    }

    renderBullets(bullets) {
        this.currentBullets = bullets;

        const activeBulletIds = new Set();

        for (const bullet of bullets) {
            activeBulletIds.add(bullet.id);

            let bulletView = this.bullets.get(bullet.id);

            if (!bulletView) {
                bulletView = new BulletView(bullet.id);
                this.bullets.set(bullet.id, bulletView);
                this.element.append(bulletView.element);
            }

            const size = GAME_CONSTANTS.BULLET.RADIUS * 2 * this.scale;

            bulletView.setSize(size);
            bulletView.setPosition(
                bullet.x * this.scale,
                bullet.y * this.scale,
            );
            bulletView.setDirection(bullet.vx, bullet.vy);
        }

        for (const [bulletId, bulletView] of this.bullets) {
            if (!activeBulletIds.has(bulletId)) {
                this.createExplosion(
                    bulletView.x,
                    bulletView.y,
                    bulletView.size * 2,
                );

                bulletView.remove();
                this.bullets.delete(bulletId);
            }
        }
    }

    renderPowerUps(powerUps) {
        this.currentPowerUps = powerUps;

        const powerUpEmojis = {
            TANK_SPEED_BOOST: "💨",
            BULLET_SPEED_BOOST: "🚀",
            INVINCIBILITY: "🛡️",
            SPAM_ROCKETS: "💀",
        };

        const activePowerUpIds = new Set();

        for (const powerUp of powerUps) {
            const powerUpId = powerUp.type;
            activePowerUpIds.add(powerUpId);

            let powerUpElement = this.powerUps.get(powerUpId);

            if (!powerUpElement) {
                powerUpElement = document.createElement("div");
                powerUpElement.className = "power-up";

                this.element.append(powerUpElement);
                this.powerUps.set(powerUpId, powerUpElement);
            }

            const powerUpSize =
                Math.min(powerUp.width, powerUp.height) * this.scale;

            powerUpElement.textContent = powerUpEmojis[powerUp.type] ?? "";

            powerUpElement.style.left = `${powerUp.x * this.scale}px`;

            powerUpElement.style.top = `${powerUp.y * this.scale}px`;

            powerUpElement.style.width = `${powerUp.width * this.scale}px`;

            powerUpElement.style.height = `${powerUp.height * this.scale}px`;

            powerUpElement.style.fontSize = `${powerUpSize * 0.7}px`;
        }

        for (const [powerUpId, powerUpElement] of this.powerUps) {
            if (!activePowerUpIds.has(powerUpId)) {
                powerUpElement.remove();
                this.powerUps.delete(powerUpId);
            }
        }
    }

    applyEndGame() {
        this.isEnabled = false;
        this.pendingAim = null;

        if (this.aimFrameId !== null) {
            cancelAnimationFrame(this.aimFrameId);
            this.aimFrameId = null;
        }
    }

    applyStartGame() {
        this.isEnabled = true;
        this.updateScale();
        this.renderWalls();
        this.renderPlayers(this.currentPlayers, this.localPlayerId);
        this.renderBullets(this.currentBullets);
        this.renderPowerUps(this.currentPowerUps);
    }

    applyPauseState(isPaused) {
        this.isPaused = isPaused;
        this.renderPlayers(this.currentPlayers, this.localPlayerId);
    }
}
