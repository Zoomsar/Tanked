const tank = document.getElementById("tank");
const gameMap = document.querySelector(".game-map");

let tankX = 0;
let tankY = 0;

// Tank Movement
document.addEventListener("keydown", (event) => {
    const game = document.getElementById("game");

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

    // maps inner width - tanks outer width
    const maximumX = gameMap.clientWidth - tank.offsetWidth;
    const maximumY = gameMap.clientHeight - tank.offsetHeight;

    tankX = Math.max(0, Math.min(tankX, maximumX));
    tankY = Math.max(0, Math.min(tankY, maximumY));

    tank.style.transform = `translate(${tankX}px, ${tankY}px)`;
});

export { tank };
