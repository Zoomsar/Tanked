import { AuthController } from "./controllers/AuthController.js";
import { AuthModal } from "./ui/AuthModal.js";
import { LobbyMenu } from "./ui/LobbyMenu.js";
import { JoinLobbyMenu } from "./ui/JoinLobbyMenu.js";
import { MainMenu } from "./ui/MainMenu.js";
import { ChatBox } from "./ui/ChatBox.js";
import { SocketClient } from "./network/SocketClient.js";
import { PauseMenuModal } from "./ui/PauseMenuModal.js";
import { GameScreen } from "./ui/gameScreen/GameScreen.js";
import { GameController } from "./controllers/GameController.js";
import { TankController } from "./controllers/TankController.js";
import { JoinLobbyController } from "./controllers/JoinLobbyController.js";
import { LobbyMenuController } from "./controllers/LobbyMenuController.js";
import { InputHandler } from "./inputs/InputHandler.js";
import { Tank } from "../../shared/game/Tank.js";
import { GameLoop } from "../core/GameLoop.js";
import { loadHtml } from "../html/loadHtml.js";
import { SettingsModal } from "./ui/SettingsModal.js";
import { setupSettings } from "./ui/settings/setupSettings.js";

// ===== APP initialization =====

const app = document.querySelector("#app");

if (!(app instanceof HTMLElement)) {
    throw new Error("App element not found");
}

const parts = await Promise.all([
    loadHtml("/html/game.html"),
    loadHtml("/html/main-menu.html"),
    loadHtml("/html/lobby-menu.html"),
    loadHtml("/html/join-lobby-menu.html"),
    loadHtml("/html/auth-modal.html"),
    loadHtml("/html/pause-menu.html"),
    loadHtml("/html/chat-box.html"),
    loadHtml("/html/settings-modal.html"),
]);

app.innerHTML = parts.join("");

// ===== UI initialization =====

const mainMenu = new MainMenu(document.querySelector("#main-menu"));

const mainMenuOpener = document.querySelector(".open-main-menu");

if (!(mainMenuOpener instanceof HTMLButtonElement)) {
    throw new Error("Main menu button not found");
}

const lobbyMenu = new LobbyMenu(document.querySelector("#create-lobby-menu"));

const joinLobbyMenu = new JoinLobbyMenu(
    document.querySelector("#join-lobby-menu"),
);
const chatBox = new ChatBox(document.querySelector("#chat-box"));

const chatToggle = document.querySelector('[data-action="open-chat"]');

if (!(chatToggle instanceof HTMLButtonElement)) {
    throw new Error("Chat toggle button not found");
}

const authModal = new AuthModal(document.querySelector("#auth-modal"));

const authButton = document.querySelector(`[data-action="show-auth-modal"]`);

if (!(authButton instanceof HTMLButtonElement)) {
    throw new Error("Auth button not found");
}

const pauseMenuModal = new PauseMenuModal(
    document.querySelector("#pause-menu"),
);

const gameScreen = new GameScreen(document.querySelector("#game"));

const gameOpener = document.querySelector(`[data-action="open-game"]`);

if (!(gameOpener instanceof HTMLButtonElement)) {
    throw new Error("Game button not found");
}

const settingsModal = new SettingsModal(
    document.querySelector("#settings-modal"),
);

const screens = [mainMenu, joinLobbyMenu, lobbyMenu, gameScreen];

function showScreen(screen) {
    screens.forEach((screen) => {
        screen.hide();
    });
    screen.show();
}

// Network <-> UI bindings

const socketClient = new SocketClient();

gameScreen.gameMap.bindSocket(socketClient);

chatBox.onSend((text) => {
    const message = {
        time: new Date().toLocaleTimeString("en-GB"),
        user: socketClient.getId(),
        text,
    };

    socketClient.sendMessage(message);
    chatBox.addMessage(message);
    chatBox.clearInput();
});

socketClient.onMessage((message) => {
    chatBox.addMessage(message);
});

socketClient.onUsersUpdated((users) => {
    chatBox.renderUsers(users);
});

socketClient.onPlayersUpdated((players) => {
    gameScreen.gameMap.renderPlayers(players, socketClient.getId());
    gameScreen.gameHud.playersStats.setPlayers(players);

    if (isGameActive && players.length > 1) {
        const playersWithLives = players.filter(
            (player) => (player.lives ?? currentMaxLives) > 0,
        );

        if (playersWithLives.length <= 1) {
            gameScreen.gameHud.timer.triggerGameOver(endGameSession);
        }
    }
});

socketClient.onBulletsUpdated((bullets) => {
    gameScreen.gameMap.renderBullets(bullets);
});

