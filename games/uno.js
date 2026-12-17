G.tr({'Color Match Cards':'Színpárosító','Match color or number • skip, reverse, +2, wilds • 3 CPUs':'Színt vagy számot párosíts • kimarad, irányváltás, +2, joker • 3 gép','Red':'Piros','Yellow':'Sárga','Green':'Zöld','Blue':'Kék','You':'Te','{0} cards':'{0} lap','DRAW':'HÚZ','Color: {0} • Deck {1}':'Szín: {0} • Pakli {1}','Choose a color':'Válassz színt','{0} played a wild → {1}':'{0} jokert rakott → {1}','{0} played {1} {2}':'{0} lerakta: {1} {2}',' • {0} draws {1}':' • {0} húz: {1}',' • {0} skipped':' • {0} kimarad',' • direction reversed':' • irányváltás',' • LAST CARD!':' • UTOLSÓ LAP!','Pass':'Passz','Draw card':'Húzás','Your turn — tap a lit card':'Te jössz — koppints egy kiemelt lapra','No match — draw a card':'Nincs találat — húzz lapot','Drew {0} {1} — no match, pass':'Húztad: {0} {1} — nem rakható, passz','{0} is thinking…':'{0} gondolkodik…','{0} draws a card':'{0} húz egy lapot','🎉 You win!':'🎉 Nyertél!','{0} wins':'{0} nyer','You win! 🎉':'Nyertél! 🎉','Round points: {0}':'Pontok a körben: {0}','Play again':'Új játék'});
G.register({id: 'uno', name: 'Color Match Cards', icon: '🟥', mp: true,
  desc: 'Match color or number • skip, reverse, +2, wilds • 3 CPUs', start(root) {
  const h = G.h, say = G.status(root);
  const COL = ['#ef4444', '#eab308', '#22c55e', '#3b82f6'], CN = [G.t('Red'), G.t('Yellow'), G.t('Green'), G.t('Blue')];
  const WILD = 'conic-gradient(#ef4444 0 25%,#eab308 0 50%,#22c55e 0 75%,#3b82f6 0)';
  const CSS = `.uc{flex:none;position:relative;width:52px;height:76px;border-radius:8px;border:3px solid #fff;box-shadow:0 0 0 1px #94a3b8,0 1px 3px #0004;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center}
.uc:before{content:'';position:absolute;inset:8px 5px;background:#fff;border-radius:50%;transform:rotate(30deg);opacity:.9}
.uc span{position:relative;font-size:22px;text-shadow:none}.uc em{position:absolute;left:3px;top:1px;font-size:11px;font-style:normal}
.uc.sm{width:32px;height:46px;border-width:2px}.uc.sm span{font-size:13px}.uc.sm em{display:none}
.uc.back{background:#1e293b!important;border-color:#fff}.uc.back:before{background:#ef4444}.uc.back span{font-size:9px;color:#fff}
.uc.dim{opacity:.45}.uc.ok{transform:translateY(-10px);box-shadow:0 0 0 2px #0f172a,0 3px 8px #0005}
.un-opps{display:flex;gap:6px;width:100%;max-width:380px}
.un-o{flex:1;background:#fff;border-radius:10px;padding:6px 4px;text-align:center;font-size:.85rem;box-shadow:0 1px 3px #0002;border:2px solid transparent}
.un-o.turn{border-color:var(--acc)}.un-o .uc{margin:4px auto}
.un-mid{display:flex;gap:18px;align-items:center;justify-content:center;margin:14px 0 6px}
.un-ring{padding:6px;border-radius:14px;border:4px solid}
.un-hand{width:100%;overflow-x:auto;padding:16px 4px 6px}.un-hand>div{display:flex;width:max-content;margin:0 auto}
.un-ctl{display:flex;flex-wrap:wrap;justify-content:center;min-height:62px}.un-ctl .btn{min-height:48px;min-width:80px}`;
  root.append(h('style', {}, CSS));
  const opps = h('div', {class: 'un-opps'}), mid = h('div', {class: 'un-mid'}), info = h('div', {class: 'info'}),
    handEl = h('div', {class: 'un-hand'}), ctl = h('div', {class: 'un-ctl ctl'});
  root.append(opps, mid, info, handEl, ctl);
  const NM = [G.t('You'), 'Ava', 'Ben', 'Cy'];
  let deck, disc, hands, dir, turn, color, over = false, legalSet = new Set(), onPick = null, drawEnabled = false, onDraw = null;
  const label = c => c.v === 'S' ? '⊘' : c.v === 'R' ? '⇄' : c.v === 'D' ? '+2' : c.v === 'W' ? '★' : c.v === 'F' ? '+4' : String(c.v);
  const card = (c, sm) => h('div', {class: 'uc' + (sm ? ' sm' : ''), style: 'background:' + (c.c === 4 ? WILD : COL[c.c])}, h('em', {}, label(c)), h('span', {style: 'color:' + (c.c === 4 ? '#0f172a' : COL[c.c])}, label(c)));
  const mk = () => {
    const d = [];
    for (let c = 0; c < 4; c++) {
      d.push({c, v: 0});
      for (let v = 1; v <= 9; v++) d.push({c, v}, {c, v});
      for (const v of 'SRD') d.push({c, v}, {c, v});
    }
    for (let i = 0; i < 4; i++) d.push({c: 4, v: 'W'}, {c: 4, v: 'F'});
    return G.shuffle(d);
  };
  const top = () => disc[disc.length - 1];
  const playable = c => c.c === 4 || c.c === color || c.v === top().v;
  function draw1(p) {
    if (!deck.length) { const t = disc.pop(); deck = G.shuffle(disc); disc = [t]; }
    if (!deck.length) return null;
    const c = deck.pop(); hands[p].push(c); return c;
  }
  const nextOf = (p, k) => (p + dir * (k || 1) + 400) % 4;
  function render() {
    opps.innerHTML = '';
    for (let i = 1; i < 4; i++) opps.append(h('div', {class: 'un-o' + (turn === i && !over ? ' turn' : '')}, h('b', {}, NM[i]),
      h('div', {class: 'uc sm back'}, h('span', {}, 'CMC')), G.t('{0} cards', hands[i].length) + (hands[i].length === 1 ? ' ❗' : '')));
    mid.innerHTML = '';
    const pile = h('div', {class: 'uc back' + (drawEnabled ? ' ok' : ''), onclick: () => drawEnabled && onDraw && onDraw()}, h('span', {}, G.t('DRAW')));
    mid.append(pile, h('div', {style: 'font-size:1.6rem'}, dir > 0 ? '↻' : '↺'),
      h('div', {class: 'un-ring', style: 'border-color:' + COL[color]}, card(top())));
    info.textContent = G.t('Color: {0} • Deck {1}', CN[color], deck.length);
    handEl.innerHTML = '';
    const row = h('div', {});
    const hand = hands[0], n = hand.length, avail = 360;
    const step = n > 1 ? Math.min(54, Math.max(22, (avail - 52) / (n - 1))) : 0;
    hand.forEach((c, i) => {
      const e = card(c);
      if (i) e.style.marginLeft = (step - 52) + 'px';
      if (legalSet.has(c)) { e.classList.add('ok'); e.onclick = () => onPick && onPick(c); }
      else if (turn === 0 && !over) e.classList.add('dim');
      row.append(e);
    });
    handEl.append(row);
  }
  function pickColor() {
    return new Promise(res => {
      ctl.innerHTML = ''; say(G.t('Choose a color'));
      COL.forEach((k, i) => ctl.append(h('button', {class: 'btn', style: `background:${k};color:${i === 1 ? '#0f172a' : '#fff'}`, onclick: () => { ctl.innerHTML = ''; res(i); }}, CN[i])));
    });
  }
  // plays card; returns next turn index
  function play(p, c, col) {
    hands[p].splice(hands[p].indexOf(c), 1);
    disc.push(c); color = c.c === 4 ? col : c.c;
    legalSet = new Set(); drawEnabled = false;
    let skip = false;
    if (c.v === 'R') dir = -dir;
    const nx = nextOf(p);
    if (c.v === 'S') skip = true;
    if (c.v === 'D') { draw1(nx); draw1(nx); skip = true; }
    if (c.v === 'F') { for (let i = 0; i < 4; i++) draw1(nx); skip = true; }
    let msg = c.c === 4 ? G.t('{0} played a wild → {1}', NM[p], CN[color]) : G.t('{0} played {1} {2}', NM[p], CN[c.c], label(c));
    if (c.v === 'D' || c.v === 'F') msg += G.t(' • {0} draws {1}', NM[nx], c.v === 'D' ? 2 : 4);
    if (c.v === 'S') msg += G.t(' • {0} skipped', NM[nx]);
    if (c.v === 'R') msg += G.t(' • direction reversed');
    if (hands[p].length === 1) msg += G.t(' • LAST CARD!');
    say(msg);
    G.beep(c.c === 4 ? 660 : 440, .08);
    return skip ? nextOf(p, 2) : nx;
  }
  async function humanTurn() {
    turn = 0; let drawn = null;
    return new Promise(async res => {
      const refresh = () => {
        legalSet = new Set(drawn ? (playable(drawn) ? [drawn] : []) : hands[0].filter(playable));
        drawEnabled = !drawn; ctl.innerHTML = '';
        if (drawn && legalSet.size) ctl.append(h('button', {class: 'btn alt', onclick: () => { legalSet = new Set(); drawEnabled = false; ctl.innerHTML = ''; res(nextOf(0)); }}, G.t('Pass')));
        if (!drawn) ctl.append(h('button', {class: 'btn alt', onclick: () => onDraw()}, G.t('Draw card')));
        render();
        say(legalSet.size ? G.t('Your turn — tap a lit card') : G.t('No match — draw a card'));
      };
      onDraw = async () => {
        if (drawn) return;
        drawn = draw1(0);
        if (!drawn) { res(nextOf(0)); return; }
        refresh();
        if (!legalSet.size) { say(G.t('Drew {0} {1} — no match, pass', CN[drawn.c], label(drawn))); await G.sleep(700); legalSet = new Set(); res(nextOf(0)); }
      };
      onPick = async c => {
        if (!legalSet.has(c)) return;
        legalSet = new Set(); drawEnabled = false; render();
        const col = c.c === 4 ? await pickColor() : 0;
        res(play(0, c, col));
      };
      refresh();
    });
  }
  async function cpuTurn(p) {
    turn = p; legalSet = new Set(); drawEnabled = false; render();
    say(G.t('{0} is thinking…', NM[p])); await G.sleep(800 + G.rand(400));
    let ls = hands[p].filter(playable);
    if (!ls.length) {
      const c = draw1(p); render(); say(G.t('{0} draws a card', NM[p])); await G.sleep(600);
      if (c && playable(c)) ls = [c]; else return nextOf(p);
    }
    const counts = [0, 0, 0, 0]; hands[p].forEach(c => c.c < 4 && counts[c.c]++);
    const nx = hands[nextOf(p)].length;
    const score = c => {
      let s = c.c < 4 ? counts[c.c] : -10;
      if (c.c === 4) s = c.v === 'F' ? -8 : -6;
      if (typeof c.v !== 'number') s += nx <= 2 ? 8 : 1;
      if (hands[p].length === 2 && c.c === 4) s += 20;
      return s + Math.random();
    };
    ls.sort((a, b) => score(b) - score(a));
    const c = ls[0];
    let col = 0;
    if (c.c === 4) { const rest = counts.map((n, i) => [n + Math.random() * .5, i]).sort((a, b) => b[0] - a[0]); col = rest[0][1]; }
    return play(p, c, col);
  }
  function finish(p) {
    over = true; turn = -1; render();
    const pts = hands.reduce((a, hd, i) => a + (i === p ? 0 : hd.reduce((s, c) => s + (typeof c.v === 'number' ? c.v : c.c === 4 ? 50 : 20), 0)), 0);
    say(p === 0 ? G.t('🎉 You win!') : G.t('{0} wins', NM[p]));
    G.best('uno', p === 0 ? 1 : 0);
    G.overlay(p === 0 ? G.t('You win! 🎉') : G.t('{0} wins', NM[p]), G.t('Round points: {0}', pts), [[G.t('Play again'), start]]);
  }
  async function loop() {
    for (;;) {
      const p = turn;
      const nx = p === 0 ? await humanTurn() : await cpuTurn(p);
      if (hands[p].length === 0) return finish(p);
      turn = nx; render();
    }
  }
  function start() {
    deck = mk(); hands = [[], [], [], []]; dir = 1; turn = 0; over = false; legalSet = new Set();
    for (let i = 0; i < 7; i++) for (let p = 0; p < 4; p++) hands[p].push(deck.pop());
    let t; do { t = deck.pop(); if (typeof t.v !== 'number') { deck.unshift(t); t = null; } } while (!t);
    disc = [t]; color = t.c; turn = G.rand(4);
    loop();
  }
  start();
}});
