G.tr({
  'Mini Golf 3D': '3D minigolf', '9 holes, drag back to putt, ghost CPU': '9 lyuk, húzd vissza az ütéshez, szellem-gép',
  'Loading…': 'Betöltés…', '3D not available on this device': 'A 3D nem elérhető ezen az eszközön',
  'Hole {0}/9 · Par {1} · Strokes {2}': '{0}/9. lyuk · Par {1} · Ütés {2}', ' · You {0}': ' · Te {0}',
  '{0}. par {1}  you {2}': '{0}. par {1}  te {2}', '  CPU {0}': '  Gép {0}', ' · CPU {0}': ' · Gép {0}',
  '\nTotal: {0} ({1})': '\nÖsszesen: {0} ({1})',
  'Round complete ⛳': 'Kör vége ⛳', 'You beat the ghost! 🏆': 'Legyőzted a szellemet! 🏆', 'The ghost wins 👻': 'A szellem nyert 👻',
  'Tie with the ghost': 'Döntetlen a szellemmel', 'Play again': 'Új játék', '\nNew best!': '\nÚj rekord!', '\nBest {0}': '\nRekord: {0}',
  'Hole in one! 🎉': 'Lyukba ütés elsőre! 🎉', 'Eagle! 🦅': 'Eagle! 🦅', 'Birdie! 🐦': 'Birdie! 🐦', 'Par': 'Par', 'Bogey': 'Bogey',
  '9 holes. Drag back anywhere on the screen like a slingshot, then release.': '9 lyuk. Húzd hátra az ujjad a képernyőn, mint egy parittyát, aztán engedd el.',
  'Solo': 'Egyedül', 'vs CPU ghost 👻': 'Szellem-gép ellen 👻',
  '📱 Tilt nudge: {0}': '📱 Döntéses lökés: {0}', 'on': 'be', 'off': 'ki', '📋 Card': '📋 Kártya', 'Scorecard': 'Pontkártya', 'Close': 'Bezár',
  'Drag back to aim · ⟲⟳ rotates the view': 'Húzd vissza a célzáshoz · ⟲⟳ forgatja a nézetet', '💦 Splash! +1 stroke': '💦 Placcs! +1 ütés'
});
G.register({id: 'golf', name: 'Mini Golf 3D', icon: '⛳', mp: true, d3: true, desc: '9 holes, drag back to putt, ghost CPU', start(root) {
  const R = .22, FR = 2.4, SAND = 8, MAXV = 11.5, E = .78;
  const H = [
    {par: 2, poly: [[-2, 10], [2, 10], [2, -10], [-2, -10]], tee: [0, 8], cup: [0, -8], way: []},
    {par: 3, poly: [[-2, 10], [2, 10], [2, -2], [10, -2], [10, -6], [-2, -6]], tee: [0, 8], cup: [8, -4], way: [[0, -4]]},
    {par: 3, poly: [[-3, 10], [3, 10], [3, -12], [-3, -12]], tee: [0, 8], cup: [0, -10], way: [[1.5, 3], [1.5, -2.5], [-1.5, -2.5]],
      obs: [{t: 'box', a: [-3, 0], b: [0, 0], th: .5}, {t: 'box', a: [0, -5], b: [3, -5], th: .5}]},
    {par: 3, poly: [[-3, 10], [3, 10], [3, -12], [-3, -12]], tee: [0, 8], cup: [0, -10], way: [[2, 3], [2, -3]],
      zones: [{k: 'water', r: [-3, -1.5, .9, .5]}, {k: 'sand', r: [-3, -9, -.2, -5]}]},
    {par: 3, poly: [[-2.5, 12], [2.5, 12], [2.5, -12], [-2.5, -12]], tee: [0, 10], cup: [0, -10], way: [], obs: [{t: 'mill', c: [0, -1], len: 2.1, w: 1.1}]},
    {par: 3, poly: [[-4, 10], [4, 10], [4, -10], [-4, -10]], tee: [0, 8], cup: [-2, -8], way: [], zones: [{k: 'slope', r: [-4, -4, 4, 2], a: [3.5, 0]}]},
    {par: 3, poly: [[-6, 10], [-2, 10], [-2, -6], [2, -6], [2, 10], [6, 10], [6, -10], [-6, -10]], tee: [-4, 8], cup: [4, 8], way: [[-4, -8], [4, -8]]},
    {par: 3, poly: [[-3, 12], [3, 12], [3, -12], [-3, -12]], tee: [0, 9], cup: [0, -10], way: [],
      obs: [{t: 'slide', c: [0, 1], hw: 1.1, th: .4, ax: 'x', amp: 1.4, sp: 1.3, ph: 0}, {t: 'slide', c: [0, -5], hw: 1.1, th: .4, ax: 'x', amp: 1.4, sp: 1.3, ph: Math.PI}]},
    {par: 4, poly: [[-4, 12], [4, 12], [4, -12], [-4, -12]], tee: [0, 10], cup: [0, -11], way: [],
      zones: [{k: 'water', r: [-4, -5, -1.5, -2.5]}, {k: 'sand', r: [1.5, -6, 4, -3]}, {k: 'slope', r: [-4, 3, 4, 7], a: [-2.5, 0]}], obs: [{t: 'mill', c: [0, -8], len: 2.4, w: -1.4}]}
  ];
  let dead = false, ctx = null, hi = 0, phase = 'menu', cpuMode = false, you = [], cpu = [], strokes = 0, ball, rest, t = 0, hole = null, aim = null, nudge = null, tiltOn = false;
  G.onExit(() => { dead = true; });
  const say = G.status(root), box = G.h('div', {class: 'row'}), bar = G.h('div', {class: 'row'});
  root.append(box, bar);
  say(G.t('Loading…'));
  const sum = a => a.reduce((x, y) => x + y, 0), sgn = v => (v > 0 ? '+' : '') + v;
  const parTo = n => sum(H.slice(0, n).map(h => h.par));

  // ---- physics (pure) ----
  const dynSegs = (h, tt) => {
    const out = [];
    for (const o of h.obs || []) {
      if (o.t === 'box') out.push([o.a[0], o.a[1], o.b[0], o.b[1], o.th]);
      else if (o.t === 'slide') { const o2 = Math.sin(tt * o.sp + o.ph) * o.amp, cx = o.c[0] + (o.ax === 'x' ? o2 : 0), cz = o.c[1] + (o.ax === 'z' ? o2 : 0); out.push([cx - o.hw, cz, cx + o.hw, cz, o.th]); }
      else { const th = tt * o.w; for (let k = 0; k < 2; k++) { const a = th + k * Math.PI / 2, dx = Math.cos(a) * o.len, dz = Math.sin(a) * o.len; out.push([o.c[0] - dx, o.c[1] - dz, o.c[0] + dx, o.c[1] + dz, .13]); } out.push([o.c[0], o.c[1], o.c[0], o.c[1], .3]); }
    }
    return out;
  };
  const inR = (r, x, z) => x > r[0] && x < r[2] && z > r[1] && z < r[3];
  const step = (b, dt, tt, h, ex) => {
    const sp0 = Math.hypot(b.vx, b.vz), n = Math.max(1, Math.ceil(sp0 * dt / .07)), s = dt / n, walls = h.walls.concat(dynSegs(h, tt));
    for (let i = 0; i < n; i++) {
      let fr = FR, ax = 0, az = 0;
      for (const z of h.zones || []) if (inR(z.r, b.x, b.z)) {
        if (z.k === 'water') return 'water';
        if (z.k === 'sand') fr = SAND; else { ax += z.a[0]; az += z.a[1]; }
      }
      if (ex) { ax += ex[0]; az += ex[1]; }
      b.vx += ax * s; b.vz += az * s;
      const sp = Math.hypot(b.vx, b.vz);
      if (sp > 0) { const ns = Math.max(0, sp - fr * s); b.vx *= ns / sp; b.vz *= ns / sp; }
      if (Math.hypot(b.vx, b.vz) < .1 && !ax && !az) b.vx = b.vz = 0;
      b.x += b.vx * s; b.z += b.vz * s;
      for (const w of walls) {
        const dx = w[2] - w[0], dz = w[3] - w[1], l2 = dx * dx + dz * dz, u = l2 ? Math.max(0, Math.min(1, ((b.x - w[0]) * dx + (b.z - w[1]) * dz) / l2)) : 0;
        const cx = w[0] + dx * u, cz = w[1] + dz * u; let nx = b.x - cx, nz = b.z - cz; const d = Math.hypot(nx, nz), rr = R + w[4];
        if (d < rr) {
          if (d < 1e-4) { nx = -dz; nz = dx; const m = Math.hypot(nx, nz) || 1; nx /= m; nz /= m; } else { nx /= d; nz /= d; }
          b.x = cx + nx * rr; b.z = cz + nz * rr;
          const vn = b.vx * nx + b.vz * nz; if (vn < 0) { b.vx -= (1 + E) * vn * nx; b.vz -= (1 + E) * vn * nz; b.hit = (b.hit || 0) + Math.abs(vn); }
        }
      }
      const cd = Math.hypot(b.x - h.cup[0], b.z - h.cup[1]), spn = Math.hypot(b.vx, b.vz);
      if (cd < .3 && spn < 6.5) return 'sunk';
      if (cd < .8 && spn < 3.2) { b.vx += (h.cup[0] - b.x) * 3 * s; b.vz += (h.cup[1] - b.z) * 3 * s; }
    }
    return null;
  };
  for (const h of H) h.walls = h.poly.map((p, i) => { const q = h.poly[(i + 1) % h.poly.length]; return [p[0], p[1], q[0], q[1], .15]; });
  const settled = b => b.vx === 0 && b.vz === 0;

  // CPU plays a hole headlessly; returns {n, path:[[t,x,z]...]}
  const cpuPlay = (h, skill) => {
    const b = {x: h.tee[0], z: h.tee[1], vx: 0, vz: 0}, path = [[0, b.x, b.z]], rnd = () => Math.random() + Math.random() - 1;
    const moving = (h.obs || []).some(o => o.t !== 'box'); let tt = 0, n = 0, wi = 0, last = [b.x, b.z];
    while (n < 8) {
      n++;
      while (wi < h.way.length && Math.hypot(h.way[wi][0] - b.x, h.way[wi][1] - b.z) < 2.2) wi++;
      const tg = wi < h.way.length ? h.way[wi] : h.cup;
      const dx = tg[0] - b.x, dz = tg[1] - b.z, d = Math.hypot(dx, dz), ang = Math.atan2(dz, dx) + rnd() * skill * .3;
      const v = Math.min(MAXV, Math.sqrt(2 * FR * (d + (tg === h.cup ? .9 : 0))) * (1 + rnd() * skill * .45) + .4);
      last = [b.x, b.z]; const vx = Math.cos(ang) * v, vz = Math.sin(ang) * v;
      const run = (t0, rec) => { const c = {x: b.x, z: b.z, vx, vz}; let tq = t0, r = null; const pts = []; for (let i = 0; i < 900 && !r; i++) { tq += 1 / 60; r = step(c, 1 / 60, tq, h); if (rec) pts.push([tq, c.x, c.z]); if (!r && settled(c)) break; } return {c, r, tq, pts}; };
      let off = 0;
      if (moving) { let bs = 1e9; for (let o = 0; o <= 3; o += .25) { const q = run(tt + o), sc = q.r === 'sunk' ? -1 : q.r === 'water' ? 1e3 : Math.hypot(q.c.x - tg[0], q.c.z - tg[1]); if (sc < bs) { bs = sc; off = o; } } }
      if (off) { tt += off; path.push([tt, b.x, b.z]); }
      const q = run(tt, true), res = q.r; tt = q.tq; Object.assign(b, q.c); for (const pt of q.pts) path.push(pt);
      if (res === 'sunk') return {n, path, sunk: true};
      if (res === 'water') { b.x = last[0]; b.z = last[1]; b.vx = b.vz = 0; n++; path.push([tt, b.x, b.z]); }
      tt += .5; path.push([tt, b.x, b.z]);
    }
    return {n: 8, path, sunk: false};
  };

  G.gl(root, {bg: 0xbfe3ff, fog: [28, 70], fov: 50, reserve: 240}).then(gl => {
    if (dead) return;
    ctx = gl; box.append(gl.canvas);
    const {THREE, renderer, scene, camera, canvas} = gl;
    const M = c => new THREE.MeshLambertMaterial({color: c}), B = c => new THREE.MeshBasicMaterial({color: c});
    const mat = {floor: M(0x58c46b), wall: M(0xc98b4a), water: B(0x3aa0ff), sand: B(0xe9d08a), slope: B(0x8cf0a0), block: M(0x8e6bd8), red: M(0xe84855), white: M(0xf5f5f5), ball: M(0xffffff), cup: B(0x111111),
      shadow: new THREE.MeshBasicMaterial({color: 0x000000, transparent: true, opacity: .25}), ghost: new THREE.MeshBasicMaterial({color: 0xff9f1c, transparent: true, opacity: .55}), ground: M(0xa8dba0)};
    const unit = new THREE.BoxGeometry(1, 1, 1), sphere = new THREE.SphereGeometry(R, 14, 10), disc = new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2), cone = new THREE.ConeGeometry(.2, .45, 8).rotateX(Math.PI / 2), cyl = new THREE.CylinderGeometry(1, 1, 1, 10);
    G.onExit(() => { Object.values(mat).forEach(m => m.dispose()); [unit, sphere, disc, cone, cyl].forEach(g => g.dispose()); if (holeG) disposeHole(); });
    scene.add(new THREE.AmbientLight(0xffffff, 1.3)); const dl = new THREE.DirectionalLight(0xffffff, 1.5); dl.position.set(6, 12, 4); scene.add(dl);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), mat.ground); ground.position.y = -.05; scene.add(ground); G.onExit(() => ground.geometry.dispose());
    const ballM = new THREE.Mesh(sphere, mat.ball), shadowM = new THREE.Mesh(disc, mat.shadow), ghostM = new THREE.Mesh(sphere, mat.ghost);
    shadowM.scale.setScalar(.2); shadowM.position.y = .02; ghostM.visible = false; scene.add(ballM, shadowM, ghostM);
    const aimMat = new THREE.MeshBasicMaterial({color: 0xffffff}), aimBar = new THREE.Mesh(unit.clone().translate(0, 0, .5), aimMat), aimTip = new THREE.Mesh(cone, aimMat);
    aimBar.scale.set(.1, .04, 1); aimBar.visible = aimTip.visible = false; scene.add(aimBar, aimTip);
    G.onExit(() => { aimMat.dispose(); aimBar.geometry.dispose(); });

    let holeG = null, hdisp = [], dyn = [], ghost = null, ghostT = 0, cupM, cam = {x: 0, z: 0, yaw: 0, ty: 0}, sunkT = 0, endT = 0;
    const disposeHole = () => { scene.remove(holeG); hdisp.forEach(o => o.dispose()); hdisp = []; holeG = null; };
    const add = (m, parent) => { (parent || holeG).add(m); return m; };
    const segMesh = (w, mt, hgt) => { const l = Math.hypot(w[2] - w[0], w[3] - w[1]), m = new THREE.Mesh(unit, mt); m.scale.set(w[4] * 2, hgt || .5, l + w[4] * 2); m.position.set((w[0] + w[2]) / 2, (hgt || .5) / 2, (w[1] + w[3]) / 2); m.rotation.y = Math.atan2(w[2] - w[0], w[3] - w[1]); return m; };

    const loadHole = i => {
      if (holeG) disposeHole();
      hi = i; hole = H[i]; holeG = new THREE.Group(); scene.add(holeG); dyn = [];
      const sh = new THREE.Shape(); hole.poly.forEach((p, k) => k ? sh.lineTo(p[0], -p[1]) : sh.moveTo(p[0], -p[1]));
      const fg = new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2); hdisp.push(fg); add(new THREE.Mesh(fg, mat.floor));
      for (const w of hole.walls) add(segMesh(w, mat.wall));
      for (const z of hole.zones || []) {
        const r = z.r, m = new THREE.Mesh(unit, mat[z.k]); m.scale.set(r[2] - r[0], .02, r[3] - r[1]); m.position.set((r[0] + r[2]) / 2, .02, (r[1] + r[3]) / 2); add(m);
        if (z.k === 'slope') { const ang = Math.atan2(z.a[0], z.a[1]); for (let a = r[0] + 1; a < r[2]; a += 2) for (let c = r[1] + 1; c < r[3]; c += 2.5) { const m2 = new THREE.Mesh(cone, mat.white); m2.scale.setScalar(1.3); m2.position.set(a, .06, c); m2.rotation.y = ang; add(m2); } }
      }
      for (const o of hole.obs || []) {
        if (o.t === 'box') add(segMesh([o.a[0], o.a[1], o.b[0], o.b[1], o.th], mat.block, .7));
        else if (o.t === 'slide') { const m = new THREE.Mesh(unit, mat.block); m.scale.set(o.hw * 2 + o.th * 2, .7, o.th * 2); m.position.y = .35; add(m); dyn.push({m, o}); }
        else { const g = new THREE.Group(); g.position.set(o.c[0], 0, o.c[1]); for (let k = 0; k < 2; k++) { const b = new THREE.Mesh(unit, k ? mat.white : mat.red); b.scale.set(o.len * 2, .5, .26); b.position.y = .4; b.rotation.y = k * Math.PI / 2; g.add(b); } const p = new THREE.Mesh(cyl, mat.white); p.scale.set(.3, 1, .3); p.position.y = .5; g.add(p); add(g); dyn.push({g, o}); }
      }
      cupM = new THREE.Mesh(disc, mat.cup); cupM.scale.setScalar(.3); cupM.position.set(hole.cup[0], .03, hole.cup[1]); add(cupM);
      const pole = new THREE.Mesh(cyl, mat.white); pole.scale.set(.03, 2, .03); pole.position.set(hole.cup[0], 1, hole.cup[1]); add(pole);
      const flag = new THREE.Mesh(unit, mat.red); flag.scale.set(.6, .35, .03); flag.position.set(hole.cup[0] + .3, 1.8, hole.cup[1]); add(flag);
      const tee = new THREE.Mesh(disc, mat.white); tee.scale.setScalar(.45); tee.position.set(hole.tee[0], .025, hole.tee[1]); add(tee);
      ball = {x: hole.tee[0], z: hole.tee[1], vx: 0, vz: 0}; rest = [ball.x, ball.z]; strokes = 0; t = 0; sunkT = 0; endT = 0;
      const dx = hole.cup[0] - hole.tee[0], dz = hole.cup[1] - hole.tee[1]; cam.yaw = cam.ty = Math.atan2(-dx, -dz); cam.x = ball.x; cam.z = ball.z;
      ballM.visible = shadowM.visible = true; ballM.scale.setScalar(1);
      ghost = null; ghostM.visible = false;
      if (cpuMode) { const r = cpuPlay(hole, skill()); r.path.push([r.path[r.path.length - 1][0] + 1, hole.cup[0], hole.cup[1]]); ghost = r; ghostT = -.8; cpu[i] = r.n; }
      phase = 'aim'; hud();
    };
    let base = .35; const skill = () => Math.max(.2, base + (Math.random() - .5) * .3);
    const hud = () => {
      const tot = sum(you), done = you.length;
      let s = G.t('Hole {0}/9 · Par {1} · Strokes {2}', hi + 1, hole.par, strokes);
      if (done) s += G.t(' · You {0}', sgn(tot - parTo(done)));
      if (cpuMode && done) s += G.t(' · CPU {0}', sgn(sum(cpu.slice(0, done)) - parTo(done)));
      say(s);
    };
    const card = () => {
      const lines = H.map((h, i) => G.t('{0}. par {1}  you {2}', i + 1, h.par, you[i] == null ? '–' : you[i]) + (cpuMode ? G.t('  CPU {0}', i < you.length || phase === 'end' ? cpu[i] : '–') : '')), n = you.length;
      return lines.join('\n') + G.t('\nTotal: {0} ({1})', sum(you), sgn(sum(you) - parTo(n))) + (cpuMode ? G.t(' · CPU {0}', sum(cpu.slice(0, n))) : '');
    };
    const overlayCard = (title, btns, text) => { const o = G.overlay(title, text || card(), btns); const p = o.querySelector('p'); p.style.whiteSpace = 'pre-line'; p.style.textAlign = 'left'; return o; };
    const finishGame = () => {
      phase = 'end'; const tot = sum(you), c = sum(cpu), nb = G.best('golf'); G.best('golf', tot, true);
      let head = G.t('Round complete ⛳');
      if (cpuMode) head = tot < c ? G.t('You beat the ghost! 🏆') : tot > c ? G.t('The ghost wins 👻') : G.t('Tie with the ghost');
      overlayCard(head, [[G.t('Play again'), menu]], card() + (nb == null || tot < nb ? G.t('\nNew best!') : G.t('\nBest {0}', nb)));
      [523, 659, 784, 1046].forEach((f, i) => G.later(() => G.beep(f, .15), i * 120));
    };
    const holeDone = () => {
      you[hi] = strokes; phase = 'between';
      const d = strokes - hole.par, nm = strokes === 1 ? G.t('Hole in one! 🎉') : d <= -2 ? G.t('Eagle! 🦅') : d === -1 ? G.t('Birdie! 🐦') : d === 0 ? G.t('Par') : d === 1 ? G.t('Bogey') : '+' + d;
      say(`${nm} (${strokes})` + (cpuMode ? G.t(' · CPU {0}', cpu[hi]) : ''));
      endT = 1.6;
    };
    const menu = () => {
      you = []; cpu = []; phase = 'menu'; if (holeG) disposeHole(); ballM.visible = shadowM.visible = ghostM.visible = false; say(G.t('Mini Golf 3D'));
      G.overlay(G.t('Mini Golf 3D'), G.t('9 holes. Drag back anywhere on the screen like a slingshot, then release.'), [[G.t('Solo'), () => begin(false)], [G.t('vs CPU ghost 👻'), () => begin(true)]]);
    };
    const begin = c => { cpuMode = c; base = .3 + Math.random() * .6; you = []; cpu = []; loadHole(0); };
    const shoot = (dx, dz, p) => {
      const v = MAXV * p; ball.vx = dx * v; ball.vz = dz * v; rest = [ball.x, ball.z]; strokes++; phase = 'roll'; G.beep(260, .06); G.vibe(15); hud();
    };
    const fwd = () => [-Math.sin(cam.ty), -Math.cos(cam.ty)], rgt = () => [Math.cos(cam.ty), -Math.sin(cam.ty)];

    // aiming
    const dragVec = e => { const dx = e.clientX - aim.x, dy = e.clientY - aim.y, l = Math.hypot(dx, dy), p = Math.min(1, l / 150), f = fwd(), r = rgt(); let wx = r[0] * -dx + f[0] * dy, wz = r[1] * -dx + f[1] * dy; const m = Math.hypot(wx, wz) || 1; return {dx: wx / m, dz: wz / m, p, l}; };
    canvas.addEventListener('pointerdown', e => { e.preventDefault(); if (phase !== 'aim') return; try { canvas.setPointerCapture(e.pointerId); } catch (x) {} aim = {x: e.clientX, y: e.clientY, v: null}; });
    canvas.addEventListener('pointermove', e => { if (aim) aim.v = dragVec(e); });
    const release = cancel => { const a = aim; aim = null; if (a && a.v && !cancel && a.v.p > .08 && phase === 'aim') shoot(a.v.dx, a.v.dz, a.v.p); };
    canvas.addEventListener('pointerup', () => release(false)); canvas.addEventListener('pointercancel', () => release(true));
    const turn = d => { cam.ty += d; };
    const mk = (txt, fn) => G.h('button', {class: 'btn alt', onclick: fn}, txt);
    const bTilt = mk(G.t('📱 Tilt nudge: {0}', G.t('off')), () => { tiltOn = !tiltOn; bTilt.textContent = G.t('📱 Tilt nudge: {0}', tiltOn ? G.t('on') : G.t('off')); if (tiltOn && !nudge) nudge = G.tilt(root, null, {range: 25}); });
    bar.append(mk('⟲', () => turn(.5)), mk('⟳', () => turn(-.5)), mk(G.t('📋 Card'), () => { if (phase === 'aim' || phase === 'roll') { overlayCard(G.t('Scorecard'), [[G.t('Close'), () => {}]]); } }), bTilt);
    root.append(G.h('p', {class: 'info'}, G.t('Drag back to aim · ⟲⟳ rotates the view')));

    const setAim = () => {
      const on = aim && aim.v && phase === 'aim' && aim.v.p > .08;
      aimBar.visible = aimTip.visible = !!on; if (!on) return;
      const v = aim.v, len = .6 + v.p * 4.5, ang = Math.atan2(v.dx, v.dz);
      aimBar.position.set(ball.x, .08, ball.z); aimBar.rotation.y = ang; aimBar.scale.z = len;
      aimTip.position.set(ball.x + v.dx * (len + .2), .1, ball.z + v.dz * (len + .2)); aimTip.rotation.y = ang;
      aimMat.color.setHSL(.33 - .33 * v.p, .9, .5);
    };

    G.loop(dt => {
      if (dead) return;
      t += dt;
      if (hole) {
        if (phase === 'roll') {
          let ex = null;
          if (tiltOn && nudge) { nudge.update(); const f = fwd(), r = rgt(); ex = [(r[0] * nudge.x + f[0] * nudge.y) * 1.6, (r[1] * nudge.x + f[1] * nudge.y) * 1.6]; }
          const res = step(ball, dt, t, hole, ex);
          if (ball.hit > 1.5) { G.beep(180, .04); ball.hit = 0; } else ball.hit = 0;
          if (res === 'water') { G.beep(120, .3); G.vibe(40); ball.x = rest[0]; ball.z = rest[1]; ball.vx = ball.vz = 0; strokes++; phase = 'aim'; say(G.t('💦 Splash! +1 stroke')); }
          else if (res === 'sunk') { phase = 'sunk'; sunkT = .5; ball.x = hole.cup[0]; ball.z = hole.cup[1]; G.beep(880, .2); G.vibe(40); }
          else if (settled(ball)) { phase = 'aim'; if (strokes >= 8) { strokes = 9; holeDone(); } else hud(); }
        } else if (phase === 'sunk') {
          sunkT -= dt; ballM.scale.setScalar(Math.max(.01, sunkT * 2)); if (sunkT <= 0) { ballM.visible = false; holeDone(); }
        } else if (phase === 'between') {
          endT -= dt; if (endT <= 0) { phase = 'wait'; if (hi + 1 >= H.length) finishGame(); else loadHole(hi + 1); }
        }
        for (const d of dyn) {
          if (d.g) d.g.rotation.y = -t * d.o.w;
          else { const o = d.o, o2 = Math.sin(t * o.sp + o.ph) * o.amp; d.m.position.x = o.c[0] + (o.ax === 'x' ? o2 : 0); d.m.position.z = o.c[1] + (o.ax === 'z' ? o2 : 0); }
        }
        if (ghost) {
          ghostT += dt; const P = ghost.path;
          if (ghostT > 0) {
            let k = 0; while (k < P.length - 2 && P[k + 1][0] < ghostT) k++;
            const a = P[k], b = P[k + 1], f = b[0] > a[0] ? Math.max(0, Math.min(1, (ghostT - a[0]) / (b[0] - a[0]))) : 1;
            ghostM.position.set(a[1] + (b[1] - a[1]) * f, R, a[2] + (b[2] - a[2]) * f);
            ghostM.visible = !(k >= P.length - 2 && f >= 1 && ghost.sunk);
          }
        }
        ballM.position.set(ball.x, R, ball.z); shadowM.position.set(ball.x, .02, ball.z);
        cam.yaw += (cam.ty - cam.yaw) * (1 - Math.exp(-6 * dt));
        const k = 1 - Math.exp(-4 * dt); cam.x += (ball.x - cam.x) * k; cam.z += (ball.z - cam.z) * k;
        const D = 15, ph = .95, fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
        camera.position.set(cam.x - fx * D * Math.cos(ph), D * Math.sin(ph), cam.z - fz * D * Math.cos(ph)); camera.lookAt(cam.x + fx * 3, 0, cam.z + fz * 3);
        setAim();
      }
      renderer.render(scene, camera);
    });
    menu();
  }).catch(() => { if (!dead) say(G.t('3D not available on this device')); });
}});
