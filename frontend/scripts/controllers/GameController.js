import { GameScreen } from "../ui/gameScreen/GameScreen.js";
import { PauseMenuModal } from "../ui/PauseMenuModal.js";

export class GameController {
    /**
     * @param {GameScreen} gameScreen
     * @param {() => void} showMainMenu
     * @param {PauseMenuModal} pauseMenuModal
     */
    constructor(gameScreen, showMainMenu, pauseMenuModal) {
        this.gameScreen = gameScreen;
        this.showMainMenu = showMainMenu;
        this.pauseMenuModal = pauseMenuModal;

        this.gameScreen.onBackToMenu(() => {
            this.gameScreen.hideResult();
            this.showMainMenu();
        });
    }

    /**
     * @param {{winnerId: string | null, winnerIds?: string[], name: string | null, color: string | null, kills?: number | null, deaths?: number | null, isDraw?: boolean, isTeamGame?: boolean}} result
     */
    handleGameEnded(result) {
        this.pauseMenuModal.endGame();
        this.gameScreen.showResult(result);
    }
}
