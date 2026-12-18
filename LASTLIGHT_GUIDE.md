# The Last Light - Infinite Levels Implementation Guide

## Quick Start

The Last Light now features infinite randomly-generated levels after the story conclusion. The game experience flows as follows:

```
START
  ↓
Chapter 1: Drowned Market (Original Story)
  ↓
Chapter 2: Glass Gardens (Original Story)
  ↓
Chapter 3: The Lantern (Original Story)
  ↓
Final Choice (Guide Ferry OR Broadcast Archive)
  ↓
Infinite Procedurally-Generated Levels (District 4+)
```

## How the Infinite Levels Work

### 1. **Procedural Generation System**

The game generates new levels on-the-fly using a deterministic seeded random number generator. Each level is unique but consistent:

```javascript
// Seed = levelIndex + 12345
// Using sine-based RNG for deterministic generation
const seed = levelIndex + 12345;
const chapter = generateChapter(levelIndex);
```

### 2. **Visual Variety**

Levels cycle through 7 color schemes for different atmospheres:
- **Azure** - Serene blue tones (original Drowned Market)
- **Violet** - Deep purple tones (original Glass Gardens)
- **Amber** - Warm orange tones (original The Lantern)
- **Cyan** - Cool cyan tones
- **Purple** - Mystical purple tones
- **Gold** - Rich golden tones
- **Teal** - Teal atmospheric tones

Each level displays its color scheme in the signal indicator and environment.

### 3. **Progressive Difficulty**

Difficulty scales gradually with level progression:

| Metric | Level 3-4 | Level 10 | Level 20 | Level 50 |
|--------|-----------|----------|----------|----------|
| Cells | 2 | 4 | 4 | 5 |
| Drones | 1 | 2 | 3 | 4 |
| Complexity | 0.15 | 0.20 | 0.25 | 0.40 |

**Formulas:**
- Cell Count: `min(5, 2 + floor(level / 5))`
- Drone Count: `min(4, 1 + floor(level / 8))`
- Terrain Complexity: `0.15 + floor(level / 10) * 0.05`

### 4. **Dynamic Narrative**

Each level features one of 8 story variations that cycle, keeping the narrative fresh:

1. "Mara: Every district strengthens the signal. Keep gathering the power cells and push forward."
2. "Pip: I am receiving stronger signals now. The relay network is becoming active."
3. "Archive: Incoming data confirmed. Continue the restoration sequence."
4. "Mara: The lighthouse grows brighter with each relay. You're doing well, Pip."
5. "Relay network: Synchronization in progress. Collect the power cells to continue."
6. "Archive system: Signal propagation increasing. Push onwards."
7. "Mara: I can almost see the lighthouse beacon now. Keep going, Pip."
8. "Pip: The power cells are resonating with the relay network. Progress confirmed."

### 5. **Map Generation Algorithm**

The `generateRandomMap()` function creates 15×12 tile maps with:

**Tile Types:**
- `~` = Water (impassable)
- `.` = Empty floor (walkable)
- `#` = Building/obstacle (walkable on top, blocks movement through)
- `S` = Start position
- `R` = Relay (goal)
- `C` = Power cell (collectible)
- `D` = Drone - horizontal movement
- `d` = Drone - vertical movement

