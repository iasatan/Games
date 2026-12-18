# The Last Light - Infinite Levels Update

## Overview
Added infinite randomly-generated levels to "The Last Light" game after the story conclusion. Players can continue playing through procedurally-generated districts with progressive difficulty.

## Changes Made

### 1. **Renamed Original Chapters Array**
- Changed `const chapters = [...]` to `const introChapters = [...]`
- Preserves the original story chapters: Drowned Market, Glass Gardens, and The Lantern

### 2. **Added Color Palette System**
- Created `colorPalettes` array with 7 distinct color schemes
- Each scheme includes sky color, stone color, and accent color
- Palettes cycle through for infinite levels to provide visual variety

### 3. **Implemented Random Map Generation**
Created `generateRandomMap(levelIndex, seed)` function that:
- Uses deterministic seeded random number generation (sine-based RNG)
- Generates 15x12 tile maps with water, walkable terrain, and obstacles
- Scales difficulty based on level index:
  - Increases number of power cells (2-5 based on level)
  - Increases number of drones (1-4 based on level)
  - Increases terrain complexity and obstacle density
- Ensures valid level layouts with:
  - Start position (S) at bottom
  - Relay position (R) at top
  - Power cells (C) placed safely away from start and relay
  - Drones (D/d) with both horizontal and vertical movement patterns
  - Procedurally generated buildings and obstacles

### 4. **Added Chapter Generation Function**
Created `generateChapter(levelIndex)` function that:
- Generates a unique map using the index as a seed
- Applies color palettes cyclically
- Varies narrative with 8 story variations
- Automatically names districts as "District N"

### 5. **Added Bridge Function**
Created `getChapter(index)` function that:
- Returns original intro chapters (0-2) from `introChapters`
- Generates new chapters dynamically for index >= 3
- Allows seamless transition between story and infinite content

### 6. **Updated Story Flow**
Modified the game logic to:
- Keep the original story progression (3 chapters)
- After completing "The Lantern", present the ending choice
- Upon choosing an ending, continue to infinite districts (District 4+)
- Each infinite district features:
  - New procedurally-generated map
  - Rotating color schemes
  - Varying narrative messages from characters
  - Progressive difficulty scaling

### 7. **UI Updates**
- Changed level counter from "CHAPTER X / 3" to show progression:
  - Story chapters: "CHAPTER 1 / 3", "CHAPTER 2 / 3", "CHAPTER 3 / 3"
  - Infinite districts: "CHAPTER 4 / Infinite", "CHAPTER 5 / Infinite", etc.
- Added "Continue to infinite districts" button after final transmission
- Maintains existing button "Play again" (only shown after returning to menu)

### 8. **Added Translations**
Added Hungarian translations for new features:
- 'Continue to infinite districts': 'Folytatás az végtelen körzetekben'
- 'Infinite': 'Végtelen'

## Procedural Generation Details

### Map Layout
- Fixed 15x12 grid with water border
- Water tiles (~) surround the playable area
- Walkable areas (.) and obstacles (#) fill the interior
- Complexity increases with level (more buildings, narrower passages)

### Game Elements
- **Power Cells (C)**: 2-5 per level, increasing with level
- **Drones (D/d)**: 1-4 per level, increasing with level
  - D: Horizontal movement
  - d: Vertical movement
- **Terrain Variation**: Random placement of building blocks creates unique layouts

### Difficulty Scaling
```
Level 0-2:    Original story chapters (fixed design)
Level 3+:     Procedural levels
  - Complexity increases by ~5% per 10 levels
  - Cell count: starts at 2, increases by 1 per 5 levels (max 5)
  - Drone count: starts at 1, increases by 1 per 8 levels (max 4)
```

## Story Progression

### Original Story (Levels 0-2)
1. **Drowned Market** - Mara sends Pip to restore the market relay
2. **Glass Gardens** - The relay network activates despite drone dangers
3. **The Lantern** - Final decision between guiding the ferry or broadcasting the archive

### Infinite Continuation (Levels 3+)
After choosing an ending, players can continue restoring more districts. The story shifts to:
- **Mara, Pip, and Archive System** providing varied narrative messages
- Themes of ongoing restoration and signal propagation
- Celebrating progress through the relay network

## Technical Implementation

### Random Number Generation
Uses deterministic sine-based RNG for reproducible level generation:
```javascript
const rng = (s) => {
  const x = Math.sin(s) * 10000;
  return x - Math.floor(x);
};
```

### Seed Strategy
- Each level uses a unique seed: `levelIndex + 12345`
- Different seeds offset within the generation function ensure variety:
  - Start/relay positions use different seed offsets
  - Cell positions use another offset
  - Drone positions use another offset
  - Terrain generation uses yet another offset

This ensures the same level generates consistently when replayed, while remaining procedurally unique.

## Testing Recommendations

1. **Story Playthrough**: Complete all 3 intro chapters
2. **Ending Choice**: Select one of the two endings
3. **Infinite Levels**: Play through several generated levels (4+)
4. **Difficulty Progression**: Verify that later levels are noticeably harder
5. **Visual Variety**: Check that color schemes and layouts vary between levels
6. **Performance**: Confirm frame rates remain stable across generated levels

## Backward Compatibility

- All existing game mechanics remain unchanged
- Original chapter designs are preserved
- Saves/scores for intro chapters work as before
- Only the continuation flow after Chapter 3 is modified
