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

test('towers reach level 30 and can change branches at every fifth level', () => {
  const {dbg} = play({gold: 1000000});
  const t = dbg.addTower('arrow', 3, 2);
  dbg.select(t);
  for (let level = 2; level <= 30; level++) {
    dbg.upgrade(level >= 5 && level % 5 === 0 ? 1 : 0);
    assert.equal(t.lv, level);
    if (level === 3) assert.equal(t.br, 'sniper');
    if (level >= 5 && level % 5 === 0) assert.equal(t.br, 'rapid');
    assert.ok(dbg.stat(t).rate > 0);
  }
  const gold = dbg.get().gold;
  dbg.upgrade(0);
  assert.equal(t.lv, 30);
  assert.equal(dbg.get().gold, gold);
});

test('old unbranched level 4 towers choose a branch without losing a level or gold', () => {
  const {dbg} = play({});
  const t = dbg.addTower('arrow', 3, 2, {lv: 4});
  dbg.select(t);
  dbg.upgrade(0);
  assert.equal(t.lv, 4);
  assert.equal(t.br, 'sniper');
  assert.equal(dbg.get().gold, 160);
  dbg.upgrade(1);
  assert.equal(t.lv, 5);
  assert.equal(t.br, 'rapid');
});

test('healing mines restore lives once per wave and can switch back to income', () => {
  const game = play({wave: 12, running: true, gold: 10000, lives: 10});
  const mine = game.dbg.addTower('mine', 3, 2, {lv: 2});
  game.dbg.select(mine);
  game.dbg.upgrade(1);
  assert.equal(mine.br, 'medic');
  game.step(.05);
  assert.equal(game.state().lives, 11);
  game.step(.05);
  assert.equal(game.state().lives, 11);
  game.dbg.upgrade(0);
  game.dbg.upgrade(0);
  assert.equal(mine.lv, 5);
  assert.equal(mine.br, 'prospector');
  assert.equal(game.dbg.stat(mine).healing, 0);
  assert.ok(game.dbg.stat(mine).income > 0);
});

test('deployed fighters travel to the enemy base, wait, and return on the next wave', () => {
  const game = play({gold: 200});
  game.dbg.deploy('infantry');
  game.dbg.deploy('fighter');
  assert.equal(game.state().gold, 85);
  for (let i = 0; i < 1000; i++) game.dbg.sim(.05);
  assert.equal(game.state().allies.length, 2);
  assert.ok(game.state().allies.every(a => a.waiting));
  const resumed = play(game.state());
  assert.ok(resumed.state().allies.every(a => a.waiting));
  resumed.dbg.nextWave();
  assert.ok(resumed.state().allies.every(a => !a.waiting && a.s === 0));
  assert.equal(resumed.state().wave, 1);
});

test('fighters engage enemies and respect ground and air targeting', () => {
  const ground = play({gold: 200});
  ground.dbg.deploy('infantry');
  const soldier = ground.dbg.get().allies[0];
  const enemy = ground.dbg.addEnemy('grunt', 0, {x: soldier.x, y: soldier.y});
  ground.dbg.sim(.01);
  assert.ok(enemy.hp < enemy.mhp);
  assert.ok(soldier.hp < soldier.mhp);

  const air = play({gold: 200});
  air.dbg.deploy('fighter');
  const fighter = air.dbg.get().allies[0];
  const grunt = air.dbg.addEnemy('grunt', 0, {x: fighter.x, y: fighter.y});
  air.dbg.sim(.01);
  assert.ok(grunt.hp < grunt.mhp);
  assert.equal(fighter.hp, fighter.mhp);

  const antiAir = play({gold: 200});
  antiAir.dbg.deploy('archer');
  const archer = antiAir.dbg.get().allies[0];
  const bat = antiAir.dbg.addEnemy('flyer', 0, {x: archer.x, y: archer.y});
  antiAir.dbg.sim(.01);
  assert.ok(bat.hp < bat.mhp);
});

test('speed button cycles 1, 2, 3 and 10 and persists', () => {
  const game = play({});
  for (const [current, next] of [[1, 2], [2, 3], [3, 10], [10, 1]]) {
    buttonText(game, current + 'x').click();
    game.step(0);
    assert.equal(game.state().spd, next);
  }
  const resumed = play({spd: 10});
  assert.ok(buttonText(resumed, '10x'));
});
