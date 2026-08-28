import { GAME_CONSTANTS } from "../constants/gameConstants.js";
import { moveTank } from "./movement.js";

export class Tank {
    constructor(id, position) {
        this.id = id;
        this.position = position;
        this.lives = GAME_CONSTANTS.PLAYERS.MAX_LIVES;
    }

    move(direction, walls = []) {
        this.position = moveTank(
            this.position,
            direction,
            GAME_CONSTANTS.SERVER.DELTA_TIME,
            walls,
        );
    }
}
