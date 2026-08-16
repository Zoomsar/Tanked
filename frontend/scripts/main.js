import { MainMenu } from "./ui/MainMenu.js";

const mainMenu = new MainMenu(document.querySelector("#main-menu"));

mainMenu.onCreateLobby(() => {
    console.log("Create lobby");
});

mainMenu.onJoinLobby(() => {
    console.log("Join lobby");
});

mainMenu.show();
