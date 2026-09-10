/** @typedef {import("../../../../shared/types.js").GameSnapshot} GameSnapshot */
/** @typedef {import("../../../../shared/types.js").Wall} Wall */

import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";
import { GameMap } from "./GameMap.js";

export class GameStateRenderer {
    /**
     * @param {{
     *   gameMap: GameMap,
     *   localPlayerId: string,
     *   interpolationDelayMs?: number
     * }} options
     */
    constructor({ gameMap, localPlayerId, interpolationDelayMs }) {
        this.gameMap = gameMap;
        this.localPlayerId = localPlayerId;
        this.localDirection = { x: 0, y: 0 };

        /** @type {GameSnapshot[]} */
        this.buffer = [];

        /** @type {GameSnapshot | null} */
        this.renderSnapshot = null;

        /** @type {Wall[]} */
        this.walls = [];

        /** @type {number | null} */
        this.clockOffset = null;
        this.CLOCK_OFFSET_SMOOTHING = 0.1;

        this.INTERPOLATION_DELAY_MS =
            interpolationDelayMs ?? GAME_CONSTANTS.SERVER.TICK_INTERVAL_MS * 2;

        this.MAX_BUFFER_SIZE = 30;
    }

    /** @param {{snapshot: GameSnapshot, walls: Wall[]}} params */
    acceptSnapshot({ snapshot, walls }) {
        this.walls = walls;

        const last = this.buffer.at(-1);

        if (last && snapshot.tick <= last.tick) {
            return;
        }

        this.buffer.push(snapshot);
        if (this.buffer.length > this.MAX_BUFFER_SIZE) {
            this.buffer.shift();
        }

        const sample = snapshot.serverTime - performance.now();
        if (this.clockOffset === null) {
            this.clockOffset = sample;
        } else {
            this.clockOffset =
                this.clockOffset * (1 - this.CLOCK_OFFSET_SMOOTHING) +
                sample * this.CLOCK_OFFSET_SMOOTHING;
        }
    }

    update(localDirection) {
        this.localDirection = localDirection;

        if (this.buffer.length === 0 || this.clockOffset === null) return;

        const estimatedServerTime = performance.now() + this.clockOffset;
        const renderServerTime =
            estimatedServerTime - this.INTERPOLATION_DELAY_MS;

        const sample = this.sampleSnapshots(renderServerTime);
        if (!sample) return;

        const { from, to, t } = sample;

        const players = this.interpolateEntities(from.players, to.players, t);
        const bullets = this.interpolateEntities(from.bullets, to.bullets, t);

        this.renderSnapshot = {
            ...to,
            players,
            bullets,
        };
    }

    /**
     * @param {number} renderServerTime
     * @returns {{from: GameSnapshot, to: GameSnapshot, t: number} | null}
     */
    sampleSnapshots(renderServerTime) {
        const buf = this.buffer;
        if (buf.length === 0) return null;

        if (buf.length === 1) {
            return { from: buf[0], to: buf[0], t: 0 };
        }

        for (let i = 0; i < buf.length - 1; i++) {
            const a = buf[i];
            const b = buf[i + 1];

            if (
                renderServerTime >= a.serverTime &&
                renderServerTime <= b.serverTime
            ) {
                const span = b.serverTime - a.serverTime;
                const t =
                    span > 0 ? (renderServerTime - a.serverTime) / span : 0;
                return { from: a, to: b, t };
            }
        }

        if (renderServerTime > buf.at(-1).serverTime) {
            const last = buf.at(-1);
            return { from: last, to: last, t: 0 };
        }

        const first = buf[0];
        return { from: first, to: first, t: 0 };
    }

    /**
     * @template {{ id: string, x: number, y: number }} T
     * @param {T[]} fromList
     * @param {T[]} toList
     * @param {number} t
     * @returns {T[]}
     */
    interpolateEntities(fromList, toList, t) {
        return toList.map((toEntity) => {
            const fromEntity = fromList.find((e) => e.id === toEntity.id);
            if (!fromEntity) return { ...toEntity };
            return {
                ...toEntity,
                x: fromEntity.x + (toEntity.x - fromEntity.x) * t,
                y: fromEntity.y + (toEntity.y - fromEntity.y) * t,
            };
        });
    }

    render(localPlayerId) {
        if (!this.renderSnapshot) return;
        this.gameMap.renderPlayers(this.renderSnapshot.players, localPlayerId);
        this.gameMap.renderBullets(this.renderSnapshot.bullets);
    }
}
