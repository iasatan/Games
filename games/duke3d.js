(function(){
const N = 24; // fog shade levels
/*MAPS*/
const TH = s => [...s.matchAll(/([A-Za-z0-9])(\d+),(\d+)/g)].map(m => ({c: m[1], x: +m[2], y: +m[3]}));
const compile = d => {
  const g = Array.from({length: d.h}, () => Array(d.w).fill('*'));
  for (const [x, y, w, h] of d.rooms) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = '.';
  for (const [x, y, w, h, c] of d.rooms) if (c) for (let j = y - 1; j <= y + h; j++) for (let i = x - 1; i <= x + w; i++) if (g[j] && g[j][i] === '*') g[j][i] = c;
  for (const [x, y, w, h, c] of d.fill || []) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = c;
  for (const [x, y, c] of d.set || []) g[y][x] = c;
  for (const r of g) for (let i = 0; i < r.length; i++) if (r[i] === '*') r[i] = '#';
  return {rows: g, things: TH(d.things)};
};
const GRID3 = (o) => ({ // 3x3 room layout used by the larger decks
  rooms: [[1,1,8,8,o[0]],[10,1,10,8,o[1]],[21,1,8,8,o[2]],[1,10,8,8,o[3]],[10,10,10,8,o[4]],[21,10,8,8,o[5]],[1,19,8,8,o[6]],[10,19,10,8,o[7]],[21,19,8,8,o[8]]]});
const LEVELS = [
{name: 'Docking Bay', intro: 'Aliens have seized the sky-station Orion-7. Fight through the docking bay and hit the exit switch.',
  w: 26, h: 23, fog: [10, 14, 26], fd: 13, fl: 12, ce: 16, start: [2.5, 2.63, 0], par: 150, kit: {w: [0], a: [50, 0, 0]},
  rooms: [[1,1,6,6,'#'],[8,1,7,6,'h'],[16,1,6,6,'c'],[1,8,6,6,'b'],[8,8,7,6,'#'],[16,8,6,6,'h'],[1,15,24,7,'w'],[23,2,2,2,'#']],
  set: [[7,3,'D'],[15,4,'D'],[3,7,'D'],[11,7,'D'],[18,7,'D'],[3,14,'D'],[11,14,'D'],[18,14,'D'],[22,2,'S'],[12,22,'X']],
  things: 'o5,2 i4,5 e11,3 e13,5 m9,5 t10,2 e18,3 e20,5 j20,2 l17,5 a23,2 j24,3 i24,2 23,11 o5,9 e5,12 e10,10 e13,12 t9,12 i13,9 k19,10 m17,12 j20,9 e6,17 e12,19 e19,17 k22,19 p8,17 p8,20 p16,17 p16,20 t4,19 o21,16 i3,16 m24,21 l12,16'},
{name: 'Cargo Hold', intro: 'Crates, chargers and a red keycard. The exit sits behind a red door.',
  w: 28, h: 25, fog: [18, 12, 8], fd: 13, fl: 13, ce: 16, start: [2.5, 2.63, 0], par: 240, kit: {w: [0, 1], a: [50, 8, 0]},
  rooms: [[1,1,6,6,'c'],[8,1,12,10,'#'],[21,1,6,9,'h'],[8,12,12,6,'b'],[1,12,6,6,'#'],[21,12,6,6,'c'],[21,19,6,5,'w'],[2,19,3,3,'h']],
  set: [[7,3,'D'],[20,5,'D'],[10,11,'D'],[7,14,'D'],[20,14,'D'],[23,18,'R'],[3,18,'S'],[23,24,'X']],
  things: 'i4,5 o5,2 e12,2 e17,5 k14,8 e10,9 n19,1 t11,4 t11,5 t15,3 t16,7 t13,8 p14,5 j9,9 m18,2 x24,5 k23,3 k25,7 e22,8 d24,2 i26,9 e10,14 e13,16 e17,13 k18,16 t9,13 j12,13 i16,16 m2,13 i5,16 j3,15 e5,13 43,20 q4,19 a2,21 e22,14 e25,16 d24,13 a23,16 m26,14'},
{name: 'Crew Deck', intro: 'Find the red card, then the blue card. Watch the arena.',
  ...GRID3(['#', 'h', 'c', 'b', '#', 'c', 'w', 'h', 'w']), w: 30, h: 28, fog: [14, 10, 24], fd: 14, fl: 12, ce: 17, start: [2.5, 2.63, 0], par: 330, kit: {w: [0, 1], a: [50, 10, 0]},
  set: [[9,4,'D'],[20,4,'D'],[14,9,'D'],[9,13,'D'],[20,13,'R'],[14,18,'D'],[9,22,'D'],[20,22,'U'],[4,9,'S'],[4,18,'D'],[25,27,'X']],
  things: 'i7,6 m3,6 l7,2 e12,3 e17,5 e14,7 t11,6 t18,2 p14,4 x25,4 e23,3 e27,6 d26,2 j22,7 33,14 i6,12 j3,16 a6,16 e5,15 e12,12 e17,12 k15,15 k11,16 n18,16 o14,12 o16,16 p12,14 p17,14 m11,17 v25,14 e23,12 e27,16 d24,15 m22,16 m3,21 m6,24 a3,24 i7,21 j5,22 e4,23 e12,21 e17,22 k14,24 d15,20 n11,25 t18,25 o12,24 i18,20 q24,22 e23,21 e27,24 m26,20'},
{name: 'Flight Deck', intro: 'Snipers and drones patrol the observation wings. Blue card first, then yellow.',
  ...GRID3(['w', 'c', 'h', '#', 'w', 'b', 'c', 'w', 'h']), w: 30, h: 28, fog: [8, 18, 30], fd: 15, fl: 14, ce: 17, start: [2.5, 2.63, 0], par: 400, kit: {w: [0, 1, 2], a: [80, 12, 0]},
  set: [[9,4,'D'],[20,4,'D'],[14,9,'D'],[4,9,'D'],[9,13,'D'],[20,13,'U'],[14,18,'D'],[9,22,'D'],[20,22,'Y'],[25,27,'X']],
  things: 'i6,6 m3,6 j7,2 e6,3 d13,3 d17,3 e12,7 e17,7 t14,5 p12,2 v25,4 k23,3 k27,3 n25,7 d22,6 m27,7 43,14 q5,12 q6,16 a3,16 i7,14 e5,13 e12,12 e18,12 k11,16 k18,16 d15,14 n15,11 o13,14 o17,14 m14,17 z25,14 n22,11 n28,11 n22,17 e25,16 a28,16 q27,12 i3,21 j6,24 m3,24 q7,22 e5,22 e12,21 e17,24 k14,22 d18,20 d11,25 o15,25 t12,24 e23,21 e27,22 k25,24 m22,25'},
{name: 'Hive Core', intro: 'The station is infested. Three cards stand between you and the exit: red, blue, yellow.',
  ...GRID3(['g', 'g', 'g', 'g', 'g', 'g', 'g', 'g', 'g']), w: 30, h: 28, fog: [8, 24, 12], fd: 13, fl: 15, ce: 18, start: [2.5, 2.63, 0], par: 520, kit: {w: [0, 1, 2], a: [80, 14, 2]},
  set: [[9,4,'D'],[20,4,'D'],[14,9,'D'],[9,13,'D'],[20,13,'R'],[14,18,'U'],[9,22,'D'],[20,22,'Y'],[4,18,'S'],[25,27,'X']],
  things: 'm3,6 i6,3 e7,6 E5,5 e12,3 d17,3 k14,7 E11,6 E18,6 x25,4 e23,3 n27,3 d23,7 E22,2 i7,12 q6,16 a3,16 43,12 j4,15 e12,12 e17,12 k11,16 d15,14 k18,16 n15,11 E13,16 E17,16 m14,17 v25,14 e23,12 e27,16 d24,15 d26,12 n22,17 m22,16 z14,24 e12,21 k17,22 d11,24 d17,20 n18,25 E12,25 E17,25 m3,21 i6,24 q7,22 a3,24 e5,22 e23,21 k27,24 d25,23 n23,26 m26,20'},
{name: "Overlord's Nest", intro: 'Reactor control. The alien Overlord waits in the arena. Kill it, then pull the exit lever.',
  w: 28, h: 28, fog: [26, 8, 12], fd: 14, fl: 15, ce: 18, start: [2.5, 2.63, 0], par: 480, kit: {w: [0, 1, 2], a: [100, 16, 3]},
  rooms: [[1,1,7,6,'c'],[9,1,18,6,'h'],[10,8,16,6,'w'],[1,8,7,6,'#'],[2,15,24,12,'g']],
  set: [[8,3,'D'],[4,7,'D'],[17,7,'D'],[17,14,'D'],[14,27,'X']],
  things: 'i6,5 m3,5 e11,3 e14,5 e18,2 k21,4 d24,3 d24,5 t16,3 p12,1 43,10 q5,9 q6,12 a3,12 m6,10 i2,9 j5,13 n12,9 n24,9 e15,11 e20,11 k17,12 m14,13 i22,13 q18,9 O14,21 e5,17 e22,17 d8,24 d20,24 k4,24 p8,19 p8,23 p20,19 p20,23 m3,16 a24,16 q12,17 q22,24 q4,19 E3,21 E24,21 i14,17 j12,24'}
];
/*ENDMAPS*/

const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const E = (g, c, x, y, rx, ry) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
const P = (g, c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
const orb = (g, x, y, r, c1, c2) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const cv64 = () => { const c = document.createElement('canvas'); c.width = c.height = 64; return c; };
const mkTex = (fn, noise, seed) => {
  const c = cv64(), g = c.getContext('2d'); fn(g); const d = g.getImageData(0, 0, 64, 64), r = rng(seed || 1);
  for (let i = 0; i < 4096; i++) { const n = ((r() - .5) * noise) | 0; d.data[i * 4] += n; d.data[i * 4 + 1] += n; d.data[i * 4 + 2] += n; d.data[i * 4 + 3] = 255; }
  return new Uint32Array(d.data.buffer.slice(0));
};
const mkSpr = fn => {
  const c = cv64(), g = c.getContext('2d'); fn(g); const d = g.getImageData(0, 0, 64, 64), u = new Uint32Array(d.data.buffer.slice(0));
  for (let i = 0; i < 4096; i++) u[i] = (d.data[i * 4 + 3] < 120) ? 0 : (u[i] | 0xff000000) >>> 0;
  return u;
};
const blobs = (g, r, n, cols, rmin, rmax) => { for (let i = 0; i < n; i++) E(g, cols[(r() * cols.length) | 0], r() * 64, r() * 64, rmin + r() * (rmax - rmin), rmin + r() * (rmax - rmin)); };

const buildTextures = () => {
  const metal = secret => g => {
    R(g, '#566175', 0, 0, 64, 64);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const x = i * 32, y = j * 32; R(g, '#667389', x + 1, y + 1, 30, 30); R(g, '#8392aa', x + 1, y + 1, 30, 1); R(g, '#8392aa', x + 1, y + 1, 1, 30);
      R(g, '#343c4a', x, y + 31, 32, 1); R(g, '#343c4a', x + 31, y, 1, 32); R(g, '#262c37', x, y, 32, 1); R(g, '#262c37', x, y, 1, 32);
      for (const [a, b] of [[4, 4], [26, 4], [4, 26], [26, 26]]) { R(g, '#2a303b', x + a + 1, y + b + 1, 2, 2); R(g, '#a9b6cb', x + a, y + b, 2, 2); }
    }
    if (secret) { R(g, '#46505f', 31, 6, 2, 52); R(g, '#8392aa', 33, 6, 1, 52); R(g, '#2a303b', 29, 29, 6, 6); R(g, '#a9b6cb', 30, 30, 4, 4); }
  };
  const brick = g => {
    R(g, '#3a2e28', 0, 0, 64, 64); const r = rng(5);
    for (let row = 0; row < 8; row++) { const off = row % 2 ? 8 : 0; for (let k = -1; k < 5; k++) { const x = k * 16 + off, y = row * 8, sh = (r() * 34) | 0; R(g, `rgb(${150 + sh},${62 + (sh >> 1)},${44 + (sh >> 2)})`, x + 1, y + 1, 14, 6); R(g, 'rgba(255,200,170,.25)', x + 1, y + 1, 14, 1); R(g, 'rgba(0,0,0,.25)', x + 1, y + 6, 14, 1); } }
  };
  const hazard = g => {
    R(g, '#1c1c1c', 0, 0, 64, 64); g.fillStyle = '#e8b400';
    for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16 + 8, 0); g.lineTo(i * 16 + 8 - 64, 64); g.lineTo(i * 16 - 64, 64); g.fill(); }
    R(g, '#444b57', 0, 0, 64, 4); R(g, '#444b57', 0, 60, 64, 4); R(g, '#222', 0, 4, 64, 1); R(g, '#222', 0, 59, 64, 1);
  };
  const computer = g => {
    R(g, '#1b2331', 0, 0, 64, 64); R(g, '#2d3748', 0, 0, 64, 2); R(g, '#0e141d', 0, 62, 64, 2);
    R(g, '#08150f', 4, 5, 26, 22); R(g, '#0a1822', 34, 5, 26, 22);
    const r = rng(9); for (let i = 0; i < 6; i++) R(g, '#34e08a', 6, 7 + i * 3, 4 + r() * 18, 1);
    g.strokeStyle = '#38bdf8'; g.beginPath(); g.moveTo(36, 24); for (let i = 0; i < 6; i++) g.lineTo(36 + i * 4.4, 10 + r() * 12); g.stroke();
    for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) E(g, ['#ef4444', '#facc15', '#22c55e', '#38bdf8'][(i + j * 3) % 4], 7 + i * 7, 36 + j * 8, 2, 2);
    R(g, '#0b0f16', 4, 56, 56, 4); for (let i = 0; i < 14; i++) R(g, '#273244', 6 + i * 4, 57, 2, 2);
  };
  const hull = g => {
    R(g, '#b9c3d1', 0, 0, 64, 64); R(g, '#8a96a8', 0, 0, 64, 1); R(g, '#8a96a8', 0, 63, 64, 1); R(g, '#9aa6b8', 0, 31, 64, 1);
    for (let i = 0; i < 8; i++) { R(g, '#8a96a8', i * 8 + 3, 2, 1, 1); R(g, '#8a96a8', i * 8 + 3, 61, 1, 1); }
    for (const cx of [18, 46]) {
      E(g, '#59647a', cx, 24, 11, 13); const gr = g.createLinearGradient(0, 12, 0, 36); gr.addColorStop(0, '#2a52a0'); gr.addColorStop(1, '#9ccbff');
      g.fillStyle = gr; g.beginPath(); g.ellipse(cx, 24, 8, 10, 0, 0, 7); g.fill(); E(g, '#fff', cx - 2, 28, 4, 2); E(g, '#fff', cx + 3, 29, 3, 1.5); R(g, '#fff', cx - 4, 17, 1, 1);
    }
    R(g, '#2563eb', 0, 46, 64, 4); R(g, '#dc2626', 0, 51, 64, 2);
  };
  const doorBase = (g, band) => {
    R(g, '#6b7587', 0, 0, 64, 64); R(g, '#8a94a6', 3, 3, 58, 58); R(g, '#3a4150', 31, 3, 2, 58); R(g, '#a9b3c4', 3, 3, 58, 1);
    R(g, '#2f3643', 0, 0, 64, 3); R(g, '#2f3643', 0, 61, 64, 3); R(g, '#2f3643', 0, 0, 3, 64); R(g, '#2f3643', 61, 0, 3, 64);
    for (let i = 0; i < 8; i++) { R(g, '#e8b400', 4 + i * 7.2, 52, 3.6, 8); }
    if (band) { R(g, band, 3, 20, 58, 13); R(g, 'rgba(255,255,255,.35)', 3, 20, 58, 2); R(g, '#10141c', 40, 23, 16, 7); R(g, '#fff', 42, 25, 12, 1); E(g, '#fff', 14, 26, 4, 4); E(g, '#10141c', 14, 26, 2, 2); }
    else { E(g, '#22c55e', 52, 10, 3, 3); R(g, '#c6cfdd', 26, 30, 3, 10); R(g, '#c6cfdd', 35, 30, 3, 10); }
  };
  const exit = g => {
    R(g, '#0f3d22', 0, 0, 64, 64); R(g, '#166534', 3, 3, 58, 58); R(g, '#052e16', 3, 3, 58, 1);
    g.fillStyle = '#bbf7d0'; const ex = G.t('EXIT'); g.font = `bold ${ex.length > 4 ? 12 : 15}px monospace`; g.textAlign = 'center'; g.fillText(ex, 32, 19);
    R(g, '#0b1d12', 22, 26, 20, 28); R(g, '#1e293b', 28, 30, 8, 20); R(g, '#ef4444', 27, 26, 10, 12); R(g, '#fecaca', 28, 27, 3, 10);
    for (let i = 0; i < 4; i++) { E(g, '#4ade80', 10, 28 + i * 7, 2, 2); E(g, '#4ade80', 54, 28 + i * 7, 2, 2); }
  };
  const alien = g => {
    R(g, '#1c3a22', 0, 0, 64, 64); const r = rng(11); blobs(g, r, 26, ['#2c6a34', '#23502a', '#3f8a3c'], 3, 9); blobs(g, r, 14, ['#6dbd55', '#8bd16a'], 1, 3);
    g.strokeStyle = '#7a2d6f'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(r() * 64, 0); g.bezierCurveTo(r() * 64, 20, r() * 64, 40, r() * 64, 64); g.stroke(); }
  };
  const tile = g => { R(g, '#4b5361', 0, 0, 64, 64); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { R(g, '#555e6e', i * 32 + 1, j * 32 + 1, 30, 30); R(g, '#2b313c', i * 32, j * 32, 32, 1); R(g, '#2b313c', i * 32, j * 32, 1, 32); for (let k = 0; k < 4; k++) R(g, '#6d778a', i * 32 + 6 + k * 6, j * 32 + 6 + k * 6, 3, 1); } };
  const grate = g => { R(g, '#0b0f16', 0, 0, 64, 64); for (let i = 0; i < 16; i++) { R(g, '#3a4352', i * 4, 0, 1, 64); R(g, '#3a4352', 0, i * 4, 64, 1); } R(g, '#586377', 0, 0, 64, 2); R(g, '#586377', 0, 0, 2, 64); R(g, '#586377', 31, 0, 2, 64); R(g, '#586377', 0, 31, 64, 2); };
  const carpet = g => { R(g, '#3d2a4a', 0, 0, 64, 64); g.strokeStyle = '#5a3d6e'; for (let i = -64; i < 64; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); } R(g, '#7c5a92', 0, 0, 64, 2); R(g, '#7c5a92', 0, 0, 2, 64); };
  const afloor = g => { R(g, '#25331f', 0, 0, 64, 64); const r = rng(21); blobs(g, r, 22, ['#34472a', '#1a2616', '#41572f'], 3, 8); g.strokeStyle = '#5b2a52'; g.lineWidth = 1.5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(r() * 64, 0); g.bezierCurveTo(r() * 64, 20, r() * 64, 40, r() * 64, 64); g.stroke(); } };
  const cpanel = lit => g => { R(g, '#2b3140', 0, 0, 64, 64); R(g, '#3a4254', 1, 1, 30, 30); R(g, '#3a4254', 33, 33, 30, 30); R(g, '#1b2029', 0, 0, 64, 1); R(g, '#1b2029', 0, 31, 64, 2); R(g, '#1b2029', 31, 0, 2, 64);
    if (lit) { R(g, '#fff6c4', 10, 26, 44, 12); R(g, '#fffbe6', 12, 28, 40, 8); R(g, '#8a8456', 8, 24, 48, 2); R(g, '#8a8456', 8, 38, 48, 2); } };
  const aceil = g => { R(g, '#2a1b2f', 0, 0, 64, 64); const r = rng(31); blobs(g, r, 20, ['#3b2542', '#1c1020', '#4b2f54'], 3, 9); blobs(g, r, 6, ['#9be36a'], 1, 2); };
  const T = [mkTex(metal(false), 14, 1), mkTex(brick, 14, 2), mkTex(hazard, 8, 3), mkTex(computer, 10, 4), mkTex(hull, 8, 5),
    mkTex(g => doorBase(g, null), 10, 6), mkTex(g => doorBase(g, '#dc2626'), 8, 7), mkTex(g => doorBase(g, '#2563eb'), 8, 8), mkTex(g => doorBase(g, '#eab308'), 8, 9),
    mkTex(exit, 8, 10), mkTex(metal(true), 14, 1), mkTex(alien, 16, 12),
    mkTex(tile, 12, 13), mkTex(grate, 10, 14), mkTex(carpet, 16, 15), mkTex(afloor, 16, 16),
    mkTex(cpanel(false), 12, 17), mkTex(cpanel(true), 12, 18), mkTex(aceil, 14, 19)];
  return T;
};

