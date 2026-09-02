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
    }

    update() {
        if (!this.isEnabled) return;
        const direction = this.inputHandler.getDirection();
        this.socketClient.movePlayer(direction);
    }
}
