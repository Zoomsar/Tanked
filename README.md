Tank minigame!

In this project, we will try to create a simple multiplayer game with tanks. The game will be similar to Wii Plays "Tanks!" minigame and also Ataris "Combat" (see links below for reference).

Main game features:

- 2-4 players
- variable maps (min 3, max 5)
- the tanks bullet must ricochet of walls (atleast 1 time)
- FFA and teams mode
- WASD for moving tank, cursor for shooting and aiming
- 3 minute time limit with 5 lives for each player
- CANNOT spam rockets (in default state)
- SFX
- Power-ups (spam rockets, multiple ricochet, go invisible and more)
- Custom gamemodes (dark mode for example, where you have limited vision of map)

Main UI fetaures:

- create and join game through main menu
- see players list in lobbies
- (add friends)
- users must login and have different usernames
- jank free and minimum 60 FPS
- open menu while in-game and be able to quit game and change settings
- !!!No use of the `<canvas>` element!!! Map will be created with other dom elements, mainly `<div>`'s
- player stats are saved (wins, losses)

Programming languages:

- JS, HTML and CSS
- libraries and frameworks: Node, Socket, Express
- database: PostgreSQL

Backend will handle:

- user login and user info storage
- multiplayer sync
- matchmaking
- saving scores
- game state

Frontend will handle:

- DOM elements
- input handling
- tank movement
- bullet trajectory
- collisions
- UI
- animations

For developers:

- to start project, install the dependencies with `npm install` then run `npm run dev`
- prettifier is also supported, to format entire project run `npm run format`

Useful links:

- "Combat" wiki article: https://en.wikipedia.org/wiki/Combat_(video_game)
- "Tanks!" playthrough: https://www.youtube.com/watch?v=t6ktp0gn930
- "Tanks!" article: http://localhost:3000/users?name=kuil
