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

        this.currentPlayerId = null;

        this.playersCountElement = element.querySelector(".lobby-player-count");

        this.copyCodeButtons = [
            ...element.querySelectorAll(`[data-action="copy-code"]`),
        ];

        this.backButton = element.querySelector(`[data-action="back"]`);
        this.leaveButton = element.querySelector(`[data-action="leave"]`);

        this.toggleReadyCallback = null;
        this.colorChangeCallback = null;

        this.addControlsListeners();
        this.addCopyListener();
    }

    applyLobby(lobby, currentPlayerId) {
        this.lobby = lobby;
        this.currentPlayerId = currentPlayerId;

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

        playerSlot.style.setProperty("--player-color", player.color);
        playerSlot.classList.add("occupied");

        const lobbyPlayerInfo = playerSlot.querySelector(".lobby-player-info");
        lobbyPlayerInfo.hidden = false;

        const lobbyPlayerEmpty = playerSlot.querySelector(
            ".lobby-player-empty",
        );
        lobbyPlayerEmpty.hidden = true;

        const isCurrentPlayer = player.id === this.currentPlayerId;
        playerSlot.classList.toggle("current-player", isCurrentPlayer);

        const lobbyPlayerTank = playerSlot.querySelector(".lobby-player-tank");
        lobbyPlayerTank.classList.remove("empty");

        const playerNameElement =
            playerSlot.querySelector(".lobby-player-name");
        playerNameElement.textContent = player.name;

        const playerRoleElement =
            playerSlot.querySelector(".lobby-player-role");
        playerRoleElement.textContent =
            player.id === this.lobby.hostId ? "Host" : "Player";

        const controls = playerSlot.querySelector("[data-player-controls]");

        if (playerSlot.classList.contains("current-player")) {
            controls.innerHTML = `
            <label
                class="lobby-player-color"
                title="Change tank color"
            >
                <input
                    type="color"
                    value="${player.color}"
                    data-action="change-color"
                />
            </label>
            <button
                type="button"
                class="lobby-ready-button ${player.isReady ? "ready" : ""}"
                data-action="toggle-ready"
            >
                ${player.isReady ? "Ready" : "Not ready"}
            </button>
            `;
        } else {
            controls.innerHTML = `
            <span class="lobby-player-ready">${player.isReady ? "Ready" : "Not ready"}</span>
            `;
        }
    }

    createPlayerSlot(slotNumber) {
        const playerSlot = document.createElement("div");

        playerSlot.className = "lobby-player-slot";
        playerSlot.dataset.playerSlot = String(slotNumber);

        playerSlot.innerHTML = `
        <span class="lobby-player-number">${slotNumber}</span>

        <div class="lobby-player-tank empty" aria-hidden="true">
            <div class="lobby-player-tank-image"></div>
        </div>

        <div class="lobby-player-info" hidden>
            <span class="lobby-player-name"></span>
            <span class="lobby-player-role"></span>
        </div>

        <span class="lobby-player-empty">
            Waiting for player...
        </span>

        <div
            data-player-controls
            class="lobby-player-controls"
        >
            <span class="lobby-player-status"></span>
        </div>
    `;

        return playerSlot;
    }

    renderPlayersSlots(maxPlayers) {
        const playerList = this.element.querySelector(".lobby-player-list");
        const fragment = document.createDocumentFragment();

        for (let slotIndex = 0; slotIndex < maxPlayers; slotIndex++) {
            const slotNumber = slotIndex + 1;
            const playerSlot = this.createPlayerSlot(slotNumber);

            fragment.append(playerSlot);
        }

        playerList.replaceChildren(fragment);
    }

    applyPlayers(players, maxPlayers) {
        this.playersCountElement.textContent = `${players.length}/${maxPlayers}`;
        this.renderPlayersSlots(maxPlayers);
        players.forEach((player, index) => {
            this.fillPlayerInfo(player, index);
        });
    }

    addControlsListeners() {
        this.element.addEventListener("click", (event) => {
            const readyButton = event.target.closest(
                `[data-action="toggle-ready"]`,
            );

            if (readyButton) {
                const isReady = readyButton.classList.toggle("ready");

                readyButton.textContent = isReady ? "Ready" : "Not ready";
                this.toggleReadyCallback?.(isReady);
            }
        });

        this.element.addEventListener("input", (event) => {
            const colorInput = event.target.closest(
                `[data-action="change-color"]`,
            );

            if (!colorInput) {
                return;
            }

            const playerSlot = colorInput.closest("[data-player-slot]");

            if (!playerSlot) {
                return;
            }

            playerSlot.style.setProperty("--player-color", colorInput.value);
            this.colorChangeCallback?.(colorInput.value);
        });

        this.element.addEventListener("change", (event) => {
            const colorInput = event.target.closest(
                `[data-action="change-color"]`,
            );

            if (!colorInput) {
                return;
            }

            // todo: add send ChangeColor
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

    onToggleReady(callback) {
        this.toggleReadyCallback = callback;
    }

    onColorChange(callback) {
        this.colorChangeCallback = callback;
    }
    // todo: Add in memory which menu was previous
    onLeave(callback) {
        this.leaveButton.addEventListener("click", callback);
    }
}
