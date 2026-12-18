// Test script to validate the infinite level generation
// This demonstrates how the procedural generation works

function testLevelGeneration() {
  console.log("=== The Last Light - Infinite Levels Test ===\n");
  
  // Simulate the colorPalettes system
  const colorPalettes = [
    {name: "Azure", sky: 0x183744, accent: 0x73ead8},
    {name: "Violet", sky: 0x18263f, accent: 0xb2a5ff},
    {name: "Amber", sky: 0x352439, accent: 0xffb697},
    {name: "Cyan", sky: 0x1a2f3f, accent: 0x6dd5e8},
    {name: "Purple", sky: 0x2d1b2e, accent: 0xd4a5ff},
    {name: "Gold", sky: 0x3a2817, accent: 0xffb366},
    {name: "Teal", sky: 0x1f2f38, accent: 0x7cddff}
  ];
  
  // Simulate story variations
  const storyVariations = [
    'Mara: Every district strengthens the signal. Keep gathering the power cells and push forward.',
    'Pip: I am receiving stronger signals now. The relay network is becoming active.',
    'Archive: Incoming data confirmed. Continue the restoration sequence.',
    'Mara: The lighthouse grows brighter with each relay. You\'re doing well, Pip.',
    'Relay network: Synchronization in progress. Collect the power cells to continue.',
    'Archive system: Signal propagation increasing. Push onwards.',
    'Mara: I can almost see the lighthouse beacon now. Keep going, Pip.',
    'Pip: The power cells are resonating with the relay network. Progress confirmed.'
  ];
  
  // Simulate chapter generation
  function generateChapterInfo(levelIndex) {
    const palette = colorPalettes[levelIndex % colorPalettes.length];
    const story = storyVariations[levelIndex % storyVariations.length];
    const name = `District ${levelIndex + 1}`;
    
    // Simulate difficulty scaling
    const baseComplexity = Math.floor(levelIndex / 10);
    const cellCount = Math.min(5, 2 + Math.floor(levelIndex / 5));
    const droneCount = Math.min(4, 1 + Math.floor(levelIndex / 8));
    
    return {
      name,
      palette: palette.name,
      story,
      cellCount,
      droneCount,
      complexity: (0.15 + baseComplexity * 0.05).toFixed(2)
    };
  }
  
  // Test progression
  console.log("Original Story Chapters:");
  console.log("  Chapter 0: Drowned Market");
  console.log("  Chapter 1: Glass Gardens");
  console.log("  Chapter 2: The Lantern");
  console.log("  >>> Player chooses an ending\n");
  
  console.log("Infinite Level Progression:\n");
  
  const testLevels = [3, 4, 5, 10, 20, 50, 100];
  
  testLevels.forEach(level => {
    const info = generateChapterInfo(level);
    console.log(`Level ${level}:`);
    console.log(`  Name: ${info.name}`);
    console.log(`  Palette: ${info.palette}`);
    console.log(`  Cells: ${info.cellCount} | Drones: ${info.droneCount} | Complexity: ${info.complexity}`);
    console.log(`  Story: "${info.story}"`);
    console.log("");
  });
  
  // Show pattern
  console.log("Pattern Analysis:");
  console.log("  - Color palettes cycle every 7 levels");
  console.log("  - Story variations cycle every 8 levels");
  console.log("  - Complexity increases by ~5% per 10 levels");
  console.log("  - Cells increase: 2 → 3 (level 5) → 4 (level 10) → 5 (level 15)");
  console.log("  - Drones increase: 1 → 2 (level 8) → 3 (level 16) → 4 (level 24)");
  console.log("  - Each level generates uniquely based on seed = levelIndex + 12345");
}

// Run the test
testLevelGeneration();
