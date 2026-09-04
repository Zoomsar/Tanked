# Tanked! 🪖

"Tanked!" is a multiplayer game with tanks. The game is similar to Wii Plays "Tanks!" minigame and also Ataris "Combat".

## Tech stack

### Programming languages

- JS
- HTML
- CSS

### Libraries and frameworks

- Node
- Socket
- Express

### Database

- PostgreSQL

## Main game features

- 2-4 players
- variable maps
- the tanks bullets ricochet of walls
- FFA and teams mode
- WASD for moving tank, mouse for shooting and aiming
- time limit and player lives set by lobby host
- custom power-ups

## Main UI fetaures

- create and join game through main menu
- see players list in lobbies
- users must login and have different usernames
- jank free and minimum 60 FPS
- open menu while in-game and be able to quit game and change settings
- no use of the `<canvas>` element
- player stats are saved (wins, losses)

## Backend handles:

- user authentication
- multiplayer sync
- matchmaking
- saving scores
- game state

## Frontend handles:

- DOM elements
- UI
- animations

## Both backend and frontend handle:

- user input
- tank movement
- bullet trajectory
- collision

## Start project

To run the project on your own computer:

1. Clone the repository and open the project folder.
2. Install the dependencies with `npm install`.
3. Open psql, pgAdmin or another PostgreSQL client and create a database.
4. Create a .env file and enter your db information (take a look at .env.example).
5. Create the db tables by inserting setup.sql (in backend folder) into your query tool.
6. Then finally, in terminal, run `npm run dev`.

(For review team: the game can also be tested online, so project setup is not needed. Contact project leader to get game link.)

## Full project structure

```text
multi-player/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── socketAuthMiddleware.js
│   ├── routes/
│   │   └── authRoutes.js
│   ├── services/
│   │   └── statisticService.js    # Player and match statistics
│   ├── sql/
│   │   └── setup.sql              # Database table setup
│   ├── types/
│   │   └── express.d.ts
│   └── server.js                  # Express and Socket.IO server
│
├── frontend/
│   ├── assets/
│   │   ├── audio/
│   │   ├── bullet/
│   │   ├── explosion/
│   │   ├── explosion-v2/
│   │   ├── sounds/
│   │   └── tank/
│   ├── audio/
│   │   ├── LoopingSound.js
│   │   └── SoundEffects.js
│   ├── core/
│   │   └── GameLoop.js             # Main animation loop
│   ├── css/
│   │   ├── components/
│   │   ├── game/
│   │   │   ├── gameHood.css
│   │   │   └── tank.css
│   │   ├── base.css
│   │   ├── layout.css
│   │   ├── reset.css
│   │   ├── styles.css
│   │   └── variables.css
│   ├── html/
│   │   ├── auth-modal.html
│   │   ├── chat-box.html
│   │   ├── game.html
│   │   ├── join-lobby-menu.html
│   │   ├── loadHtml.js
│   │   ├── lobby-menu.html
│   │   ├── main-menu.html
│   │   ├── pause-menu.html
│   │   ├── settings-modal.html
│   │   └── statistics-modal.html
│   ├── scripts/
│   │   ├── api/
│   │   ├── controllers/
│   │   │   ├── AuthController.js
│   │   │   ├── GameController.js
│   │   │   ├── JoinLobbyController.js
│   │   │   ├── LobbyMenuController.js
│   │   │   └── TankController.js
│   │   ├── game/
│   │   │   └── rendering/
│   │   │       ├── BulletView.js
│   │   │       ├── ExplosionView.js
│   │   │       ├── GameMap.js
│   │   │       └── TankView.js
│   │   ├── inputs/
│   │   │   └── InputHandler.js
│   │   ├── network/
│   │   │   └── SocketClient.js
│   │   ├── ui/
│   │   │   ├── gameScreen/
│   │   │   │   ├── GameHud.js
│   │   │   │   ├── GameResultOverlay.js
│   │   │   │   ├── GameScreen.js
│   │   │   │   ├── PlayerStats.js
│   │   │   │   ├── PlayersStats.js
│   │   │   │   └── Timer.js
│   │   │   ├── settings/
│   │   │   │   ├── Setting.js
│   │   │   │   ├── SettingSelect.js
│   │   │   │   ├── SettingSlider.js
│   │   │   │   ├── SettingToggle.js
│   │   │   │   └── setupSettings.js
│   │   │   ├── AuthModal.js
│   │   │   ├── ChatBox.js
│   │   │   ├── JoinLobbyMenu.js
│   │   │   ├── LobbyMenu.js
│   │   │   ├── MainMenu.js
│   │   │   ├── Menu.js
│   │   │   ├── PauseMenuModal.js
│   │   │   ├── SettingsModal.js
│   │   │   └── StatisticsModal.js
│   │   ├── authValidation.js
│   │   └── main.js                 # Frontend entry point
│   ├── settings/
│   │   ├── Settings.js
│   │   └── defaultSettings.js
│   └── index.html                  # Frontend entry page
│
├── shared/
│   ├── constants/
│   │   ├── gameConstants.js
│   │   ├── mapLayouts.js
│   │   └── playerColors.js
│   └── game/
│       ├── Tank.js
│       ├── collision.js
│       └── movement.js
│
├── .env.example                    # Environment variable template
├── .gitignore
├── .prettierrc
├── globals.d.ts
├── jsconfig.json
├── package.json
└── README.md
```
