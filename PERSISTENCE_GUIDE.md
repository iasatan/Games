# Game Persistence Guide

## Overview

The Airplane Arcade now supports automatic game state persistence using IndexedDB. Players can:
- Resume games where they left off
- Start a fresh game when desired
- Keep their progress across browser sessions
- Browse back to the game list and return exactly where they were scrolled to

## For Players

### Resuming Games
When you open a game that has saved progress:
1. A modal appears asking "Resume Game" or "New Game"
2. Click **Resume** to continue where you left off
3. Click **New Game** to start fresh (the old save will be deleted)

### Scroll Position
The game list remembers where you were scrolled to. When you go back to the menu, it automatically scrolls back to that position.

## For Game Developers

### Available Functions

#### Save Game State
```javascript
await G.saveGameState(gameId, state)
```
Saves game state to IndexedDB. The `state` can be any serializable JavaScript object.

**Example:**
```javascript
await G.saveGameState('snake', {
  position: [10, 10],
  direction: 'right',
  score: 150,
  food: [5, 5],
  body: [[10,10], [9,10], [8,10]]
});
```

#### Load Game State
```javascript
const state = await G.loadGameState(gameId)
```
Loads game state from IndexedDB. Returns `null` if no saved state exists.

#### Clear Game State
```javascript
await G.clearGameState(gameId)
```
Deletes a game's saved state.

#### Auto-Save Hook
```javascript
G.autoSave(gameId, () => ({ /* return current state */ }))
```
Automatically saves state when the game exits. The callback is called on exit to get the current state.

### Implementing Persistence in a Game

#### Simple Pattern: Use Auto-Save

1. Add a getter function that returns the current game state:
```javascript
start(root, savedState) {
  let gameState = savedState || {score: 0, moves: 0};
  
  // ... your game logic ...
  
  G.autoSave('your-game-id', () => gameState);
}
```

#### Advanced Pattern: Manual Control

If you need more control over when saving occurs:

```javascript
start(root, savedState) {
  let gameState = savedState || initializeGame();
  
  const saveGame = () => G.saveGameState('your-game-id', gameState);
  
  // Save periodically
  const saveInterval = G.every(() => saveGame(), 2000);
  
  // Save on important events
  const updateScore = (newScore) => {
    gameState.score = newScore;
    saveGame();
  };
  
  // The interval will automatically be cleared on exit
}
```

#### Resuming from Saved State

The app.js automatically handles showing the resume modal. Your `start()` function receives the saved state as the second parameter:

```javascript
start(root, savedState) {
  if (savedState) {
    // Player chose to resume
    restoreGameState(savedState);
  } else {
    // Player chose to start new, or no save exists
    initializeNewGame();
  }
}
```

## Implementation in Core.js

### IndexedDB Setup
- Database name: `ArcadeGames`
- Object store: `gameStates`
- Each game ID is a key, state is the value

### Error Handling
All persistence functions include error handling and won't crash the game if IndexedDB fails.

## Browser Support

IndexedDB is supported in:
- ✅ Chrome/Edge (all versions)
- ✅ Firefox (all versions)
- ✅ Safari 10+
- ✅ iOS Safari 10+
- ✅ All modern browsers

For older browsers without IndexedDB support, the game will still work - it just won't save progress.

## Example: Updating Snake Game

**Before:**
```javascript
G.register({id:'snake',name:'Snake',icon:'🐍',mp:false,desc:'...',start(root){
  let score = 0;
  // ... game logic ...
}});
```

**After:**
```javascript
G.register({id:'snake',name:'Snake',icon:'🐍',mp:false,desc:'...',start(root, savedState){
  let gameState = savedState || {score: 0, pos: [10,10], dir: 'right', body: [], food: null};
  
  // ... game logic using gameState.score, gameState.pos, etc ...
  
  G.autoSave('snake', () => gameState);
}});
```

## Tips

1. **Keep state minimal**: Only save essential game state to minimize storage
2. **Versioning**: If you change your state structure, consider adding a version field
3. **Testing**: Test resuming by opening a game, making progress, going back, then reopening
4. **Performance**: Auto-save happens on exit, so it won't slow down gameplay
5. **Player control**: Players can always choose "New Game" to delete their save

## Limitations

- Each game's state is limited by browser storage quotas (typically 50MB+)
- IndexedDB is cleared when browser data is cleared
- Each browser/device has separate saved games