const buildSprites = () => {
  const S = {};
  const tintPain = g => { g.globalCompositeOperation = 'source-atop'; R(g, 'rgba(255,40,40,.45)', 0, 0, 64, 64); g.globalCompositeOperation = 'source-over'; };
  const dying = (name, draw) => [[34, 62, .5], [26, 62, 1.05], [10, 60, 1.52]].forEach(([tx, ty, a], s) => {
    S[name + '_d' + (s + 1)] = mkSpr(g => { if (s > 0) E(g, 'rgba(110,10,14,.85)', 34, 61, 12 + s * 10, 3.5); g.save(); g.translate(tx, ty); g.rotate(a); g.translate(-32, -62); draw(g, 'dead'); g.restore(); });
  });
  const figure = o => (g, pose) => {
    const wl = pose === 'w0' ? [0, -6] : pose === 'w1' ? [-6, 0] : [0, 0], dead = pose === 'dead', hurt = pose === 'pain';
    for (const [x, k] of [[22, 0], [35, 1]]) { R(g, o.dark, x, 42, 8, 20 + wl[k]); R(g, '#0d0f14', x - 1, 59 + wl[k], 10, 3); }
    P(g, o.armor, [[20, 22], [44, 22], [42, 46], [22, 46]]); R(g, o.trim, 22, 30, 20, 3); R(g, o.trim, 29, 22, 6, 24); E(g, o.armor, 18, 25, 6, 6); E(g, o.armor, 46, 25, 6, 6); E(g, o.trim, 18, 22, 4, 2); E(g, o.trim, 46, 22, 4, 2);
    R(g, o.skin, 13, 28, 5, 16); E(g, o.skin, 15, 45, 3.5, 3.5);
    const up = pose === 'atk' || pose === 'aim';
    if (o.long) { R(g, '#14161c', 47, up ? 4 : 10, 4, 40); R(g, '#7a1a1a', 46, up ? 3 : 9, 6, 3); R(g, o.skin, 45, 34, 6, 6); if (up) orb(g, 49, 3, 7, '#ff6a6a', 'rgba(255,0,0,0)'); }
    else { R(g, o.skin, 46, up ? 20 : 28, 5, 14); R(g, '#1a1c22', 44, up ? 10 : 34, 10, 16); E(g, '#000', 49, up ? 10 : 34, 3.5, 2.5); if (pose === 'atk') orb(g, 49, 8, 11, '#fffbb0', 'rgba(255,140,0,0)'); }
    E(g, o.skin, 32, 14, 8, 9.5); E(g, o.dark, 32, 8, 8.6, 5);
    const eye = dead || hurt ? '#222' : o.eye; if (dead) { g.strokeStyle = '#111'; g.lineWidth = 1.5; for (const x of [27, 36]) { g.beginPath(); g.moveTo(x - 2, 11); g.lineTo(x + 2, 15); g.moveTo(x + 2, 11); g.lineTo(x - 2, 15); g.stroke(); } }
    else { E(g, eye, 28, 13, 2.4, 3); E(g, eye, 36, 13, 2.4, 3); if (!hurt) { R(g, '#fff', 28, 12, 1, 1); R(g, '#fff', 36, 12, 1, 1); } }
    R(g, '#1c0f10', 29, 19, 6, 2); R(g, o.dark, 25, 20, 2, 4); R(g, o.dark, 37, 20, 2, 4);
    if (hurt) tintPain(g);
  };
  const brute = (g, pose) => {
    const dead = pose === 'dead', atk = pose === 'atk', hurt = pose === 'pain', w = pose === 'w0' ? 3 : pose === 'w1' ? -3 : 0;
    E(g, '#5a1a0c', 22 + w, 56, 8, 7); E(g, '#5a1a0c', 42 - w, 56, 8, 7); R(g, '#d9d3c3', 15 + w, 60, 3, 3); R(g, '#d9d3c3', 21 + w, 60, 3, 3); R(g, '#d9d3c3', 39 - w, 60, 3, 3); R(g, '#d9d3c3', 45 - w, 60, 3, 3);
    E(g, '#a63a1c', 32, 38, 19, 17); E(g, '#c4502a', 32, 34, 14, 11); R(g, '#6e2410', 22, 44, 20, 3);
    const ay = atk ? 18 : 36;
    E(g, '#8c2c14', 11, ay, 7, 14); E(g, '#8c2c14', 53, ay, 7, 14);
    for (const x of [8, 11, 14, 50, 53, 56]) P(g, '#e6e0cf', [[x - 2, ay + 12], [x + 2, ay + 12], [x, ay + 21]]);
    E(g, '#7a2a14', 32, 19, 11, 9); P(g, '#e6e0cf', [[22, 14], [17, 1], [27, 11]]); P(g, '#e6e0cf', [[42, 14], [47, 1], [37, 11]]);
    if (dead) { g.strokeStyle = '#111'; g.lineWidth = 1.5; for (const x of [27, 37]) { g.beginPath(); g.moveTo(x - 2, 15); g.lineTo(x + 2, 19); g.moveTo(x + 2, 15); g.lineTo(x - 2, 19); g.stroke(); } }
    else { E(g, hurt ? '#555' : '#ffd21a', 27, 17, 3, 2.4); E(g, hurt ? '#555' : '#ffd21a', 37, 17, 3, 2.4); }
    R(g, '#1a0707', 26, 23, 12, atk ? 6 : 3); for (let i = 0; i < 4; i++) R(g, '#fff', 27 + i * 3, 23, 2, 2);
    if (hurt) tintPain(g);
  };
  const drone = (g, pose) => {
    const fl = pose === 'w1' ? 4 : 0, hurt = pose === 'pain';
    P(g, '#3b475c', [[16, 30], [2, 20 + fl], [2, 44 - fl], [16, 38]]); P(g, '#3b475c', [[48, 30], [62, 20 + fl], [62, 44 - fl], [48, 38]]);
    R(g, '#8a94a6', 31, 4, 2, 10); E(g, '#ef4444', 32, 4, 2, 2);
    E(g, '#4d5b72', 32, 32, 17, 16); E(g, '#6b7b95', 28, 25, 9, 6); g.strokeStyle = '#27303f'; g.lineWidth = 2; g.beginPath(); g.ellipse(32, 32, 17, 6, 0, 0, 7); g.stroke();
    E(g, '#10141c', 32, 33, 8, 8); orb(g, 32, 33, 7, hurt ? '#fff' : '#ff5a3c', hurt ? '#aaa' : '#b01010'); R(g, '#fff', 30, 31, 2, 2);
    if (pose === 'atk') orb(g, 32, 33, 14, '#ffd27a', 'rgba(255,100,0,0)');
    if (hurt) tintPain(g);
  };
  const boss = (g, pose) => {
    const dead = pose === 'dead', atk = pose === 'atk', hurt = pose === 'pain', w = pose === 'w0' ? 3 : pose === 'w1' ? -3 : 0;
    P(g, '#2e1065', [[14, 22], [50, 22], [58, 62], [6, 62]]);
    R(g, '#3b0764', 17 + w, 44, 10, 18); R(g, '#3b0764', 37 - w, 44, 10, 18); R(g, '#111', 15 + w, 59, 14, 4); R(g, '#111', 35 - w, 59, 14, 4);
    E(g, '#5b21b6', 32, 36, 19, 17); R(g, '#d4a017', 18, 26, 28, 3); R(g, '#d4a017', 26, 44, 12, 3);
    E(g, '#7c3aed', 12, 26, 10, 9); E(g, '#7c3aed', 52, 26, 10, 9); E(g, '#d4a017', 12, 21, 7, 3); E(g, '#d4a017', 52, 21, 7, 3);
    const ay = atk ? 18 : 36; E(g, '#4c7a52', 7, ay + 4, 5, 14); E(g, '#4c7a52', 57, ay + 4, 5, 14);
    for (const x of [4, 7, 10, 54, 57, 60]) P(g, '#e6e0cf', [[x - 1.5, ay + 15], [x + 1.5, ay + 15], [x, ay + 23]]);
    if (!dead) orb(g, 32, 38, atk ? 11 : 7, atk ? '#fff6b0' : '#ffb347', atk ? 'rgba(255,60,0,0)' : 'rgba(255,60,0,.1)');
    E(g, '#5b8a62', 32, 15, 11, 10); E(g, '#2a1a33', 32, 8, 11, 5);
    P(g, '#d4a017', [[22, 12], [12, 6], [8, -2], [16, 3], [24, 8]]); P(g, '#d4a017', [[42, 12], [52, 6], [56, -2], [48, 3], [40, 8]]);
    if (dead) { g.strokeStyle = '#111'; g.lineWidth = 2; for (const x of [27, 37]) { g.beginPath(); g.moveTo(x - 2, 13); g.lineTo(x + 2, 17); g.moveTo(x + 2, 13); g.lineTo(x - 2, 17); g.stroke(); } }
    else { E(g, hurt ? '#555' : '#ff3b1f', 27, 15, 3, 2.5); E(g, hurt ? '#555' : '#ff3b1f', 37, 15, 3, 2.5); }
    R(g, '#1a0707', 27, 21, 10, 3); if (hurt) tintPain(g);
  };
  const poses = (name, draw, list) => { for (const p of list) S[name + '_' + p] = mkSpr(g => draw(g, p)); };
  const gr = figure({skin: '#7fb069', armor: '#5b3b8c', trim: '#c9b458', dark: '#2e2150', eye: '#ffe14a'});
  poses('grunt', gr, ['w0', 'w1', 'atk', 'pain']); S.grunt_0 = mkSpr(g => gr(g, 'idle')); dying('grunt', gr);
  const sn = figure({skin: '#8fa8c8', armor: '#37475f', trim: '#7dd3fc', dark: '#1b2433', eye: '#ff4a4a', long: true});
  poses('sniper', sn, ['atk', 'pain']); S.sniper_0 = mkSpr(g => sn(g, 'idle')); S.sniper_atk = mkSpr(g => sn(g, 'aim')); dying('sniper', sn);
  poses('charger', brute, ['w0', 'w1', 'atk', 'pain']); S.charger_0 = mkSpr(g => brute(g, 'idle')); dying('charger', brute);
  poses('drone', drone, ['w1', 'atk', 'pain']); S.drone_0 = mkSpr(g => drone(g, 'idle'));
  S.drone_d3 = mkSpr(g => { E(g, '#1a1a1a', 32, 58, 20, 4); E(g, '#3b475c', 24, 54, 9, 6); E(g, '#2a303d', 40, 55, 8, 5); orb(g, 30, 50, 8, '#ffb347', 'rgba(255,60,0,0)'); });
  poses('boss', boss, ['w0', 'w1', 'atk', 'pain']); S.boss_0 = mkSpr(g => boss(g, 'idle')); dying('boss', boss);
  // pickups
  S.m = mkSpr(g => { R(g, '#d6dae0', 16, 38, 32, 22); R(g, '#8b94a3', 16, 56, 32, 4); R(g, '#e11d48', 29, 41, 6, 15); R(g, '#e11d48', 24, 45, 16, 6); R(g, '#fff', 16, 38, 32, 2); });
  S.a = mkSpr(g => { P(g, '#2563eb', [[18, 36], [46, 36], [44, 60], [20, 60]]); R(g, '#60a5fa', 18, 36, 28, 3); E(g, '#1e3a8a', 32, 38, 8, 4); R(g, '#93c5fd', 30, 42, 4, 14); R(g, '#1e40af', 20, 54, 24, 2); });
  S.i = mkSpr(g => { R(g, '#5a4a26', 16, 44, 32, 16); R(g, '#7a653a', 16, 44, 32, 3); for (let i = 0; i < 5; i++) { R(g, '#e6b422', 19 + i * 6, 34, 4, 12); P(g, '#b87333', [[19 + i * 6, 34], [23 + i * 6, 34], [21 + i * 6, 29]]); } });
  S.j = mkSpr(g => { for (let i = 0; i < 3; i++) { R(g, '#c81e1e', 18 + i * 10, 36, 8, 22); R(g, '#d4a437', 18 + i * 10, 52, 8, 6); R(g, '#7f1212', 18 + i * 10, 36, 2, 22); } });
  S.q = mkSpr(g => { R(g, '#3f5a3a', 14, 44, 36, 16); R(g, '#e6d84a', 14, 48, 36, 3); P(g, '#b8bfca', [[20, 44], [28, 44], [24, 30]]); P(g, '#b8bfca', [[36, 44], [44, 44], [40, 30]]); R(g, '#d02020', 20, 42, 8, 3); R(g, '#d02020', 36, 42, 8, 3); });
  S.g2 = mkSpr(g => { R(g, '#3a2a1a', 6, 46, 20, 7); R(g, '#2c313b', 20, 42, 38, 5); R(g, '#2c313b', 20, 49, 38, 4); R(g, '#7a4e2b', 26, 52, 14, 5); R(g, '#8392aa', 20, 42, 38, 1); });
  S.g3 = mkSpr(g => { R(g, '#3a4150', 8, 44, 24, 14); R(g, '#5d6b3a', 12, 52, 10, 10); for (let i = 0; i < 3; i++) R(g, '#9aa3b2', 32, 44 + i * 4, 26, 3); R(g, '#171a20', 56, 43, 4, 14); R(g, '#8392aa', 8, 44, 24, 2); });
  S.g4 = mkSpr(g => { R(g, '#46604a', 6, 44, 46, 14); R(g, '#2d3a2f', 48, 41, 10, 20); R(g, '#d1b04a', 22, 44, 4, 14); P(g, '#b8bfca', [[58, 44], [58, 58], [64, 51]]); R(g, '#2c313b', 12, 38, 10, 6); R(g, '#7a8a78', 6, 44, 46, 2); });
  const card = c => mkSpr(g => { orb(g, 32, 32, 20, c + '88', c + '00'); g.save(); g.translate(32, 32); g.rotate(-.35); R(g, '#111', -15, -10, 30, 20); R(g, c, -13, -8, 26, 16); R(g, '#111', -13, 0, 26, 4); R(g, '#fff', -10, -6, 8, 4); R(g, 'rgba(255,255,255,.5)', -13, -8, 26, 2); g.restore(); });
  S.x = card('#ef4444'); S.v = card('#3b82f6'); S.z = card('#facc15');
  // decor
  S.o = mkSpr(g => { R(g, '#b91c1c', 18, 14, 28, 46); E(g, '#b91c1c', 32, 14, 14, 4); E(g, '#7f1212', 32, 60, 14, 3); R(g, '#e8b400', 18, 30, 28, 10); for (let i = 0; i < 4; i++) P(g, '#111', [[20 + i * 7, 30], [24 + i * 7, 30], [20 + i * 7, 40], [16 + i * 7, 40]]); R(g, '#e8b400', 18, 16, 28, 2); R(g, '#e8b400', 18, 54, 28, 2); R(g, 'rgba(255,255,255,.25)', 21, 14, 4, 46); E(g, '#ffd21a', 32, 47, 5, 4); });
  S.t = mkSpr(g => { R(g, '#8a6234', 8, 14, 48, 48); R(g, '#a77a44', 8, 14, 48, 3); g.strokeStyle = '#4a3318'; g.lineWidth = 4; g.strokeRect(10, 16, 44, 44); g.beginPath(); g.moveTo(10, 16); g.lineTo(54, 60); g.moveTo(54, 16); g.lineTo(10, 60); g.stroke(); R(g, '#d4d4d4', 28, 34, 8, 6); });
  S.p = mkSpr(g => { R(g, '#8a94a6', 20, 0, 24, 64); R(g, '#c0c8d6', 20, 0, 5, 64); R(g, '#566175', 38, 0, 6, 64); R(g, '#3b4352', 16, 0, 32, 6); R(g, '#3b4352', 16, 58, 32, 6); R(g, '#e8b400', 20, 14, 24, 3); R(g, '#e8b400', 20, 46, 24, 3); });
  S.l = mkSpr(g => { R(g, '#555d6c', 31, 0, 2, 22); P(g, '#374151', [[20, 28], [44, 28], [38, 20], [26, 20]]); orb(g, 32, 32, 16, '#fffbe0', 'rgba(255,230,120,0)'); E(g, '#fff', 32, 29, 8, 4); });
  S.E = mkSpr(g => { E(g, '#4a1f4f', 32, 58, 16, 4); E(g, '#2f6d37', 32, 36, 16, 24); E(g, '#4aa04a', 27, 28, 8, 14); for (const [x, y] of [[26, 40], [38, 34], [32, 50]]) orb(g, x, y, 5, '#d8ff7a', 'rgba(120,255,60,0)'); g.strokeStyle = '#7a2d6f'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(22, 24); g.quadraticCurveTo(32, 36, 42, 26); g.stroke(); });
  // projectiles & fx
  S.plasma = mkSpr(g => orb(g, 32, 32, 14, '#eaffc0', '#34d058'));
  S.bolt = mkSpr(g => orb(g, 32, 32, 12, '#fff2c2', '#ff8a1c'));
  S.cyan = mkSpr(g => { orb(g, 32, 32, 12, '#e6fbff', '#2bb7ff'); });
  S.rocket = mkSpr(g => { orb(g, 32, 32, 12, '#fff2a8', 'rgba(255,90,0,0)'); E(g, '#5a636f', 32, 32, 6, 6); E(g, '#ffb347', 32, 32, 3, 3); });
  S.spark = mkSpr(g => { orb(g, 32, 32, 10, '#fffbd0', 'rgba(255,190,40,0)'); });
  S.blood = mkSpr(g => { for (const [x, y, r] of [[28, 30, 5], [38, 26, 4], [34, 38, 5], [24, 40, 3]]) E(g, '#7ac143', x, y, r, r); });
  [[10, '#fff6c0', '#ff9a1a'], [18, '#ffe08a', '#e8521a'], [27, '#ffb347', '#9a2a10'], [30, 'rgba(120,80,60,.7)', 'rgba(40,30,30,0)']].forEach(([r, c1, c2], i) => { S['boom' + i] = mkSpr(g => { orb(g, 32, 32, r + 4, c1, c2); if (i > 0) orb(g, 28, 28, r * .6, '#fff2b0', 'rgba(255,120,0,0)'); }); });
  return S;
};

