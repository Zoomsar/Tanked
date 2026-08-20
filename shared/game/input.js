export function setupInput(socketClient) {
    const game = document.getElementById("game");
    const gameMap = document.querySelector(".game-map");

    let tankX = 0;
    let tankY = 0;

    document.addEventListener("keydown", (event) => {
        if (game.hidden) {
            return;
        }

        switch (event.key.toLowerCase()) {
            case "d":
            case "arrowright":
                tankX += 10;
                break;

            case "a":
            case "arrowleft":
                tankX -= 10;
                break;

            case "w":
            case "arrowup":
                tankY -= 10;
                break;

            case "s":
            case "arrowdown":
                tankY += 10;
                break;

            default:
                return;
        }

        const tankWidth = 50 //px
        const maximumX = gameMap.clientWidth - tankWidth;
        const maximumY = gameMap.clientHeight - tankWidth;

        tankX = Math.max(0, Math.min(tankX, maximumX));
        tankY = Math.max(0, Math.min(tankY, maximumY));

        socketClient.movePlayer(tankX, tankY);
    });
}
