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
});

socketClient.onBulletsUpdated((bullets) => {
    gameScreen.gameMap.renderBullets(bullets);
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

// ===== Main menu events =====

const mockLobby = {
    code: "ABC123",
    hostId: "player-1",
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

socketClient.onLobbiesUpdated((lobbies) => {
    joinLobbyMenu.applyLobbies(lobbies);
});

mainMenu.onCreateLobby(async () => {
    if (!authController.isLoggedIn()) {
        authModal.show();
        return;
    }

    mockLobby.players[0].name =
        authController.currentUser?.username ?? mockLobby.players[0].name;

    const { code } = await socketClient.createLobby({
        hostName: mockLobby.players[0].name,
        maxPlayers: mockLobby.maxPlayers,
    });

    mockLobby.code = code;
    lobbyMenu.applyLobby(mockLobby, "player-1");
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

// ===== Lobby menu events =====

const mockCurrentPlayerId = "player-1";
lobbyMenu.onMaxPlayersChange((maxPlayers) => {
    mockLobby.maxPlayers = maxPlayers;
    lobbyMenu.applyLobby(mockLobby, mockCurrentPlayerId);
});

lobbyMenu.onToggleReady((isReady) => {
    const currentPlayerId = lobbyMenu.currentPlayerId;
    mockLobby.players.find((player) => player.id === currentPlayerId).isReady =
        isReady;
    lobbyMenu.applyLobby(mockLobby, currentPlayerId);
});

lobbyMenu.onStartGame(() => {
    console.log("Game started");
});

lobbyMenu.onBackToMain(() => {
    showScreen(mainMenu);
});

lobbyMenu.onLeave(() => {
    socketClient.leaveLobby();
    showScreen(mainMenu);
});

// ===== Join lobby menu events =====

const mockLobbies = [
    {
        id: "1",
        name: "MyLobby",
        host: "Ilja",
        mode: "Teams",
        map: "Random",
        players: ["player1"],
        maxPlayers: 4,
    },
    {
        id: "2",
        name: "Lobby",
        host: "Ramses",
        mode: "Teams",
        map: "Random",
        players: ["player1", "player3"],
        maxPlayers: 6,
    },
    {
        id: "3",
        name: "No one",
        host: "nobody",
        mode: "Teams",
        map: "Random",
        players: ["player1", "player2", "player3"],
        maxPlayers: 3,
    },
];

joinLobbyMenu.applyLobbies(mockLobbies);

// setTimeout(() => {
//     joinLobbyMenu.applyLobbies([]);
// }, 2000);

// setTimeout(() => {
//     joinLobbyMenu.applyLobbies(mockLobbies.slice(0, 2));
// }, 4000);

joinLobbyMenu.onJoinLobby((lobbyId) => {
    console.log(lobbyId);
});

// ===== Game events =====

gameOpener.addEventListener("click", () => {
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
