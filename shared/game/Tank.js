import { GAME_CONSTANTS } from "../constants/gameConstants";
import { moveTank } from "./movement";

export class Tank {
    constructor(id, position) {
        this.id = id;
        this.position = position;
        this.lives = GAME_CONSTANTS.PLAYERS.MAX_LIVES;
    }

    move(direction) {
        this.position = moveTank(this.position, direction)
    }
}
