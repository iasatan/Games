(() => {
G.tr({
  'Tower Defense':'Toronyvédelem','Survive endless waves':'Éld túl a végtelen hullámokat',
  'Arrow':'Íj','Cannon':'Ágyú','Frost':'Fagy','Laser':'Lézer','Beacon':'Jeladó','Gold Mine':'Aranybánya',
  'Sniper':'Mesterlövész','Rapid':'Gyorstüzelő','Mortar':'Mozsár','Cluster':'Kazetta','Freeze':'Fagyasztó','Shatter':'Törő','Prism':'Prizma','Focus':'Fókusz',
  'Long range, crits, sees 👻':'Nagy hatótáv, kritikus találat, látja a 👻-t','Fast, hits 2 targets':'Gyors, 2 célpontot talál',
  'Huge splash, long range':'Óriási robbanás, nagy hatótáv','Drops 4 extra bomblets':'4 extra kisbombát szór',
  'Chance to freeze solid':'Esély a teljes befagyasztásra','Slowed enemies take +30% damage':'A lassított ellenfelek +30% sebzést kapnak',
  'Beam chains to 2 more enemies':'A sugár 2 további ellenfélre ugrik','Damage ramps up to 3× on one target':'A sebzés egy célponton 3×-osra nő',
  'Serpentine':'Kígyó','Spiral':'Spirál','Twin Gates':'Ikerkapuk','Easy':'Könnyű','Normal':'Normál','Hard':'Nehéz',
  'Map':'Pálya','Difficulty':'Nehézség','▶ Start':'▶ Indítás','Choose a map and difficulty':'Válassz pályát és nehézséget',
  '❤️{0}  💰{1}  enemy HP ×{2}  ·  best {3}':'❤️{0}  💰{1}  ellenfél életerő ×{2}  ·  rekord {3}',
  'Wave {0}  ❤️{1}  💰{2}  ⭐{3}':'{0}. hullám  ❤️{1}  💰{2}  ⭐{3}','Next: {0}':'Következő: {0}','Boss!':'Főellenség!',
  'First':'Első','Last':'Utolsó','Strong':'Legerősebb','Close':'Legközelebbi',
  '{0} Lv{1} · dmg {2}{3} · range {4}':'{0} Sz.{1} · sebz. {2}{3} · hatótáv {4}',
  '{0} Lv{1} · +{2}% dmg nearby · reveals 👻 · range {3}':'{0} Sz.{1} · +{2}% sebzés a közelben · felfedi a 👻-t · hatótáv {3}',
  '{0} Lv{1} · +{2}💰 per wave':'{0} Sz.{1} · +{2}💰 hullámonként',
  '{0} dmg dealt · {1} kills':'{0} sebzés · {1} ölés','Level 3: choose a branch':'3. szint: válassz irányt',
  'Maxed':'Maximum','Sell +{0}':'Eladás +{0}','Sell':'Eladás','⬆ Upgrade':'⬆ Fejlesztés',
  'Choose specialization for level {0}':'Válassz specializációt a(z) {0}. szinthez',
  'Choose specialization':'Válassz specializációt',
  'Prospector':'Aranyásó','Medic':'Szanitéc',
  'Earns gold each wave':'Aranyat termel hullámonként','Restores lives each wave':'Életet ad hullámonként',
  '{0} Lv{1} · +{2}❤️ per wave':'{0} Sz.{1} · +{2}❤️ hullámonként',
  'Infantry':'Gyalogos','Archer':'Íjász','Air fighter':'Légi harcos',
  'Deploy fighters from your base. Survivors at the enemy base wait for the next wave.':'Küldj harcosokat a saját támaszpontodról. Az ellenséges támaszpontot elérő túlélők a következő hullámra várnak.',
  'Waiting: {0}':'Várakozik: {0}',
  '{0} {1}: tap an empty tile to build. Tap a tower to upgrade/sell.':'{0} {1}: koppints egy üres mezőre az építéshez. Koppints egy toronyra a fejlesztéshez/eladáshoz.',
  'Game over':'Vége a játéknak','Wave in progress…':'Hullám folyamatban…','▶ Start wave {0}':'▶ {0}. hullám indul',
  '⏩ Wave {0} early +{1}💰':'⏩ {0}. hullám korán +{1}💰','Auto':'Auto',
  'Overrun 💥':'Elárasztottak 💥','You fell on wave {0}. Score {1} (best {2})':'A(z) {0}. hullámban elbuktál. Pontszám: {1} (rekord: {2})',
  'Kills {0} · Leaks {1}':'Ölés {0} · Átjutott {1}','MVP: {0} ({1} dmg)':'Legjobb: {0} ({1} sebzés)',
  'Play again':'Újra','Change map':'Pályaváltás','Not enough gold!':'Nincs elég arany!',
  'Wave {0} cleared! +{1}💰':'{0}. hullám teljesítve! +{1}💰','Wave {0} called early! +{1}💰':'{0}. hullám korán hívva! +{1}💰',
  '🔓 {0} unlocked!':'🔓 {0} feloldva!','Reach wave {0} to unlock':'Érd el a(z) {0}. hullámot a feloldáshoz','W{0}':'{0}.h',
  'Tower Defense description':'Towers: 🏹 Arrow splits to 🎯 Sniper (crits, detects stealth) or 🔱 Rapid (hits 2). 💣 Cannon splits to 🌋 Mortar (splash) or 🎆 Cluster (bomblets). ❄️ Frost splits to 🧊 Freeze (stuns) or 💠 Shatter (brittle). ⚡ Laser splits to 🔮 Prism (chains) or 🔆 Focus (ramps). Support: 📡 Beacon (aura), ⛏️ Gold Mine (income). Enemies: 👾 Grunt, 🐇 Fast, 🛡️ Tank, 🦇 Flyer (flies), 🪨 Armor (armored), 🧪 Healer (heals), 🥚 Splitter (splits into 🐣 Minis), 👻 Stealth (hidden), 👹 Boss (3 lives, abilities).'
});

const COLS = 9, ROWS = 10, TAU = Math.PI * 2;

// Waypoints are tile coordinates; every path of a map ends at the same exit.
const MAPS = {
  serp: {n:'Serpentine', e:'🐍', paths:[[[0,1],[7,1],[7,3],[1,3],[1,5],[7,5],[7,7],[1,7],[1,9],[8,9]]]},
  spiral: {n:'Spiral', e:'🌀', paths:[[[0,0],[8,0],[8,9],[0,9],[0,2],[6,2],[6,7],[2,7],[2,4],[4,4]]]},
  twin: {n:'Twin Gates', e:'⛩️', paths:[
    [[0,0],[3,0],[3,3],[0,3],[0,6],[4,6],[4,9]],
    [[8,0],[5,0],[5,3],[8,3],[8,6],[4,6],[4,9]]]}
};

const DIFF = {
  easy: {n:'Easy', e:'🙂', hp:.75, gold:220, lives:30, sc:.75},
  normal: {n:'Normal', e:'😐', hp:1, gold:160, lives:20, sc:1},
  hard: {n:'Hard', e:'😈', hp:1.35, gold:130, lives:10, sc:1.5}
};

// Branch values multiply (dmg, rate, splash) or add tiles (rng) to the base stats.
const TW = {
  arrow: {n:'Arrow', e:'🏹', cost:50, dmg:9, rng:2.7, rate:.55, col:'#fde047', air:1, br:{
    sniper: {n:'Sniper', e:'🎯', d:'Long range, crits, sees 👻', dmg:2.2, rng:2, rate:1.5, crit:.2, detect:1},
    rapid: {n:'Rapid', e:'🔱', d:'Fast, hits 2 targets', dmg:.8, rate:.5, multi:2}}},
  cannon: {n:'Cannon', e:'💣', cost:110, dmg:26, rng:2.4, rate:1.5, splash:1.25, col:'#fb923c', br:{
    mortar: {n:'Mortar', e:'🌋', d:'Huge splash, long range', dmg:1.2, rng:1, rate:1.3, splash:1.6},
    cluster: {n:'Cluster', e:'🎆', d:'Drops 4 extra bomblets', cluster:4}}},
  frost: {n:'Frost', e:'❄️', cost:80, dmg:3, rng:2.3, rate:.7, slow:.5, col:'#7dd3fc', br:{
    freeze: {n:'Freeze', e:'🧊', d:'Chance to freeze solid', dmg:1.5, stun:.2},
    shatter: {n:'Shatter', e:'💠', d:'Slowed enemies take +30% damage', brittle:.3}}},
  laser: {n:'Laser', e:'⚡', cost:170, dmg:28, rng:3, rate:0, beam:1, col:'#f472b6', air:1, br:{
    prism: {n:'Prism', e:'🔮', d:'Beam chains to 2 more enemies', chain:2},
    focus: {n:'Focus', e:'🔆', d:'Damage ramps up to 3× on one target', focus:1}}},
  beacon: {n:'Beacon', e:'📡', cost:120, rng:1.6, col:'#a78bfa', support:1, unlock:8},
  mine: {n:'Gold Mine', e:'⛏️', cost:100, col:'#facc15', income:1, unlock:12, br:{
    prospector: {n:'Prospector', e:'💰', d:'Earns gold each wave'},
    medic: {n:'Medic', e:'❤️', d:'Restores lives each wave'}}}
};

const ALLY = {
  infantry: {n:'Infantry', e:'⚔️', cost:35, hp:90, dmg:14, sp:48, range:.65, rate:.8},
  archer: {n:'Archer', e:'🏹', cost:55, hp:55, dmg:12, sp:45, range:1.6, rate:.9, air:1},
  fighter: {n:'Air fighter', e:'🛩️', cost:80, hp:70, dmg:18, sp:65, range:1, rate:.7, air:1, fly:1}
};
const SPEEDS = [1, 2, 3, 10];

const EN = {
  grunt: {e:'👾', hp:24, sp:48, g:4, col:'#4ade80'},
  fast: {e:'🐇', hp:15, sp:92, g:5, col:'#fbbf24'},
  tank: {e:'🛡️', hp:130, sp:30, g:13, col:'#94a3b8', sz:.6},
  flyer: {e:'🦇', hp:18, sp:62, g:6, col:'#c084fc', fly:1},
  armor: {e:'🪨', hp:60, sp:36, g:9, col:'#a8a29e', sz:.6, armor:4},
  healer: {e:'🧪', hp:45, sp:44, g:10, col:'#34d399', heal:.05},
  splitter: {e:'🥚', hp:50, sp:40, g:6, col:'#fef3c7', split:'mini'},
  mini: {e:'🐣', hp:14, sp:70, g:2, col:'#fde68a', sz:.4},
  stealth: {e:'👻', hp:30, sp:58, g:8, col:'#e2e8f0', stealth:1},
  boss: {e:'👹', hp:900, sp:26, g:300, col:'#f87171', sz:.8, boss:1}
};

const MODES = ['first','last','strong','close'], MODE_N = {first:'First', last:'Last', strong:'Strong', close:'Close'};
const BOSS_AB = ['summon','shield','disable'];

const waveList = (w, hpMul) => {
  const q = [], hpm = (1 + .32 * (w - 1) + .045 * (w - 1) * (w - 1)) * hpMul;
  const add = (t, n, gap) => { for (let i = 0; i < n; i++) q.push({t, gap, m:hpm}); };
  add('grunt', 5 + w, Math.max(.45, 1 - w * .03));
  if (w >= 3 && w % 2) add('fast', Math.ceil(w / 2), .5);
  if (w >= 5) add('tank', Math.floor(w / 4) + (w % 5 === 0 ? 1 : 0), 1.6);
  if (w >= 6 && w % 3 === 0) add('flyer', 3 + Math.floor(w / 3), .6);
  if (w >= 7 && w % 2) add('armor', Math.floor(w / 3), 1.2);
  if (w >= 9 && w % 4 === 1) add('healer', 1 + Math.floor(w / 9), 2);
  if (w >= 11 && w % 2 === 0) add('splitter', Math.floor(w / 3), 1);
  if (w >= 14 && w % 3 === 2) add('stealth', Math.floor(w / 2), .7);
  if (w % 5 === 0 && w >= 10) q.push({t:'boss', gap:2, m:hpm * .25});
  if (w >= 8 && w % 2 === 0) add('fast', w, .35);
  return q;
};

const fmt = n => n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(Math.round(n));

G.register({id:'towerdef', name:'Tower Defense', icon:'🏰', mp:false, desc:G.t('Tower Defense description'), start(root, savedState) {
  const W = Math.min(360, innerWidth - 24), C = Math.floor(W / COLS), CW = C * COLS, CH = C * ROWS;
  const say = G.status(root), [cv, x] = G.canvas(root, CW, CH);
  const saved = savedState?.cellSize ? savedState : null;
  let {towers = [], enemies = [], allies = [], shots = [], queue = [], spawnT = 0, wave = 0, gold = 160, lives = 20, score = 0, spd = 1, running = false,
    map = 'serp', diff = 'normal', paid = null, auto = false, stats = null, spawnN = 0, allyN = 0} = saved || {};
  if (!MAPS[map]) map = 'serp';
  if (!DIFF[diff]) diff = 'normal';
  if (!SPEEDS.includes(spd)) spd = 1;
  // `paid` is the last wave whose end-of-wave reward was granted (older saves lack it).
  if (paid == null) paid = running ? wave - 1 : wave;
  stats = stats || {kills:0, leaks:0, dmg:{}};
  let phase = saved ? 'play' : 'setup', fx = [], texts = [], born = [], sel = null, pick = 'arrow', blink = 0, over = lives <= 0,
    paused = false, hover = null, shake = 0, note = '', noteT = 0, autoT = 0, ui = 1, uiT = 0, rec = G.best('towerdef_wave') || 0;
  if (saved && saved.cellSize !== C) {
    const scale = C / saved.cellSize;
    for (const entity of new Set([...towers, ...enemies, ...allies, ...shots, ...towers.map(t => t.tg), ...shots.map(s => s.tg)])) {
      if (!entity) continue;
      entity.x *= scale; entity.y *= scale;
      if (entity.s != null) entity.s *= scale;
      if (entity.tx != null) { entity.tx *= scale; entity.ty *= scale; }
      if (entity.splash) entity.splash *= scale;
      if (entity.d0) entity.d0 *= scale;
    }
  }

  // ---- geometry ----
  let paths, flights, isPath;
  const mkRoute = wp => {
    const pts = wp.map(([a, b]) => [(a + .5) * C, (b + .5) * C]), seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) { seg.push(total); total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); }
    return {pts, seg, total};
  };
  const geo = id => {
    const wps = MAPS[id].paths;
    paths = wps.map(mkRoute);
    flights = wps.map(wp => mkRoute([wp[0], wp[wp.length - 1]]));
    isPath = new Set();
    for (const wp of wps) for (let i = 1; i < wp.length; i++) {
      let [a, b] = wp[i - 1]; const [c, d] = wp[i];
      for (;;) { isPath.add(a + ',' + b); if (a === c && b === d) break; a += Math.sign(c - a); b += Math.sign(d - b); }
    }
  };
  geo(map);
  const at = ({pts, seg, total}, s) => {
    let i = seg.length - 1;
    while (i > 0 && seg[i] > s) i--;
    const l = (i + 1 < seg.length ? seg[i + 1] : total) - seg[i], f = Math.min(1, (s - seg[i]) / l);
    return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
  };
  const route = e => (EN[e.t].fly ? flights : paths)[e.p || 0] || paths[0];
  const allyRoute = a => (ALLY[a.t].fly ? flights : paths)[a.p || 0] || paths[0];
  const progress = e => e.s / route(e).total;
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);

  // ---- rules ----
  const D = () => DIFF[diff];
  const unlocked = k => !TW[k].unlock || rec >= TW[k].unlock;
  const bestKey = () => map === 'serp' && diff === 'normal' ? 'towerdef' : `towerdef_${map}_${diff}`;
  const upCost = t => Math.round(TW[t.k].cost * .8 * t.lv);
  const worth = t => { let v = TW[t.k].cost; for (let i = 1; i < t.lv; i++) v += Math.round(TW[t.k].cost * .8 * i); return v; };
  const needBranch = t => !!TW[t.k].br && ((!t.br && t.lv >= 2) || (t.lv < 30 && (t.lv + 1) % 5 === 0));
  const branchCost = t => !t.br && t.lv >= 3 ? 0 : upCost(t);
  const branch = t => t.br && TW[t.k].br ? TW[t.k].br[t.br] : null;
  const label = t => { const b = TW[t.k], r = branch(t); return r ? `${r.e} ${G.t(r.n)}` : `${b.e} ${G.t(b.n)}`; };
  const buff = t => {
    let d = 0, r = 0;
    for (const o of towers) if (o.k === 'beacon' && o !== t && !(o.off > 0)) {
      const s = stat(o);
      if (dist(o, t) <= s.rng) { d = Math.max(d, s.dmg); r = Math.max(r, s.rb); }
    }
    return {d, r};
  };
  const stat = t => {
    const b = TW[t.k], lv = t.lv, m = 1 + .55 * (lv - 1), br = branch(t) || {};
    if (b.support) return {rng:(b.rng + .25 * (lv - 1)) * C, dmg:.15 + .05 * (lv - 1), rb:.1 * lv * C, detect:1};
    if (b.income) return br === TW.mine.br.medic ? {income:0, healing:1 + Math.floor(lv / 5)} : {income:5 + 15 * lv, healing:0};
    const bf = buff(t);
    return {
      dmg:b.dmg * m * (br.dmg || 1) * (1 + bf.d), rng:(b.rng + .25 * (lv - 1) + (br.rng || 0)) * C + bf.r,
      rate:b.rate * Math.max(.2, 1 - .1 * (lv - 1)) * (br.rate || 1),
      splash:b.splash && b.splash * C * (1 + .12 * (lv - 1)) * (br.splash || 1),
      slow:b.slow && Math.min(.8, b.slow + .1 * (lv - 1)),
      crit:br.crit || 0, multi:br.multi || 1, cluster:br.cluster || 0, stun:br.stun || 0, brittle:br.brittle || 0,
      chain:br.chain || 0, focus:br.focus || 0, detect:br.detect || 0, air:b.air || 0, buffed:bf.d > 0
    };
  };
  const targets = (t, s) => {
    const key = {first:progress, last:e => -progress(e), strong:e => e.hp, close:e => -dist(e, t)}[t.mode || 'first'];
    let c = enemies.filter(e => e.hp > 0 && e.vis !== false && (s.air || !EN[e.t].fly) && dist(e, t) <= s.rng);
    // Frost prefers enemies that are not slowed yet, and only falls back to slowed ones.
    if (TW[t.k].slow) { const fresh = c.filter(e => !(e.slow > 0)); if (fresh.length) c = fresh; }
    return c.sort((p, q) => key(q) - key(p)).slice(0, s.multi || 1);
  };
  const mkTower = (k, a, b) => ({k, a, b, x:(a + .5) * C, y:(b + .5) * C, lv:1, cd:0, tg:null, mode:'first', dmg:0, kills:0});
  const mkAlly = (t, p = 0) => {
    const d = ALLY[t], a = {t, p, s:0, x:0, y:0, hp:d.hp, mhp:d.hp, cd:0, waiting:false};
    [a.x, a.y] = at(allyRoute(a), allyRoute(a).total);
    return a;
  };
  const mkEnemy = (t, p, s, m) => {
    const d = EN[t];
    const e = {t, p, s:Math.max(0, s), x:0, y:0, hp:d.hp * m, mhp:d.hp * m, m, sp:d.sp, g:Math.round(d.g * (1 + wave * .03)),
      slow:0, sf:0, stun:0, brit:0, bf:0, ar:d.armor ? d.armor * (1 + .1 * (wave - 1)) : 0};
    [e.x, e.y] = at(route(e), e.s);
    if (d.boss) { const i = Math.max(0, Math.floor(wave / 5) - 2); e.ab = wave >= 40 ? BOSS_AB.slice() : [BOSS_AB[i % 3]]; e.shield = 0; e.shN = 0; }
    return e;
  };
  const text = (px, py, s, c) => { if (texts.length < 40) texts.push({x:px, y:py, s, c:c || '#fff', l:.9}); };
  const say2 = (s, t) => { note = s; noteT = t || 3; ui = 1; };
  const kill = (e, t) => {
    const en = EN[e.t];
    gold += e.g; score += Math.round(e.g * 2 * D().sc); stats.kills++;
    if (t) t.kills = (t.kills || 0) + 1;
    fx.push({x:e.x, y:e.y, r:0, l:.3, c:en.col});
    text(e.x, e.y - C * .3, '+' + e.g + '💰', '#fde047');
    if (en.split) for (let i = 0; i < 2; i++) born.push(mkEnemy(en.split, e.p || 0, e.s - i * C * .3, e.m || e.mhp / en.hp));
    ui = 1;
  };
  const hurt = (e, d, t, pierce) => {
    if (e.hp <= 0 || e.shield > 0) return 0;
    const en = EN[e.t];
    if (e.brit > 0) d *= 1 + e.bf;
    if (en.armor && !pierce) d = Math.max(d * .2, d - (e.ar || en.armor));
    const dealt = Math.min(e.hp, d);
    e.hp -= d;
    if (t) { t.dmg = (t.dmg || 0) + dealt; stats.dmg[t.k] = (stats.dmg[t.k] || 0) + dealt; }
    if (e.hp <= 0) kill(e, t);
    return dealt;
  };
  const boom = (px, py, r, dmg, src, big) => {
    fx.push({x:px, y:py, r, l:.3, c:'#fb923c', ring:1});
    let total = 0;
    for (const e of enemies) if (!EN[e.t].fly && Math.hypot(e.x - px, e.y - py) <= r) total += hurt(e, dmg, src);
    if (big && total >= 1) text(px, py, fmt(total), '#fdba74');
  };
  const bossAct = (e, dt) => {
    const ab = e.ab || [];
    if (ab.includes('shield') && e.shN < 2 && e.hp < e.mhp * (e.shN ? .33 : .66)) { e.shN++; e.shield = 2.5; text(e.x, e.y - C * .5, '🛡️'); }
    if (ab.includes('summon')) {
      e.sT = (e.sT ?? 4) - dt;
      if (e.sT <= 0) { e.sT = 5; for (let i = 1; i <= 2; i++) born.push(mkEnemy('grunt', e.p || 0, e.s - i * C * .4, (e.m || 1) * 2)); text(e.x, e.y - C * .5, '📣'); }
    }
    if (ab.includes('disable')) {
      e.dT = (e.dT ?? 5) - dt;
      if (e.dT <= 0) {
        e.dT = 6;
        let best = null, bd = 3 * C;
        for (const t of towers) if (!(t.off > 0) && dist(t, e) <= bd) { best = t; bd = dist(t, e); }
        if (best) { best.off = 3; fx.push({x:best.x, y:best.y, r:C * .6, l:.3, c:'#a855f7', ring:1}); text(best.x, best.y - C * .4, '⛔', '#f87171'); }
      }
    }
  };
  const payWave = early => {
    const bonus = 15 + wave * 2, interest = Math.min(30, Math.floor(gold * .05)), eb = early ? 10 + wave : 0;
    const mines = towers.reduce((a, t) => a + (TW[t.k].income ? stat(t).income : 0), 0);
    const healing = towers.reduce((a, t) => a + (TW[t.k].income ? stat(t).healing : 0), 0);
    const total = bonus + interest + mines + eb;
    gold += total; lives += healing; score += Math.round(wave * 25 * D().sc); paid = wave;
    for (const t of towers) if (TW[t.k].income) {
      const s = stat(t);
      text(t.x, t.y - C * .4, s.healing ? '+' + s.healing + '❤️' : '+' + s.income + '💰', '#fde047');
    }
    let msg = G.t(early ? 'Wave {0} called early! +{1}💰' : 'Wave {0} cleared! +{1}💰', wave, total);
    if (healing) msg += ' +' + healing + '❤️';
    if (wave > rec) {
      const had = Object.keys(TW).filter(unlocked);
      rec = wave; G.best('towerdef_wave', wave);
      for (const k in TW) if (unlocked(k) && !had.includes(k)) msg += ' ' + G.t('🔓 {0} unlocked!', `${TW[k].e} ${G.t(TW[k].n)}`);
    }
    G.beep(880, .15); say2(msg, 4);
  };

  // ---- simulation ----
  const sim = dt => {
    if (queue.length) {
      spawnT -= dt;
      if (spawnT <= 0) { const q = queue.shift(); enemies.push(mkEnemy(q.t, spawnN++ % paths.length, 0, q.m)); spawnT = q.gap; ui = 1; }
    }
    for (const a of allies) {
      if (a.waiting || a.hp <= 0) continue;
      const d = ALLY[a.t], R = allyRoute(a);
      a.cd = Math.max(0, a.cd - dt);
      const target = enemies.find(e => e.hp > 0 && !EN[e.t].stealth && (d.air || !EN[e.t].fly) && dist(a, e) <= d.range * C);
      if (target) {
        if (a.cd <= 0) { hurt(target, d.dmg, null); a.cd = d.rate; }
      } else {
        a.s = Math.min(R.total, a.s + d.sp * dt);
        [a.x, a.y] = at(R, R.total - a.s);
        if (a.s >= R.total) { a.waiting = true; ui = 1; }
      }
    }
    const eyes = towers.filter(t => !(t.off > 0) && (TW[t.k].support || branch(t)?.detect)).map(t => [t, stat(t).rng]);
    for (const e of enemies) {
      const en = EN[e.t];
      if (e.hp <= 0) continue;
      e.vis = !en.stealth || eyes.some(([t, r]) => dist(e, t) <= r);
      e.slow = Math.max(0, e.slow - dt); e.stun = Math.max(0, (e.stun || 0) - dt); e.brit = Math.max(0, (e.brit || 0) - dt);
      if (e.shield > 0) e.shield -= dt;
      e.aCd = Math.max(0, (e.aCd || 0) - dt);
      const defender = allies.find(a => !a.waiting && a.hp > 0 && (!ALLY[a.t].fly || en.fly) && dist(a, e) <= .65 * C);
      if (defender && e.stun <= 0) {
        if (e.aCd <= 0) { defender.hp -= Math.max(5, en.hp * .2 * (e.m || 1)); e.aCd = 1; }
      } else e.s += (e.stun > 0 ? 0 : e.sp * (e.slow > 0 ? 1 - e.sf : 1)) * dt;
      const R = route(e);
      [e.x, e.y] = at(R, Math.min(e.s, R.total));
      if (en.heal) {
        e.hT = (e.hT || 0) - dt;
        if (e.hT <= 0) {
          e.hT = 1; let n = 0;
          for (const o of enemies) if (o.hp > 0 && o.hp < o.mhp && dist(o, e) <= 1.3 * C) { o.hp = Math.min(o.mhp, o.hp + o.mhp * en.heal); n++; }
          if (n) fx.push({x:e.x, y:e.y, r:1.3 * C, l:.3, c:'#34d399', ring:1});
        }
        allies = allies.filter(a => a.hp > 0);
      }
      if (en.boss) bossAct(e, dt);
      if (e.s >= R.total && e.hp > 0) { e.hp = 0; lives -= en.boss ? 3 : 1; stats.leaks++; shake = .3; G.vibe(40); G.beep(120, .2); e.esc = 1; ui = 1; }
    }
    enemies = enemies.filter(e => e.hp > 0);
    if (lives <= 0 && !over) { lives = 0; end(); return; }
    for (const t of towers) {
      const b = TW[t.k];
      if (t.off > 0) { t.off -= dt; t.tg = null; t.chain = null; continue; }
      if (b.support || b.income) continue;
      const s = stat(t), tgs = targets(t, s), tg = tgs[0] || null;
      t.cd -= dt;
      if (tg) t.ang = Math.atan2(tg.y - t.y, tg.x - t.x);
      if (b.beam) {
        if (tg !== t.tg) t.heat = 0;
        t.tg = tg; t.chain = null;
        if (!tg) continue;
        if (s.focus) t.heat = Math.min(2, (t.heat || 0) + dt);
        hurt(tg, s.dmg * (1 + (t.heat || 0)) * dt, t, 1);
        if (s.chain) {
          t.chain = enemies.filter(e => e !== tg && e.hp > 0 && e.vis !== false && dist(e, tg) <= 1.5 * C).slice(0, s.chain);
          for (const e of t.chain) hurt(e, s.dmg * .5 * dt, t, 1);
        }
        continue;
      }
      t.tg = tg;
      if (tg && t.cd <= 0) {
        t.cd = s.rate;
        for (const e of tgs) {
          const crit = Math.random() < s.crit;
          shots.push({x:t.x, y:t.y, tg:e, src:t, k:t.k, dmg:s.dmg * (crit ? 3 : 1), crit, splash:s.splash, cluster:s.cluster, slow:s.slow,
            stun:s.stun, brittle:s.brittle, sp:t.k === 'cannon' ? 230 : 360, col:b.col, d0:Math.max(1, dist(e, t))});
        }
        G.beep(t.k === 'cannon' ? 140 : t.k === 'frost' ? 900 : 600, .03);
      }
    }
    for (const s of shots) {
      const tg = s.tg;
      if (tg.hp <= 0 && s.tx == null) { s.tx = tg.x; s.ty = tg.y; }
      const tx = s.tx != null ? s.tx : tg.x, ty = s.ty != null ? s.ty : tg.y, d = Math.hypot(tx - s.x, ty - s.y), st = s.sp * dt;
      s.prog = Math.min(1, Math.max(0, 1 - d / (s.d0 || 1)));
      if (d <= st + 3) {
        s.dead = 1;
        if (s.splash) {
          boom(tx, ty, s.splash, s.dmg, s.src, 1);
          for (let i = 0; i < (s.cluster || 0); i++) {
            const a = Math.random() * TAU, r = (.4 + Math.random() * .6) * s.splash;
            boom(tx + Math.cos(a) * r, ty + Math.sin(a) * r, s.splash * .5, s.dmg * .4, s.src);
          }
        } else if (tg.hp > 0) {
          const dealt = hurt(tg, s.dmg, s.src);
          if (s.crit) text(tg.x, tg.y - C * .3, '💥' + fmt(dealt), '#fca5a5');
          if (s.slow) { tg.slow = 1.6; tg.sf = s.slow; if (s.brittle) { tg.brit = 1.6; tg.bf = s.brittle; } }
          if (s.stun && Math.random() < s.stun) tg.stun = EN[tg.t].boss ? .3 : .8;
        }
      } else { s.x += (tx - s.x) / d * st; s.y += (ty - s.y) / d * st; }
    }
    shots = shots.filter(s => !s.dead);
    enemies = enemies.filter(e => e.hp > 0);
    if (born.length) { enemies.push(...born); born = []; }
    fx.forEach(f => f.l -= dt); fx = fx.filter(f => f.l > 0);
    texts.forEach(f => { f.l -= dt; f.y -= 24 * dt; }); texts = texts.filter(f => f.l > 0);
    if (running && !queue.length && !enemies.length && !over) {
      running = false;
      if (paid < wave) payWave(false);
      if (auto) autoT = 3;
      ui = 1;
    }
  };

  // ---- UI ----
  const btn = (fn, style) => G.h('button', {class:'btn alt', style:'flex:1;margin:0;padding:6px 2px;font-size:.8rem;line-height:1.2;touch-action:manipulation;' + (style || ''), onclick:fn});
  const row = () => G.h('div', {class:'row', style:`gap:4px;margin-top:4px;width:${CW}px`});
  const prev = G.h('div', {class:'info', style:`max-width:${CW}px;font-size:.85rem;opacity:.85`});
  const info = G.h('div', {class:'info', style:`min-height:2.4em;white-space:pre-line;max-width:${CW}px`});
  const tb = {}, tbar = row();
  for (const k in TW) { tb[k] = btn(() => { if (!unlocked(k)) { say2(G.t('Reach wave {0} to unlock', TW[k].unlock)); return; } pick = k; sel = null; ui = 1; }); tbar.append(tb[k]); }
  const ab = {}, abar = row(), allyInfo = G.h('div', {class:'info', style:`max-width:${CW}px;font-size:.8rem`});
  for (const k in ALLY) {
    ab[k] = btn(() => deploy(k));
    abar.append(ab[k]);
  }
  const bUp = btn(() => upgrade(0)), bUp2 = btn(() => upgrade(1)), bMode = btn(() => cycleMode()), bSell = btn(() => sell());
  const bWave = G.h('button', {class:'btn', style:'flex:2;margin:0', onclick:() => nextWave()});
  const bPause = btn(() => { paused = !paused; ui = 1; }), bSpd = btn(() => { cycleSpeed(); ui = 1; });
  const bAuto = btn(() => { auto = !auto; autoT = auto && !running ? 3 : 0; ui = 1; });
  const row2 = row(), row3 = row();
  row2.append(bUp, bUp2, bMode, bSell); row3.append(bWave, bPause, bSpd, bAuto);
  const setupEl = G.h('div', {style:`width:${CW}px`}), mapRow = row(), diffRow = row(), mb = {}, db = {};
  for (const k in MAPS) { mb[k] = btn(() => { map = k; geo(k); ui = 1; }, 'font-size:.9rem'); mapRow.append(mb[k]); }
  for (const k in DIFF) { db[k] = btn(() => { diff = k; ui = 1; }, 'font-size:.9rem'); diffRow.append(db[k]); }
  const mapLbl = G.h('div', {class:'info'}), diffLbl = G.h('div', {class:'info'}), setupInfo = G.h('div', {class:'info'});
  const bStart = G.h('button', {class:'btn', style:'width:100%;margin:6px 0 0', onclick:() => startRun()});
  setupEl.append(mapLbl, mapRow, diffLbl, diffRow, setupInfo, bStart);
  root.append(prev, tbar, info, row2, abar, allyInfo, row3, setupEl);

  const hud = () => {
    if (phase !== 'play') { say(G.t('Choose a map and difficulty')); return; }
    say(G.t('Wave {0}  ❤️{1}  💰{2}  ⭐{3}', wave, lives, gold, score) + (paused ? '  ⏸' : ''));
    if (over) { prev.textContent = ''; return; }
    const c = {};
    for (const q of waveList(wave + 1, 1)) c[q.t] = (c[q.t] || 0) + 1;
    prev.textContent = G.t('Next: {0}', Object.entries(c).map(([t, n]) => EN[t].e + '×' + n).join(' ')) + (c.boss ? ' ' + G.t('Boss!') : '');
  };
  const refresh = () => {
    const play = phase === 'play';
    for (const el of [prev, tbar, info, row2, abar, allyInfo, row3]) el.style.display = play ? '' : 'none';
    setupEl.style.display = play ? 'none' : '';
    if (!play) {
      mapLbl.textContent = G.t('Map'); diffLbl.textContent = G.t('Difficulty'); bStart.textContent = G.t('▶ Start');
      for (const k in MAPS) { mb[k].textContent = `${MAPS[k].e} ${G.t(MAPS[k].n)}`; mb[k].style.outline = map === k ? '3px solid #0ea5e9' : 'none'; }
      for (const k in DIFF) { db[k].textContent = `${DIFF[k].e} ${G.t(DIFF[k].n)}`; db[k].style.outline = diff === k ? '3px solid #0ea5e9' : 'none'; }
      const d = D();
      setupInfo.textContent = G.t('❤️{0}  💰{1}  enemy HP ×{2}  ·  best {3}', d.lives, d.gold, d.hp, G.best(bestKey()) || 0);
      return;
    }
    for (const k in TW) {
      const lock = !unlocked(k);
      tb[k].textContent = '';
      tb[k].append(TW[k].e, G.h('br'), lock ? '🔒' + G.t('W{0}', TW[k].unlock) : TW[k].cost + '💰');
      tb[k].style.outline = pick === k && !sel ? '3px solid #0ea5e9' : 'none';
      tb[k].style.opacity = !lock && gold >= TW[k].cost ? 1 : .5;
    }
    for (const k in ALLY) {
      ab[k].textContent = `${ALLY[k].e} ${G.t(ALLY[k].n)} ${ALLY[k].cost}💰`;
      ab[k].disabled = over || gold < ALLY[k].cost;
    }
    allyInfo.textContent = G.t('Deploy fighters from your base. Survivors at the enemy base wait for the next wave.')
      + ' ' + G.t('Waiting: {0}', allies.filter(a => a.waiting).length);
    const t = sel;
    bUp.disabled = bSell.disabled = !t;
    bUp2.style.display = 'none';
    bMode.style.display = t && !TW[t.k].support && !TW[t.k].income ? '' : 'none';
    if (t) {
      const s = stat(t), b = TW[t.k];
      let line;
      if (b.support) line = G.t('{0} Lv{1} · +{2}% dmg nearby · reveals 👻 · range {3}', label(t), t.lv, Math.round(s.dmg * 100), (s.rng / C).toFixed(1));
      else if (b.income) line = G.t(s.healing ? '{0} Lv{1} · +{2}❤️ per wave' : '{0} Lv{1} · +{2}💰 per wave', label(t), t.lv, s.healing || s.income);
      else {
        line = G.t('{0} Lv{1} · dmg {2}{3} · range {4}', label(t), t.lv, Math.round(s.dmg), b.beam ? '/s' : '', (s.rng / C).toFixed(1))
          + (s.buffed ? ' 📡' : '') + (b.air ? '' : ' · ⛔🦇') + (t.off > 0 ? ' · ⛔' : '')
          + '\n' + G.t('{0} dmg dealt · {1} kills', fmt(t.dmg || 0), t.kills || 0);
      }
      if (needBranch(t)) {
        const [k1, k2] = Object.keys(b.br), cost = branchCost(t);
        line = (cost ? G.t('Choose specialization for level {0}', t.lv + 1) : G.t('Choose specialization'))
          + ` — ${b.br[k1].e} ${G.t(b.br[k1].d)} / ${b.br[k2].e} ${G.t(b.br[k2].d)}\n` + line.split('\n')[0];
        bUp.textContent = `${b.br[k1].e} ${G.t(b.br[k1].n)} ${cost}💰`; bUp2.textContent = `${b.br[k2].e} ${G.t(b.br[k2].n)} ${cost}💰`;
        bUp.disabled = bUp2.disabled = gold < cost; bUp2.style.display = '';
      } else {
        bUp.textContent = t.lv >= 30 ? G.t('Maxed') : `⬆ ${upCost(t)}💰`;
        bUp.disabled = t.lv >= 30 || gold < upCost(t);
      }
      info.textContent = line;
      bMode.textContent = '🎯 ' + G.t(MODE_N[t.mode || 'first']);
      bSell.textContent = G.t('Sell +{0}', Math.round(worth(t) * .7));
    } else {
      info.textContent = noteT > 0 ? note : G.t('{0} {1}: tap an empty tile to build. Tap a tower to upgrade/sell.', TW[pick].e, G.t(TW[pick].n));
      bUp.textContent = G.t('⬆ Upgrade'); bSell.textContent = G.t('Sell');
    }
    bSpd.textContent = spd + 'x';
    bPause.textContent = paused ? '▶' : '⏸';
    bAuto.textContent = '🔁 ' + G.t('Auto');
    bAuto.style.outline = auto ? '3px solid #0ea5e9' : 'none';
    const early = running && !queue.length && enemies.length > 0;
    bWave.disabled = over || queue.length > 0;
    bWave.textContent = over ? G.t('Game over') : queue.length ? G.t('Wave in progress…')
      : early ? G.t('⏩ Wave {0} early +{1}💰', wave + 1, 10 + wave) : G.t('▶ Start wave {0}', wave + 1);
  };
  const flush = () => { ui = 0; hud(); refresh(); };

  const startRun = () => {
    const d = D();
    towers = []; enemies = []; allies = []; shots = []; fx = []; texts = []; born = []; queue = []; spawnT = 0; wave = 0; paid = 0;
    gold = d.gold; lives = d.lives; score = 0; spd = 1; running = false; over = false; paused = false; autoT = auto ? 3 : 0;
    sel = null; pick = 'arrow'; spawnN = 0; allyN = 0; stats = {kills:0, leaks:0, dmg:{}}; note = ''; noteT = 0; phase = 'play';
    geo(map); flush();
  };
  const toSetup = () => { startRun(); phase = 'setup'; flush(); };
  const nextWave = () => {
    if (over || phase !== 'play' || queue.length) return;
    if (running && paid < wave) payWave(true);
    for (const a of allies) if (a.waiting) {
      a.waiting = false; a.s = 0;
      [a.x, a.y] = at(allyRoute(a), allyRoute(a).total);
    }
    wave++; queue = waveList(wave, D().hp); spawnT = .3; running = true; autoT = 0; ui = 1;
  };
  const deploy = k => {
    if (phase !== 'play' || over || gold < ALLY[k].cost) return;
    gold -= ALLY[k].cost;
    allies.push(mkAlly(k, allyN++ % paths.length));
    G.beep(500, .06); ui = 1;
  };
  const cycleSpeed = () => { spd = SPEEDS[(SPEEDS.indexOf(spd) + 1) % SPEEDS.length]; };
  const upgrade = i => {
    const t = sel;
    if (!t) return;
    const b = TW[t.k], nb = needBranch(t);
    if (!nb && t.lv >= 30) return;
    const cost = nb ? branchCost(t) : upCost(t);
    if (gold < cost) return;
    gold -= cost;
    if (nb) { t.br = Object.keys(b.br)[i]; t.heat = 0; }
    if (cost) t.lv = Math.min(30, t.lv + 1);
    G.beep(700, .08); ui = 1;
  };
  const cycleMode = () => { const t = sel; if (!t) return; t.mode = MODES[(MODES.indexOf(t.mode || 'first') + 1) % MODES.length]; ui = 1; };
  const sell = () => {
    const t = sel;
    if (!t) return;
    gold += Math.round(worth(t) * .7); towers.splice(towers.indexOf(t), 1); sel = null; G.beep(300, .08); ui = 1;
  };
  const result = b => {
    const top = Object.entries(stats.dmg).sort((p, q) => q[1] - p[1])[0];
    let txt = G.t('You fell on wave {0}. Score {1} (best {2})', wave, score, b) + ' · ' + G.t('Kills {0} · Leaks {1}', stats.kills, stats.leaks);
    if (top && TW[top[0]]) txt += ' · ' + G.t('MVP: {0} ({1} dmg)', `${TW[top[0]].e} ${G.t(TW[top[0]].n)}`, fmt(top[1]));
    G.overlay(G.t('Overrun 💥'), txt, [[G.t('Play again'), startRun], [G.t('Change map'), toSetup]]);
  };
  const end = () => { over = true; const b = G.best(bestKey(), score); flush(); result(b); };

  const tileBlocked = (a, b) => a < 0 || b < 0 || a >= COLS || b >= ROWS || isPath.has(a + ',' + b) || towers.some(q => q.a === a && q.b === b);
  cv.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (over || phase !== 'play') return;
    const [px, py] = cv.pos(e), a = Math.floor(px / C), b = Math.floor(py / C);
    const t = towers.find(q => q.a === a && q.b === b);
    if (t) { sel = sel === t ? null : t; ui = 1; return; }
    sel = null; ui = 1;
    if (tileBlocked(a, b)) return;
    const d = TW[pick];
    if (!unlocked(pick)) return;
    if (gold < d.cost) { say2(G.t('Not enough gold!'), 1.5); return; }
    gold -= d.cost; towers.push(mkTower(pick, a, b)); G.beep(500, .06);
  });
  cv.addEventListener('pointermove', e => { const [px, py] = cv.pos(e); hover = [Math.floor(px / C), Math.floor(py / C)]; });
  cv.addEventListener('pointerleave', () => { hover = null; });

  G.keys((k, e) => {
    if (phase !== 'play') { if (k === 'Enter') startRun(); return; }
    if (k === ' ' || k === 'Enter') { e && e.preventDefault(); document.activeElement && document.activeElement.blur(); nextWave(); }
    else if (k === 'f') cycleSpeed();
    else if (k === 'p') paused = !paused;
    else if (k === 'Escape') sel = null;
    else if (k === 'u') upgrade(0);
    else if (k === 't') cycleMode();
    else { const kk = Object.keys(TW)['123456'.indexOf(k)]; if (kk && unlocked(kk)) { pick = kk; sel = null; } }
    ui = 1;
  });
  G.autoSave('towerdef', () => phase === 'play'
    ? {cellSize:C, towers, enemies, allies, shots, queue, spawnT, wave, gold, lives, score, spd, running, map, diff, paid, auto, stats, spawnN, allyN} : null);

  // ---- rendering ----
  const emoji = (s, px, py, size) => { x.font = size + 'px serif'; x.fillText(s, px, py + 1); };
  const ring = (px, py, r, stroke, fill, w) => {
    x.beginPath(); x.arc(px, py, r, 0, TAU);
    if (fill) { x.fillStyle = fill; x.fill(); }
    if (stroke) { x.strokeStyle = stroke; x.lineWidth = w || 1.5; x.stroke(); }
  };
  const draw = () => {
    x.save();
    if (shake > 0) x.translate((Math.random() - .5) * 26 * shake, (Math.random() - .5) * 26 * shake);
    x.fillStyle = '#14532d'; x.fillRect(-10, -10, CW + 20, CH + 20);
    x.fillStyle = '#166534';
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) if ((i + j) % 2 === 0) x.fillRect(i * C, j * C, C, C);
    x.lineCap = 'round'; x.lineJoin = 'round';
    for (const [w, col] of [[.78, '#d6b36a'], [.6, '#e7c987']]) for (const P of paths) {
      x.strokeStyle = col; x.lineWidth = C * w; x.beginPath();
      P.pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke();
    }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
    for (const P of paths) emoji('🚩', P.pts[0][0], P.pts[0][1], C * .45);
    const exit = paths[0].pts[paths[0].pts.length - 1];
    emoji('🚪', exit[0], exit[1], C * .45);
    if (phase === 'play') {
      if (hover && !sel && !over) {
        const [a, b] = hover, bad = tileBlocked(a, b) || !unlocked(pick);
        if (a >= 0 && b >= 0 && a < COLS && b < ROWS) {
          x.fillStyle = bad ? '#ef444466' : '#ffffff33'; x.fillRect(a * C, b * C, C, C);
          const r = TW[pick].rng;
          if (!bad && r) ring((a + .5) * C, (b + .5) * C, r * C, '#ffffffaa', '#ffffff18');
        }
      }
      if (sel && stat(sel).rng) ring(sel.x, sel.y, stat(sel).rng, '#fff', TW[sel.k].support ? '#a78bfa30' : '#ffffff25');
      for (const t of towers) {
        const b = TW[t.k];
        x.fillStyle = '#1e293b'; x.fillRect(t.a * C + 3, t.b * C + 3, C - 6, C - 6);
        x.strokeStyle = b.col; x.lineWidth = 2; x.strokeRect(t.a * C + 3, t.b * C + 3, C - 6, C - 6);
        if (!b.support && !b.income) {
          x.save(); x.translate(t.x, t.y); x.rotate(t.ang ?? -Math.PI / 2);
          x.fillStyle = b.col; x.fillRect(0, -2.5, C * .44, 5); x.restore();
        }
        x.fillStyle = '#fff';
        emoji(branch(t)?.e || b.e, t.x, t.y, C * .5);
        x.fillStyle = '#fde047'; x.font = 'bold ' + Math.round(C * .25) + 'px sans-serif';
        x.fillText(t.lv, t.x, t.b * C + C - 7);
        if (t.off > 0) { x.fillStyle = '#0f172aaa'; x.fillRect(t.a * C + 3, t.b * C + 3, C - 6, C - 6); x.fillStyle = '#fff'; emoji('⛔', t.x, t.y, C * .4); }
        if (b.beam && t.tg && t.tg.hp > 0) {
          x.strokeStyle = b.col; x.lineWidth = 2 + Math.sin(blink * 40) + (t.heat || 0) * 1.5;
          x.beginPath(); x.moveTo(t.x, t.y); x.lineTo(t.tg.x, t.tg.y);
          for (const c of t.chain || []) { x.moveTo(t.tg.x, t.tg.y); x.lineTo(c.x, c.y); }
          x.stroke();
        }
      }
      for (const a of allies) {
        x.fillStyle = '#fff';
        emoji(ALLY[a.t].e, a.x, a.y, C * .5);
        if (a.waiting) emoji('💤', a.x, a.y - C * .35, C * .3);
        x.fillStyle = '#1e3a8a'; x.fillRect(a.x - C * .3, a.y - C * .4, C * .6, 3);
        x.fillStyle = '#60a5fa'; x.fillRect(a.x - C * .3, a.y - C * .4, C * .6 * Math.max(0, a.hp / a.mhp), 3);
      }
      for (const e of enemies) {
        const en = EN[e.t];
        x.globalAlpha = e.vis === false ? .25 : 1;
        x.fillStyle = '#fff';
        emoji(en.e, e.x, e.y, C * (en.sz || .5));
        if (e.slow > 0) ring(e.x, e.y, C * .3, e.brit > 0 ? '#c4b5fd' : '#7dd3fc', null, 2);
        if (e.stun > 0) emoji('💫', e.x, e.y - C * .35, C * .3);
        if (e.shield > 0) ring(e.x, e.y, C * .5, '#60a5fa', '#60a5fa33', 3);
        x.fillStyle = '#7f1d1d'; x.fillRect(e.x - C * .3, e.y - C * .4, C * .6, 3);
        x.fillStyle = en.armor ? '#cbd5e1' : '#4ade80'; x.fillRect(e.x - C * .3, e.y - C * .4, C * .6 * Math.max(0, e.hp / e.mhp), 3);
        x.globalAlpha = 1;
      }
      for (const s of shots) {
        if (s.k === 'cannon') {
          const h = Math.sin(Math.PI * (s.prog || 0)) * C * .8;
          x.fillStyle = '#00000055'; x.beginPath(); x.ellipse(s.x, s.y, 4, 2, 0, 0, TAU); x.fill();
          ring(s.x, s.y - h, 5, null, s.col);
        } else ring(s.x, s.y, s.crit ? 4 : 3, null, s.col);
      }
      for (const f of fx) {
        x.globalAlpha = Math.max(0, f.l * 3);
        if (f.ring) ring(f.x, f.y, f.r * (1 - f.l / .3 * .7), f.c, null, 3);
        else ring(f.x, f.y, 8 * (1 - f.l / .3) + 3, null, f.c);
        x.globalAlpha = 1;
      }
      x.font = 'bold ' + Math.round(C * .32) + 'px sans-serif';
      for (const f of texts) { x.globalAlpha = Math.min(1, f.l * 2); x.fillStyle = f.c; x.fillText(f.s, f.x, f.y); }
      x.globalAlpha = 1;
    }
    x.restore();
    if (shake > 0) { x.fillStyle = `rgba(239,68,68,${shake})`; x.fillRect(0, 0, CW, CH); }
    if (paused && phase === 'play' && !over) {
      x.fillStyle = '#0008'; x.fillRect(0, 0, CW, CH); x.fillStyle = '#fff'; emoji('⏸', CW / 2, CH / 2, C * 1.5);
    }
  };

  G.loop(dt => {
    blink += dt;
    if (phase === 'play' && !over && !paused) {
      for (let i = 0; i < spd && !over; i++) sim(dt);
      if (auto && !running && autoT > 0) { autoT -= dt; if (autoT <= 0) nextWave(); }
    }
    shake = Math.max(0, shake - dt);
    if (noteT > 0) { noteT -= dt; if (noteT <= 0) ui = 1; }
    uiT -= dt;
    if (sel && uiT <= 0) { uiT = .5; ui = 1; }
    draw();
    if (ui) flush();
  });
  if (window.__DBG) __DBG.td = {get:() => ({gold, lives, wave, score, over, towers, enemies, allies, running, paid, phase, stats}), isPath, COLS, ROWS, C,
    setSpd:n => { spd = n; }, sim, stat, hurt, targets:t => targets(t, stat(t)), select:t => { sel = t; ui = 1; }, upgrade, nextWave, deploy,
    addTower:(k, a, b, o) => { const t = Object.assign(mkTower(k, a, b), o); towers.push(t); return t; },
    addEnemy:(t, s, o) => { const e = Object.assign(mkEnemy(t, 0, s, 1), o); enemies.push(e); ui = 1; return e; }};
  flush();
  if (over) result(G.best(bestKey()));
}});
})();
