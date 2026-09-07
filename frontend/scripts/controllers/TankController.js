import { Tank } from "../../../shared/game/Tank.js";
import { InputHandler } from "../inputs/InputHandler.js";
import { SocketClient } from "../network/SocketClient.js";

export class TankController {
    /**
     * @param {Tank} tank
     * @param {InputHandler} inputHandler
     * @param {SocketClient} socketClient
     */
    constructor(tank, inputHandler, socketClient) {
        this.tank = tank;
        this.inputHandler = inputHandler;
        this.socketClient = socketClient;
        this.isEnabled = false;

        this.previousDirection = { x: 0, y: 0 };
    }

    update() {
        if (!this.isEnabled) return;

        const direction = this.inputHandler.getDirection() ?? { x: 0, y: 0 };

        if (
            this.previousDirection.x === direction.x &&
            this.previousDirection.y === direction.y
        ) {
            return;
        }

        this.previousDirection = { ...direction };
        this.socketClient.movePlayer(direction);
    }

    resetDirection() {
        this.previousDirection = { x: 0, y: 0 };
    }
}
