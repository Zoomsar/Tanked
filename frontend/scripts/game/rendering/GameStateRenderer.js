/** @typedef {import("../../../../shared/types.js").GameSnapshot} GameSnapshot */
/** @typedef {import("../../../../shared/types.js").Wall} Wall */

import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";
import { predictSnapshot } from "../prediction/predictSnapshot.js";
import { GameMap } from "./GameMap.js";

export class GameStateRenderer {
    /**
     * @param {{
     *   gameMap: GameMap,
     *   localPlayerId: string
     * }} options
     */
    constructor({ gameMap, localPlayerId }) {
        this.gameMap = gameMap;
        this.localPlayerId = localPlayerId;
        this.localDirection = { x: 0, y: 0 };

        /** @type {GameSnapshot | null} */
        this.serverSnapshot = null;

        /** @type {GameSnapshot | null} */
        this.startSnapshot = null;
        /** @type {GameSnapshot | null} */
        this.targetSnapshot = null;

        /** @type {GameSnapshot | null} */
        this.renderSnapshot = null;

        /** @type {Wall[]} */
        this.walls = [];

        this.animationStartedAt = 0;

        this.predictedTicksWithoutServer = 0;
        this.MAX_PREDICTED_TICKS = 4;
    }

    /** @param {{snapshot: GameSnapshot, walls: Wall[]}} params */
    acceptSnapshot({ snapshot, walls }) {
        this.animationStartedAt = performance.now();
        this.walls = walls;
        this.serverSnapshot = snapshot;
        const localPlayerId = this.localPlayerId;
        const localDirection = this.localDirection;

        this.startSnapshot = this.renderSnapshot ?? snapshot;
        this.targetSnapshot = predictSnapshot({
            snapshot,
            walls,
            localPlayerId,
            localDirection,
        });
        this.predictedTicksWithoutServer = 1;
    }

    update(localDirection) {
        this.localDirection = localDirection;
        if (!this.startSnapshot || !this.targetSnapshot) return;

        const now = performance.now();
        const duration = GAME_CONSTANTS.SERVER.TICK_INTERVAL_MS;

        while (
            now - this.animationStartedAt >= duration &&
            this.predictedTicksWithoutServer < this.MAX_PREDICTED_TICKS
        ) {
            const nextTarget = predictSnapshot({
                snapshot: this.targetSnapshot,
                walls: this.walls,
                localPlayerId: this.localPlayerId,
                localDirection: this.localDirection,
            });

            this.startSnapshot = this.targetSnapshot;
            this.targetSnapshot = nextTarget;

            this.predictedTicksWithoutServer += 1;
            this.animationStartedAt += duration;
        }

        const elapsed = now - this.animationStartedAt;
        const progress = Math.min(elapsed / duration, 1);

        const actualPlayers = this.calcActualPosition({
            startStates: this.startSnapshot.players,
            targetStates: this.targetSnapshot.players,
            progress,
        });

        const actualBullets = this.calcActualPosition({
            startStates: this.startSnapshot.bullets,
            targetStates: this.targetSnapshot.bullets,
            progress,
        });

        this.renderSnapshot = {
            ...this.targetSnapshot,
            players: actualPlayers,
            bullets: actualBullets,
        };
    }

    calcActualPosition({ targetStates, startStates, progress }) {
        return targetStates.map((targetState) => {
            const startState = startStates.find(
                (state) => state.id === targetState.id,
            );

            if (!startState) return { ...targetState };

            return {
                ...targetState,
                x: startState.x + (targetState.x - startState.x) * progress,
                y: startState.y + (targetState.y - startState.y) * progress,
            };
        });
    }

    render(localPlayerId) {
        if (!this.renderSnapshot) return;

        this.gameMap.renderPlayers(this.renderSnapshot.players, localPlayerId);
        this.gameMap.renderBullets(this.renderSnapshot.bullets);
    }
}