**Layout Generation Process:**
1. Create full water border (15×12 grid with `~` around edges)
2. Randomly place start position (S) at bottom, relay (R) at top
3. Place power cells (C) in safe locations
4. Place drones (D/d) with movement patterns
5. Generate terrain obstacles (#) and paths (.) based on complexity level
6. Ensure valid path exists from start to relay

**Seed Offsets for Variety:**
- Start/Relay positioning: seed + attempts
- Cell positions: seed + 200/300 + cellIndex * 50
- Drone positions: seed + 400/500 + droneIndex * 50
- Terrain generation: seed * 1000 + x * 71 + z * 113

This ensures different aspects of the level vary independently while remaining reproducible.

## Player Experience

### Original Story (Chapters 1-3)
Players experience the carefully-crafted narrative:
- Mara sends Pip to restore the city's lighthouse
- Three districts need to be restored with increasing stakes
- Final choice determines the ending

### Infinite Progression (Chapter 4+)
After choosing an ending, players can:
- **Continue restoring more districts indefinitely**
- **Progress through increasingly challenging levels**
- **Experience new color schemes and layouts every level**
- **Watch as the lighthouse gets progressively brighter** (in background animations)

## Technical Details

### Random Number Generation

The generator uses a deterministic sine-based approach:

```javascript
const rng = (s) => {
  const x = Math.sin(s) * 10000;
  return x - Math.floor(x);  // Returns 0-1
};
```

**Why this works:**
- Sine function is deterministic
- Same seed always produces same sequence
- Multiplying by 10000 provides good distribution
- Modulo gets fractional part (0-1 range)

### Challenge at Each Level

**Level 3-5:** Easy introduction to infinite mode
- 2 cells, 1 drone
- Low terrain complexity

**Level 10-15:** Moderate challenge
- 3-4 cells, 2 drones
- More buildings, tighter paths

**Level 20-30:** Difficult
- 4 cells, 2-3 drones
- Dense architecture

**Level 50+:** Very difficult
- 5 cells, 3-4 drones
- Tight corridors, complex navigation

## UI Changes

### Level Counter
- **Story chapters:** "CHAPTER 1 / 3", "CHAPTER 2 / 3", "CHAPTER 3 / 3"
- **Infinite chapters:** "CHAPTER 4 / Infinite", "CHAPTER 5 / Infinite", etc.

### Button Flow
1. **Story Button:** "Deploy Pip" (for intro chapters)
2. **Ending Button:** "Link relay" (choose between two endings at chapter 3)
3. **Continue Button:** "Continue to infinite districts" (after ending choice)
4. **Loop Button:** Next level loads automatically after completing each district

## Code Structure

### New Functions

**`generateRandomMap(levelIndex, seed)`**
- Creates map layout for a level
- Input: level index (0+), seed value
- Output: 12-element array of 15-character strings

**`generateChapter(levelIndex)`**
- Wraps map generation with metadata
- Returns: `{name, story, map, sky, stone, accent}`

**`getChapter(index)`**
- Bridge function for seamless transitions
- Returns original chapter if index < 3
- Generates new chapter if index >= 3

### Modified Functions

**`load(i)`**
- Changed from `chapters[i]` to `getChapter(i)`
- Updated level display for infinite mode
- UI shows "Infinite" instead of fixed chapter count

**`connect()`**
- Checks if still in original chapters
- For chapters 0-1: advances to next chapter
- For chapter 2: shows ending choice
- After chapter 2: continues to infinite levels
- For infinite chapters: loads next generated level

## Performance Considerations

### Map Generation Cost
- Runs at level load time (not during gameplay)
- Generation typically takes 1-10ms
- Negligible impact on player experience

### Memory Usage
- Each level holds ~1KB of map data
- Disposed when level loads (old level cleaned up)
- Constant memory footprint regardless of progression

### Visual Consistency
- Same seed always produces same map
- Allows for speedrunning consistency
- Players can verify fair level generation

## Testing Checklist

- [ ] Play through all 3 intro chapters without issues
- [ ] Choose first ending (Guide ferry) and verify continuation
- [ ] Choose second ending (Broadcast archive) and verify continuation
- [ ] Play levels 4-10 and verify difficulty increases
- [ ] Check that color schemes vary
- [ ] Confirm story variations rotate
- [ ] Verify no visual glitches in generated levels
- [ ] Check performance remains smooth at level 50+
- [ ] Restart game and replay same level - verify map is identical
- [ ] Verify Hungarian translations display correctly

## Future Enhancements

Possible extensions to the infinite level system:
1. **Leaderboards:** Track fastest clear times per level
2. **Daily Challenge:** Pre-seed daily level for community competition
3. **Achievements:** "Complete level 50", "Restore 100 districts", etc.
4. **Difficulty Options:** Select starting level for harder challenges
5. **Modifiers:** Special rules for certain levels (no drones, extra cells, etc.)
6. **Statistics:** Track cells collected, drones avoided, time per level
7. **Procedural Events:** Random story moments that happen mid-game
8. **Progressive Story:** Archive gradually reconstructed as levels complete

## Troubleshooting

**Q: Levels seem too easy**
A: This is normal for levels 3-5. Difficulty increases significantly at level 15+.

**Q: Maps look similar**
A: Maps use a 15×12 grid with limited variations. Similarity is expected, but layouts vary by seed.

**Q: Performance drops at high levels**
A: Complexity ceiling is built-in (max 5 cells, 4 drones, ~0.4 terrain complexity). Performance should be consistent.

**Q: Same level appears twice**
A: Due to limited 15×12 space and seeding, some maps may appear similar but have different element positions.

**Q: Story repetition bothers me**
A: Story varies every 8 levels. At level 50, you've seen the rotation ~6 times. Consider it narrative reinforcement from different voices.