const SIZES = {grunt: [.85, 0], charger: [.85, 0], sniper: [.95, 0], drone: [.5, .3], boss: [1.2, 0], m: [.35, 0], a: [.4, 0], i: [.3, 0], j: [.35, 0], q: [.35, 0], g2: [.4, 0], g3: [.4, 0], g4: [.45, 0],
  x: [.4, .2], v: [.4, .2], z: [.4, .2], o: [.6, 0], t: [.65, 0], p: [1, 0], l: [.4, .6], E: [.7, 0]};
const ET = {
  grunt: {hp: 30, spd: 1.3, r: .28, pain: .6},
  charger: {hp: 55, spd: 3.1, r: .32, pain: .3},
  sniper: {hp: 28, spd: 0, r: .28, pain: .4},
  drone: {hp: 22, spd: 2, r: .26, pain: .5},
  boss: {hp: 700, spd: 1.1, r: .55, pain: .12}
};
const THING_E = {e: 'grunt', k: 'charger', n: 'sniper', d: 'drone', O: 'boss'};
const ITEM_SPR = {m: 'm', a: 'a', i: 'i', j: 'j', q: 'q', '2': 'g2', '3': 'g3', '4': 'g4', x: 'x', v: 'v', z: 'z'};
const WALLCH = {'#': 0, b: 1, h: 2, c: 3, w: 4, D: 5, R: 6, U: 7, Y: 8, X: 9, S: 10, g: 11};
const isDoorTex = [0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 1, 0];
const WP = [
  {n: 'PISTOL', ammo: 0, rate: .34, auto: false, spread: .012, pel: 1, dmg: [11, 17], snd: [620, .05]},
  {n: 'SHOTGUN', ammo: 1, rate: .85, auto: false, spread: .085, pel: 7, dmg: [7, 11], snd: [150, .13]},
  {n: 'CHAINGUN', ammo: 0, rate: .085, auto: true, spread: .035, pel: 1, dmg: [8, 13], snd: [430, .04]},
  {n: 'ROCKETS', ammo: 2, rate: .85, auto: false, rocket: true, snd: [100, .2]}
];
const AMMO_MAX = [200, 50, 30];

