# Implementation Guide - Game Persistence Features

This guide explains how to integrate the three new features into your Airplane Arcade game collection app.

## 1. IndexedDB Persistence (core.js)

Three new functions have been added to `core.js`:

### Functions

```javascript
// Save game state to IndexedDB
G.saveGameState(gameId, state)

// Load game state from IndexedDB
G.loadGameState(gameId)

// Internal database connection
G._getDB() // Returns Promise<IDBDatabase>
```

### How It Works

- `G.saveGameState()` stores game state with a timestamp
- `G.loadGameState()` retrieves the state asynchronously
- IndexedDB database: `AirplaneArcade`, object store: `gameStates`
- Each game state entry has: `{gameId, state, timestamp}`

### Usage in Games

```javascript
G.register({
  id: 'mygame',
  name: 'My Game',
  icon: '🎮',
  mp: false,
  desc: 'A fun game',
  start(root, savedState) {
    // savedState is passed here if resuming from a saved game
    
    // Initialize game
    let gameState = savedState || {score: 0, level: 1};
    
    // Update the display
    // ... render game ...
    
    // Save when exiting - hook into G.onExit
    G.onExit(() => {
      G.saveGameState('mygame', gameState).catch(e => console.error('Save failed:', e));
    });
    
    // Save on important events (optional)
    // G.saveGameState('mygame', gameState);
  }
});
```

**Key Points:**
- The `start()` function now receives a second parameter `savedState`
- Call `G.saveGameState()` before `G.onExit()` completes
- Handle async nature with `.then()` or `await`
- Errors are caught automatically; use `.catch()` for debugging

## 2. Resume Game Modal (app.js)

The `open()` function in `app.js` has been enhanced to:

1. Load saved game state before starting
2. Show a resume modal if state exists
3. Pass the saved state to the game's `start()` function

### Implementation Details

```javascript
function open(g) {
  G.runExit();
  localStorage.setItem('menuScroll', app.scrollTop);  // Save scroll
  
  cur = g;
  app.innerHTML = '';
  back.hidden = restart.hidden = false;
  title.textContent = g.icon + ' ' + G.t(g.name);
  
  // Load game state and show modal if it exists
  G.loadGameState(g.id).then(savedState => {
    if (savedState) {
      // Show modal with Resume/New Game options
      G.overlay(
        G.t(g.name),
        'Resume game or start fresh?',
        [
          ['Resume', () => { g.start(app, savedState); }],
          ['New Game', () => { g.start(app); }]
        ]
      );
    } else {
      // No saved state, start new game
      g.start(app);
    }
  }).catch(() => {
    // Error loading state, start new game
    g.start(app);
  });
}
```

### How Games Adapt

Games don't need to change their `start()` signature:
```javascript
start(root)              // Old - still works
start(root, savedState)  // New - receives saved state
```

The game can check if `savedState` is provided:
```javascript
start(root, savedState) {
  if (savedState && savedState.score !== undefined) {
    // Resume game with saved state
    gameState = savedState;
  } else {
    // Start fresh
    gameState = initializeNewGame();
  }
}
```

## 3. Scroll Position Memory (app.js)

The menu's scroll position is automatically saved and restored:

- **Storage:** `localStorage` with key `'menuScroll'`
- **When Saved:** 
  - On every scroll event
  - When leaving menu to open a game
- **When Restored:** When menu() is called

```javascript
// In menu():
const scrollPos = localStorage.getItem('menuScroll');
if (scrollPos) app.scrollTop = parseInt(scrollPos, 10);

// Scroll event listener added to track position
app.addEventListener('scroll', saveScroll, {passive: true});
```

### No Game Changes Needed

This feature works automatically at the app level and requires no changes to individual games.

## Example: Adapting a Game (Snake)

Here's how to add save/restore to the Snake game:

```javascript
G.register({
  id:'snake',
  name:'Snake',
  icon:'🐍',
  mp:false,
  desc:'Swipe to steer',
  start(root, savedState) {
    const N=18, S=Math.floor(...)/N, W=N*S, say=G.status(root), [cv, x]=G.canvas(root,W,W);
    
    // Restore saved state or initialize
    let gameState = savedState || {
      snake: [[9,9],[8,9],[7,9]],
      direction: [1,0],
      nextDirection: [1,0],
      food: null,
      score: 0,
      over: false,
      time: 0
    };
    
    let {snake:sn, direction:dir, nextDirection:nd, food, score, over, time:t} = gameState;
    
    if (!food) {
      // Place food if not in saved state
      const place = () => {
        do {
          food = [G.rand(N), G.rand(N)];
        } while (sn.some(p => p[0]===food[0] && p[1]===food[1]));
      };
      place();
    }
    
    // ... game logic ...
    
    // Save state before exit
    G.onExit(() => {
      const finalState = {snake: sn, direction: dir, nextDirection: nd, food, score, over, time: t};
      G.saveGameState('snake', finalState);
    });
  }
});
```

## Best Practices

### What to Save

✓ Game board/state (positions, scores, levels)
✓ Current game mode or difficulty
✓ Timer or frame count (if resuming in real-time)
✓ User progress/achievements

### What NOT to Save

✗ DOM elements or references
✗ Event listeners or callbacks
✗ Timer IDs or animation frame IDs
✗ Large temporary data

### Error Handling

```javascript
// Always use try-catch or .catch() for async operations
G.saveGameState(id, state).catch(err => {
  console.warn('Could not save game state:', err);
  // Game continues - this is non-critical
});

// For loading, app.js already handles errors
// But games can add extra validation
start(root, savedState) {
  if (savedState && validateState(savedState)) {
    // Resume
  } else {
    // Start fresh
  }
}
```

## Testing

### Browser DevTools

**Check saved states:**
```javascript
// In browser console
const db = await G._getDB();
const tx = db.transaction('gameStates', 'readonly');
const store = tx.objectStore('gameStates');
store.getAll().then(all => console.log(all));
```

**Clear all saved states:**
```javascript
await indexedDB.databases().then(dbs => {
  for (let db of dbs) {
    if (db.name === 'AirplaneArcade') {
      indexedDB.deleteDatabase(db.name);
    }
  }
});
```

**Test scroll position:**
```javascript
localStorage.setItem('menuScroll', '500');
// Reload page - should scroll to 500px
```

### Manual Testing Checklist

- [ ] Open a game → no saved state → starts fresh ✓
- [ ] Play a game → close → reopen → modal appears ✓
- [ ] Choose "Resume" → game restores state ✓
- [ ] Choose "New Game" → game starts fresh ✓
- [ ] Scroll menu → go to game → return → scroll position restored ✓
- [ ] Test on mobile and desktop ✓
- [ ] Test with 2-3 games saved simultaneously ✓
- [ ] Test offline mode (IndexedDB works offline) ✓

## Browser Support

| Feature | Support |
|---------|---------|
| IndexedDB | All modern browsers (IE 10+) |
| localStorage | All modern browsers (IE 8+) |
| async/await | All modern browsers (IE not supported, but wrapped in try-catch) |

**Fallback Behavior:**
- If IndexedDB unavailable: `G.saveGameState()` silently fails, game continues
- If localStorage unavailable: Scroll position not saved, but app works
- Always graceful degradation - no game breaks

## Migration Path

### For Existing Games

Games don't require changes to work with these features, but can opt-in:

1. **Phase 1 (Optional):** Add `savedState` parameter to `start()`
2. **Phase 2 (Optional):** Serialize game state at exit
3. **Phase 3 (Automatic):** Resume modal works immediately

Example of minimal migration:

```javascript
// Before
start(root) {
  let gameState = {score: 0};
  // ... game logic ...
}

// After
start(root, savedState) {
  let gameState = savedState || {score: 0};
  // ... game logic ...
  G.onExit(() => {
    G.saveGameState(this.id, gameState);
  });
}
```

## Notes

- IndexedDB persists across browser sessions (even after clearing cache sometimes)
- IndexedDB has storage quota (~50MB per domain on most browsers)
- localStorage has smaller quota (~5-10MB)
- Both technologies work offline
- Persist only serializable JSON data

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Saved state not loading | Check browser DevTools IndexedDB tab; verify gameId matches |
| Resume button doesn't appear | Check G.loadGameState returns a truthy value |
| Scroll doesn't restore | Check localStorage has 'menuScroll' key; verify app.scrollTop works |
| Game won't resume | Ensure saved state matches expected structure; validate in start() |
| IndexedDB quota exceeded | Implement state cleanup for old saves (by timestamp) |
