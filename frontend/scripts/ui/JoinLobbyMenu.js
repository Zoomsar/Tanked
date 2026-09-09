import { Menu } from "./Menu.js";
import { getMapName } from "../../../shared/constants/mapLayouts.js";

export class JoinLobbyMenu extends Menu {
    constructor(element) {
        super(element);

        // Buttons
        this.backToMenuButton = /** @type {HTMLButtonElement} */ (
            this.element.querySelector(`[data-action="back"]`)
        );
        this.refreshButton = /** @type {HTMLButtonElement} */ (
            this.element.querySelector(`[data-action="refresh"]`)
        );

        this.lobbiesElement = /** @type {HTMLUListElement} */ (
            this.element.querySelector("[data-lobby-list]")
        );
        this.lobbies = [];
        this.showedLobbies = [];

        this.dataLobbyCount = this.element.querySelector("[data-lobby-count]");
        this.dataLobbyEmpty = this.element.querySelector("[data-lobby-empty]");
        this.dataListHeader = this.element.querySelector("[data-list-header]");

        this.joinByCodeForm = /** @type {HTMLFormElement} */ (
            this.element.querySelector("[data-lobby-code-form]")
        );
        this.codeInput = /** @type {HTMLInputElement} */ (
            this.element.querySelector("[data-lobby-code]")
        );
        this.searchLobbyInput = /** @type {HTMLInputElement} */ (
            this.element.querySelector("[data-lobby-search]")
        );
        this.gameModeFilterSelect = /** @type {HTMLSelectElement} */ (
            this.element.querySelector("[data-lobby-mode-filter]")
        );
        this.sortLobbySelect = /** @type {HTMLSelectElement} */ (
            this.element.querySelector("[data-lobby-sort]")
        );

        /** @type {((lobbyId: string) => void) | null} */
        this.joinLobbyCallback = null;

        /** @type {((code: string) => void) | null} */
        this.joinByCodeCallback = null;

        /** @type {(() => void) | null} */
        this.refreshCallback = null;

        /** @type {(() => void) | null} */
        this.backCallback = null;

        this.addJoinLobbyListener();
        this.addCodeListeners();
        this.addBackListener();
        this.addRefreshListener();
        this.addDisplayLobbiesListeners();
    }

    /**
     * @param {Array} lobbies
     */
    applyLobbies(lobbies) {
        this.lobbies = Array.isArray(lobbies)
            ? lobbies.filter(
                  (lobby) => !lobby.isGameActive && !lobby.isStarting,
              )
            : [];

        this.updateDisplayedLobbies();
    }

    renderLobbies() {
        this.lobbiesCount = this.showedLobbies.length;
        this.updateLobbyCount();
        const fragment = document.createDocumentFragment();
        this.showedLobbies.forEach((lobby) => {
            const lobbyElement = this.createLobbyItem(lobby);
            fragment.appendChild(lobbyElement);
        });

        this.lobbiesElement.replaceChildren(fragment);
    }

    createLobbyItem(lobby) {
        const lobbyElement = document.createElement("li");
        lobbyElement.classList.add("join-lobby-item");
        lobbyElement.dataset.lobbyId = lobby.id;
        lobbyElement.innerHTML = `
                <div class="join-lobby-info">
                    <span class="join-lobby-name"></span>
                    <span class="join-lobby-host"></span>
                </div>

                <span class="join-lobby-mode" data-label="Game mode"></span>
                <span class="join-lobby-map" data-label="Map"></span>
                <span class="join-lobby-players" data-label="Players"></span>

                <button type="button" data-action="join">
                    Join
                </button>
        `;
        const lobbyName = lobbyElement.querySelector(".join-lobby-name");
        lobbyName.textContent = lobby.name;

        const lobbyHost = lobbyElement.querySelector(".join-lobby-host");
        lobbyHost.textContent = lobby.host;

        const lobbyMode = lobbyElement.querySelector(".join-lobby-mode");
        lobbyMode.textContent = lobby.mode;

        const lobbyMap = lobbyElement.querySelector(".join-lobby-map");
        lobbyMap.textContent = getMapName(lobby.map);

        const lobbyPlayers = lobbyElement.querySelector(".join-lobby-players");
        lobbyPlayers.textContent = this.formatPlayers(lobby);

        const joinButton = lobbyElement.querySelector(`[data-action="join"]`);
        joinButton.setAttribute("aria-label", `Join ${lobby.name}`);

        this.applyFullLobby(lobby, lobbyElement);

        return lobbyElement;
    }

    applyFullLobby(lobby, lobbyElement) {
        if (this.isFull(lobby)) {
            const lobbyPlayers = lobbyElement.querySelector(
                ".join-lobby-players",
            );
            const joinButton =
                lobbyElement.querySelector(`[data-action="join"]`);

            lobbyElement.classList.add("lobby-full");

            lobbyPlayers.classList.add("players-full");
            lobbyPlayers.textContent = `${lobbyPlayers.textContent} • full`;

            joinButton.disabled = true;
            joinButton.textContent = "Full";
            joinButton.classList.add("join-button-full");
        }
    }

    applySearchFilter(lobbies) {
        const query = this.searchLobbyInput.value.trim().toLowerCase();

        return lobbies.filter((lobby) => {
            return (
                lobby.name.toLowerCase().includes(query) ||
                lobby.host.toLowerCase().includes(query)
            );
        });
    }

