# Tanked! 🪖

"Tanked!" is a multiplayer tank game. It is similar to the "Tanks!" minigame from Wii Play and Atari's "Combat".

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
- tank bullets ricochet off walls
- FFA and teams mode
- WASD or arrow keys for moving tanks; mouse for aiming and shooting
- time limit and player lives set by the lobby host
- custom power-ups

## Main UI features

- create and join games through the main menu
- see the player list in lobbies
- users must log in and have unique usernames
- smooth gameplay targeting 60 FPS
- open the in-game menu to quit or change settings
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
4. Create a `.env` file and enter your database information (see `.env.example`).
5. Create the database tables by running `backend/sql/setup.sql` in your query tool.
6. Run `npm run dev` in the terminal.

Game link (project leader must start server): https://smirk-scribble-confider.ngrok-free.dev/

## How to play

1. Create an account or log in from the main menu.
2. Select **Create lobby** to host a game, or select **Join lobby** to enter an available game.
3. The host chooses the map, game mode, player limit, time limit, and lives. All players mark themselves ready before the host starts the game.
4. Move with `W`, `A`, `S`, and `D` or the arrow keys. Aim with the mouse and left-click inside the game map to fire.
5. Bullets bounce off walls, and collected power-ups provide temporary advantages. Eliminate opponents or have the highest number of remaining lives when the timer ends to win.
6. Press `Escape` to open the pause menu. The host can pause a game once for 15 seconds; the pause countdown is shown in the HUD, and movement, aiming, and shooting are disabled until play resumes.
7. Use the pause menu to change settings or leave the game. Your results update your saved win/loss statistics.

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
