/** @typedef {import("../../../../shared/types.js").GameSnapshot} GameSnapshot */
/** @typedef {import("../../../../shared/types.js").Wall} Wall */

import { GAME_CONSTANTS } from "../../../../shared/constants/gameConstants.js";
import { predictSnapshot } from "../prediction/predictSnapshot.js";
import { GameMap } from "./GameMap.js";

export class GameStateRenderer {
    /**
     * @param {GameMap} gameMap
     */
    constructor(gameMap) {
        this.gameMap = gameMap;
        /** @type {GameSnapshot | null} */
        this.serverSnapshot = null;

        /** @type {GameSnapshot | null} */
        this.startSnapshot = null;
        /** @type {GameSnapshot | null} */
        this.targetSnapshot = null;

        /** @type {GameSnapshot | null} */
        this.renderSnapshot = null;

        this.animationStartedAt = 0;

        this.predictedTicksWithoutServer = 0;
        this.MAX_PREDICTED_TICKS = 4;
    }

    /** @param {{snapshot: GameSnapshot, walls: Wall[]}} params */
    acceptSnapshot({ snapshot, walls }) {
        this.serverSnapshot = snapshot;
        const predictedSnapshot = predictSnapshot({ snapshot, walls });
        this.predictedTicksWithoutServer = 1;

        this.startSnapshot = this.renderSnapshot ?? snapshot;
        this.targetSnapshot = predictedSnapshot;

        this.animationStartedAt = performance.now();
    }

    update() {
        if (!this.startSnapshot || !this.targetSnapshot) return;

        const elapsed = performance.now() - this.animationStartedAt;
        const duration = GAME_CONSTANTS.SERVER.TICK_INTERVAL_MS;
        const progress = Math.min(elapsed / duration, 1);

        const startPlayers = this.startSnapshot.players;
        const targetPlayers = this.targetSnapshot.players;

        const actualPlayers = this.calcActualPosition({
            startStates: startPlayers,
            targetStates: targetPlayers,
            progress,
        });

        const startBullets = this.startSnapshot.bullets;
        const targetBullets = this.targetSnapshot.bullets;

        const actualBullets = this.calcActualPosition({
            startStates: startBullets,
            targetStates: targetBullets,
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
        this.gameMap.renderBullets(this.renderSnapshot.bullets)
    }
}
