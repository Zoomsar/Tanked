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
     * @param {{winnerId: string | null, winnerIds?: string[], name: string | null, color: string | null, kills?: number | null, deaths?: number | null, isDraw?: boolean, isTeamGame?: boolean}} result
     */
    handleGameEnded(result) {
        this.gameScreen.showResult(result);
    }
}
