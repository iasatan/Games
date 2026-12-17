# ✈️ Airplane Arcade

71 offline-capable mobile games in a single installable PWA (no dependencies, no build step).

**Play vs computer (23):** Tic-Tac-Toe, Connect Four, Reversi, Rock Paper Scissors, Battleship, Dots & Boxes, Blackjack, Nim, Pig Dice, Pong, Gomoku, Chess, Checkers, Backgammon, Ludo, Mancala, Go 9×9, Tactics, Texas Hold'em, Color Match Cards, Hearts, Crazy Eights, Go Fish

**Solo (31):** Memory, 2048, Snake, Minesweeper, Sudoku, Tetris, Flappy Plane, Breakout, Hangman, Simon, Whack-a-Mole, Lights Out, 15 Puzzle, Mastermind, Stack, Klondike, FreeCell, Spider, Mahjong, Wordle, Word Search, Nonogram, Sokoban, Match 3, Asteroids, Invaders, Sky Runner, Dungeon Crawl, Tower Defense, Flight MX-1313 (text adventure), Idle Bakery

**3D, tilt-controlled (17):** Tilt Maze, Ball Course, Slope Rush, Pinball 3D, Temple Dash 3D, Star Fighter, Paper Plane, Alpine Ski, Turbo Racing, Air Hockey 3D, Bowling 3D, Tank Battle 3D, Rubik Cube, Mini Golf 3D, Maze Runner FPS, Tower Builder 3D, Alien Blaster 3D (Doom/Duke-style FPS). Tap *Enable tilt* in a game to grant iOS motion access; otherwise drag to steer. 3D uses a vendored copy of three.js (`vendor/`).

## Install on iPhone
Open the GitHub Pages URL in Safari once while online → Share → **Add to Home Screen**. It then works fully offline.

## Add a game
Create `games/<name>.js` calling `G.register({id,name,icon,mp,desc,start(root){…}})`, add a script tag in `index.html`, and add the file to `FILES` in `sw.js` (bump `CACHE`).
