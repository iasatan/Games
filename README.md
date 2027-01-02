# ✈️ Airplane Arcade

72 offline-capable mobile games in a single installable PWA (no dependencies, no build step).

Select **Player guide** on the game list to read the rules and controls before starting. During play, select **?** to reopen the guide. Both are available in English and Hungarian.

Tower Defense has no wave limit: play until you run out of lives. Pick one of 3 maps and a difficulty; best scores are kept per map and difficulty. Towers reach level 30; choose a specialization at level 3 and again at levels 5, 10, 15, 20, 25 and 30. The 📡 Beacon and ⛏️ Gold Mine unlock at waves 8 and 12; the mine can produce gold or restore lives each wave. Deploy infantry, archers and air fighters for gold: they fight on their way to the enemy base, where survivors wait until the next wave and then return to your base for another trip. Archers and air fighters can attack flyers; only air enemies attack air fighters. Enemies also include armored, healers, splitters, stealth units and bosses with abilities. Keyboard: Space/Enter next wave, 1–6 pick tower, U upgrade, T targeting, F cycle 1×/2×/3×/10× speed, P pause. The game saves when you return to the game list, even during a wave. Select **Resume** to keep playing, or **New Game** to start over.

**Play vs computer (23):** Tic-Tac-Toe, Connect Four, Reversi, Rock Paper Scissors, Battleship, Dots & Boxes, Blackjack, Nim, Pig Dice, Pong, Gomoku, Chess, Checkers, Backgammon, Ludo, Mancala, Go 9×9, Tactics, Texas Hold'em, Color Match Cards, Hearts, Crazy Eights, Go Fish

**Solo (31):** Memory, 2048, Snake, Minesweeper, Sudoku, Tetris, Flappy Plane, Breakout, Hangman, Simon, Whack-a-Mole, Lights Out, 15 Puzzle, Mastermind, Stack, Klondike, FreeCell, Spider, Mahjong, Wordle, Word Search, Nonogram, Sokoban, Match 3, Asteroids, Invaders, Sky Runner, Dungeon Crawl, Tower Defense, Flight MX-1313 (text adventure), Idle Bakery

**3D (18):** Tilt Maze, Ball Course, Slope Rush, Pinball 3D, Temple Dash 3D, Star Fighter, Paper Plane, Alpine Ski, Turbo Racing, Air Hockey 3D, Bowling 3D, Tank Battle 3D, Rubik Cube, Mini Golf 3D, Maze Runner FPS, Tower Builder 3D, Alien Blaster 3D (Doom/Duke-style FPS), The Last Light. In games that support it, tap *Enable tilt* to grant iOS motion access. 3D uses a vendored copy of three.js (`vendor/`).

**The Last Light:** Drive Pip through three flooded districts, dodge patrol drones, and collect gold power cells to restore the lighthouse. Drag inside the scene or use the arrow keys / WASD to drive. Tap **Link relay** or press **E** near a powered relay. The final transmission determines the ending. The scene uses real-time shadows, GPU-animated water and rain, and dynamic lights. A quality governor starts at *High*, steps up while the game holds 60 fps, and drops a level for good after sustained slow frames, so each phone settles at the richest level it can run smoothly. Press **F** or tap the chapter badge to show FPS and the current quality level.

## Install on iPhone
Open the GitHub Pages URL in Safari once while online → Share → **Add to Home Screen**. It then works fully offline.

## Add a game
Create `games/<name>.js` calling `G.register({id,name,icon,mp,desc,start(root){…}})`, add a script tag in `index.html`, and add the file to `FILES` in `sw.js` (bump `CACHE`).
