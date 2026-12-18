const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const G = {register() {}, tr() {}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'games', 'lastlight3d.js'), 'utf8'), {G});
const {chapters, mission, step, canLink, quality, pixelRatio, governor, tune} = G.lastLight;

function route(map, from, to) {
  const queue = [[from.x, from.z, []]], seen = new Set();
  for (const [x, z, moves] of queue) {
    if (x === to.x && z === to.z) return moves;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, nz = z + dz, key = `${nx},${nz}`;
      if (seen.has(key) || !map[nz]?.[nx] || '#~'.includes(map[nz][nx])) continue;
      seen.add(key);
      queue.push([nx, nz, [...moves, [dx, dz]]]);
    }
  }
  assert.fail(`No route from ${from.x},${from.z} to ${to.x},${to.z}`);
}

for (const chapter of chapters) test(`${chapter.name}: cells are reachable and required to link the relay`, () => {
  const s = mission(chapter);
  s.drones.length = 0;
  const drive = (from, to) => {
    for (const [dx, dz] of route(s.map, from, to)) for (let k = 0; k < 10; k++) step(s, dx, dz, 1 / 41);
    assert.ok(Math.hypot(s.player.x - to.x, s.player.z - to.z) < .001);
  };
  drive(s.checkpoint, s.relay);
  assert.equal(canLink(s), false);
  let from = s.relay;
  for (const cell of s.cells) {
    drive(from, cell);
    assert.equal(cell.found, true);
    const collected = s.count;
    step(s, 0, 0, .05);
    assert.equal(s.count, collected, 'a cell is collected only once');
    from = cell;
  }
  assert.equal(s.count, s.cells.length);
  assert.equal(canLink(s), false);
  drive(from, s.relay);
  assert.equal(canLink(s), true);
});

test('water and buildings stop the rover', () => {
  const s = mission(chapters[0]);
  for (let i = 0; i < 20; i++) step(s, 0, 1, .05);
  assert.ok(s.player.z >= 10 && s.player.z < 10.27);
  Object.assign(s.player, {x: 2, z: 9});
  for (let i = 0; i < 20; i++) step(s, 1, 0, .05);
  assert.ok(s.player.x >= 2 && s.player.x < 2.27);
});

test('drone contact returns the rover to the latest cell without losing progress', () => {
  const s = mission(chapters[1]);
  const cell = s.cells[0];
  Object.assign(s.player, cell);
  assert.equal(step(s, 0, 0, .05), 'cell');
  const drone = s.drones[0];
  for (let i = 0; i < 150; i++) {
    step(s, 0, 0, .05);
    assert.ok(!'#~'.includes(s.map[Math.round(drone.z)][Math.round(drone.x)]));
  }
  Object.assign(s.player, {x: drone.x, z: drone.z});
  assert.equal(step(s, 0, 0, .01), 'hit');
  assert.equal(s.player.x, cell.x);
  assert.equal(s.player.z, cell.z);
  assert.equal(s.count, 1);
  Object.assign(s.player, {x: drone.x, z: drone.z});
  assert.notEqual(step(s, 0, 0, .01), 'hit');
});

test('render buffers respect each quality level pixel budget', () => {
  for (const [w, h, dpr] of [[375, 530, 3], [660, 530, 2], [320, 240, 1]]) {
    let previous = 0;
    for (const q of quality) {
      const ratio = pixelRatio(w, h, dpr, q);
      assert.ok(ratio <= dpr && ratio <= q.ratio);
      assert.ok(Math.floor(w * ratio) * Math.floor(h * ratio) <= q.pixels);
      assert.ok(ratio >= previous);
      previous = ratio;
    }
  }
});

const run = (g, ms, seconds) => {
  const changes = [];
  for (let i = 0; i < seconds * 1000 / ms; i++) if (tune(g, ms)) changes.push(g.level);
  return changes;
};

test('quality climbs while frames hold 60 fps and stops at the top', () => {
  const g = governor();
  run(g, 16.7, 60);
  assert.equal(g.level, quality.length - 1);
  assert.equal(g.fps, 60);
});

test('sustained slow frames drop quality and that level is never retried', () => {
  const g = governor();
  run(g, 16.7, 12);
  const reached = g.level;
  assert.ok(reached > 2);
  run(g, 24, 3);
  assert.equal(g.level, reached - 1);
  assert.equal(g.cap, reached - 1);
  assert.deepEqual(run(g, 16.7, 60), []);
});

test('isolated stalls and a single slow second do not change quality', () => {
  const g = governor();
  run(g, 16.7, 2);
  for (let i = 0; i < 5; i++) tune(g, 400);
  run(g, 22, 1.1);
  run(g, 16.7, 1.1);
  assert.equal(g.level, 2);
});