    applyGameModeFilter(lobbies) {
        const query = this.gameModeFilterSelect.value;

        if (query === "all") {
            return lobbies;
        }

        return lobbies.filter((lobby) => {
            return this.normalizeGameMode(lobby.mode) === query;
        });
    }

    normalizeGameMode(mode) {
        const normalizedMode = String(mode).trim().toLowerCase();

        if (normalizedMode === "free for all") {
            return "ffa";
        }

        return normalizedMode;
    }

    applySort(lobbies) {
        const query = this.sortLobbySelect.value;
        const sortedLobbies = [...lobbies];

        if (query === "players") {
            return sortedLobbies.sort((firstLobby, secondLobby) => {
                return (
                    secondLobby.players.length - firstLobby.players.length ||
                    firstLobby.name.localeCompare(secondLobby.name)
                );
            });
        }

        return sortedLobbies.sort((firstLobby, secondLobby) => {
            const firstAvailableSlots =
                firstLobby.maxPlayers - firstLobby.players.length;
            const secondAvailableSlots =
                secondLobby.maxPlayers - secondLobby.players.length;

            return (
                secondAvailableSlots - firstAvailableSlots ||
                firstLobby.name.localeCompare(secondLobby.name)
            );
        });
    }

    updateDisplayedLobbies() {
        let result = this.lobbies;

        result = this.applySearchFilter(result);

        result = this.applyGameModeFilter(result);

        result = this.applySort(result);

        this.showedLobbies = result;
        this.renderLobbies();
    }

    updateLobbyCount() {
        const totalLobbyCount = this.lobbies.length;

        if (this.lobbiesCount === 0) {
            this.dataLobbyEmpty.hidden = false;
            this.dataListHeader.hidden = true;
            this.dataLobbyEmpty.textContent =
                totalLobbyCount === 0
                    ? "No available lobbies"
                    : "No lobbies match your filters";
        } else {
            this.dataLobbyEmpty.hidden = true;
            this.dataListHeader.hidden = false;
        }

        if (this.lobbiesCount !== totalLobbyCount) {
            this.dataLobbyCount.textContent = `${this.lobbiesCount} of ${totalLobbyCount} open lobbies`;
            return;
        }

        this.dataLobbyCount.textContent = `${this.lobbiesCount} open ${this.lobbiesCount === 1 ? "lobby" : "lobbies"}`;
    }

    isFull(lobby) {
        return lobby.players.length >= lobby.maxPlayers;
    }

    formatPlayers(lobby) {
        const maxPlayers = lobby.maxPlayers;
        const playersIn = lobby.players.length;
        return `${playersIn}/${maxPlayers}`;
    }

    addJoinLobbyListener() {
        this.lobbiesElement.addEventListener("click", (event) => {
            if (!(event.target instanceof Element)) {
                return;
            }
            const joinButton = event.target.closest(`[data-action="join"]`);

            if (!joinButton) {
                return;
            }

            const lobbyElement = /** @type {HTMLElement|null} */ (
                joinButton.closest("[data-lobby-id]")
            );

            if (!lobbyElement) {
                return;
            }

            this.joinLobbyCallback?.(lobbyElement.dataset.lobbyId);
        });
    }

    addCodeListeners() {
        this.joinByCodeForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const code = this.codeInput.value.trim().toUpperCase();

            const isCodeValid = code.length === 6;

            if (!isCodeValid) {
                this.applyCodeError("Lobby code must be 6 characters");
                return;
            }
            this.applyCodeError("");

            this.joinByCodeCallback?.(code);
        });

        this.codeInput.addEventListener("input", () => {
            const code = this.codeInput.value.trim().toUpperCase();
            if (code === "") {
                this.applyCodeError("");
            }
        });
    }

    addBackListener() {
        this.backToMenuButton.addEventListener("click", () => {
            this.backCallback?.();
        });
    }

    addRefreshListener() {
        this.refreshButton.addEventListener("click", () => {
            this.refreshCallback?.();
        });
    }

    addDisplayLobbiesListeners() {
        this.searchLobbyInput.addEventListener("input", () => {
            this.updateDisplayedLobbies();
        });
        this.gameModeFilterSelect.addEventListener("change", () => {
            this.updateDisplayedLobbies();
        });
        this.sortLobbySelect.addEventListener("change", () => {
            this.updateDisplayedLobbies();
        });
    }

    /**
     * @param {(lobbyId: string) => void} callback
     */
    onJoinLobby(callback) {
        this.joinLobbyCallback = callback;
    }

    /**
     * @param {(code: string) => void} callback
     */
    onJoinByCode(callback) {
        this.joinByCodeCallback = callback;
    }

    /**
     * @param {() => void} callback
     */
    onBack(callback) {
        this.backCallback = callback;
    }

    /**
     * @param {() => void} callback
     */
    onRefresh(callback) {
        this.refreshCallback = callback;
    }

    applyCodeError(message) {
        const errorElement = this.joinByCodeForm?.querySelector(
            ".join-lobby-code-error",
        );

        if (!this.joinByCodeForm) {
            console.warn("Join by code form not found");
            return;
        }

        if (!(errorElement instanceof HTMLSpanElement)) {
            console.warn("Code error element not found");
            return;
        }

        this.codeInput.setAttribute("aria-invalid", String(message !== ""));
        errorElement.hidden = message === "";
        errorElement.textContent = message;
    }
}
