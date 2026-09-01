import { GameScreen } from "../ui/gameScreen/GameScreen.js";

export class GameController {
    /**
     * @param {GameScreen} gameScreen
     * @param {() => void} showMainMenu
     */
    constructor(gameScreen, showMainMenu) {
        this.gameScreen = gameScreen;
        this.showMainMenu = showMainMenu;

        this.gameScreen.onBackToMenu(() => {
            this.gameScreen.hideResult();
            this.showMainMenu();
        });
    }

    /**
     * Temporary public entry point for the future game-ended socket event.
     * @param {{winnerId: string, name: string, color: string, kills?: number, deaths?: number}} result
     */
    handleGameEnded(result) {
        this.gameScreen.showResult(result);
    }
}
