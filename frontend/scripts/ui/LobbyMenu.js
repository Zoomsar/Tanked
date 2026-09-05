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

        this.copyCodeButton = element.querySelector(
            `[data-action="copy-code"]`,
        );
        this.copyStatusTimer = null;

        this.hostLabel = this.element.querySelector(".lobby-host-label");
        this.startGameButton = this.element.querySelector(
            `[data-action="start-game"]`,
        );
        this.startHint = this.element.querySelector(".lobby-start-hint");

        this.maxPlayersSelect = /** @type {HTMLSelectElement} */ (
            element.querySelector(`[data-setting="max-players"]`)
        );

        this.backButton = element.querySelector(`[data-action="back"]`);

        this.toggleReadyCallback = null;
        this.maxPlayersCallback = null;
        this.startGameCallback = null;
        this.chatSendCallback = null;

        this.chatMessagesElement = element.querySelector(
            ".lobby-chat-messages",
        );
        this.chatForm = element.querySelector(".lobby-chat-form");
        this.chatInput = /** @type {HTMLInputElement} */ (
            element.querySelector(".lobby-chat-input")
        );

        this.addControlsListeners();
        this.addCopyListener();
        this.addStartGameListener();
        this.addChatListener();
    }

    applyLobby(lobby, currentPlayerId) {
        this.lobby = lobby;
        this.currentPlayerId = currentPlayerId;
        const isHost = lobby.hostId === currentPlayerId;

        this.applySettingValues(lobby);
        this.applyLobbyCode(lobby.code);
        this.applyHostState(isHost);
        this.applyStartState(isHost);
        this.applyPlayers(lobby.players ?? [], lobby.maxPlayers);
    }

    applySettingValues(lobby) {
        const settingsSelectors =
            this.element.querySelectorAll("[data-setting]");

        settingsSelectors.forEach((select) => {
            const key = this.settingKeyFor(select.dataset.setting);
            if (key && lobby[key] !== undefined) {
                select.value = String(lobby[key]);
            }
        });
    }

    applyLobbyCode(code) {
        this.lobbyCode = String(code);
        this.lobbyCodeElement.textContent = this.lobbyCode;
    }

    applyHostState(isHost) {
        const settingsSelectors =
            this.element.querySelectorAll("[data-setting]");

        settingsSelectors.forEach((select) => {
            select.disabled = !isHost;
        });

        if (isHost) {
            this.hostLabel.textContent = "You are the host";
        } else {
            this.hostLabel.textContent = "Waiting for host";
        }
    }

    applyStartState(isHost) {
        const startState = this.getLobbyStartState(isHost);

        this.startGameButton.disabled = !startState.canStart;
        this.startHint.hidden = startState.canStart;
        this.startHint.textContent = startState.reason ?? "";
    }

    applyPlayers(players, maxPlayers) {
        this.playersCountElement.textContent = `${players.length}/${maxPlayers}`;
        this.renderPlayerSlots(maxPlayers);
        players.forEach((player, index) => {
            this.fillPlayerInfo(player, index);
        });
    }

    getLobbyStartState(isHost) {
        const playersCount = this.lobby.players.length;
        const maxPlayers = this.lobby.maxPlayers;

        const isTeamsMode = this.lobby.mode === "teams";
        const hasRequiredTeamPlayers = !isTeamsMode || playersCount === 4;
        const areSlotsFilled = playersCount === maxPlayers;
        const arePlayersReady =
            playersCount >= 2 &&
            this.lobby.players.every((player) => player.isReady);

        if (!isHost) {
            return {
                canStart: false,
                reason: "Only the host can start the game",
            };
        }

        if (!hasRequiredTeamPlayers) {
            return {
                canStart: false,
                reason: "Teams mode requires 4 players",
            };
        }

        if (!areSlotsFilled) {
            return {
                canStart: false,
                reason: "Lobby has to be full",
            };
        }

        if (!arePlayersReady) {
            return {
                canStart: false,
                reason: "All players have to be ready",
            };
        }

        return {
            canStart: true,
        };
    }

    settingKeyFor(setting) {
        return {
            "game-mode": "mode",
            map: "map",
            "max-players": "maxPlayers",
            "game-time": "gameTime",
            lives: "lives",
        }[setting];
    }

    renderPlayerControls(controls, player, isCurrentPlayer) {
        if (isCurrentPlayer) {
            controls.innerHTML = `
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

    fillPlayerInfo(player, index) {
        const playerSlot = this.element.querySelector(
            `[data-player-slot="${index + 1}"]`,
        );

        if (!playerSlot) {
            throw new Error(`Player slot ${index + 1} not found`);
        }

        const controls = playerSlot.querySelector("[data-player-controls]");

        if (!controls) {
            throw new Error("Controls section not found");
        }

        const isCurrentPlayer = player.id === this.currentPlayerId;

        playerSlot.style.setProperty("--player-color", player.color);
        playerSlot.style.setProperty(
            "--ready-color",
            player.isReady ? "var(--color-success)" : "var(--color-danger)",
        );
        playerSlot.classList.add("occupied");

        const lobbyPlayerInfo = playerSlot.querySelector(".lobby-player-info");
        lobbyPlayerInfo.hidden = false;

        const lobbyPlayerEmpty = playerSlot.querySelector(
            ".lobby-player-empty",
        );
        lobbyPlayerEmpty.hidden = true;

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

        this.renderPlayerControls(controls, player, isCurrentPlayer);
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

    renderPlayerSlots(maxPlayers) {
        const playerList = this.element.querySelector(".lobby-player-list");
        const fragment = document.createDocumentFragment();

        for (let slotIndex = 0; slotIndex < maxPlayers; slotIndex++) {
            const slotNumber = slotIndex + 1;
            const playerSlot = this.createPlayerSlot(slotNumber);

            fragment.append(playerSlot);
        }

        playerList.replaceChildren(fragment);
    }

    addControlsListeners() {
        this.element.addEventListener("click", (event) => {
            const readyButton = event.target.closest(
                `[data-action="toggle-ready"]`,
            );

            if (readyButton) {
                const nextReadyState = !readyButton.classList.contains("ready");

                this.toggleReadyCallback?.(nextReadyState);
            }
        });

        this.element.querySelectorAll("[data-setting]").forEach((select) => {
            select.addEventListener("change", () => {
                const key = this.settingKeyFor(select.dataset.setting);
                if (!key) return;

                let value = select.value;
                if (
                    key === "maxPlayers" ||
                    key === "gameTime" ||
                    key === "lives"
                ) {
                    value = Number(value);
                }

                if (key === "maxPlayers" && value < this.lobby.players.length) {
                    select.value = String(this.lobby.maxPlayers);
                    return;
                }

                this.settingsChangeCallback?.({ [key]: value });
            });
        });
    }

    addCopyListener() {
        this.copyCodeButton.addEventListener("click", async () => {
            let text;
            let className;
            let duration;
            try {
                await navigator.clipboard.writeText(this.lobbyCode);
                text = "Copied!";
                className = "copied";
                duration = 1500;
            } catch (error) {
                console.error("Failed to copy lobby code:", error);
                text = "Copy failed";
                className = "copy-error";
                duration = 2000;
            }
            this.showCopyStatus(text, className, duration);
        });
    }

    addStartGameListener() {
        this.startGameButton.addEventListener("click", () => {
            const isButtonActive = !this.startGameButton.disabled;

            if (!isButtonActive) {
                return;
            }

            this.startGameCallback?.();
        });
    }

    addChatListener() {
        this.chatForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const text = this.chatInput.value.trim();
            if (!text) return;

            this.chatSendCallback?.(text);
            this.chatInput.value = "";
        });
    }

    showCopyStatus(text, className, duration) {
        this.copyCodeButton.classList.remove("copied");
        this.copyCodeButton.classList.remove("copy-error");

        this.copyCodeButton.textContent = text;
        this.copyCodeButton.classList.add(className);
        if (this.copyStatusTimer) {
            clearTimeout(this.copyStatusTimer);
        }
        this.copyStatusTimer = setTimeout(() => {
            this.copyCodeButton.textContent = "Copy";
            this.copyCodeButton.classList.remove(className);
        }, duration);
        this.copyStatusTimer = null;
    }

    onBackToMain(callback) {
        this.backButton.addEventListener("click", callback);
    }

    onToggleReady(callback) {
        this.toggleReadyCallback = callback;
    }

    onSettingsChange(callback) {
        this.settingsChangeCallback = callback;
    }

    onStartGame(callback) {
        this.startGameCallback = callback;
    }

    onChatSend(callback) {
        this.chatSendCallback = callback;
    }

    addChatMessage({ time, user, text }) {
        const messageElement = document.createElement("div");
        messageElement.classList.add("lobby-chat-message");
        messageElement.textContent = `[${time}] ${user}: ${text}`;

        this.addMessage(messageElement);
    }

    addSystemMessage({ text }) {
        const messageElement = document.createElement("div");
        messageElement.classList.add("lobby-system-message");
        messageElement.textContent = text;

        this.addMessage(messageElement);
    }

    addMessage(message) {
        this.chatMessagesElement.append(message);
        this.chatMessagesElement.scrollTop =
            this.chatMessagesElement.scrollHeight;
    }

    clearChatMessages() {
        this.chatMessagesElement.replaceChildren();
    }
}
