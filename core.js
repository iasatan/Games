(function(){
const G = window.G = {games:[], _exit:[]};
G.register = g => G.games.push(g);
// ---- i18n: G.t('English text {0}', arg) ; Hungarian translations are registered with G.tr({'English text {0}':'Magyar szöveg {0}'}) ----
G.HU = {};
G.tr = d => Object.assign(G.HU, d);
G.lang = localStorage.getItem('lang') || ((navigator.language || '').toLowerCase().startsWith('hu') ? 'hu' : 'en');
G.setLang = l => { G.lang = l; localStorage.setItem('lang', l); document.documentElement.lang = l; };
document.documentElement.lang = G.lang;
G.t = (s, ...a) => { let r = (G.lang === 'hu' && G.HU[s] != null) ? G.HU[s] : s; a.forEach((v, i) => { r = r.split('{' + i + '}').join(v); }); return r; };
G.tr({
  'Enable tilt': 'Döntés bekapcsolása', 'Recalibrate': 'Újrakalibrálás', 'Drag to steer (or enable tilt)': 'Húzd az irányításhoz (vagy kapcsold be a döntést)',
  'Motion access denied – drag to steer': 'A mozgásérzékelő le van tiltva – húzással irányíts', 'Tilt unavailable – drag to steer': 'A döntés nem elérhető – húzással irányíts',
  'Tilt on – hold phone comfortably': 'Döntés bekapcsolva – tartsd kényelmesen a telefont'
});

G.h = (tag, attrs, ...kids) => {
  const e = document.createElement(tag);
  for (const k in (attrs||{})) {
    const v = attrs[k];
    if (k === 'class') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : String(c));
  return e;
};
G.onExit = fn => G._exit.push(fn);
G.runExit = () => { G._exit.splice(0).forEach(f => { try { f(); } catch (e) {} }); };
// requestAnimationFrame loop with dt (seconds), auto-stopped on exit
G.loop = fn => {
  let id, last = performance.now(), on = true;
  const t = now => { if (!on) return; const dt = Math.min(.05, (now - last) / 1000); last = now; fn(dt); id = requestAnimationFrame(t); };
  id = requestAnimationFrame(t);
  G.onExit(() => { on = false; cancelAnimationFrame(id); });
};
G.every = (fn, ms) => { const i = setInterval(fn, ms); G.onExit(() => clearInterval(i)); return i; };
G.later = (fn, ms) => { const i = setTimeout(fn, ms); G.onExit(() => clearTimeout(i)); return i; };
G.best = (id, v, low) => {
  const k = 'best:' + id; const o = localStorage.getItem(k);
  if (v != null && (o == null || (low ? v < +o : v > +o))) { localStorage.setItem(k, v); return v; }
  return o == null ? null : +o;
};
G.rand = n => Math.floor(Math.random() * n);
G.shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = G.rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
G.sleep = ms => new Promise(r => G.later(r, ms));
G.status = root => { const s = G.h('div', {class: 'status'}); root.append(s); return t => s.textContent = t; };
G.vibe = ms => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate && navigator.vibrate(ms || 10); } catch (e) {} };
// Fit a square-ish size to the available width/height
G.size = (max, reserve) => Math.max(200, Math.min(max || 440, innerWidth - 24, innerHeight - (reserve || 180)));
G.swipe = (el, cb) => {
  let sx, sy;
  el.addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, {passive: true});
  el.addEventListener('touchend', e => {
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    cb(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  }, {passive: true});
  el.addEventListener('touchmove', e => e.preventDefault(), {passive: false});
};
// D-pad for canvas games: cb(dir)
G.dpad = (root, cb) => {
  const b = (t, d, s) => G.h('button', {class: 'btn alt', style: 'width:64px;height:56px;font-size:1.5rem;' + s, onpointerdown: e => { e.preventDefault(); cb(d); }}, t);
  root.append(G.h('div', {style: 'display:grid;grid-template-columns:repeat(3,64px);gap:2px;margin-top:6px'},
    G.h('span'), b('▲', 'up', ''), G.h('span'), b('◀', 'left', ''), b('▼', 'down', ''), b('▶', 'right', '')));
};
G.overlay = (title, text, buttons) => {
  const o = G.h('div', {class: 'overlay'}, G.h('div', {}, G.h('h2', {}, title), G.h('p', {}, text),
    ...buttons.map(([label, fn]) => G.h('button', {class: 'btn', onclick: () => { o.remove(); fn(); }}, label))));
  document.body.append(o); G.onExit(() => o.remove()); return o;
};
// Square-grid helper: returns {cells, el}
G.grid = (root, n, m, size, make) => {
  const el = G.h('div', {class: 'grid', style: `grid-template-columns:repeat(${m},${size}px)`});
  const cells = [];
  for (let i = 0; i < n * m; i++) { const c = G.h('button', {class: 'cell', style: `width:${size}px;height:${size}px;font-size:${size * .5}px`}); cells.push(c); el.append(c); make && make(c, i); }
  root.append(el); return {cells, el};
};
// Keyboard (for desktop testing)
G.keys = fn => { const f = e => fn(e.key, e); addEventListener('keydown', f); G.onExit(() => removeEventListener('keydown', f)); };
// Canvas with HiDPI
G.canvas = (root, w, h) => {
  const c = G.h('canvas'), r = devicePixelRatio || 1;
  c.width = w * r; c.height = h * r; c.style.width = w + 'px'; c.style.height = h + 'px';
  const x = c.getContext('2d'); x.scale(r, r); root.append(c);
  c.pos = e => { const b = c.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [(t.clientX - b.left) * w / b.width, (t.clientY - b.top) * h / b.height]; };
  return [c, x];
};
// Standard two-player-vs-CPU board game shell: handles turn state and restart
G.beep = (f, d) => { try { const a = G._a || (G._a = new (window.AudioContext || window.webkitAudioContext)()); const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; g.gain.value = .08; o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + (d || .15)); } catch (e) {} };

