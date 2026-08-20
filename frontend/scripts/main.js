import { AuthController } from "./controllers/AuthController.js";
import { AuthModal } from "./ui/AuthModal.js";
import { CreateLobbyMenu } from "./ui/CreateLobbyMenu.js";
import { JoinLobbyMenu } from "./ui/JoinLobbyMenu.js";
import { MainMenu } from "./ui/MainMenu.js";
import { ChatBox } from "./ui/ChatBox.js";
import { SocketClient } from "./network/SocketClient.js";
import { PauseMenuModal } from "./ui/PauseMenuModal.js";

// ===== UI initialization =====

const mainMenu = new MainMenu(document.querySelector("#main-menu"));

const createLobbyMenu = new CreateLobbyMenu(
    document.querySelector("#create-lobby-menu"),
);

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

// ===== Controller initialization =====

const authController = new AuthController(authModal, authButton);

// Network <-> UI bindings

const socketClient = new SocketClient();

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

// ===== Main menu events =====

mainMenu.onCreateLobby(() => {
    mainMenu.hide();
    createLobbyMenu.show();
});

mainMenu.onJoinLobby(() => {
    mainMenu.hide();
    joinLobbyMenu.show();
});

// ===== Create lobby menu events =====

createLobbyMenu.onCreate(() => {
    console.log("Created");
});

createLobbyMenu.onBack(() => {
    createLobbyMenu.hide();
    mainMenu.show();
});

// ===== Join lobby menu events =====

joinLobbyMenu.onJoin(() => {
    console.log("Created");
});

joinLobbyMenu.onBack(() => {
    joinLobbyMenu.hide();
    mainMenu.show();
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
    console.log("open settings");
});

// ===== App start =====

mainMenu.show();
pauseMenuModal.enableEscapeToggle();
chatBox.hide();
chatToggle.hidden = false;

// == Placeholders ==

socketClient.onConnectedCount((count) => {
    chatBox.setConnectedCount(count);
});
