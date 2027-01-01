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
  const __DBG = {};
  vm.runInNewContext(source, {G, window: {__DBG}, __DBG, innerWidth: 384});
  return {buttons, overlays, step, state, dbg: __DBG.td};
}

const buttonText = (game, text) => game.buttons.find(({el}) => el.textContent === text);

test('clearing wave 20 grants the normal reward plus interest and lets wave 21 start', () => {
  const game = play({wave: 20, running: true});
  game.step(.05);
  assert.deepEqual(game.overlays, []);
  assert.equal(game.state().gold, 160 + 55 + 8);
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

test('targeting modes pick first, last, strongest or closest enemy', () => {
  const {dbg} = play({});
  const t = dbg.addTower('arrow', 3, 2);
  const back = dbg.addEnemy('grunt', 60, {hp: 20}), front = dbg.addEnemy('grunt', 140, {hp: 5});
  const pick = mode => { t.mode = mode; return dbg.targets(t)[0]; };
  assert.equal(pick('first'), front);
  assert.equal(pick('last'), back);
  assert.equal(pick('strong'), back);
  assert.equal(pick('close'), front);
});

test('frost prefers unslowed enemies and falls back to slowed ones', () => {
  const {dbg} = play({});
  const t = dbg.addTower('frost', 3, 2);
  const front = dbg.addEnemy('grunt', 140, {slow: 1, sf: .5}), back = dbg.addEnemy('grunt', 60);
  assert.equal(dbg.targets(t)[0], back);
  back.slow = 1;
  assert.equal(dbg.targets(t)[0], front);
});

test('armor reduces each hit but beams pierce it', () => {
  const {dbg} = play({});
  const e = dbg.addEnemy('armor', 60, {ar: 5});
  assert.equal(dbg.hurt(e, 9), 4);
  assert.equal(dbg.hurt(e, 9, null, true), 9);
  assert.ok(Math.abs(dbg.hurt(e, 2) - .4) < 1e-9);
});

test('splitters release two minis when they die', () => {
  const {dbg} = play({});
  dbg.addEnemy('splitter', 100, {hp: 1});
  dbg.hurt(dbg.get().enemies[0], 5);
  dbg.sim(0);
  assert.equal(JSON.stringify(dbg.get().enemies.map(e => e.t)), '["mini","mini"]');
});

test('flyers can only be targeted by anti-air towers', () => {
  const {dbg} = play({});
  const cannon = dbg.addTower('cannon', 2, 4), arrow = dbg.addTower('arrow', 2, 4);
  const bat = dbg.addEnemy('flyer', 100);
  assert.equal(dbg.targets(cannon).length, 0);
  assert.equal(dbg.targets(arrow)[0], bat);
});

test('calling the next wave early pays the current wave plus an early bonus', () => {
  const game = play({wave: 3, running: true});
  game.dbg.addEnemy('grunt', 50);
  game.step(.01);
  const early = buttonText(game, '⏩ Wave 4 early +13💰');
  assert.ok(early);
  early.click();
  assert.equal(game.state().gold, 160 + 21 + 8 + 13);
  assert.equal(game.state().wave, 4);
  assert.equal(game.state().paid, 3);
});

test('level 3 requires a branch, and the sniper branch reveals stealth enemies', () => {
  const {dbg} = play({});
  const t = dbg.addTower('arrow', 3, 2, {lv: 2});
  dbg.addEnemy('stealth', 140);
  dbg.sim(0);
  assert.equal(dbg.targets(t).length, 0);
  dbg.select(t);
  dbg.upgrade(0);
  assert.equal(t.br, 'sniper');
  assert.equal(t.lv, 3);
  assert.equal(dbg.get().gold, 160 - 80);
  dbg.sim(0);
  assert.equal(dbg.targets(t).length, 1);
});

test('beacons boost the damage of nearby towers', () => {
  const {dbg} = play({});
  const t = dbg.addTower('arrow', 3, 2), base = dbg.stat(t).dmg;
  dbg.addTower('beacon', 4, 2);
  assert.ok(Math.abs(dbg.stat(t).dmg - base * 1.15) < 1e-9);
});
