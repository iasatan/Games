G.tr({'Loading…':'Betöltés…','⬇ Drop':'⬇ Ledobás','3D not available on this device':'A 3D nem elérhető ezen az eszközön',' · best {0}':' · rekord: {0}','Height {0}':'Magasság: {0}','Tower fell! 💥':'Összedőlt a torony! 💥',' — new best!':' — új rekord!',' (best {0})':' (rekord: {0})','Build again':'Építs újra','Tower Builder 3D':'Toronyépítő 3D','Stack sliding blocks in 3D, tap to drop':'Rakd egymásra a csúszó blokkokat, koppints a ledobáshoz'});
G.register({id: 'tower3d', name: 'Tower Builder 3D', icon: '🗼', mp: false, d3: true, desc: 'Stack sliding blocks in 3D, tap to drop', start(root) {
  const BH = .5, BASE = 3, RANGE = 5, TOL = .12;
  let dead = false, ctx = null, restart = null, drop = null;
  G.onExit(() => { dead = true; });
  const say = G.status(root), box = G.h('div', {class: 'row'});
  const bDrop = G.h('button', {class: 'btn', style: 'width:100%;max-width:420px;height:64px;font-size:1.3rem;touch-action:none', onpointerdown: e => { e.preventDefault(); drop && drop(); }}, G.t('⬇ Drop'));
  root.append(box, bDrop);
  say(G.t('Loading…'));
  G.gl(root, {bg: 0xd9e8ff, fog: [18, 45], fov: 45, reserve: 270}).then(gl => {
    if (dead) return;
    ctx = gl; box.append(gl.canvas);
    const {THREE, renderer, scene, camera, canvas} = gl;
    const unit = new THREE.BoxGeometry(1, 1, 1), ringG = new THREE.RingGeometry(.9, 1, 32).rotateX(-Math.PI / 2), baseG = new THREE.CylinderGeometry(5, 5.4, 1, 24);
    const baseM = new THREE.MeshLambertMaterial({color: 0x94a3b8}), allMats = new Set();
    G.onExit(() => { unit.dispose(); ringG.dispose(); baseG.dispose(); baseM.dispose(); allMats.forEach(m => m.dispose()); });
    scene.add(new THREE.AmbientLight(0xffffff, 1.2)); const dl = new THREE.DirectionalLight(0xffffff, 1.7); dl.position.set(6, 12, 4); scene.add(dl);
    const baseMesh = new THREE.Mesh(baseG, baseM); baseMesh.position.y = -.5; scene.add(baseMesh);
    const bgTarget = new THREE.Color(0xd9e8ff), tmp = new THREE.Color();
    const st = G.tilt(root, canvas, {range: 25});

    let tower, cur, debris, rings, score, combo, over, t = 0, spd, camY, camOff = 0, sd = 0;
    const mkMat = lvl => { const m = new THREE.MeshLambertMaterial({color: new THREE.Color().setHSL(((lvl * 9) % 360) / 360, .62, .6)}); allMats.add(m); return m; };
    const killMat = m => { allMats.delete(m); m.dispose(); };
    const mkBlock = (x, y, z, w, d, mat) => { const m = new THREE.Mesh(unit, mat); m.scale.set(w, BH, d); m.position.set(x, y + BH / 2, z); scene.add(m); return m; };
    const clear = () => { for (const b of tower || []) { scene.remove(b.mesh); killMat(b.mesh.material); } for (const d of debris || []) { scene.remove(d.mesh); killMat(d.mesh.material); } for (const r of rings || []) { scene.remove(r.mesh); r.mesh.material.dispose(); } if (cur) { scene.remove(cur.mesh); killMat(cur.mesh.material); } };
    const hueBg = lvl => bgTarget.setHSL((((lvl * 9) + 200) % 360) / 360, .55, .88);
    const bestTxt = () => { const b = G.best('tower3d'); return b ? G.t(' · best {0}', b) : ''; };
    const hud = () => say(G.t('Height {0}', score) + (combo > 1 ? ' · 🔥 x' + combo : '') + bestTxt());
    const spawn = () => {
      const top = tower[tower.length - 1], lvl = tower.length, axis = lvl % 2 ? 'x' : 'z', y = top.y + BH;
      const mat = mkMat(lvl), mesh = mkBlock(axis === 'x' ? -RANGE : top.x, y, axis === 'z' ? -RANGE : top.z, top.w, top.d, mat);
      cur = {mesh, axis, pos: -RANGE, dir: 1, w: top.w, d: top.d, y, x: top.x, z: top.z};
      spd = Math.min(6.5, 2.6 + lvl * .07); hueBg(lvl);
    };
    const addDebris = (x, y, z, w, d, mat, ox, oz) => {
      const m = new THREE.MeshLambertMaterial({color: mat.color}); allMats.add(m); const mesh = mkBlock(x, y, z, w, d, m);
      debris.push({mesh, vx: ox * 1.5, vz: oz * 1.5, vy: 1, wx: (Math.random() - .5) * 4 + oz * 3, wz: (Math.random() - .5) * 4 - ox * 3});
    };
    const ring = (x, y, z, w, d) => { const m = new THREE.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: .9}), mesh = new THREE.Mesh(ringG, m); mesh.position.set(x, y + .02, z); mesh.scale.set(w * .75, 1, d * .75); scene.add(mesh); rings.push({mesh, a: 1}); };
    restart = () => {
      clear(); tower = []; debris = []; rings = []; score = 0; combo = 0; over = false; camY = 3; sd = 0;
      const mat = mkMat(0); tower.push({mesh: mkBlock(0, 0, 0, BASE, BASE, mat), x: 0, z: 0, w: BASE, d: BASE, y: 0});
      spawn(); hud();
    };
    drop = () => {
      if (over || !cur) return;
      const top = tower[tower.length - 1], ax = cur.axis, p = cur.pos, tc = ax === 'x' ? top.x : top.z, tl = ax === 'x' ? top.w : top.d, cl = ax === 'x' ? cur.w : cur.d;
      const off = p - tc, lo = Math.max(p - cl / 2, tc - tl / 2), hi = Math.min(p + cl / 2, tc + tl / 2), ov = hi - lo;
      if (ov <= .05) { // miss
        over = true; addDebris(cur.mesh.position.x, cur.y, cur.mesh.position.z, cur.w, cur.d, cur.mesh.material, ax === 'x' ? Math.sign(off) : 0, ax === 'z' ? Math.sign(off) : 0);
        scene.remove(cur.mesh); killMat(cur.mesh.material); cur = null; G.beep(100, .4); G.vibe(80);
        const nb = G.best('tower3d'); G.best('tower3d', score); hud();
        G.later(() => G.overlay(G.t('Tower fell! 💥'), G.t('Height {0}', score) + (nb == null || score > nb ? G.t(' — new best!') : G.t(' (best {0})', nb)), [[G.t('Build again'), restart]]), 900);
        return;
      }
      let nx = top.x, nz = top.z, nw = top.w, nd = top.d;
      if (Math.abs(off) < TOL) {
        combo++; ring(top.x, cur.y, top.z, top.w, top.d); G.beep(520 + Math.min(combo, 10) * 60, .12); G.vibe(10);
        if (combo >= 3) { nw = Math.min(BASE, nw + .25); nd = Math.min(BASE, nd + .25); }
      } else {
        combo = 0; G.beep(300 + score * 6 % 300, .06);
        const c = (lo + hi) / 2, sgn = Math.sign(off), oLen = cl - ov;
        if (ax === 'x') { nx = c; nw = ov; nd = cur.d; nz = top.z; addDebris(sgn > 0 ? hi + oLen / 2 : lo - oLen / 2, cur.y, top.z, oLen, cur.d, cur.mesh.material, sgn, 0); }
        else { nz = c; nd = ov; nw = cur.w; nx = top.x; addDebris(top.x, cur.y, sgn > 0 ? hi + oLen / 2 : lo - oLen / 2, cur.w, oLen, cur.mesh.material, 0, sgn); }
      }
      cur.mesh.scale.set(nw, BH, nd); cur.mesh.position.set(nx, cur.y + BH / 2, nz);
      tower.push({mesh: cur.mesh, x: nx, z: nz, w: nw, d: nd, y: cur.y}); score++;
      if (tower.length > 28) { const o = tower.splice(1, 1)[0]; scene.remove(o.mesh); killMat(o.mesh.material); }
      spawn(); hud();
    };
    // tap (not drag) on the canvas drops; dragging orbits through G.tilt
    let pd = null;
    canvas.addEventListener('pointerdown', e => { pd = {x: e.clientX, y: e.clientY}; });
    canvas.addEventListener('pointerup', e => { if (pd && Math.hypot(e.clientX - pd.x, e.clientY - pd.y) < 12) drop(); pd = null; });
    G.keys(k => { if (k === ' ' || k === 'Enter') drop(); });
    restart();

    G.loop(dt => {
      if (dead) return; t += dt;
      if (cur && !over) {
        cur.pos += cur.dir * spd * dt; if (cur.pos > RANGE) { cur.pos = RANGE; cur.dir = -1; } if (cur.pos < -RANGE) { cur.pos = -RANGE; cur.dir = 1; }
        if (cur.axis === 'x') cur.mesh.position.x = cur.pos; else cur.mesh.position.z = cur.pos;
      }
      for (let i = debris.length - 1; i >= 0; i--) {
        const d = debris[i]; d.vy -= 24 * dt; const m = d.mesh; m.position.x += d.vx * dt; m.position.z += d.vz * dt; m.position.y += d.vy * dt; m.rotation.x += d.wx * dt; m.rotation.z += d.wz * dt;
        if (m.position.y < -25) { scene.remove(m); killMat(m.material); debris.splice(i, 1); }
      }
      for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.a -= dt * 2.2; r.mesh.material.opacity = Math.max(0, r.a); r.mesh.scale.x += dt * 2.5; r.mesh.scale.z += dt * 2.5; if (r.a <= 0) { scene.remove(r.mesh); r.mesh.material.dispose(); rings.splice(i, 1); } }
      st.update(); camOff += (st.x * 1.1 - camOff) * (1 - Math.exp(-3 * dt));
      const top = tower[tower.length - 1], ty = over ? Math.max(1, top.y * .6) : top.y + 1; camY += (ty - camY) * (1 - Math.exp(-2.5 * dt));
      const ang = .8 + t * .07 + camOff, rad = over ? 16 + top.y * .25 : 14, pitchUp = 7 + st.y * 2;
      camera.position.set(Math.sin(ang) * rad, camY + pitchUp, Math.cos(ang) * rad); camera.lookAt(0, camY, 0);
      baseMesh.position.y = -.5;
      scene.background.lerp(bgTarget, 1 - Math.exp(-2 * dt)); scene.fog.color.copy(scene.background);
      renderer.render(scene, camera);
    });
  }).catch(() => { if (!dead) say(G.t('3D not available on this device')); });
}});
