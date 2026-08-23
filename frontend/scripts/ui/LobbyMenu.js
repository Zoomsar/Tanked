import { Menu } from "./Menu.js";

export class LobbyMenu extends Menu {
    /**
     * @param {HTMLElement} element
     */
    constructor(element) {
        super(element);

        this.lobbyCodeElement = element.querySelector(`[data-lobby-code]`);
        this.lobbyCode = "";

        this.lobby = null;

        this.playersCountElement = element.querySelector(".lobby-player-count");

        this.copyCodeButtons = [
            ...element.querySelectorAll(`[data-action="copy-code"]`),
        ];

        this.backButton = element.querySelector(`[data-action="back"]`);
        this.leaveButton = element.querySelector(`[data-action="leave"]`);

        this.addCopyListener();
    }

    applyLobby(lobby) {
        this.lobby = lobby;

        this.applyLobbyCode(lobby.code);
        this.applyPlayers(lobby.players ?? [], lobby.maxPlayers);
    }

    applyLobbyCode(code) {
        this.lobbyCode = String(code);
        this.lobbyCodeElement.textContent = this.lobbyCode;
    }

    fillPlayerInfo(player, index) {
        const playerSlot = this.element.querySelector(
            `[data-player-slot="${index + 1}"]`,
        );
    }

    resetPlayersSlots() {}

    applyPlayers(players, maxPlayers) {
        this.playersCountElement.textContent = `${players.length}/${maxPlayers}`;
        this.resetPlayersSlots();
        players.forEach((player, index) => {
            this.fillPlayerInfo(player, index);
        });
    }

    addCopyListener() {
        this.copyCodeButtons.forEach((button) => {
            button.addEventListener("click", async () => {
                try {
                    await navigator.clipboard.writeText(this.lobbyCode);
                } catch (error) {
                    console.error("Failed to copy lobby code:", error);
                }
            });
        });
    }

    onBackToMain(callback) {
        this.backButton.addEventListener("click", callback);
    }

    // todo: Add in memory which menu was previous
    onLeave(callback) {
        this.leaveButton.addEventListener("click", callback);
    }
}
