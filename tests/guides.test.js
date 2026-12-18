const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

test('every game loaded by the arcade has an English and Hungarian guide', () => {
  const root = path.join(__dirname, '..');
  const read = file => fs.readFileSync(path.join(root, file), 'utf8');
  const games = [];
  const context = vm.createContext({G: {tr() {}, register: game => games.push(game)}});
  vm.runInContext(read('guides.js'), context);
  for (const [, file] of read('index.html').matchAll(/<script src="(games\/[^"]+)">/g)) {
    vm.runInContext(read(file), context, {filename: file});
  }
  const {guides} = context.G;
  assert.ok(games.length > 0);
  assert.deepEqual(games.map(game => game.id).sort(), Object.keys(guides).sort());
  for (const {id} of games) {
    assert.equal(guides[id].length, 2, id);
    assert.ok(guides[id].every(text => typeof text === 'string' && text.trim()), id);
  }
});
