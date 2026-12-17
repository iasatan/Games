G.tr({'Go Fish':'Halacska','Ask for ranks, collect books of 4 • 2 CPUs':'Kérj lapokat, gyűjts négyeseket • 2 gép','You':'Te','{0} card':'{0} lap','{0} cards':'{0} lap','Sixes':'Hatosok','Aces':'Ászok','{0}s':'{0}-ek','Pond {0} • Your books 📚 {1}':'Tó {0} • Négyeseid 📚 {1}','Pond {0} • Your books 📚 {1}: {2}':'Tó {0} • Négyeseid 📚 {1}: {2}','{0} laid down a book of {1}! 📚':'{0} lerakott egy négyest: {1}! 📚','{0} asks {1}: "Any {2}?"':'{0} kérdezi {1}-t: „Van {2}?”','{0} gives {1} {2} to {3}':'{0} ad {1} db {2} neki: {3}','{0}: "Go fish!" 🐟':'{0}: „Halacska!” 🐟','The pond is empty':'A tó üres','{0} fished the {1} they wanted! Go again':'{0} kihalászta a kért {1} lapot! Újra jön','You drew {0}':'Húztál: {0}','{0} draws a card':'{0} húz egy lapot','Tap a card to choose a rank to ask for':'Koppints egy lapra a kért érték kiválasztásához','Ask who for {0}?':'Kitől kéred: {0}?','Ask {0}':'Kérdez: {0}','{0} has no cards and draws one':'{0}-nak nincs lapja, húz egyet','{0} draws from the pond':'{0} húz a tóból','{0} is thinking…':'{0} gondolkodik…','Tie! {0}':'Döntetlen! {0}','You win! 🎉':'Nyertél! 🎉','{0} wins':'{0} nyer','Play again':'Új játék','Go Fish! Tap a card to ask for its rank.':'Halacska! Koppints egy lapra, és kérd az értékét.'});
G.register({id: 'gofish', name: 'Go Fish', icon: '🐟', mp: true,
  desc: 'Ask for ranks, collect books of 4 • 2 CPUs', start(root) {
  const h = G.h, say = G.status(root);
  const SU = '♠♥♦♣', RK = [, 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const NM = [G.t('You'), 'Ava', 'Ben'];
  const CSS = `.pc{flex:none;position:relative;width:50px;height:72px;background:#fff;border:1px solid #94a3b8;border-radius:7px;box-shadow:0 1px 3px #0003;color:#0f172a;font-weight:800}
.pc.red{color:#dc2626}.pc b{position:absolute;left:4px;top:3px;font-size:16px;line-height:1}
.pc i{position:absolute;left:4px;top:20px;font-style:normal;font-size:13px;line-height:1}
.pc u{position:absolute;right:5px;bottom:2px;text-decoration:none;font-size:28px;line-height:1}
.pc.sm{width:34px;height:48px;border-radius:5px}
.pc.back{background:repeating-linear-gradient(45deg,#3b82f6,#3b82f6 4px,#60a5fa 4px,#60a5fa 8px);border:2px solid #fff;box-shadow:0 0 0 1px #94a3b8}
.pc.ok{transform:translateY(-8px);box-shadow:0 0 0 2px var(--acc),0 3px 8px #0004}
.pc.sel{transform:translateY(-18px);box-shadow:0 0 0 3px #f472b6,0 3px 8px #0004}
.gf-opps{display:flex;gap:8px;width:100%;max-width:380px}
.gf-o{flex:1;background:#fff;border-radius:10px;padding:8px 4px;text-align:center;font-size:.85rem;box-shadow:0 1px 3px #0002;border:2px solid transparent;display:flex;flex-direction:column;align-items:center;gap:4px}
.gf-o.turn{border-color:var(--acc)}
.gf-log{width:100%;max-width:380px;background:#fff;border-radius:10px;padding:8px 10px;margin:10px 0;font-size:.85rem;min-height:92px;box-shadow:0 1px 3px #0002}
.gf-log div{margin:2px 0}.gf-log div:last-child{font-weight:700}
.gf-hand{width:100%;overflow-x:auto;padding:24px 4px 6px}.gf-hand>div{display:flex;width:max-content;margin:0 auto}
.gf-ctl{display:flex;flex-wrap:wrap;justify-content:center;min-height:60px}.gf-ctl .btn{min-height:48px;min-width:110px}`;
  const opps = h('div', {class: 'gf-opps'}), logEl = h('div', {class: 'gf-log'}), info = h('div', {class: 'info'}),
    handEl = h('div', {class: 'gf-hand'}), ctl = h('div', {class: 'gf-ctl ctl'});
  root.append(h('style', {}, CSS), opps, logEl, info, handEl, ctl);
  const card = c => h('div', {class: 'pc' + (c.s === 1 || c.s === 2 ? ' red' : '')}, h('b', {}, RK[c.r]), h('i', {}, SU[c.s]), h('u', {}, SU[c.s]));
  let stock, hands, books, known, turn, over, rank = null, myTurn = false, onPick = null, logs = [];
  const sortH = a => a.sort((x, y) => x.r - y.r || x.s - y.s);
  const plural = r => r === 6 ? G.t('Sixes') : RK[r] === 'A' ? G.t('Aces') : G.t('{0}s', RK[r]);
  const log = t => { logs.push(t); logs = logs.slice(-4); logEl.innerHTML = ''; logs.forEach(l => logEl.append(h('div', {}, l))); say(t); };
  function render() {
    opps.innerHTML = '';
    for (let i = 1; i < 3; i++) opps.append(h('div', {class: 'gf-o' + (turn === i && !over ? ' turn' : '')}, h('b', {}, NM[i]),
      h('div', {class: 'pc sm back'}), G.t(hands[i].length === 1 ? '{0} card' : '{0} cards', hands[i].length), h('div', {}, '📚 ' + books[i].length + (books[i].length ? ': ' + books[i].map(r => RK[r]).join(' ') : ''))));
    info.textContent = books[0].length ? G.t('Pond {0} • Your books 📚 {1}: {2}', stock.length, books[0].length, books[0].map(r => RK[r]).join(' ')) : G.t('Pond {0} • Your books 📚 {1}', stock.length, books[0].length);
    handEl.innerHTML = '';
    const row = h('div', {}), hand = hands[0], n = hand.length;
    const step = n > 1 ? Math.min(54, Math.max(22, (350 - 50) / (n - 1))) : 0;
    hand.forEach((c, i) => {
      const e = card(c);
      if (i) e.style.marginLeft = (step - 50) + 'px';
      if (myTurn) { e.classList.add(c.r === rank ? 'sel' : 'ok'); e.onclick = () => onPick && onPick(c.r); }
      row.append(e);
    });
    handEl.append(row);
  }
  function checkBooks(p) {
    const cnt = {}; hands[p].forEach(c => cnt[c.r] = (cnt[c.r] || 0) + 1);
    const out = [];
    for (const r in cnt) if (cnt[r] === 4) { hands[p] = hands[p].filter(c => c.r !== +r); books[p].push(+r); known.forEach(k => k.delete(+r)); out.push(+r); log(G.t('{0} laid down a book of {1}! 📚', NM[p], plural(+r))); }
    return out.length;
  }
  function drawCard(p) { if (!stock.length) return null; const c = stock.pop(); hands[p].push(c); sortH(hands[p]); return c; }
  const done = () => books.reduce((a, b) => a + b.length, 0) >= 13 || (!stock.length && hands.every(x => !x.length));
  // returns true if the asker keeps the turn
  async function ask(p, t, r) {
    log(G.t('{0} asks {1}: "Any {2}?"', NM[p], NM[t], plural(r)));
    known[p].add(r);
    await G.sleep(900);
    const got = hands[t].filter(c => c.r === r);
    if (got.length) {
      hands[t] = hands[t].filter(c => c.r !== r); hands[p].push(...got); sortH(hands[p]);
      known[t].delete(r); known[p].add(r);
      log(G.t('{0} gives {1} {2} to {3}', NM[t], got.length, got.length > 1 ? plural(r) : RK[r], NM[p]));
      checkBooks(p); render(); await G.sleep(500);
      return true;
    }
    known[t].delete(r);
    log(G.t('{0}: "Go fish!" 🐟', NM[t])); render(); await G.sleep(700);
    const c = drawCard(p);
    if (!c) { log(G.t('The pond is empty')); return false; }
    render();
    if (c.r === r) { log(G.t('{0} fished the {1} they wanted! Go again', NM[p], RK[r])); known[p].add(r); checkBooks(p); render(); await G.sleep(600); return true; }
    log(p === 0 ? G.t('You drew {0}', RK[c.r] + SU[c.s]) : G.t('{0} draws a card', NM[p]));
    checkBooks(p); render(); await G.sleep(500);
    return false;
  }
  function humanAsk() {
    return new Promise(res => {
      rank = null; myTurn = true;
      const refresh = () => {
        ctl.innerHTML = '';
        if (rank == null) say(G.t('Tap a card to choose a rank to ask for'));
        else {
          say(G.t('Ask who for {0}?', plural(rank)));
          [1, 2].filter(i => hands[i].length).forEach(i => ctl.append(h('button', {class: 'btn', onclick: () => { myTurn = false; ctl.innerHTML = ''; render(); res([i, rank]); }}, G.t('Ask {0}', NM[i]))));
        }
        render();
      };
      onPick = r => { rank = r; refresh(); };
      refresh();
    });
  }
  function cpuPlan(p) {
    const targets = [0, 1, 2].filter(i => i !== p && hands[i].length);
    const cnt = {}; hands[p].forEach(c => cnt[c.r] = (cnt[c.r] || 0) + 1);
    const mine = Object.keys(cnt).map(Number);
    const sure = [];
    for (const t of targets) for (const r of mine) if (known[t].has(r)) sure.push([t, r, cnt[r]]);
    if (sure.length && Math.random() < .9) { sure.sort((a, b) => b[2] - a[2]); return [sure[0][0], sure[0][1]]; }
    mine.sort((a, b) => cnt[b] - cnt[a] || Math.random() - .5);
    const r = mine[Math.random() < .7 ? 0 : G.rand(mine.length)];
    return [targets[G.rand(targets.length)], r];
  }
  async function takeTurn(p) {
    let again = true;
    while (again && !over) {
      if (done()) return;
      if (!hands[p].length) {
        if (!drawCard(p)) return;
        log(G.t('{0} has no cards and draws one', NM[p])); checkBooks(p); render(); await G.sleep(600);
        if (!hands[p].length) return;
      }
      const targets = [0, 1, 2].filter(i => i !== p && hands[i].length);
      if (!targets.length) { if (!stock.length) return; log(G.t('{0} draws from the pond', NM[p])); drawCard(p); render(); return; }
      let t, r;
      if (p === 0) [t, r] = await humanAsk();
      else { say(G.t('{0} is thinking…', NM[p])); await G.sleep(700); [t, r] = cpuPlan(p); }
      again = await ask(p, t, r);
      if (!hands[p].length && again && !stock.length) return;
    }
  }
  function finish() {
    over = true; turn = -1; myTurn = false; render();
    const mx = Math.max(...books.map(b => b.length)), ws = books.map((b, i) => b.length === mx ? i : -1).filter(i => i >= 0);
    const t = ws.length > 1 ? G.t('Tie! {0}', ws.map(i => NM[i]).join(' & ')) : (ws[0] === 0 ? G.t('You win! 🎉') : G.t('{0} wins', NM[ws[0]]));
    say(t); if (ws.includes(0)) G.best('gofish', books[0].length);
    G.overlay(t, books.map((b, i) => `${NM[i]}: ${b.length}`).join(' • '), [[G.t('Play again'), start]]);
  }
  async function loop() {
    while (!done()) {
      await takeTurn(turn);
      if (done()) break;
      turn = (turn + 1) % 3; render();
    }
    finish();
  }
  function start() {
    const d = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push({r, s});
    stock = G.shuffle(d); hands = [[], [], []]; books = [[], [], []]; known = [new Set(), new Set(), new Set()]; over = false; turn = 0; logs = [];
    for (let i = 0; i < 7; i++) for (let p = 0; p < 3; p++) hands[p].push(stock.pop());
    hands.forEach(sortH); for (let p = 0; p < 3; p++) checkBooks(p);
    log(G.t('Go Fish! Tap a card to ask for its rank.')); render(); loop();
  }
  start();
}});
