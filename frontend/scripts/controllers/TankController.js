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
    }

    update() {
        const direction = this.inputHandler.getDirection();

        this.tank.move(direction);

        // Need to clarify, send either coords or direction
        this.socketClient.movePlayer(this.tank.position);
    }
}
