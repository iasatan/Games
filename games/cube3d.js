// Pure cube model (also usable from node for tests)
const CubeLogic = (() => {
  const rot = (v, a, d) => { const b = (a + 1) % 3, c = (a + 2) % 3, r = v.slice(); r[b] = -d * v[c]; r[c] = d * v[b]; return r; };
  const make = n => {
    const m = n === 3 ? 2 : 1, cs = n === 3 ? [-2, 0, 2] : [-1, 1], cubies = [];
    for (const x of cs) for (const y of cs) for (const z of cs) {
      const st = [];
      [x, y, z].forEach((v, a) => { if (Math.abs(v) === m) { const nn = [0, 0, 0]; nn[a] = Math.sign(v); st.push({n: nn, c: a * 2 + (v < 0 ? 1 : 0)}); } });
      cubies.push({pos: [x, y, z], st});
    }
    return {n, layers: cs, cubies};
  };
  // move = [axis, layerCoord, dir]; returns affected cubies
  const turn = (cube, m) => {
    const hit = cube.cubies.filter(c => c.pos[m[0]] === m[1]);
    for (const c of hit) { c.pos = rot(c.pos, m[0], m[2]); for (const s of c.st) s.n = rot(s.n, m[0], m[2]); }
    return hit;
  };
  const inv = m => [m[0], m[1], -m[2]];
  const solved = cube => {
    const seen = {};
    for (const c of cube.cubies) for (const s of c.st) { const k = s.n.join(); if (seen[k] == null) seen[k] = s.c; else if (seen[k] !== s.c) return false; }
    return true;
  };
  const snapshot = cube => cube.cubies.map(c => c.pos.join() + ':' + c.st.map(s => s.n.join() + '=' + s.c).join('|')).sort().join(';');
  const randMove = (cube, rnd, last) => {
    let m;
    do { m = [rnd(3), cube.layers[rnd(cube.layers.length)], rnd(2) ? 1 : -1]; } while (last && m[0] === last[0] && m[1] === last[1]);
    return m;
  };
  return {make, turn, inv, solved, snapshot, randMove, rot};
})();
if (typeof module !== 'undefined') module.exports = CubeLogic;

if (typeof G !== 'undefined') G.tr({'Rubik Cube': 'Rubik-kocka', '3×3 & 2×2 cube, drag to turn': '3×3-as és 2×2-es kocka, húzással forgasd',
  'Loading…': 'Betöltés…', '{0}×{0} · Moves {1} · ⏱ {2}': '{0}×{0} · Lépés: {1} · ⏱ {2}', '{0}×{0} · Moves {1} · ⏱ {2} · best {3}': '{0}×{0} · Lépés: {1} · ⏱ {2} · rekord: {3}',
  '🔀 Scramble': '🔀 Keverés', '↶ Undo': '↶ Vissza', 'Solved! 🎉': 'Kirakva! 🎉', '{0}×{0} in {1} moves, {2}': '{0}×{0}, {1} lépés, {2}', '{0}×{0} in {1} moves, {2} — new best!': '{0}×{0}, {1} lépés, {2} — új rekord!',
  'Scramble again': 'Újra keverés', 'Admire it': 'Megnézem', '3D not available on this device': 'A 3D nem érhető el ezen az eszközön'});
