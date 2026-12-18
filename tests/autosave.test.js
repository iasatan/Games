const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

test('autosave captures live progress once when a game exits', () => {
  const context = {window: {}, localStorage: {getItem: () => 'en'}, navigator: {}, document: {documentElement: {}}, console};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'core.js'), 'utf8'), context);
  const {G} = context.window;
  const writes = [];
  G.saveGameState = async (id, value) => { writes.push([id, value]); };
  let wave = 0;
  G.autoSave('towerdef', () => wave);
  wave = 2;
  assert.deepEqual(writes, []);
  G.runExit();
  G.runExit();
  assert.deepEqual(writes, [['towerdef', 2]]);
});
