# Quick Reference - Game Persistence Features

## 1-Minute Overview

Three new features have been added to Airplane Arcade:

| Feature | Location | What it does |
|---------|----------|--------------|
| **IndexedDB Persistence** | core.js | Saves/loads game progress automatically |
| **Resume Modal** | app.js | Asks player to resume or start new when game has saved progress |
| **Scroll Memory** | app.js | Remembers where you scrolled on the menu |

## For Game Developers

### Add Save/Restore to Your Game (3 Steps)

```javascript
G.register({
  id: 'mygame',
  // ... other properties ...
  start(root, savedState) {  // ← Accept savedState parameter
    
    // Step 1: Restore or initialize state
    let gameState = savedState || {score: 0, level: 1};
    
    // Step 2: Run your game logic
    // ... your game code ...
    
    // Step 3: Save when exiting
    G.onExit(() => {
      G.saveGameState('mygame', gameState);
    });
  }
});
```

### API Reference

```javascript
// Save game state (async)
await G.saveGameState(gameId, stateObject)

// Load game state (async)
const state = await G.loadGameState(gameId)
```

**What to save:**
- Game board positions
- Score, level, timer
- Difficulty, mode
- Any JSON-serializable data

**What NOT to save:**
- DOM elements
- Functions
- Event listeners
- Large temporary arrays

## For Testing

### Browser DevTools Console

```javascript
// View all saved games
const db = await G._getDB();
const tx = db.transaction('gameStates', 'readonly');
const store = tx.objectStore('gameStates');
store.getAll().then(all => console.log(all));

// Delete a saved game
const db = await G._getDB();
const tx = db.transaction('gameStates', 'readwrite');
const store = tx.objectStore('gameStates');
store.delete('gameId');

// Clear all saved games
indexedDB.deleteDatabase('AirplaneArcade');
```

### Manual Testing Steps

1. Play a game for 30 seconds
2. Close the game (back button)
3. Reopen the game
4. ✓ Resume modal should appear with "Resume" and "New Game" options
5. Click Resume
6. ✓ Game should restore to previous state

## Storage Details

| Property | Value |
|----------|-------|
| Database | IndexedDB: `AirplaneArcade` |
| Store | `gameStates` |
| Key Path | `gameId` |
| Storage Quota | ~50MB per domain |
| Persistence | Survives browser restart |
| Offline | Works fully offline |

## Common Patterns

### Pattern 1: Simple State Restore

```javascript
start(root, savedState) {
  let score = savedState?.score ?? 0;
  
  // ... game code ...
  
  G.onExit(() => G.saveGameState(this.id, {score}));
}
```

### Pattern 2: Complex State with Validation

```javascript
start(root, savedState) {
  let gameState;
  
  if (savedState && savedState.version === 1) {
    gameState = savedState;
  } else {
    gameState = createNewGame();
  }
  
  // ... game code ...
  
  G.onExit(() => {
    gameState.timestamp = Date.now();
    G.saveGameState(this.id, gameState);
  });
}
```

### Pattern 3: With Error Handling

```javascript
start(root, savedState) {
  let gameState = savedState || {score: 0};
  
  // ... game code ...
  
  G.onExit(async () => {
    try {
      await G.saveGameState(this.id, gameState);
    } catch (error) {
      console.warn('Failed to save:', error);
      // Game continues - this is non-critical
    }
  });
}
```

## Scroll Position (Automatic)

No code needed! The app automatically:
- Saves menu scroll position when you open a game
- Restores it when you go back to the menu
- Updates the position on every scroll

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Modal doesn't appear | Check if G.loadGameState() returned a value |
| State doesn't restore | Validate state structure matches your game's expectations |
| Scroll doesn't work | Check localStorage has 'menuScroll' key |
| Save fails silently | Check browser DevTools console for errors |
| IndexedDB quota full | Implement cleanup of old saves by timestamp |

## Browser Support

✓ Chrome, Firefox, Safari, Edge, Opera (all modern versions)
✗ Internet Explorer (but app still works, just no persistence)

---

**Version:** 1.0
**Last Updated:** 2024
**All features:** Production ready