G.tr({
  'Alien Blaster 3D': 'Idegen Lövölde 3D', 'Retro FPS – tilt to aim': 'Retro FPS – döntéssel célozz', '🔫 Alien Blaster 3D': '🔫 Idegen Lövölde 3D',
  'Docking Bay': 'Dokkoló öböl', 'Cargo Hold': 'Raktér', 'Crew Deck': 'Legénységi szint', 'Flight Deck': 'Repülőfedélzet', 'Hive Core': 'Kaptármag', "Overlord's Nest": 'A Főúr fészke',
  'Aliens have seized the sky-station Orion-7. Fight through the docking bay and hit the exit switch.': 'Az idegenek elfoglalták az Orion-7 űrállomást. Küzdd át magad a dokkoló öblön, és nyomd meg a kijárat kapcsolóját.',
  'Crates, chargers and a red keycard. The exit sits behind a red door.': 'Ládák, töltők és egy piros kulcskártya. A kijárat egy piros ajtó mögött van.',
  'Find the red card, then the blue card. Watch the arena.': 'Keresd meg a piros, majd a kék kártyát. Vigyázz az arénával.',
  'Snipers and drones patrol the observation wings. Blue card first, then yellow.': 'Orvlövészek és drónok járőröznek a megfigyelőszárnyakban. Előbb a kék kártya kell, aztán a sárga.',
  'The station is infested. Three cards stand between you and the exit: red, blue, yellow.': 'Az állomást ellepték a lények. Három kártya áll közted és a kijárat között: piros, kék, sárga.',
  'Reactor control. The alien Overlord waits in the arena. Kill it, then pull the exit lever.': 'Reaktorvezérlő. Az idegen Főúr az arénában vár. Öld meg, aztán húzd meg a kijárat karját.',
  'EXIT': 'KIJÁRAT', 'PISTOL': 'PISZTOLY', 'SHOTGUN': 'PUMPA', 'CHAINGUN': 'GÉPFEGYVER', 'ROCKETS': 'RAKÉTÁK',
  'RED': 'PIROS', 'BLUE': 'KÉK', 'YELLOW': 'SÁRGA', 'Need {0} keycard': '{0} kulcskártya kell', '{0} keycard!': '{0} kulcskártya!',
  'OVERLORD DOWN! Pull the exit lever!': 'A FŐÚR VÉGZETT! Húzd meg a kart!', 'Secret found!': 'Titok megtalálva!', 'Kill the Overlord first!': 'Előbb öld meg a Főurat!',
  'Level {0}: {1}': '{0}. szint: {1}', 'Drag right side to turn, left stick to move.': 'Húzd a jobb oldalt a fordulathoz, a bal pálcát a mozgáshoz.',
  'Go!': 'Rajt!', 'New game': 'Új játék', 'Continue – Level {0}': 'Folytatás – {0}. szint',
  'Captain Ace Rivet vs. the Xenari invaders on sky-station Orion-7. Six decks, three keycards, one Overlord.': 'Ace Rivet kapitány a xenari megszállók ellen az Orion-7 űrállomáson. Hat szint, három kulcskártya, egy Főúr.',
  'You died 💀': 'Meghaltál 💀', 'Level {0}: {1} – {2}/{3} kills.': '{0}. szint: {1} – {2}/{3} ölés.', 'Retry level': 'Szint újra', 'Quit': 'Kilépés',
  'Kills {0}/{1} · Secrets {2}/{3} · Items {4}/{5} · Time {6} (par {7}, best {8})': 'Ölések {0}/{1} · Titkok {2}/{3} · Tárgyak {4}/{5} · Idő {6} (cél {7}, rekord {8})',
  'Kills {0}/{1} · Secrets {2}/{3} · Items {4}/{5} · Time {6} (par {7})': 'Ölések {0}/{1} · Titkok {2}/{3} · Tárgyak {4}/{5} · Idő {6} (cél {7})',
  '🏆 Station saved!': '🏆 Az állomás megmenekült!', 'The Overlord is dead and Orion-7 is yours. {0}': 'A Főúr halott, az Orion-7 a tiéd. {0}', 'Play again': 'Újra', 'Level {0} complete!': '{0}. szint teljesítve!', 'Next level': 'Következő szint', 'Replay': 'Ismétlés',
  'Medkit +25': 'Elsősegély +25', 'Armor +50': 'Páncél +50', 'Bullets': 'Golyók', 'Shells': 'Sörét', 'Rockets': 'Rakéták',
  'FIRE': 'TŰZ', 'USE': 'HASZN.', 'SWAP': 'VÁLT', 'Tilt aim: off': 'Döntés: ki', 'Tilt aim: on': 'Döntés: be', 'Map: on': 'Térkép: be', 'Map: off': 'Térkép: ki',
  'HP {0}': 'ÉL {0}', 'AR {0}': 'PÁ {0}', '{0} {1}': '{0} {1}', 'L{0}': 'Sz{0}', 'K {0}/{1}  {2}': 'Ö {0}/{1}  {2}'
});