if (typeof G !== 'undefined') G.register({id: 'cube', name: 'Rubik Cube', icon: '🧊', mp: false, d3: true, desc: '3×3 & 2×2 cube, drag to turn', start(root) {
  let scramble, undo, setMode, dead = false, ctx = null, n = 3, cube, anim = null, queue = [], hist = [], moves = 0, t0 = 0, playing = false, tick = 0;
  G.onExit(() => { dead = true; });
  const say = G.status(root), box = G.h('div', {class: 'row'}), bar = G.h('div', {class: 'row'});
  root.append(box, bar);
  say(G.t('Loading…'));
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const info = () => { if (!ctx) return; { const b = G.best('cube' + n), tt = t0 ? fmt((performance.now() - t0) / 1000) : '0:00'; say(b == null ? G.t('{0}×{0} · Moves {1} · ⏱ {2}', n, moves, tt) : G.t('{0}×{0} · Moves {1} · ⏱ {2} · best {3}', n, moves, tt, fmt(b))); }; };
  const bScr = G.h('button', {class: 'btn', onclick: () => scramble()}, G.t('🔀 Scramble'));
  const bUndo = G.h('button', {class: 'btn alt', onclick: () => undo()}, G.t('↶ Undo'));
  const bMode = G.h('button', {class: 'btn alt', onclick: () => setMode(n === 3 ? 2 : 3)}, '2×2');
  bar.append(bScr, bUndo, bMode);

  G.gl(root, {bg: 0xe8eef7, fov: 40, reserve: 260}).then(gl => {
    if (dead) return;
    ctx = gl; box.append(gl.canvas);
    const {THREE, renderer, scene, camera, canvas} = gl;
    const cols = [0xd7263d, 0xff8a1f, 0xf7f7f7, 0xffd23f, 0x2b6fe0, 0x1fa85a].map(c => new THREE.MeshLambertMaterial({color: c}));
    const bodyMat = new THREE.MeshLambertMaterial({color: 0x15171c});
    const bodyGeo = new THREE.BoxGeometry(.97, .97, .97), stGeo = new THREE.PlaneGeometry(.82, .82);
    G.onExit(() => { cols.forEach(m => m.dispose()); bodyMat.dispose(); bodyGeo.dispose(); stGeo.dispose(); });
    scene.add(new THREE.AmbientLight(0xffffff, 1.5));
    const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(4, 7, 5); scene.add(dl);
    const root3 = new THREE.Group(), pivot = new THREE.Group(); scene.add(root3, pivot);
    let yaw = .75, pitch = .55, dist = 11;
    const place = () => { camera.position.set(dist * Math.cos(pitch) * Math.sin(yaw), dist * Math.sin(pitch), dist * Math.cos(pitch) * Math.cos(yaw)); camera.lookAt(0, 0, 0); };
    place();

    const build = () => {
      while (root3.children.length) root3.remove(root3.children[0]);
      cube = CubeLogic.make(n);
      for (const c of cube.cubies) {
        const g = new THREE.Group(), b = new THREE.Mesh(bodyGeo, bodyMat); b.userData.cubie = c; g.add(b);
        for (const s of c.st) {
          const m = new THREE.Mesh(stGeo, cols[s.c]); m.userData.cubie = c;
          const nv = new THREE.Vector3(...s.n); m.position.copy(nv).multiplyScalar(.49);
          m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nv); g.add(m);
        }
        g.position.set(c.pos[0] * .5, c.pos[1] * .5, c.pos[2] * .5); c.group = g; root3.add(g);
      }
      const s = n === 3 ? 1 : 1.25; root3.scale.setScalar(s); pivot.scale.setScalar(s);
    };
    const reset = () => { queue = []; anim = null; pivot.rotation.set(0, 0, 0); hist = []; moves = 0; t0 = 0; playing = false; };
    build();

    const start = (m, fast, user) => {
      const hit = CubeLogic.turn(cube, m);
      for (const c of hit) pivot.attach(c.group);
      anim = {m, hit, t: 0, dur: fast ? .09 : .24, user};
      G.beep(user ? 220 : 160, .03);
    };
    const finish = () => {
      const a = anim; anim = null;
      pivot.rotation[['x', 'y', 'z'][a.m[0]]] = a.m[2] * Math.PI / 2; pivot.updateMatrixWorld(true);
      for (const c of a.hit) { root3.attach(c.group); c.group.position.set(c.pos[0] * .5, c.pos[1] * .5, c.pos[2] * .5); }
      pivot.rotation.set(0, 0, 0);
      if (a.user && playing && !queue.length && CubeLogic.solved(cube)) win();
    };
    const win = () => {
      playing = false; const s = Math.round((performance.now() - t0) / 1000), nb = G.best('cube' + n);
      G.best('cube' + n, s, true); G.vibe(60); [523, 659, 784, 1046].forEach((f, i) => G.later(() => G.beep(f, .15), i * 130));
      info();
      G.overlay(G.t('Solved! 🎉'), nb == null || s < nb ? G.t('{0}×{0} in {1} moves, {2} — new best!', n, moves, fmt(s)) : G.t('{0}×{0} in {1} moves, {2}', n, moves, fmt(s)), [[G.t('Scramble again'), scramble], [G.t('Admire it'), () => {}]]);
    };
    const enqueue = (m, fast, user) => queue.push({m, fast, user});
    scramble = () => {
      if (!ctx) return;
      reset(); let last = null;
      for (let i = 0; i < (n === 3 ? 22 : 12); i++) { last = CubeLogic.randMove(cube, G.rand, last); enqueue(last, true, false); }
      playing = true; info();
    };
    undo = () => {
      if (!ctx || anim || queue.length || !hist.length) return;
      const m = hist.pop(); moves--; enqueue(CubeLogic.inv(m), false, false); info();
    };
    setMode = k => { if (!ctx) return; n = k; bMode.textContent = k === 3 ? '2×2' : '3×3'; reset(); build(); info(); };
    const userMove = m => {
      if (anim || queue.length) return;
      if (playing && !t0) t0 = performance.now();
      hist.push(m); moves++; start(m, false, true); info();
    };
    G.keys(k => { if (k === 'z') undo(); });

    // pointer interaction
    const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
    let drag = null;
    const pick = e => { const [x, y] = canvas.pos(e); v2.set(x, y); ray.setFromCamera(v2, camera); const h = ray.intersectObjects(root3.children, true)[0]; return h; };
    const proj = p => { const q = p.clone().project(camera); return [q.x * gl.w / 2, -q.y * gl.h / 2]; };
    canvas.addEventListener('pointerdown', e => {
      e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
      const h = anim || queue.length ? null : pick(e);
      drag = {x: e.clientX, y: e.clientY, h, done: false, orbit: !h};
      if (h) { const nm = h.face.normal.clone().transformDirection(h.object.matrixWorld); drag.ax = [0, 1, 2].reduce((a, b) => Math.abs(nm.getComponent(b)) > Math.abs(nm.getComponent(a)) ? b : a); drag.sg = Math.sign(nm.getComponent(drag.ax)); }
    });
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (drag.orbit) {
        yaw -= dx * .01; pitch = Math.max(-1.35, Math.min(1.35, pitch + dy * .01)); drag.x = e.clientX; drag.y = e.clientY; place(); return;
      }
      if (drag.done || Math.hypot(dx, dy) < 14) return;
      drag.done = true;
      const p = drag.h.point, cb = drag.h.object.userData.cubie, nAx = drag.ax;
      let best = null;
      for (const t of [0, 1, 2]) {
        if (t === nAx) continue;
        const e1 = new THREE.Vector3(); e1.setComponent(t, 1);
        const a = proj(p), b = proj(p.clone().add(e1.multiplyScalar(.5))), sx = b[0] - a[0], sy = b[1] - a[1], l = Math.hypot(sx, sy) || 1;
        const dot = (dx * sx + dy * sy) / l;
        if (!best || Math.abs(dot) > Math.abs(best.dot)) best = {t, dot};
      }
      const t = best.t, r = 3 - nAx - t, s = Math.sign(best.dot);
      // velocity of a point on the face under +rotation about axis r is e_r x p; find its sign along t
      const er = [0, 0, 0], nn = [0, 0, 0]; er[r] = 1; nn[nAx] = drag.sg;
      const cr = [er[1] * nn[2] - er[2] * nn[1], er[2] * nn[0] - er[0] * nn[2], er[0] * nn[1] - er[1] * nn[0]][t];
      userMove([r, cb.pos[r], s * cr]);
    });
    const up = () => { drag = null; };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

    G.loop(dt => {
      if (dead) return;
      if (!anim && queue.length) { const q = queue.shift(); start(q.m, q.fast, q.user); }
      if (anim) {
        anim.t += dt / anim.dur; const k = Math.min(1, anim.t), e = k * k * (3 - 2 * k);
        pivot.rotation[['x', 'y', 'z'][anim.m[0]]] = anim.m[2] * Math.PI / 2 * e;
        if (k >= 1) finish();
      }
      if ((tick += dt) > .5) { tick = 0; if (playing && t0) info(); }
      renderer.render(scene, camera);
    });
    info();
  }).catch(() => { if (!dead) say(G.t('3D not available on this device')); });
}});