socketClient.onPowerUpsUpdated((powerUps) => {
    gameScreen.gameMap.renderPowerUps(powerUps);
});

socketClient.onGameMapUpdated((mapId) => {
    gameScreen.gameMap.setMap(mapId);
});

// ===== Controller initialization =====

const inputHandler = new InputHandler();

const playerTank = new Tank("local-player", { x: 100, y: 100 });

const authController = new AuthController(authModal, authButton);

const gameController = new GameController(gameScreen, gameOpener);

const tankController = new TankController(
    playerTank,
    inputHandler,
    socketClient,
);

let isGameActive = false;
let currentMaxLives = 5;

function endGameSession() {
    isGameActive = false;
    tankController.isEnabled = false;
    gameScreen.gameMap.isEnabled = false;
}

function startGameSession(durationInSeconds = 180, maxLives = 5) {
    showScreen(gameScreen);
    currentMaxLives = maxLives;
    /** @type {HTMLButtonElement} */ (mainMenuOpener).hidden = false;
    /** @type {HTMLButtonElement} */ (gameOpener).hidden = true;
    gameScreen.gameHud.playersStats.setMaxLives(maxLives);
    gameScreen.gameHud.timer.startCountdown(
        durationInSeconds,
        () => {
            isGameActive = false;
            tankController.isEnabled = false;
            gameScreen.gameMap.isEnabled = false;
        },
        () => {
            isGameActive = true;
            tankController.isEnabled = true;
            gameScreen.gameMap.isEnabled = true;
        },
        () => {
            endGameSession();
        },
    );
}

const lobbyMenuController = new LobbyMenuController(
    lobbyMenu,
    socketClient,
    () => showScreen(mainMenu),
    (gameTime, maxLives) => {
        startGameSession(gameTime, maxLives);
    },
);

const joinLobbyController = new JoinLobbyController(
    joinLobbyMenu,
    socketClient,
    () => showScreen(mainMenu),
    (lobby) => {
        lobbyMenuController.setLobby(lobby, socketClient.getId());
        showScreen(lobbyMenu);
    },
    () => authController.currentUser?.username ?? "Guest",
);

// ===== Main menu events =====

const mockLobby = {
    code: "ABC123",
    hostId: "player-1",
    map: "random",
    maxPlayers: 4,
    players: [
        {
            id: "player-1",
            name: "Guest",
            color: "#2ecc5f",
            isReady: false,
        },
    ],
};

mainMenu.onCreateLobby(async () => {
    if (!authController.isLoggedIn()) {
        authModal.show();
        return;
    }

    mockLobby.players[0].name =
        authController.currentUser?.username ?? mockLobby.players[0].name;
    mockLobby.players[0].id = socketClient.getId();
    mockLobby.hostId = socketClient.getId();

    await lobbyMenuController.createLobby(
        mockLobby,
        mockLobby.players[0].name,
        socketClient.getId(),
    );
    showScreen(lobbyMenu);
});

mainMenu.onJoinLobby(() => {
    if (!authController.isLoggedIn()) {
        authModal.show();
        return;
    }

    showScreen(joinLobbyMenu);
});

mainMenuOpener.addEventListener("click", () => {
    showScreen(mainMenu);
    gameOpener.hidden = false;
    mainMenuOpener.hidden = true;
});

mainMenu.onStats(() => {
    console.log("Stats opened");
});

mainMenu.onSettings(() => {
    settingsModal.show();
});

// ===== Game events =====

gameOpener.addEventListener("click", () => {
    // for dev purposes
    gameScreen.gameMap.setMap("switchback"); // twin-forts, crossroads, switchback
    showScreen(gameScreen);
    mainMenuOpener.hidden = false;
    gameOpener.hidden = true;
});

// ===== Chat box events =====

chatBox.onMinimize(() => {
    chatBox.hide();
    chatToggle.hidden = false;
});

chatToggle.addEventListener("click", () => {
    chatBox.show();
    chatToggle.hidden = true;
});

// ===== Pause menu events =====

pauseMenuModal.onLeaveGame(() => {
    pauseMenuModal.hide();
    console.log("leave game event");
});

pauseMenuModal.onOpenSettings(() => {
    settingsModal.show();
});

// ===== App start =====

pauseMenuModal.enableEscapeToggle();
chatBox.hide();
showScreen(mainMenu);
chatToggle.hidden = false;
setupSettings(settingsModal);

const game = new GameLoop();

game.add(tankController);
game.start();

// == Placeholders ==

socketClient.onConnectedCount((count) => {
    chatBox.setConnectedCount(count);
});
