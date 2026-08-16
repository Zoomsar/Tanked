import { CreateLobbyMenu } from "./ui/CreateLobbyMenu.js";
import { JoinLobbyMenu } from "./ui/JoinLobbyMenu.js";
import { MainMenu } from "./ui/MainMenu.js";

// ===== UI initialization =====

const mainMenu = new MainMenu(document.querySelector("#main-menu"));

const createLobbyMenu = new CreateLobbyMenu(
    document.querySelector("#create-lobby-menu"),
);

const joinLobbyMenu = new JoinLobbyMenu(
    document.querySelector("#join-lobby-menu"),
);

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

// ===== App start =====

mainMenu.show();
