(function(){
const G = window.G = {games:[], _exit:[]};
G.register = g => G.games.push(g);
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
G.vibe = ms => { try { navigator.vibrate && navigator.vibrate(ms || 10); } catch (e) {} };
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
})();