G.register({id: 'fps', name: 'Alien Blaster 3D', icon: '🔫', mp: false, d3: true, desc: '3D first-person shooter classic', start(root) {
  let gone = false; G.onExit(() => { gone = true; });
  const cssW = Math.max(240, Math.min(innerWidth - 24, 440)), cssH = Math.round(Math.max(300, Math.min(innerHeight - 170, cssW * 1.4)));
  const W = 240, H = Math.min(344, Math.max(150, Math.round(W * cssH / cssW / 2) * 2)), HZ = H / 2, PL = .66, FY = W / (2 * PL);
  const wrap = G.h('div', {style: `position:relative;width:${cssW}px;height:${cssH}px;touch-action:none;margin-top:4px`});
  root.append(wrap);
  const [cv] = G.canvas(wrap, W, H); cv.width = W; cv.height = H;
  cv.style.cssText = `width:${cssW}px;height:${cssH}px;image-rendering:pixelated;border-radius:12px;display:block;touch-action:none;background:#000`;
  const cx = cv.getContext('2d'), img = cx.createImageData(W, H), buf = new Uint32Array(img.data.buffer), zb = new Float32Array(W);
  const TEX = buildTextures(), SP = buildSprites();
  const SH = TEX.map(() => Array.from({length: N}, () => new Uint32Array(4096)));
  const shadeFor = (ti, fog) => {
    for (let l = 0; l < N; l++) { const s = 1 - l / (N - 1), a = TEX[ti], o = SH[ti][l]; for (let i = 0; i < 4096; i++) { const c = a[i]; o[i] = 0xff000000 | (((c >> 16 & 255) * s + fog[2] * (1 - s)) << 16) | (((c >> 8 & 255) * s + fog[1] * (1 - s)) << 8) | ((c & 255) * s + fog[0] * (1 - s)); } }
  };
  const RD = new Float32Array(H), RL = new Uint8Array(H);

  // ---------- state ----------
  let lv = 0, def = null, MW = 0, MH = 0, map, blk, door, seen, doors = [], enemies = [], items = [], decor = [], projs = [], fx = [], df, dfCell = -1, dfT = 0, FOGK = 1, FR = [], FS = [], FOG = [0, 0, 0];
  let state = 'menu', time = 0, kills = 0, totalKills = 0, secrets = 0, totalSecrets = 0, itemsGot = 0, totalItems = 0;
  const p = {x: 2.5, y: 2.5, a: 0, hp: 100, ar: 0, ammo: [0, 0, 0], has: [1, 0, 0, 0], w: 0, keys: {x: 0, v: 0, z: 0}};
  let wcd = 0, kick = 0, flash = 0, wdrop = 0, pendingW = null, bob = 0, pv = 0, shake = 0, hurtF = 0, hits = [], msgT = 0, msgS = '', deathT = 0, noiseT = 0, rot = 0, useMsgT = 0;
  let tiltOn = false, showMap = true, fireHeld = 0, fireEdge = 0, jx = 0, jy = 0, dragTurn = 0, bossAlive = false;
  const K = {};
  const msg = (s, t) => { msgS = s; msgT = t || 2; };
  const save = () => { try { localStorage.setItem('fps:unlock', String(Math.max(+localStorage.getItem('fps:unlock') || 0, lv))); } catch (e) {} };
  const loadSaved = () => { try { return Math.min(LEVELS.length - 1, +localStorage.getItem('fps:unlock') || 0); } catch (e) { return 0; } };

  // ---------- map queries ----------
  const solid = (tx, ty) => { if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return true; const i = ty * MW + tx, t = map[i]; if (!t) return blk[i] === 1; if (isDoorTex[t - 1]) return door[i] < .75; return true; };
  const walkable = (tx, ty) => { if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return false; const i = ty * MW + tx, t = map[i]; if (!t) return blk[i] !== 1; if (t === 6) return true; return isDoorTex[t - 1] === 1 && door[i] > .5; };
  const canStand = (x, y, r) => { for (let j = Math.floor(y - r); j <= Math.floor(y + r); j++) for (let i = Math.floor(x - r); i <= Math.floor(x + r); i++) if (solid(i, j)) return false; return true; };
  const rayWall = (ox, oy, dx, dy, max) => {
    let mx = Math.floor(ox), my = Math.floor(oy); const ddx = dx === 0 ? 1e30 : Math.abs(1 / dx), ddy = dy === 0 ? 1e30 : Math.abs(1 / dy);
    let sx, sy, sdx, sdy, d = 0;
    if (dx < 0) { sx = -1; sdx = (ox - mx) * ddx; } else { sx = 1; sdx = (mx + 1 - ox) * ddx; }
    if (dy < 0) { sy = -1; sdy = (oy - my) * ddy; } else { sy = 1; sdy = (my + 1 - oy) * ddy; }
    while (d < max) {
      if (sdx < sdy) { d = sdx; sdx += ddx; mx += sx; } else { d = sdy; sdy += ddy; my += sy; }
      if (mx < 0 || my < 0 || mx >= MW || my >= MH) return d;
      const i = my * MW + mx, t = map[i]; if (t && (!isDoorTex[t - 1] || door[i] < .5)) return d;
    }
    return max;
  };
  const clearLine = (x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy); return d < .01 || rayWall(x0, y0, dx / d, dy / d, d) >= d - .05; };

  const computeField = () => {
    df.fill(-1); const sx = Math.floor(p.x), sy = Math.floor(p.y), q = [sy * MW + sx]; df[q[0]] = 0; dfCell = q[0]; dfT = .5;
    for (let h = 0; h < q.length; h++) {
      const c = q[h], cxn = c % MW, cyn = (c / MW) | 0, d = df[c];
      for (let k = 0; k < 8; k++) {
        const ddx = [1, -1, 0, 0, 1, 1, -1, -1][k], ddy = [0, 0, 1, -1, 1, -1, 1, -1][k], nx = cxn + ddx, ny = cyn + ddy;
        if (!walkable(nx, ny) && !(nx === sx && ny === sy)) continue; if (df[ny * MW + nx] >= 0) continue;
        if (k > 3 && (!walkable(cxn + ddx, cyn) || !walkable(cxn, cyn + ddy))) continue;
        df[ny * MW + nx] = d + 1; q.push(ny * MW + nx);
      }
    }
  };

  // ---------- level loading ----------
  const loadLevel = (i, carry) => {
    lv = i; def = LEVELS[i]; const c = compile(def); MW = def.w; MH = def.h;
    map = new Uint8Array(MW * MH); blk = new Uint8Array(MW * MH); door = new Float32Array(MW * MH); seen = new Uint8Array(MW * MH); df = new Int16Array(MW * MH);
    doors = []; enemies = []; items = []; decor = []; projs = []; fx = []; hits = [];
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const ch = c.rows[y][x], k = WALLCH[ch]; if (k !== undefined) { map[y * MW + x] = k + 1; if (isDoorTex[k]) doors.push({tx: x, ty: y, i: y * MW + x, k: ch, open: 0, timer: 0, want: false, hint: 0}); } }
    totalSecrets = doors.filter(d => d.k === 'S').length; secrets = 0; kills = 0; totalItems = 0; itemsGot = 0; bossAlive = false;
    for (const t of c.things) {
      const x = t.x + .5, y = t.y + .5;
      if (THING_E[t.c]) { const k = THING_E[t.c], D = ET[k]; enemies.push({k, x, y, hp: D.hp, max: D.hp, r: D.r, st: 'idle', tm: 0, cd: 1, seeT: Math.random() * .3, sees: false, anim: Math.random() * 3, dt: 0, n: 0, sd: Math.random() < .5 ? 1 : -1, sdT: 1, fieldT: 0, fired: false, fireAt: 0, gone: false}); if (k === 'boss') bossAlive = true; }
      else if (ITEM_SPR[t.c]) { items.push({x, y, t: t.c, got: false}); totalItems++; }
      else if ('otplE'.includes(t.c)) { const d = {x, y, t: t.c, hp: 20, dead: false, fuse: -1}; decor.push(d); if ('otp'.includes(t.c)) blk[t.y * MW + t.x] = 1; }
    }
    totalKills = enemies.length;
    FOG = def.fog; FOGK = (N - 1) / def.fd;
    for (const ti of new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, def.fl, def.ce])) shadeFor(ti, def.fog);
    FS = []; FR = [[], [], []];
    for (let l = 0; l < N; l++) { const s = 1 - l / (N - 1); FS.push((s * 256) | 0); for (let k = 0; k < 3; k++) FR[k].push((def.fog[k] * (1 - s)) | 0); }
    for (let y = 0; y < H; y++) { const d = .5 * FY / (Math.abs(y + .5 - HZ)); RD[y] = d; RL[y] = Math.min(N - 1, (d * FOGK) | 0); }
    p.x = def.start[0]; p.y = def.start[1]; p.a = def.start[2] * Math.PI / 180;
    const kit = def.kit;
    if (carry) { kit.w.forEach(w => { p.has[w] = 1; }); p.ammo = p.ammo.map((a, k) => Math.max(a, kit.a[k])); p.hp = Math.max(p.hp, 60); }
    else { p.has = [1, 0, 0, 0]; kit.w.forEach(w => { p.has[w] = 1; }); p.ammo = kit.a.slice(); p.hp = 100; p.ar = 0; }
    p.keys = {x: 0, v: 0, z: 0}; p.w = Math.max(...p.has.map((h, k) => h ? k : 0)); if (p.w === 3 && p.ammo[2] <= 0) p.w = 2;
    pendingW = null; wdrop = 0; wcd = .3; hurtF = 0; shake = 0; time = 0; deathT = 0; fireHeld = 0; fireEdge = 0; msgT = 0; flash = 0;
    computeField();
  };

  // ---------- combat ----------
  const addFx = (x, y, z, sz, frames, dur, full) => fx.push({x, y, z, sz, frames, t: 0, dur, full});
  const hurtPlayer = (d, fx0, fy0) => {
    if (state !== 'play') return;
    const a = Math.min(p.ar, Math.ceil(d / 2)); p.ar -= a; d -= a; p.hp -= d; hurtF = Math.min(.6, hurtF + .25 + d * .01); G.vibe(25); G.beep(120, .1);
    hits.push({ang: Math.atan2(fy0 - p.y, fx0 - p.x), t: 1}); if (hits.length > 6) hits.shift();
    if (p.hp <= 0) { p.hp = 0; state = 'dying'; deathT = 0; G.vibe(120); G.beep(80, .5); }
  };
  const killEnemy = e => {
    e.st = 'dead'; e.dt = 0; kills++; G.beep(240, .12);
    if (e.k === 'grunt' && Math.random() < .5) items.push({x: e.x, y: e.y, t: 'i', got: false, drop: true});
    if (e.k === 'sniper' && Math.random() < .5) items.push({x: e.x, y: e.y, t: 'j', got: false, drop: true});
    if (e.k === 'drone') addFx(e.x, e.y, .4, .8, ['boom1', 'boom2', 'boom3'], .45, true);
    if (e.k === 'boss') { bossAlive = false; for (let i = 0; i < 6; i++) G.later(() => { if (state !== 'menu') addFx(e.x + (Math.random() - .5), e.y + (Math.random() - .5), .5, 1.2, ['boom0', 'boom1', 'boom2', 'boom3'], .6, true); G.beep(70 + i * 20, .25); }, i * 160); msg(G.t('OVERLORD DOWN! Pull the exit lever!'), 4); }
  };
  const wake = e => { if (e.st === 'idle') { e.st = 'chase'; e.cd = .3 + Math.random() * .6; G.beep(210, .06); } };
  const hurtEnemy = (e, d) => {
    if (e.st === 'dead') return; wake(e); e.hp -= d;
    if (e.hp <= 0) { killEnemy(e); return; }
    if (Math.random() < ET[e.k].pain && e.st !== 'atk' || Math.random() < .05) { e.st = 'pain'; e.tm = .25; e.fired = false; }
  };
  const explode = (x, y, dmg, R0, fromPlayer) => {
    addFx(x, y, .5, 1.5, ['boom0', 'boom1', 'boom2', 'boom3'], .55, true); G.beep(70, .3); shake = Math.max(shake, .35 / (1 + Math.hypot(p.x - x, p.y - y) * .3));
    for (const e of enemies) { if (e.st === 'dead') continue; const d = Math.hypot(e.x - x, e.y - y); if (d < R0 && clearLine(x, y, e.x, e.y)) hurtEnemy(e, Math.ceil(dmg * (1 - d / R0))); }
    for (const b of decor) if (b.t === 'o' && !b.dead && b.fuse < 0 && Math.hypot(b.x - x, b.y - y) < R0) b.fuse = .12;
    const d = Math.hypot(p.x - x, p.y - y); if (d < R0 && clearLine(x, y, p.x, p.y)) hurtPlayer(Math.ceil(dmg * .5 * (1 - d / R0)), x, y);
  };
  const hurtBarrel = (b, d) => { b.hp -= d; if (b.hp <= 0 && b.fuse < 0) b.fuse = .08; };
  const shootRay = (a, dmg) => {
    const dx = Math.cos(a), dy = Math.sin(a), wd = rayWall(p.x, p.y, dx, dy, 40); let best = wd, tgt = null, kind = 0;
    for (const e of enemies) { if (e.st === 'dead') continue; const rx = e.x - p.x, ry = e.y - p.y, t = rx * dx + ry * dy; if (t <= 0 || t >= best) continue; if (Math.abs(rx * dy - ry * dx) < e.r + .08) { best = t; tgt = e; kind = 1; } }
    for (const b of decor) { if (b.t !== 'o' || b.dead) continue; const rx = b.x - p.x, ry = b.y - p.y, t = rx * dx + ry * dy; if (t <= 0 || t >= best) continue; if (Math.abs(rx * dy - ry * dx) < .3) { best = t; tgt = b; kind = 2; } }
    const hx = p.x + dx * best, hy = p.y + dy * best;
    if (kind === 1) { hurtEnemy(tgt, dmg); addFx(hx, hy, .45, .3, ['blood'], .25, false); }
    else if (kind === 2) { hurtBarrel(tgt, dmg); addFx(hx, hy, .4, .25, ['spark'], .15, true); }
    else if (best < 40) addFx(hx - dx * .05, hy - dy * .05, .35 + Math.random() * .3, .22, ['spark'], .15, true);
  };
  const alertNoise = () => {
    if (noiseT > 0) return; noiseT = .35; computeField();
    for (const e of enemies) if (e.st === 'idle') { const v = df[Math.floor(e.y) * MW + Math.floor(e.x)]; if (v >= 0 && v <= 15) wake(e); }
  };
  const bestWeapon = () => { for (let k = 3; k >= 0; k--) if (p.has[k] && (k === 0 ? p.ammo[0] : p.ammo[WP[k].ammo]) > 0) return k; return 0; };
  const selectW = k => { if (k === p.w || !p.has[k] || pendingW != null) return; pendingW = k; };
  const cycleW = () => { for (let s = 1; s <= 4; s++) { const k = (p.w + s) % 4; if (p.has[k]) { selectW(k); return; } } };
  const fire = () => {
    const w = WP[p.w]; if (wcd > 0 || pendingW != null || wdrop > 0) return false;
    if (p.ammo[w.ammo] <= 0) { G.beep(90, .05); wcd = .25; const b = bestWeapon(); if (b !== p.w && p.ammo[WP[b].ammo] > 0) selectW(b); return true; }
    p.ammo[w.ammo]--; wcd = w.rate; kick = 1; flash = .07; G.beep(w.snd[0] + Math.random() * 30, w.snd[1]); alertNoise();
    if (w.rocket) projs.push({x: p.x + Math.cos(p.a) * .3, y: p.y + Math.sin(p.a) * .3, vx: Math.cos(p.a) * 11, vy: Math.sin(p.a) * 11, own: 'p', spr: 'rocket', dmg: 100, full: true});
    else for (let i = 0; i < w.pel; i++) shootRay(p.a + (Math.random() - .5) * 2 * w.spread, w.dmg[0] + G.rand(w.dmg[1] - w.dmg[0] + 1));
    if (p.ammo[w.ammo] <= 0 && !w.rocket) { const b = bestWeapon(); if (b !== p.w && p.ammo[WP[b].ammo] > 0) G.later(() => selectW(b), 200); }
    return true;
  };
  const enemyShot = (e, spd, dmg, spr, ang) => projs.push({x: e.x, y: e.y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, own: 'e', spr, dmg, full: true});

  // ---------- enemies ----------
  const startAtk = (e, total, fireAt) => { e.st = 'atk'; e.tm = total; e.fireAt = fireAt; e.fired = false; };
  const doAttack = (e, dist) => {
    const ang = Math.atan2(p.y - e.y, p.x - e.x);
    if (e.k === 'grunt') { G.beep(330, .05); if (clearLine(e.x, e.y, p.x, p.y) && Math.random() < Math.max(.25, Math.min(.9, .9 - dist * .07))) hurtPlayer(4 + G.rand(6), e.x, e.y); e.cd = 1 + Math.random() * 1.2; }
    else if (e.k === 'charger') { if (dist < 1.25) hurtPlayer(11 + G.rand(7), e.x, e.y); G.beep(170, .08); e.cd = .7; }
    else if (e.k === 'sniper') { enemyShot(e, 8, 16, 'cyan', ang); G.beep(900, .08); e.cd = 2.2; }
    else if (e.k === 'drone') { enemyShot(e, 4.5, 7, 'bolt', ang); G.beep(500, .06); e.cd = 1.4 + Math.random(); }
    else if (e.k === 'boss') {
      e.n++; G.beep(140, .15); const f = e.hp < ET.boss.hp / 2 ? .6 : 1;
      if (e.n % 3 === 0) for (let i = 0; i < 12; i++) enemyShot(e, 3.2, 8, 'plasma', i * Math.PI / 6 + e.n);
      else for (const o of [-.25, 0, .25]) enemyShot(e, 5, 10, 'plasma', ang + o);
      e.cd = (1.2 + Math.random() * .6) * f;
    }
  };
  const moveEnt = (e, dx, dy) => {
    const ox = e.x, oy = e.y;
    if (canStand(e.x + dx, e.y, e.r)) e.x += dx; if (canStand(e.x, e.y + dy, e.r)) e.y += dy;
    if (Math.hypot(p.x - e.x, p.y - e.y) < e.r + .25) { e.x = ox; e.y = oy; }
    return Math.hypot(e.x - ox, e.y - oy);
  };
  const updEnemy = (e, dt) => {
    e.anim += dt; if (e.st === 'dead') { e.dt += dt; return; }
    const dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy) || .001;
    e.seeT -= dt; if (e.seeT <= 0) { e.seeT = .12 + Math.random() * .1; e.sees = dist < 22 && clearLine(e.x, e.y, p.x, p.y); }
    if (e.st === 'idle') { if (e.sees && dist < 14 && state === 'play') wake(e); return; }
    if (e.st === 'pain') { e.tm -= dt; if (e.tm <= 0) e.st = 'chase'; return; }
    e.cd -= dt;
    if (e.st === 'atk') { e.tm -= dt; if (!e.fired && e.tm <= e.fireAt) { e.fired = true; if (state === 'play') doAttack(e, dist); } if (e.tm <= 0) e.st = 'chase'; return; }
    if (state !== 'play') return;
    const ok = e.sees;
    if (ok && e.cd <= 0) {
      if (e.k === 'grunt' && dist < 12) startAtk(e, .55, .2);
      else if (e.k === 'charger' && dist < .95) startAtk(e, .5, .2);
      else if (e.k === 'sniper' && dist < 20) { startAtk(e, 1.1, .15); G.beep(1200, .15); }
      else if (e.k === 'drone' && dist < 10) startAtk(e, .45, .15);
      else if (e.k === 'boss' && dist < 16) startAtk(e, .7, .2);
      if (e.st === 'atk') return;
    }
    let spd = ET[e.k].spd * (e.k === 'boss' && e.hp < ET.boss.hp / 2 ? 1.4 : 1); if (!spd) return;
    let mx = 0, my = 0; const nx = dx / dist, ny = dy / dist; e.sdT -= dt; if (e.sdT <= 0) { e.sdT = .8 + Math.random() * 1.2; e.sd = Math.random() < .5 ? 1 : -1; }
    e.fieldT -= dt;
    if (ok && e.fieldT <= 0) {
      const stop = e.k === 'grunt' ? 4 : e.k === 'drone' ? 3.2 : e.k === 'boss' ? 5 : 0;
      if (dist > stop) { mx = nx; my = ny; } else { mx = -ny * e.sd; my = nx * e.sd; spd *= .8; }
      if (e.k === 'drone' && dist <= stop + 1) { mx += -ny * e.sd; my += nx * e.sd; }
    } else {
      const c = Math.floor(e.y) * MW + Math.floor(e.x), cur = df[c]; let best = -1, bd = cur < 0 ? 1e9 : cur;
      for (let k = 0; k < 8; k++) { const ax = Math.floor(e.x) + [1, -1, 0, 0, 1, 1, -1, -1][k], ay = Math.floor(e.y) + [0, 0, 1, -1, 1, -1, 1, -1][k]; if (ax < 0 || ay < 0 || ax >= MW || ay >= MH) continue; const v = df[ay * MW + ax]; if (v >= 0 && v < bd) { bd = v; best = [ax, ay]; } }
      if (best !== -1) { const tx = best[0] + .5 - e.x, ty = best[1] + .5 - e.y, l = Math.hypot(tx, ty) || 1; mx = tx / l; my = ty / l; }
    }
    const l = Math.hypot(mx, my); if (l > 0) { mx /= l; my /= l; const moved = moveEnt(e, mx * spd * dt, my * spd * dt); if (ok && e.fieldT <= 0 && moved < spd * dt * .3 && dist > 1.5) e.fieldT = .8; }
  };
  const sepEnemies = () => {
    for (let i = 0; i < enemies.length; i++) { const a = enemies[i]; if (a.st === 'dead') continue; for (let j = i + 1; j < enemies.length; j++) { const b = enemies[j]; if (b.st === 'dead') continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r; if (d < m && d > .001) { const k = (m - d) * .5 / d; if (canStand(b.x + dx * k, b.y + dy * k, b.r)) { b.x += dx * k; b.y += dy * k; } if (canStand(a.x - dx * k, a.y - dy * k, a.r)) { a.x -= dx * k; a.y -= dy * k; } } } }
  };
  const updProjs = dt => {
    for (let i = projs.length - 1; i >= 0; i--) {
      const q = projs[i], sp = Math.hypot(q.vx, q.vy), n = Math.max(1, Math.ceil(sp * dt / .12)); let del = false;
      for (let s = 0; s < n && !del; s++) {
        q.x += q.vx * dt / n; q.y += q.vy * dt / n;
        if (solid(Math.floor(q.x), Math.floor(q.y))) { del = true; if (q.spr === 'rocket') explode(q.x - q.vx * .02, q.y - q.vy * .02, q.dmg, 2.4, true); else addFx(q.x, q.y, .5, .3, ['spark'], .15, true); break; }
        if (q.own === 'e') { if (Math.hypot(p.x - q.x, p.y - q.y) < .3) { hurtPlayer(q.dmg, q.x - q.vx, q.y - q.vy); del = true; } }
        else {
          for (const e of enemies) if (e.st !== 'dead' && Math.hypot(e.x - q.x, e.y - q.y) < e.r + .12) { del = true; break; }
          if (!del) for (const b of decor) if (b.t === 'o' && !b.dead && Math.hypot(b.x - q.x, b.y - q.y) < .3) { del = true; break; }
          if (del) explode(q.x, q.y, q.dmg, 2.4, true);
        }
      }
      if (del) projs.splice(i, 1);
    }
  };
  const updDecor = dt => {
    for (const b of decor) if (b.fuse >= 0 && !b.dead) { b.fuse -= dt; if (b.fuse <= 0) { b.dead = true; blk[Math.floor(b.y) * MW + Math.floor(b.x)] = 0; explode(b.x, b.y, 90, 2.6, true); } }
  };

  // ---------- doors / use ----------
  const hasKey = k => k === 'R' ? p.keys.x : k === 'U' ? p.keys.v : k === 'Y' ? p.keys.z : 1;
  const keyName = {R: 'RED', U: 'BLUE', Y: 'YELLOW'};
  const openDoor = (d, manual) => {
    if (d.k === 'S') { if (!d.want && manual) { d.want = true; secrets++; msg(G.t('Secret found!'), 2.5); G.beep(660, .08); G.later(() => G.beep(990, .1), 90); } return; }
    if (!hasKey(d.k)) { if (d.hint <= 0) { msg(G.t('Need {0} keycard', G.t(keyName[d.k])), 2); d.hint = 2; G.beep(110, .15); } return; }
    if (!d.want && d.open < 1) G.beep(220, .08);
    d.want = true; d.timer = 3;
  };
  const updDoors = dt => {
    for (const d of doors) {
      d.hint -= dt;
      const cxd = d.tx + .5, cyd = d.ty + .5, pd = Math.hypot(p.x - cxd, p.y - cyd);
      if (d.k !== 'S' && pd < 1.25 && state === 'play') openDoor(d, false);
      else if (d.k !== 'S') for (const e of enemies) if (e.st !== 'dead' && e.st !== 'idle' && d.k === 'D' && Math.hypot(e.x - cxd, e.y - cyd) < 1.1) { d.want = true; d.timer = 2; }
      if (d.want) { d.open = Math.min(1, d.open + dt * 2.2); if (d.k !== 'S') { d.timer -= dt; if (d.timer <= 0 && pd > 1.25 && !enemies.some(e => e.st !== 'dead' && Math.hypot(e.x - cxd, e.y - cyd) < 1.1)) d.want = false; } }
      else if (d.open > 0 && !(pd < .9)) d.open = Math.max(0, d.open - dt * 2.2);
      door[d.i] = d.open;
    }
  };
  const doUse = () => {
    if (state !== 'play') return;
    for (const dd of [.5, .9, 1.3]) {
      const tx = Math.floor(p.x + Math.cos(p.a) * dd), ty = Math.floor(p.y + Math.sin(p.a) * dd); if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return; const t = map[ty * MW + tx]; if (!t) continue;
      if (t === 10) { if (!bossAlive) endLevel(); else msg(G.t('Kill the Overlord first!'), 2.5); return; }
      if (isDoorTex[t - 1]) { const d = doors.find(q => q.tx === tx && q.ty === ty); if (d && d.open < .9) openDoor(d, true); return; }
      return;
    }
  };

  // ---------- flow ----------
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const showLevel = () => {
    state = 'menu';
    G.overlay(G.t('Level {0}: {1}', lv + 1, G.t(def.name)), G.t(def.intro) + ' ' + G.t('Drag right side to turn, left stick to move.'), [[G.t('Go!'), () => { state = 'play'; }]]);
  };
  const newGame = () => { try { localStorage.removeItem('fps:unlock'); } catch (e) {} loadLevel(0, false); showLevel(); };
  const title = () => {
    state = 'menu'; loadLevel(Math.min(loadSaved(), LEVELS.length - 1), false); const sv = loadSaved();
    const b = [[G.t('New game'), newGame]]; if (sv > 0) b.unshift([G.t('Continue – Level {0}', sv + 1), () => { loadLevel(sv, false); showLevel(); }]);
    G.overlay(G.t('🔫 Alien Blaster 3D'), G.t('Captain Ace Rivet vs. the Xenari invaders on sky-station Orion-7. Six decks, three keycards, one Overlord.'), b);
  };
  const retry = () => { loadLevel(lv, false); showLevel(); };
  const quit = () => { const bk = document.getElementById('back'); if (bk) bk.click(); else title(); };
  const die = () => {
    state = 'menu'; G.overlay(G.t('You died 💀'), G.t('Level {0}: {1} – {2}/{3} kills.', lv + 1, G.t(def.name), kills, totalKills), [[G.t('Retry level'), retry], [G.t('Quit'), quit]]);
  };
  function endLevel() {
    state = 'menu'; G.beep(660, .12); G.later(() => G.beep(880, .12), 120); G.later(() => G.beep(1100, .18), 240);
    const last = lv === LEVELS.length - 1, tm = Math.round(time), nb = G.best('fps:t' + lv, tm, true);
    if (!last) { lv++; save(); lv--; } else { try { localStorage.setItem('fps:unlock', '0'); } catch (e) {} }
    const stats = nb != null ? G.t('Kills {0}/{1} · Secrets {2}/{3} · Items {4}/{5} · Time {6} (par {7}, best {8})', kills, totalKills, secrets, totalSecrets, itemsGot, totalItems, fmt(time), fmt(def.par), fmt(nb)) : G.t('Kills {0}/{1} · Secrets {2}/{3} · Items {4}/{5} · Time {6} (par {7})', kills, totalKills, secrets, totalSecrets, itemsGot, totalItems, fmt(time), fmt(def.par));
    if (last) G.overlay(G.t('🏆 Station saved!'), G.t('The Overlord is dead and Orion-7 is yours. {0}', stats), [[G.t('Play again'), newGame], [G.t('Quit'), quit]]);
    else G.overlay(G.t('Level {0} complete!', lv + 1), stats, [[G.t('Next level'), () => { loadLevel(lv + 1, true); showLevel(); }], [G.t('Replay'), retry]]);
  }

  // ---------- pickups ----------
  const pickup = it => {
    const t = it.t; let ok = true, m = '';
    if (t === 'm') { if (p.hp >= 100) ok = false; else { p.hp = Math.min(100, p.hp + 25); m = G.t('Medkit +25'); } }
    else if (t === 'a') { if (p.ar >= 100) ok = false; else { p.ar = Math.min(100, p.ar + 50); m = G.t('Armor +50'); } }
    else if (t === 'i' || t === 'j' || t === 'q') { const k = t === 'i' ? 0 : t === 'j' ? 1 : 2; if (p.ammo[k] >= AMMO_MAX[k]) ok = false; else { p.ammo[k] = Math.min(AMMO_MAX[k], p.ammo[k] + [25, 8, 4][k]); m = G.t(['Bullets', 'Shells', 'Rockets'][k]); } }
    else if (t === '2' || t === '3' || t === '4') { const w = +t - 1, k = WP[w].ammo; p.has[w] = 1; p.ammo[k] = Math.min(AMMO_MAX[k], p.ammo[k] + [0, 8, 40, 5][w]); m = G.t(WP[w].n) + '!'; if (w > p.w) { pendingW = w; } }
    else { p.keys[t] = 1; m = G.t('{0} keycard!', G.t({x: 'RED', v: 'BLUE', z: 'YELLOW'}[t])); }
    if (!ok) return; it.got = true; if (!it.drop) itemsGot++; msg(m, 2); G.beep(880, .06); G.later(() => G.beep(1175, .06), 60);
  };

  // ---------- input ----------
  const rootKey = e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(k)) e.preventDefault(); if (e.type === 'keydown') { if (!K[k]) { if (k === ' ') fireEdge = .25; if (k === 'e') doUse(); if (k === 'q' || k === 'Tab') { e.preventDefault(); cycleW(); } if (k >= '1' && k <= '4') selectW(+k - 1); if (k === 'm') toggleMap(); } K[k] = 1; } else K[k] = 0; };
  addEventListener('keydown', rootKey); addEventListener('keyup', rootKey); G.onExit(() => { removeEventListener('keydown', rootKey); removeEventListener('keyup', rootKey); });
  const tilt = G.tilt(root, null, {range: 25});

  const btnCss = 'position:absolute;border-radius:50%;border:2px solid rgba(255,255,255,.55);color:#fff;font-weight:800;font-size:14px;touch-action:none;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.05;padding:0;cursor:pointer;';
  const mkBtn = (txt, css) => G.h('button', {style: btnCss + css}, txt);
  const pad = G.h('div', {style: 'position:absolute;inset:0;touch-action:none'});
  const jBase = G.h('div', {style: 'position:absolute;width:104px;height:104px;border-radius:50%;border:2px solid rgba(255,255,255,.4);background:rgba(255,255,255,.12);pointer-events:none;left:14px;bottom:14px'});
  const jKnob = G.h('div', {style: 'position:absolute;width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.45);border:2px solid rgba(255,255,255,.7);pointer-events:none;left:43px;bottom:43px'});
  const bFire = mkBtn(G.t('FIRE'), 'right:12px;bottom:14px;width:84px;height:84px;background:rgba(220,38,38,.55);font-size:17px'),
    bUse = mkBtn(G.t('USE'), 'right:106px;bottom:16px;width:62px;height:62px;background:rgba(14,165,233,.55)'),
    bSw = mkBtn(G.t('SWAP'), 'right:18px;bottom:112px;width:58px;height:58px;background:rgba(124,58,237,.55);font-size:12px'),
    bTilt = mkBtn(G.t('Tilt aim: off'), 'left:6px;top:36px;width:auto;height:26px;border-radius:13px;padding:0 10px;font-size:11px;background:rgba(15,23,42,.6)'),
    bMap = mkBtn(G.t('Map: on'), 'left:6px;top:66px;width:auto;height:26px;border-radius:13px;padding:0 10px;font-size:11px;background:rgba(15,23,42,.6)');
  wrap.append(pad, jBase, jKnob, bFire, bUse, bSw, bTilt, bMap);
  const toggleMap = () => { showMap = !showMap; bMap.textContent = showMap ? G.t('Map: on') : G.t('Map: off'); };
  bMap.addEventListener('click', toggleMap);
  bTilt.addEventListener('click', () => { tiltOn = !tiltOn; bTilt.textContent = tiltOn ? G.t('Tilt aim: on') : G.t('Tilt aim: off'); bTilt.style.background = tiltOn ? 'rgba(34,197,94,.7)' : 'rgba(15,23,42,.6)'; });
  const hold = (el, on, off) => { el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { el.setPointerCapture(e.pointerId); } catch (x) {} on(); }); ['pointerup', 'pointercancel'].forEach(n => el.addEventListener(n, e => { e.preventDefault(); off(); })); };
  let fireDown = false;
  hold(bFire, () => { fireDown = true; fireEdge = .25; }, () => { fireDown = false; });
  hold(bUse, doUse, () => {}); hold(bSw, cycleW, () => {});
  let jp = null, tp = null; const JR = 46;
  const setKnob = (kx, ky) => { jKnob.style.left = (jBase.offsetLeft + 52 - 23 + kx) + 'px'; jKnob.style.bottom = ''; jKnob.style.top = (jBase.offsetTop + 52 - 23 + ky) + 'px'; };
  const resetJoy = () => { jBase.style.left = '14px'; jBase.style.top = ''; jBase.style.bottom = '14px'; jKnob.style.left = '43px'; jKnob.style.top = ''; jKnob.style.bottom = '43px'; jx = jy = 0; };
  pad.addEventListener('pointerdown', e => {
    e.preventDefault(); const b = wrap.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; try { pad.setPointerCapture(e.pointerId); } catch (x2) {}
    if (x < b.width * .5) { if (jp) return; jp = {id: e.pointerId, ox: e.clientX, oy: e.clientY}; jBase.style.bottom = ''; jBase.style.left = (x - 52) + 'px'; jBase.style.top = (y - 52) + 'px'; setKnob(0, 0); }
    else if (!tp) tp = {id: e.pointerId, lx: e.clientX, t0: performance.now(), mv: 0};
  });
  pad.addEventListener('pointermove', e => {
    if (jp && e.pointerId === jp.id) { let dx = (e.clientX - jp.ox) / JR, dy = (e.clientY - jp.oy) / JR; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } jx = Math.abs(dx) < .12 ? 0 : dx; jy = Math.abs(dy) < .12 ? 0 : dy; setKnob(dx * JR, dy * JR); }
    else if (tp && e.pointerId === tp.id) { const d = e.clientX - tp.lx; tp.lx = e.clientX; tp.mv += Math.abs(d); dragTurn += d * (6.5 / cssW); }
  });
  const upPtr = e => {
    if (jp && e.pointerId === jp.id) { jp = null; resetJoy(); }
    if (tp && e.pointerId === tp.id) { if (performance.now() - tp.t0 < 220 && tp.mv < 8) fireEdge = .25; tp = null; }
  };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => pad.addEventListener(n, upPtr));

  // ---------- rendering ----------
  const render = () => {
    const dx = Math.cos(p.a), dy = Math.sin(p.a), plx = -dy * PL, ply = dx * PL, px = p.x, py = p.y, fl = SH[def.fl], ce = SH[def.ce];
    for (let x = 0; x < W; x++) {
      const cam = 2 * x / W - 1, rdx = dx + plx * cam, rdy = dy + ply * cam;
      let mx = px | 0, my = py | 0; const ddx = Math.abs(1 / (rdx || 1e-9)), ddy = Math.abs(1 / (rdy || 1e-9));
      let sx, sy, sdx, sdy;
      if (rdx < 0) { sx = -1; sdx = (px - mx) * ddx; } else { sx = 1; sdx = (mx + 1 - px) * ddx; }
      if (rdy < 0) { sy = -1; sdy = (py - my) * ddy; } else { sy = 1; sdy = (my + 1 - py) * ddy; }
      let side = 0, perp = 0, tx = 0, ti = -1;
      for (let g = 0; g < 80; g++) {
        if (sdx < sdy) { sdx += ddx; mx += sx; side = 0; } else { sdy += ddy; my += sy; side = 1; }
        if (mx < 0 || my < 0 || mx >= MW || my >= MH) break;
        const i = my * MW + mx, t = map[i]; if (!t) continue;
        perp = side === 0 ? sdx - ddx : sdy - ddy;
        let wx = side === 0 ? py + perp * rdy : px + perp * rdx; wx -= Math.floor(wx);
        if ((side === 0 && rdx > 0) || (side === 1 && rdy < 0)) wx = 1 - wx;
        if (isDoorTex[t - 1]) { wx -= door[i]; if (wx < 0) continue; }
        tx = (wx * 64) | 0; ti = t - 1; break;
      }
      if (ti < 0) { zb[x] = 1e9; for (let y = 0; y < H; y++) buf[y * W + x] = 0xff000000; continue; }
      if (perp < .05) perp = .05; zb[x] = perp;
      const lineH = FY / perp, top = HZ - lineH / 2; let y0 = Math.max(0, Math.ceil(top)), y1 = Math.min(H - 1, Math.floor(top + lineH));
      const lvl = Math.min(N - 1, ((perp * FOGK) | 0) + (side ? 2 : 0)), tex = SH[ti][lvl], ts = 64 / lineH; let tp0 = (y0 - top) * ts;
      for (let y = y0; y <= y1; y++) { buf[y * W + x] = tex[(tp0 & 63) * 64 + tx]; tp0 += ts; }
      for (let y = y1 + 1; y < H; y++) { const d = RD[y], fx0 = (px + rdx * d) * 64, fy0 = (py + rdy * d) * 64; buf[y * W + x] = fl[RL[y]][((fy0 & 63) << 6) | (fx0 & 63)]; }
      for (let y = y0 - 1; y >= 0; y--) { const d = RD[y], fx0 = (px + rdx * d) * 64, fy0 = (py + rdy * d) * 64; buf[y * W + x] = ce[RL[y]][((fy0 & 63) << 6) | (fx0 & 63)]; }
    }
    // sprites
    const list = [], det = -PL;
    const add = (x, y, name, sz, z0, full) => { const rx = x - px, ry = y - py, ty = rx * dx + ry * dy; if (ty < .2 || ty > 24) return; list.push({ty, tx: (dx * ry - dy * rx) / PL, name, sz, z0, full}); };
    for (const b of decor) if (!b.dead) add(b.x, b.y, b.t, SIZES[b.t][0], SIZES[b.t][1], b.t === 'l');
    for (const it of items) if (!it.got) add(it.x, it.y, it.t === '2' || it.t === '3' || it.t === '4' ? 'g' + it.t : it.t, SIZES[ITEM_SPR[it.t]][0], SIZES[ITEM_SPR[it.t]][1] + ('xvz'.includes(it.t) ? Math.sin(time * 3 + it.x) * .04 : 0), 'xvz'.includes(it.t));
    for (const e of enemies) {
      const s = SIZES[e.k]; let nm;
      if (e.st === 'dead') { if (e.k === 'drone') nm = 'drone_d3'; else { const k = e.dt < .12 ? 1 : e.dt < .3 ? 2 : 3; nm = e.k + '_d' + k; } }
      else if (e.st === 'pain') nm = e.k + '_pain'; else if (e.st === 'atk') nm = e.k + '_atk';
      else if (e.st === 'idle') nm = e.k + '_0';
      else if (e.k === 'sniper') nm = 'sniper_0'; else nm = e.k + (((e.anim * 4) | 0) % 2 ? '_w1' : (e.k === 'drone' ? '_0' : '_w0'));
      add(e.x, e.y, nm, e.st === 'dead' && e.k === 'drone' ? .5 : s[0], e.k === 'drone' && e.st !== 'dead' ? s[1] + Math.sin(e.anim * 3) * .05 : s[1], false);
    }
    for (const q of projs) add(q.x, q.y, q.spr, q.spr === 'rocket' ? .35 : .3, .35, true);
    for (const f of fx) { const k = Math.min(f.frames.length - 1, (f.t / f.dur * f.frames.length) | 0); add(f.x, f.y, f.frames[k], f.sz, f.z - f.sz / 2, f.full); }
    list.sort((a, b) => b.ty - a.ty);
    for (const s of list) {
      const tex = SP[s.name]; if (!tex) continue;
      const sh = FY * s.sz / s.ty, sw = sh, scx = W / 2 * (1 + s.tx / s.ty), left = scx - sw / 2, bottom = HZ + (.5 - s.z0) * FY / s.ty, top = bottom - sh;
      const xs = Math.max(0, Math.ceil(left)), xe = Math.min(W - 1, Math.floor(left + sw)), y0 = Math.max(0, Math.ceil(top)), y1 = Math.min(H - 1, Math.floor(bottom));
      if (xs > xe || y0 > y1) continue;
      const lv2 = Math.min(N - 1, (s.ty * FOGK) | 0), sc = FS[lv2], fr = FR[0][lv2], fg = FR[1][lv2], fb = FR[2][lv2], full = s.full, ys = 64 / sh, xsx = 64 / sw;
      for (let x = xs; x <= xe; x++) {
        if (s.ty >= zb[x]) continue; const tx = Math.min(63, ((x - left) * xsx) | 0); let tyy = (y0 - top) * ys;
        for (let y = y0; y <= y1; y++, tyy += ys) {
          const c = tex[(Math.min(63, tyy | 0) << 6) + tx]; if (c === 0) continue;
          buf[y * W + x] = full ? c : 0xff000000 | (((c >> 16 & 255) * sc >> 8) + fb << 16) | (((c >> 8 & 255) * sc >> 8) + fg << 8) | (((c & 255) * sc >> 8) + fr);
        }
      }
    }
    cx.putImageData(img, 0, 0);
  };

  const drawWeapon = () => {
    const spd = Math.min(1, pv), bx = Math.sin(bob) * 7 * spd, by = Math.abs(Math.cos(bob)) * 5 * spd + kick * 9 + wdrop * 80;
    cx.save(); cx.translate(W / 2 + bx, H + by + 6); cx.scale(1.15, 1.15);
    const w = p.w;
    if (w === 0) {
      P(cx, '#2f3b57', [[-26, 0], [26, 0], [16, -34], [-16, -34]]); R(cx, '#4a5a80', -26, -4, 52, 4);
      R(cx, '#23272f', -7, -72, 14, 38); R(cx, '#4b5260', -7, -72, 14, 5); R(cx, '#5b6475', -5, -70, 2, 34); R(cx, '#0b0d10', -5, -74, 10, 3); R(cx, '#111', -1, -77, 2, 4);
      E(cx, '#e0a878', 0, -36, 13, 10); E(cx, '#c98c5c', -10, -40, 4, 6); R(cx, '#23272f', -7, -50, 14, 6);
      if (flash > 0) orb(cx, 0, -82, 16, '#fffbd0', 'rgba(255,170,0,0)');
    } else if (w === 1) {
      P(cx, '#2f3b57', [[-30, 0], [30, 0], [18, -30], [-18, -30]]);
      R(cx, '#2c313b', -11, -98, 9, 70); R(cx, '#2c313b', 2, -98, 9, 70); R(cx, '#5d6676', -10, -98, 2, 70); R(cx, '#5d6676', 3, -98, 2, 70); R(cx, '#10131a', -11, -99, 22, 3); R(cx, '#1a1d24', -1, -98, 2, 70);
      R(cx, '#7a4e2b', -15, -58, 30, 16); R(cx, '#5a3a20', -15, -52, 30, 2); R(cx, '#5a3a20', -15, -47, 30, 2);
      E(cx, '#e0a878', 0, -46, 16, 9); R(cx, '#6b7280', -5, -30, 10, 6);
      if (flash > 0) orb(cx, 0, -106, 22, '#fffbd0', 'rgba(255,150,0,0)');
    } else if (w === 2) {
      P(cx, '#2f3b57', [[-30, 0], [30, 0], [18, -26], [-18, -26]]);
      R(cx, '#434b5a', -17, -62, 34, 36); R(cx, '#5b6577', -17, -62, 34, 4); R(cx, '#5d6b3a', 17, -54, 14, 22); R(cx, '#3d4a28', 17, -54, 14, 3);
      for (let i = 0; i < 3; i++) { const a = rot + i * 2.094, bxs = Math.sin(a) * 9, sh = Math.cos(a); R(cx, sh > 0 ? '#7a8394' : '#3c4350', bxs - 3.5, -104, 7, 44); R(cx, '#14171d', bxs - 3.5, -105, 7, 3); }
      R(cx, '#262b34', -13, -66, 26, 6); E(cx, '#e0a878', 0, -34, 15, 10); R(cx, '#d4a017', -4, -70, 8, 3);
      if (flash > 0) orb(cx, 0, -112, 20, '#fffbd0', 'rgba(255,150,0,0)');
    } else {
      P(cx, '#2f3b57', [[-30, 0], [30, 0], [18, -26], [-18, -26]]);
      R(cx, '#46604a', -17, -96, 34, 68); R(cx, '#5f7d63', -17, -96, 5, 68); R(cx, '#2f4332', 11, -96, 6, 68); R(cx, '#d1b04a', -17, -74, 34, 5); R(cx, '#2d3a2f', -21, -104, 42, 10); R(cx, '#10151a', -12, -106, 24, 4);
      P(cx, '#b8bfca', [[-9, -105], [9, -105], [0, -122]]); R(cx, '#d02020', -9, -108, 18, 3); R(cx, '#2c313b', 13, -112, 3, 16); E(cx, '#e0a878', 0, -36, 15, 10); R(cx, '#2f4332', -6, -52, 12, 12);
      if (flash > 0) orb(cx, 0, -126, 24, '#fff0a0', 'rgba(255,90,0,0)');
    }
    cx.restore();
  };
  const hudText = (s, x, y, c, al) => { cx.textAlign = al || 'left'; cx.fillStyle = '#000'; cx.fillText(s, x + 1, y + 1); cx.fillStyle = c || '#fff'; cx.fillText(s, x, y); };
  const drawHud = () => {
    if (flash > 0) R(cx, 'rgba(255,200,90,.1)', 0, 0, W, H);
    if (hurtF > 0) { R(cx, `rgba(255,0,0,${Math.min(.55, hurtF)})`, 0, 0, W, H); }
    for (const h of hits) { const rel = h.ang - p.a, sx = W / 2 + Math.sin(rel) * W * .42, sy = HZ - Math.cos(rel) * H * .42; cx.save(); cx.translate(sx, sy); cx.rotate(rel); cx.fillStyle = `rgba(255,30,30,${Math.min(.9, h.t)})`; cx.fillRect(-12, -2, 24, 4); cx.fillRect(-7, -6, 14, 3); cx.restore(); }
    // crosshair
    cx.fillStyle = aimOn ? '#ff4040' : 'rgba(255,255,255,.85)'; cx.fillRect(W / 2 - 1, HZ - 6, 2, 4); cx.fillRect(W / 2 - 1, HZ + 2, 2, 4); cx.fillRect(W / 2 - 6, HZ - 1, 4, 2); cx.fillRect(W / 2 + 2, HZ - 1, 4, 2);
    R(cx, 'rgba(8,12,20,.72)', 0, 0, W, 15); cx.font = 'bold 9px monospace'; cx.textBaseline = 'top';
    hudText(G.t('HP {0}', p.hp), 3, 3, p.hp < 30 ? '#ff6b6b' : '#7CFC8C'); hudText(G.t('AR {0}', p.ar), 44, 3, '#7dc4ff');
    const w = WP[p.w]; hudText(G.t('{0} {1}', G.t(w.n), p.ammo[w.ammo]), 86, 3, '#ffe27a');
    [['x', '#ef4444'], ['v', '#3b82f6'], ['z', '#facc15']].forEach(([k, c], i) => { R(cx, p.keys[k] ? c : 'rgba(255,255,255,.18)', 184 + i * 11, 3, 8, 9); });
    hudText(G.t('L{0}', lv + 1), W - 4, 3, '#fff', 'right');
    hudText(G.t('K {0}/{1}  {2}', kills, totalKills, fmt(time)), 3, 17, 'rgba(255,255,255,.75)');
    if (msgT > 0) hudText(msgS, W / 2, H * .3, '#fff', 'center');
    if (showMap && state !== 'menu') {
      const S = 3, R0 = 10, x0 = W - (R0 * 2 + 1) * S - 3, y0 = 18, pxc = Math.floor(p.x), pyc = Math.floor(p.y);
      R(cx, 'rgba(0,0,0,.45)', x0 - 1, y0 - 1, (R0 * 2 + 1) * S + 2, (R0 * 2 + 1) * S + 2);
      for (let j = -R0; j <= R0; j++) for (let i = -R0; i <= R0; i++) {
        const tx = pxc + i, ty = pyc + j; if (tx < 0 || ty < 0 || tx >= MW || ty >= MH || !seen[ty * MW + tx]) continue; const t = map[ty * MW + tx];
        const c = !t ? 'rgba(120,130,150,.55)' : isDoorTex[t - 1] ? ['', '', '', '', '', '#d6d6d6', '#ef4444', '#3b82f6', '#facc15', '', '#6b7280'][t - 1 + 0] || '#aaa' : t === 10 ? '#22c55e' : '#e2e8f0';
        R(cx, c, x0 + (i + R0) * S, y0 + (j + R0) * S, S, S);
      }
      for (const e of enemies) if (e.st !== 'dead' && e.st !== 'idle' && Math.abs(e.x - p.x) < R0 && Math.abs(e.y - p.y) < R0 && seen[Math.floor(e.y) * MW + Math.floor(e.x)]) R(cx, '#ff3b3b', x0 + (e.x - p.x + R0 + .5) * S - 1, y0 + (e.y - p.y + R0 + .5) * S - 1, 2, 2);
      const mx = x0 + (R0 + .5) * S, my = y0 + (R0 + .5) * S; cx.strokeStyle = '#4ade80'; cx.beginPath(); cx.moveTo(mx, my); cx.lineTo(mx + Math.cos(p.a) * 5, my + Math.sin(p.a) * 5); cx.stroke(); R(cx, '#4ade80', mx - 1, my - 1, 2, 2);
    }
    if (state === 'dying') R(cx, `rgba(120,0,0,${Math.min(.75, deathT)})`, 0, 0, W, H);
  };
  let aimOn = false;

  // ---------- main loop ----------
  const update = dt => {
    if (noiseT > 0) noiseT -= dt; kick = Math.max(0, kick - dt * 5); flash = Math.max(0, flash - dt); hurtF = Math.max(0, hurtF - dt * 1.4); shake = Math.max(0, shake - dt * 1.5); msgT -= dt; rot += dt * (fireHeld ? 25 : 0);
    for (const h of hits) h.t -= dt * 1.2; hits = hits.filter(h => h.t > 0);
    if (state === 'dying') { deathT += dt; if (deathT > 1.1) die(); }
    if (state === 'play' || state === 'dying') {
      tilt.update();
      if (state === 'play') {
        time += dt;
        let turn = ((K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0)) * 2.3;
        if (tiltOn) { const t = tilt.tx || 0, v = (Math.abs(t) - .12) / .88; if (v > 0) turn += Math.sign(t) * Math.pow(Math.min(1, v), 1.3) * 3.2; }
        p.a += turn * dt + dragTurn; dragTurn = 0;
        let fw = -jy + ((K.w || K.ArrowUp) ? 1 : 0) - ((K.s || K.ArrowDown) ? 1 : 0), sd = jx + (K.d ? 1 : 0) - (K.a ? 1 : 0); const l = Math.hypot(fw, sd); if (l > 1) { fw /= l; sd /= l; }
        const mvx = (Math.cos(p.a) * fw * 3.1 - Math.sin(p.a) * sd * 2.7) * dt, mvy = (Math.sin(p.a) * fw * 3.1 + Math.cos(p.a) * sd * 2.7) * dt, ox = p.x, oy = p.y, r = .24;
        const free = (x, y) => canStand(x, y, r) && !enemies.some(e => e.st !== 'dead' && Math.hypot(e.x - x, e.y - y) < e.r + r);
        if (free(p.x + mvx, p.y)) p.x += mvx; if (free(p.x, p.y + mvy)) p.y += mvy;
        pv = Math.hypot(p.x - ox, p.y - oy) / dt / 3.1 || 0; if (pv > .05) bob += dt * 9 * Math.max(.4, pv);
        // fire
        fireHeld = (fireDown || K[' ']) ? 1 : 0; wcd -= dt; fireEdge = Math.max(0, fireEdge - dt);
        if (pendingW != null) { wdrop += dt * 7; if (wdrop >= 1) { p.w = pendingW; pendingW = null; } } else if (wdrop > 0) wdrop = Math.max(0, wdrop - dt * 7);
        if (fireHeld && WP[p.w].auto) fire(); else if ((fireHeld || fireEdge > 0) && fireEdge > 0 && fire()) fireEdge = 0;
        for (const it of items) if (!it.got && Math.hypot(it.x - p.x, it.y - p.y) < .55) pickup(it);
        const sx = Math.floor(p.x), sy = Math.floor(p.y); for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const tx = sx + i, ty = sy + j; if (tx >= 0 && ty >= 0 && tx < MW && ty < MH && i * i + j * j <= 36) seen[ty * MW + tx] = 1; }
        const ray = rayWall(p.x, p.y, Math.cos(p.a), Math.sin(p.a), 40); aimOn = false; for (const e of enemies) if (e.st !== 'dead') { const rx = e.x - p.x, ry = e.y - p.y, t = rx * Math.cos(p.a) + ry * Math.sin(p.a); if (t > 0 && t < ray && Math.abs(rx * Math.sin(p.a) - ry * Math.cos(p.a)) < e.r + .08) { aimOn = true; break; } }
      }
      dfT -= dt; if (dfT <= 0 || Math.floor(p.y) * MW + Math.floor(p.x) !== dfCell) computeField();
      updDoors(dt); for (const e of enemies) updEnemy(e, dt); sepEnemies(); updProjs(dt); updDecor(dt);
    } else { updDoors(0); }
    for (let i = fx.length - 1; i >= 0; i--) { fx[i].t += dt; if (fx[i].t >= fx[i].dur) fx.splice(i, 1); }
  };
  G.loop(dt => {
    if (gone || !def) return;
    update(dt);
    if (shake > 0) { const s = shake * 3; cv.style.transform = `translate(${(Math.random() - .5) * s}px,${(Math.random() - .5) * s}px)`; } else if (cv.style.transform) cv.style.transform = '';
    render(); if (state !== 'dying') drawWeapon(); drawHud();
  });
  title();
}});
})();
