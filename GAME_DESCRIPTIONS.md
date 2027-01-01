# Airplane Arcade - Game Descriptions

Complete list of all 66 games with their descriptions.

## Play vs Computer (Multiplayer Games)

1. **Tic-Tac-Toe** ❌ - Beat the unbeatable CPU
2. **Chess** ♟️ - Full chess vs computer
3. **Checkers** 🔴 - American draughts vs computer
4. **Connect Four** 🔴 - Drop discs, get four
5. **Dots & Boxes** 🔲 - Close the most boxes
6. **Go 9×9** ⚪ - Surround and capture
7. **Gomoku** ⭕ - Five in a row
8. **Ludo** 🎯 - Race your tokens home
9. **Mancala** 🥜 - Kalah: sow seeds, capture
10. **Nim** 🪵 - Take the last stick to win
11. **Pig Dice** 🎲 - Push your luck to 100
12. **Rock Paper Scissors** ✂️ - First to 5 wins
13. **Reversi** ⚫ - Flip the opponent's discs
14. **Backgammon** 🎲 - Race, hit and bear off
15. **Battleship** 🚢 - Sink the CPU fleet
16. **Blackjack** 🃏 - Beat the dealer to 21
17. **Pong** 🏓 - Drag to move, first to 7
18. **Tactics** ⚔️ - Mini turn-based battle

## 3D Multiplayer Games

19. **Air Hockey 3D** 🏒 - Drag or tilt your mallet, first to 7
20. **Bowling 3D** 🎳 - Swipe to throw, 10 frames vs CPU
21. **Mini Golf 3D** ⛳ - 9 holes, drag back to putt, ghost CPU
22. **Turbo Racing** 🏎️ - Tilt to steer, 3 laps vs 3 CPUs
23. **Tank Battle 3D** 🪖 - Move & aim sticks, ricochet shots, 1 vs 3 CPUs

## Solo Games (Single Player)

24. **Snake** 🐍 - Swipe to steer
25. **Tetris** 🧱 - Tap rotate, drag to move
26. **2048** 🔢 - Swipe to merge tiles
27. **Minesweeper** 💣 - Tap to dig, hold to flag
28. **Sudoku** 🔟 - Classic number puzzle
29. **Wordle** 🟩 - Guess the 5-letter word
30. **Word Search** 🔍 - Find the hidden words
31. **Hangman** 🔤 - Guess the word
32. **Memory Match** 🧠 - Find all the pairs
33. **Simon** 🎵 - Repeat the pattern
34. **Lights Out** 💡 - Turn every light off
35. **Mastermind** 🎯 - Crack the colour code
36. **Nonogram** 🖼️ - Picross number pictures
37. **15 Puzzle** 🔳 - Slide tiles into order
38. **Whack-a-Mole** 🔨 - 30 seconds, hit them all
39. **Match 3** 🍬 - Swap gems, 30 moves
40. **Stack** 🏗️ - Tap to drop blocks
41. **Breakout** 🧩 - Drag the paddle
42. **Asteroids** ☄️ - Rotate, thrust, blast rocks
43. **Flappy Plane** 🛩️ - Tap to fly
44. **Invaders** 👾 - Drag to move, auto-fire
45. **FreeCell** 🃏 - 4 free cells, almost always winnable
46. **Klondike** 🂡 - Classic solitaire, draw 1 or 3
47. **Spider** 🕷️ - Build K–A runs, 1 or 2 suits
48. **Mahjong** 🀄 - Match free tiles, turtle layout
49. **Sokoban** 📦 - Push boxes onto goals
50. **Roguelike** 🗡️ - 10 floors, permadeath
51. **Tower Defense** 🏰 - Endless waves, 3 maps, 3 difficulties, 6 towers with branching upgrades
52. **Idle Bakery** 🍪 - Tap, build, prestige
53. **Sky Runner** 🏃 - Run, jump, stomp, reach the flag
54. **Flight MX-1313** 📜 - Branching airplane mystery

## 3D Solo Games

55. **Tilt Maze** 🔮 - Tilt the board, roll to the goal
56. **Paper Plane** ✈️ - Tilt to glide through rings
57. **Pinball 3D** 📍 - Flippers, bumpers, nudge & multipliers
58. **Ball Course** 🏀 - Tilt the platform, reach the goal
59. **Temple Dash 3D** 🏃 - Tilt or swipe to dash, jump & slide
60. **Alpine Ski** 🎿 - Carve, tuck, jump & pass the gates
61. **Slope Rush** ⛷️ - Steer down an endless slope
62. **Star Fighter** 🚀 - Tilt to fly, shoot, survive waves
63. **Rubik Cube** 🧊 - 3×3 & 2×2 cube, drag to turn
64. **Alien Blaster 3D** 🔫 - Retro FPS – tilt to aim
65. **Maze Runner FPS** 🧭 - First-person maze, find keys, dodge the monster
66. **Tower Builder 3D** 🗼 - Stack sliding blocks in 3D, tap to drop

## Implementation Features

### 1. IndexedDB Persistence
- **G.saveGameState(gameId, state)**: Saves game progress to IndexedDB
- **G.loadGameState(gameId)**: Loads saved game progress from IndexedDB
- Automatically triggered on game exit via onExit hook
- Games pass saved state to their start() function

### 2. Resume Game Modal
- When opening a game with saved progress, shows options to:
  - "Resume" - Load the saved game state
  - "New Game" - Start fresh without loading state
- Modal appears before game starts
- Gracefully handles errors if IndexedDB is unavailable

### 3. Scroll Position Memory
- Scroll position on the games menu is saved to localStorage
- When returning to menu, automatically scrolls to previous position
- Updated on every scroll event
- Key: `menuScroll`

### 4. Game Registration Format
```javascript
G.register({
  id: 'unique_id',           // For save/load
  name: 'Game Name',         // Displayed to user
  icon: '🎮',               // Emoji icon
  mp: boolean,              // true = play vs computer, false = solo
  d3: boolean,              // true = 3D game (optional)
  desc: 'Description',      // 30-60 character description
  start(root, savedState) { // savedState param for resuming games
    // Game implementation
  }
})
```

## Game Distribution

- **Multiplayer (vs Computer)**: 18 games
- **Multiplayer 3D**: 5 games
- **Solo**: 30 games
- **Solo 3D**: 12 games
- **Total**: 66 games