// ---- IndexedDB persistence ----
G._dbReady = null;
G._getDB = () => {
  if (G._dbReady) return G._dbReady;
  G._dbReady = new Promise((resolve, reject) => {
    const req = indexedDB.open('AirplaneArcade', 1);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
    req.onupgradeneeded = e => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('gameStates')) {
        db.createObjectStore('gameStates', {keyPath: 'gameId'});
      }
    };
  });
  return G._dbReady;
};
G.saveGameState = async (gameId, state) => {
  const db = await G._getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('gameStates', 'readwrite');
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
    tx.objectStore('gameStates').put({gameId, state, timestamp: Date.now()});
  });
};
G.autoSave = (gameId, getState) => {
  G.onExit(() => {
    const failed = error => console.error(`Failed to save ${gameId}:`, error);
    try { G.saveGameState(gameId, getState()).catch(failed); }
    catch (error) { failed(error); }
  });
};
G.loadGameState = async (gameId) => {
  try {
    const db = await G._getDB();
    const tx = db.transaction('gameStates', 'readonly');
    const store = tx.objectStore('gameStates');
    return new Promise((resolve, reject) => {
      const req = store.get(gameId);
      req.onerror = () => reject(req.error);
      req.onsuccess = () => resolve(req.result ? req.result.state : null);
    });
  } catch (e) { console.warn('Failed to load game state:', e); return null; }
};

