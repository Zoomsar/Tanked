import { CreateLobbyMenu } from "./ui/CreateLobbyMenu.js";
import { JoinLobbyMenu } from "./ui/JoinLobbyMenu.js";
import { MainMenu } from "./ui/MainMenu.js";
import { ChatBox } from "./ui/ChatBox.js";
import { SocketClient } from "./network/SocketClient.js";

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

// Network <-> UI bindings

const socketClient = new SocketClient();

chatBox.onSend((message) => {
    socketClient.sendMessage(message);

    chatBox.addMessage({
        time: new Date().toLocaleTimeString("en-GB"),
        user: "You",
        text: message,
    });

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

// ===== App start =====

mainMenu.show();
chatBox.hide();
chatToggle.hidden = false;

// == Placeholders ==

chatBox.setConnectedCount(3);

chatBox.renderUsers([
    { name: "Ilja" },
    { name: "Ramses" },
    { name: "TestUser" },
]);

const placeholderMessages = [
    {
        time: "14:35:21",
        user: "Player_1",
        action: "joined",
    },
    {
        time: "14:35:27",
        user: "Player_2",
        action: "joined",
    },
    {
        time: "14:36:02",
        user: "Player_3",
        action: "joined",
    },
    {
        time: "14:36:15",
        user: "Player_2",
        action: "left",
    },
];

placeholderMessages.forEach((message) => {
    chatBox.addSystemMessage(message);
});
