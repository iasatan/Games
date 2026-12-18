const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

const source = fs.readFileSync(path.join(__dirname, '..', 'games', 'towerdef.js'), 'utf8');

function play(saved) {
  const buttons = [], overlays = [];
  let step, state;
  const node = () => ({style: {}, append() {}, addEventListener() {}});
  const drawing = new Proxy({}, {get: () => () => {}});
  const G = {
    tr() {}, t: (s, ...args) => s.replace(/\{(\d+)\}/g, (_, i) => args[i]),
    register: game => game.start(node(), {cellSize: 40, ...saved}),
    status: () => () => {}, canvas: () => [node(), drawing],
    h(tag, attrs) {
      const el = node();
      if (tag === 'button') buttons.push({el, click: attrs.onclick});
      return el;
    },
    best: (_, score) => score, beep() {}, vibe() {}, keys() {},
    overlay: title => overlays.push(title),
    autoSave: (_, getState) => { state = getState; },
    loop: fn => { step = fn; }
  };
  vm.runInNewContext(source, {G, window: {}, innerWidth: 384});
  return {buttons, overlays, step, state};
}

test('clearing wave 20 grants the normal reward and lets wave 21 start', () => {
  const game = play({wave: 20, running: true});
  game.step(.05);
  assert.deepEqual(game.overlays, []);
  assert.equal(game.state().gold, 215);
  assert.equal(game.state().score, 500);
  const next = game.buttons.find(({el}) => el.textContent === '▶ Start wave 21');
  assert.ok(next);
  assert.equal(next.el.disabled, false);
  next.click();
  assert.equal(game.state().wave, 21);
  assert.ok(game.state().queue.length > 0);
});

test('old victory saves can continue, but losing the last life still ends the run', () => {
  const finished = play({wave: 20, over: true, lives: 1});
  assert.deepEqual(finished.overlays, []);
  const next = finished.buttons.find(({el}) => el.textContent === '▶ Start wave 21');
  assert.ok(next);
  assert.equal(next.el.disabled, false);

  const game = play({wave: 21, running: true, lives: 1,
    enemies: [{t: 'grunt', s: 10000, slow: 0, sp: 48, hp: 1}]});
  game.step(.05);
  assert.equal(game.state().lives, 0);
  assert.deepEqual(game.overlays, ['Overrun 💥']);
  const stop = game.buttons.find(({el}) => el.textContent === 'Game over');
  assert.equal(stop.el.disabled, true);
});
