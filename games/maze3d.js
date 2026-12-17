G.tr({
  'Maze Runner FPS': 'Labirintus FPS', 'First-person maze, find keys, dodge the monster': 'Első személyű labirintus: keresd a kulcsokat, kerüld el a szörnyet',
  'Loading…': 'Betöltés…', '👣 Walk': '👣 Menj', '3D not available on this device': 'A 3D nem elérhető ezen az eszközön',
  ' · best lvl {0}': ' · legjobb: {0}. szint', 'Lvl {0} · {1}×{1} · 🔑 {2}/{3} · ⏱ {4}{5}': '{0}. szint · {1}×{1} · 🔑 {2}/{3} · ⏱ {4}{5}',
  '🗺️ Map: on': '🗺️ Térkép: be', '🗺️ Map: off': '🗺️ Térkép: ki', '🔒 Find all keys first! {0}/{1}': '🔒 Előbb találd meg az összes kulcsot! {0}/{1}',
  'Caught! 👹': 'Elkaptak! 👹', 'The monster got you on level {0}.': 'A szörny elkapott a(z) {0}. szinten.', 'Retry level': 'Szint újra', 'New game': 'Új játék',
  'Level cleared! 🎉': 'Szint teljesítve! 🎉', 'Level {0} in {1}': '{0}. szint: {1}', ' — new best level!': ' – új rekordszint!', 'Next level': 'Következő szint'
});
G.register({id: 'maze3d', name: 'Maze Runner FPS', icon: '🧭', mp: false, d3: true, desc: 'First-person maze, find keys, dodge the monster', start(root) {
  const S = 2, WH = 2.2, PR = .3, WALK = 3.2, TURN = 2.2;
  let dead = false, ctx = null, level = 1, st = null;
  G.onExit(() => { dead = true; });
  const say = G.status(root), box = G.h('div', {style: 'position:relative;touch-action:none'}), ctl = G.h('div', {class: 'row', style: 'flex-wrap:nowrap;width:100%;max-width:420px;touch-action:none;user-select:none'});
  root.append(box, ctl);
  say(G.t('Loading…'));
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  let walking = false, turnBtn = 0, showMap = true;
  const hold = (el, on, off) => { el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) {} on(); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => el.addEventListener(n, off)); };
  const bL = G.h('button', {class: 'btn alt', style: 'flex:1;height:64px;font-size:1.6rem;touch-action:none'}, '⟲'),
    bW = G.h('button', {class: 'btn', style: 'flex:2.4;height:64px;font-size:1.2rem;touch-action:none'}, G.t('👣 Walk')),
    bR = G.h('button', {class: 'btn alt', style: 'flex:1;height:64px;font-size:1.6rem;touch-action:none'}, '⟳');
  hold(bL, () => { turnBtn = 1; }, () => { if (turnBtn === 1) turnBtn = 0; }); hold(bR, () => { turnBtn = -1; }, () => { if (turnBtn === -1) turnBtn = 0; }); hold(bW, () => { walking = true; }, () => { walking = false; });
  ctl.append(bL, bW, bR);
  const kd = e => { if (e.key === 'ArrowUp' || e.key === 'w') walking = true; }, ku = e => { if (e.key === 'ArrowUp' || e.key === 'w') walking = false; };
  addEventListener('keydown', kd); addEventListener('keyup', ku); G.onExit(() => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); });

  // ---- maze logic ----
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const genMaze = n => {
    const open = Array.from({length: n * n}, () => [0, 0, 0, 0]), seen = new Uint8Array(n * n), stack = [0]; seen[0] = 1;
    while (stack.length) {
      const i = stack[stack.length - 1], c = i % n, r = (i / n) | 0, opts = [];
      DIRS.forEach((d, k) => { const nc = c + d[0], nr = r + d[1]; if (nc >= 0 && nr >= 0 && nc < n && nr < n && !seen[nr * n + nc]) opts.push(k); });
      if (!opts.length) { stack.pop(); continue; }
      const k = opts[G.rand(opts.length)], j = (r + DIRS[k][1]) * n + c + DIRS[k][0];
      open[i][k] = 1; open[j][(k + 2) % 4] = 1; seen[j] = 1; stack.push(j);
    }
    return open;
  };
  const bfs = (open, n, from) => {
    const dist = new Int16Array(n * n).fill(-1), prev = new Int16Array(n * n).fill(-1), q = [from]; dist[from] = 0;
    for (let h = 0; h < q.length; h++) { const i = q[h]; DIRS.forEach((d, k) => { if (!open[i][k]) return; const j = ((i / n | 0) + d[1]) * n + (i % n) + d[0]; if (dist[j] < 0) { dist[j] = dist[i] + 1; prev[j] = i; q.push(j); } }); }
    return {dist, prev};
  };
  const segHit = (a, b, c, d) => { // segments ab and cd intersect?
    const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
  };

  G.gl(root, {bg: 0x07080d, fog: [1, 16], fov: 70, reserve: 270, h: Math.max(260, Math.min(innerHeight - 290, 520))}).then(gl => {
    if (dead) return;
    ctx = gl; box.append(gl.canvas);
    const {THREE, renderer, scene, camera, canvas} = gl;
    const mini = G.h('canvas', {style: 'position:absolute;right:8px;top:8px;border-radius:8px;background:#000a;pointer-events:none'}); mini.width = mini.height = 240; mini.style.width = mini.style.height = '120px'; box.append(mini); G.onExit(() => mini.remove()); const mx = mini.getContext('2d'); mx.scale(2, 2);
    const mats = {wall: new THREE.MeshLambertMaterial({color: 0xffffff}), floor: new THREE.MeshLambertMaterial({color: 0x4a4a58}), ceil: new THREE.MeshLambertMaterial({color: 0x2a2c38}),
      key: new THREE.MeshLambertMaterial({color: 0xffc400, emissive: 0xaa7a00}), exit: new THREE.MeshLambertMaterial({color: 0xff4040, emissive: 0xaa1010}),
      body: new THREE.MeshLambertMaterial({color: 0x3a1020, emissive: 0x200510}), eye: new THREE.MeshBasicMaterial({color: 0xff2020})};
    const unit = new THREE.BoxGeometry(1, 1, 1), oct = new THREE.OctahedronGeometry(.28), ring = new THREE.TorusGeometry(.45, .05, 6, 14), cone = new THREE.ConeGeometry(.45, 1.5, 8), sph = new THREE.SphereGeometry(.07, 6, 6);
    G.onExit(() => { Object.values(mats).forEach(m => m.dispose()); [unit, oct, ring, cone, sph].forEach(g => g.dispose()); if (mazeG) cleanup(); });
    scene.add(new THREE.AmbientLight(0x6070a0, .5));
    const torch = new THREE.PointLight(0xffb870, 7, 16, 1.6); scene.add(torch);

    let mazeG = null, disp = [], M = null, tt = 0, wallsC = [];
    const cleanup = () => { scene.remove(mazeG); disp.forEach(o => o.dispose()); disp = []; mazeG = null; };
    const newLevel = () => {
      if (mazeG) cleanup();
      const n = Math.min(15, 4 + level), open = genMaze(n), W = n * S, nk = Math.min(3, 1 + ((level - 1) >> 1));
      mazeG = new THREE.Group(); scene.add(mazeG);
      const walls = [], boxes = [];
      for (let r = 0; r <= n; r++) for (let c = 0; c < n; c++) if (r === 0 || r === n || !open[r * n + c][0]) { walls.push([c * S, r * S, (c + 1) * S, r * S]); boxes.push([(c + .5) * S, r * S, S + .2, .2]); }
      for (let c = 0; c <= n; c++) for (let r = 0; r < n; r++) if (c === 0 || c === n || !open[r * n + c][3]) { walls.push([c * S, r * S, c * S, (r + 1) * S]); boxes.push([c * S, (r + .5) * S, .2, S + .2]); }
      const im = new THREE.InstancedMesh(unit, mats.wall, boxes.length), m4 = new THREE.Matrix4(), col = new THREE.Color();
      boxes.forEach((b, i) => { m4.makeScale(b[2], WH, b[3]).setPosition(b[0], WH / 2, b[1]); im.setMatrixAt(i, m4); const v = .62 + Math.random() * .22; im.setColorAt(i, col.setRGB(v, v * .9, v * .78)); });
      disp.push(im); mazeG.add(im);
      const fg = new THREE.PlaneGeometry(W, W).rotateX(-Math.PI / 2).translate(W / 2, 0, W / 2), cg = new THREE.PlaneGeometry(W, W).rotateX(Math.PI / 2).translate(W / 2, WH, W / 2); disp.push(fg, cg);
      mazeG.add(new THREE.Mesh(fg, mats.floor), new THREE.Mesh(cg, mats.ceil));
      const {dist} = bfs(open, n, 0), cellsByDist = [...dist.keys()].sort((a, b) => dist[b] - dist[a]), exitI = cellsByDist[0];
      const free = cellsByDist.slice(1).filter(i => i !== 0 && dist[i] > 2); G.shuffle(free);
      const keys = free.slice(0, nk).map(i => { const m = new THREE.Mesh(oct, mats.key); m.position.set((i % n + .5) * S, 1, ((i / n | 0) + .5) * S); mazeG.add(m); return {i, m, got: false}; });
      const em = new THREE.Group(); const ec = (exitI % n + .5) * S, er = ((exitI / n | 0) + .5) * S; em.position.set(ec, 0, er);
      const pil = new THREE.Mesh(unit, mats.exit); pil.scale.set(.35, 1.8, .35); pil.position.y = .9; const rg = new THREE.Mesh(ring, mats.exit); rg.position.y = 1; em.add(pil, rg); mazeG.add(em);
      const far = cellsByDist.filter(i => dist[i] >= dist[exitI] * .5 && i !== exitI), mi = far.length ? far[G.rand(far.length)] : exitI;
      const mon = new THREE.Group(), body = new THREE.Mesh(cone, mats.body); body.position.y = .85; body.rotation.x = Math.PI; mon.add(body);
      const e1 = new THREE.Mesh(sph, mats.eye), e2 = e1.clone(); e1.scale.setScalar(1.4); e2.scale.setScalar(1.4); e1.position.set(-.14, 1.2, -.36); e2.position.set(.14, 1.2, -.36); mon.add(e1, e2); mazeG.add(mon);
      wallsC = walls;
      M = {n, open, W, dist, exitI, exit: em, ring: rg, keys, nk, got: 0, mon: {g: mon, x: (mi % n + .5) * S, z: ((mi / n | 0) + .5) * S, tgt: null, prev: -1, state: 'patrol', lost: 0, yaw: 0, cell: mi},
        p: {x: .5 * S, z: .5 * S, yaw: 0}, time: 0, done: false, check: 0, near: 0};
      // face the open direction at start
      M.p.yaw = open[0][2] ? Math.PI : -Math.PI / 2; mats.exit.color.set(0xff4040); mats.exit.emissive.set(0xaa1010);
      mon.position.set(M.mon.x, 0, M.mon.z);
      hud();
    };
    const bestTxt = () => { const b = G.best('maze3d'); return b ? G.t(' · best lvl {0}', b) : ''; };
    const hud = msg => { if (!M) return; say(msg || G.t('Lvl {0} · {1}×{1} · 🔑 {2}/{3} · ⏱ {4}{5}', level, M.n, M.got, M.nk, fmt(M.time), bestTxt())); };

    const bMap = G.h('button', {class: 'btn alt', onclick: () => { showMap = !showMap; mini.style.display = showMap ? '' : 'none'; bMap.textContent = showMap ? G.t('🗺️ Map: on') : G.t('🗺️ Map: off'); }}, G.t('🗺️ Map: on'));
    root.append(G.h('div', {class: 'row'}, bMap));
    st = G.tilt(root, canvas, {range: 25});

    const cellOf = (x, z) => Math.min(M.n - 1, Math.max(0, (z / S) | 0)) * M.n + Math.min(M.n - 1, Math.max(0, (x / S) | 0));
    const lose = () => {
      M.done = true; walking = false; G.beep(110, .5); G.vibe(120);
      G.overlay(G.t('Caught! 👹'), G.t('The monster got you on level {0}.', level), [[G.t('Retry level'), newLevel], [G.t('New game'), () => { level = 1; newLevel(); }]]);
    };
    const win = () => {
      M.done = true; walking = false; const nb = G.best('maze3d'); G.best('maze3d', level); [660, 880, 1100].forEach((f, i) => G.later(() => G.beep(f, .15), i * 110));
      G.overlay(G.t('Level cleared! 🎉'), G.t('Level {0} in {1}', level, fmt(M.time)) + (nb == null || level > nb ? G.t(' — new best level!') : ''), [[G.t('Next level'), () => { level++; newLevel(); }]]);
    };

    const update = dt => {
      const p = M.p; M.time += dt; tt += dt;
      st.update();
      p.yaw += (st.x * -TURN + turnBtn * TURN) * dt * 1;
      if (walking) {
        const sp = WALK * dt; p.x += -Math.sin(p.yaw) * sp; p.z += -Math.cos(p.yaw) * sp; M.bob = (M.bob || 0) + dt * 9;
      }
      for (let it = 0; it < 2; it++) for (const w of wallsC) {
        if (Math.abs(w[0] - p.x) > S + 1 && Math.abs(w[2] - p.x) > S + 1) continue;
        const dx = w[2] - w[0], dz = w[3] - w[1], u = Math.max(0, Math.min(1, ((p.x - w[0]) * dx + (p.z - w[1]) * dz) / (dx * dx + dz * dz))), cx = w[0] + dx * u, cz = w[1] + dz * u;
        let nx = p.x - cx, nz = p.z - cz; const d = Math.hypot(nx, nz), rr = PR + .1;
        if (d < rr && d > 1e-6) { p.x = cx + nx / d * rr; p.z = cz + nz / d * rr; }
      }
      // keys & exit
      for (const k of M.keys) {
        k.m.rotation.y += dt * 2; k.m.position.y = 1 + Math.sin(tt * 3 + k.i) * .1;
        if (!k.got && Math.hypot(k.m.position.x - p.x, k.m.position.z - p.z) < .8) { k.got = true; k.m.visible = false; M.got++; G.beep(988, .12); G.vibe(20); if (M.got === M.nk) { mats.exit.color.set(0x40ff70); mats.exit.emissive.set(0x10aa30); } hud(); }
      }
      M.ring.rotation.y += dt * 2; M.exit.position.y = 0;
      const ex = M.exit.position.x, ez = M.exit.position.z;
      if (Math.hypot(ex - p.x, ez - p.z) < .8) { if (M.got === M.nk) { win(); return; } else hud(G.t('🔒 Find all keys first! {0}/{1}', M.got, M.nk)); }
      // monster
      const m = M.mon, ppos = [p.x, p.z], dM = Math.hypot(m.x - p.x, m.z - p.z);
      M.check -= dt;
      if (M.check <= 0) {
        M.check = .15; let see = dM < 10;
        if (see) for (const w of wallsC) if (segHit([m.x, m.z], ppos, [w[0], w[1]], [w[2], w[3]])) { see = false; break; }
        if (see) { if (m.state !== 'chase') { G.beep(150, .25); G.vibe(30); } m.state = 'chase'; m.lost = 0; } else if (m.state === 'chase') { m.lost += .15; if (m.lost > 4) m.state = 'patrol'; }
      }
      const sp = (m.state === 'chase' ? 2.1 + level * .09 : 1.3 + level * .06) * dt;
      if (m.state === 'chase' && cellOf(m.x, m.z) === cellOf(p.x, p.z)) { m.tgt = [p.x, p.z]; m.arrive = false; }
      if (!m.tgt || Math.hypot(m.tgt[0] - m.x, m.tgt[1] - m.z) < .08) {
        const ci = cellOf(m.x, m.z); let nxt = -1;
        if (m.state === 'chase') { const {prev} = bfs(M.open, M.n, cellOf(p.x, p.z)); nxt = prev[ci]; }
        if (nxt < 0) { const opts = []; DIRS.forEach((d, k) => { if (M.open[ci][k]) { const j = ((ci / M.n | 0) + d[1]) * M.n + (ci % M.n) + d[0]; if (j !== m.prev) opts.push(j); } }); nxt = opts.length ? opts[G.rand(opts.length)] : m.prev; }
        m.prev = ci; m.tgt = [(nxt % M.n + .5) * S, ((nxt / M.n | 0) + .5) * S];
      }
      const tx = m.tgt[0] - m.x, tz = m.tgt[1] - m.z, td = Math.hypot(tx, tz) || 1, mv = Math.min(sp, td);
      m.x += tx / td * mv; m.z += tz / td * mv; m.yaw = Math.atan2(-tx, -tz) + Math.PI;
      m.g.position.set(m.x, Math.sin(tt * 4) * .08, m.z); m.g.rotation.y = m.yaw;
      mats.eye.color.set(m.state === 'chase' ? 0xff5050 : 0xaa1818);
      if (dM < .75) { lose(); return; }
      if (dM < 5 && (M.near -= dt) <= 0) { M.near = .25 + dM * .12; G.beep(70, .08); }
      if ((M.hudT = (M.hudT || 0) - dt) <= 0) { M.hudT = .4; hud(); }
    };
    const drawMini = () => {
      if (!showMap) return;
      const n = M.n, c = 120 / n; mx.clearRect(0, 0, 120, 120); mx.strokeStyle = '#cbd5e1'; mx.lineWidth = 1.2; mx.beginPath();
      for (const w of wallsC) { mx.moveTo(w[0] / S * c, w[1] / S * c); mx.lineTo(w[2] / S * c, w[3] / S * c); } mx.stroke();
      const dot = (x, z, col, r) => { mx.fillStyle = col; mx.beginPath(); mx.arc(x / S * c, z / S * c, r, 0, 7); mx.fill(); };
      dot(M.exit.position.x, M.exit.position.z, M.got === M.nk ? '#22c55e' : '#ef4444', Math.max(2, c * .3));
      for (const k of M.keys) if (!k.got) dot(k.m.position.x, k.m.position.z, '#facc15', Math.max(2, c * .22));
      if (Math.hypot(M.mon.x - M.p.x, M.mon.z - M.p.z) < 7) dot(M.mon.x, M.mon.z, '#f43f5e', Math.max(2, c * .28));
      const p = M.p; mx.fillStyle = '#38bdf8'; mx.beginPath(); const px = p.x / S * c, pz = p.z / S * c, r = Math.max(3, c * .35);
      mx.moveTo(px - Math.sin(p.yaw) * r, pz - Math.cos(p.yaw) * r); mx.lineTo(px + Math.cos(p.yaw) * r * .6 + Math.sin(p.yaw) * r * .5, pz - Math.sin(p.yaw) * r * .6 + Math.cos(p.yaw) * r * .5);
      mx.lineTo(px - Math.cos(p.yaw) * r * .6 + Math.sin(p.yaw) * r * .5, pz + Math.sin(p.yaw) * r * .6 + Math.cos(p.yaw) * r * .5); mx.fill();
    };
    newLevel();
    G.loop(dt => {
      if (dead) return;
      if (M && !M.done) update(dt);
      if (M) {
        const p = M.p; camera.position.set(p.x, 1 + Math.sin(M.bob || 0) * .04, p.z); camera.rotation.set(0, p.yaw, 0);
        torch.position.set(p.x + Math.sin(p.yaw) * .5, 1.4, p.z + Math.cos(p.yaw) * .5); torch.intensity = 7 * (1 + .1 * Math.sin(tt * 13) + .07 * Math.sin(tt * 5.3 + 1) + (Math.random() - .5) * .06);
        drawMini();
      }
      renderer.render(scene, camera);
    });
  }).catch(() => { if (!dead) say(G.t('3D not available on this device')); });
}});
