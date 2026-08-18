import { AuthModal } from "./ui/AuthModal.js";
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

const authModal = new AuthModal(document.querySelector("#auth-modal"));

const authOpen = document.querySelector(`[data-action="show-auth-modal"]`);

if (!(authOpen instanceof HTMLButtonElement)) {
    throw new Error("Chat toggle button not found");
}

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

// ===== Auth Modal events =====

authModal.onLogin(() => {
    console.log("Login try");
});

authModal.onRegister(() => {
    console.log("Register try");
});

authOpen.addEventListener("click", () => {
    authModal.show();
});

// ===== App start =====

mainMenu.show();