// ---- 3D / tilt helpers ----
// G.three(cb): lazy-loads vendor/three.min.js (global THREE), cb(THREE)
G.three = () => window.THREE ? Promise.resolve(window.THREE) : new Promise((res, rej) => {
  const s = document.createElement('script'); s.src = 'vendor/three.min.js'; s.onload = () => res(window.THREE); s.onerror = rej; document.head.append(s);
});
// G.gl(root,{w,h,fov,bg,fog}) -> Promise<{THREE,renderer,scene,camera,canvas,w,h}>. Renderer is disposed on exit (iOS limits WebGL contexts).
G.gl = async (root, o) => {
  o = o || {}; const THREE = await G.three();
  const w = o.w || Math.min(innerWidth - 16, 420), h = o.h || Math.max(260, Math.min(innerHeight - (o.reserve || 170), 620));
  const renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, h);
  const canvas = renderer.domElement; canvas.style.cssText = `width:${w}px;height:${h}px;border-radius:12px;touch-action:none;background:#000`; root.append(canvas);
  const scene = new THREE.Scene(); if (o.bg != null) scene.background = new THREE.Color(o.bg);
  if (o.fog) scene.fog = new THREE.Fog(o.bg != null ? o.bg : 0x000000, o.fog[0], o.fog[1]);
  const camera = new THREE.PerspectiveCamera(o.fov || 60, w / h, .1, 500);
  G.onExit(() => { renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {} canvas.remove(); });
  canvas.pos = e => { const b = canvas.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [(t.clientX - b.left) / b.width * 2 - 1, -((t.clientY - b.top) / b.height * 2 - 1)]; };
  return {THREE, renderer, scene, camera, canvas, w, h};
};
// G.tilt(root, dragEl, {range}) -> live state {x,y,mode}. x>0 = phone tilted right, y>0 = top edge tilted away (forward), both -1..1.
// Appends an "Enable tilt" button (iOS needs a tap to grant motion permission). Falls back to drag-on-dragEl (and arrow keys) when no sensor.
G.tilt = (root, dragEl, o) => {
  o = o || {}; const range = o.range || 25, st = {x: 0, y: 0, mode: 'touch', raw: null};
  let b0 = null, dx = 0, dy = 0, kx = 0, ky = 0, ox = 0, oy = 0, dragging = false;
  const clamp = v => Math.max(-1, Math.min(1, v));
  const onOri = e => { if (e.gamma == null || e.beta == null) return; st.mode = 'tilt'; st.raw = [e.gamma, e.beta]; if (b0 == null) b0 = e.beta === 0 ? 0 : Math.min(Math.max(e.beta, 20), 70); // calibrate to comfortable hold angle
    const a = (screen.orientation && screen.orientation.angle) || window.orientation || 0; let gx = e.gamma, gy = b0 - e.beta; if (a === 90) { gx = -(e.beta - b0); gy = -e.gamma; } else if (a === -90 || a === 270) { gx = (e.beta - b0); gy = e.gamma; }
    st.tx = clamp(gx / range); st.ty = clamp(gy / range); };
  const status = G.h('span', {class: 'info'}, G.t('Drag to steer (or enable tilt)'));
  const enable = async () => {
    try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') { status.textContent = G.t('Motion access denied – drag to steer'); return; } } } catch (e) { status.textContent = G.t('Tilt unavailable – drag to steer'); return; }
    addEventListener('deviceorientation', onOri); G.onExit(() => removeEventListener('deviceorientation', onOri)); status.textContent = G.t('Tilt on – hold phone comfortably');
    btn.textContent = '⟲ ' + G.t('Recalibrate'); btn.onclick = () => { b0 = null; };
  };
  const btn = G.h('button', {class: 'btn alt', onclick: enable}, '📱 ' + G.t('Enable tilt'));
  if (!window.DeviceOrientationEvent) btn.hidden = true;
  root.append(G.h('div', {class: 'row'}, btn, status));
  if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) enable(); // Android/desktop: no permission needed
  if (dragEl) {
    const R = 60; dragEl.addEventListener('pointerdown', e => { dragging = true; ox = e.clientX; oy = e.clientY; });
    addEventListener('pointermove', e => { if (dragging) { dx = clamp((e.clientX - ox) / R); dy = clamp(-(e.clientY - oy) / R); } });
    const up = () => { dragging = false; dx = dy = 0; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    G.onExit(() => { removeEventListener('pointerup', up); removeEventListener('pointercancel', up); });
  }
  const kd = e => { if (e.key === 'ArrowLeft') kx = -1; if (e.key === 'ArrowRight') kx = 1; if (e.key === 'ArrowUp') ky = 1; if (e.key === 'ArrowDown') ky = -1; };
  const ku = e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') kx = 0; if (e.key === 'ArrowUp' || e.key === 'ArrowDown') ky = 0; };
  addEventListener('keydown', kd); addEventListener('keyup', ku); G.onExit(() => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); });
  // call st.update() once per frame, then read st.x / st.y
  st.tx = st.ty = 0;
  st.update = () => { st.x = clamp(st.tx + dx + kx); st.y = clamp(st.ty + dy + ky); return st; };
  return st;
};
})();
