G.tr({'Crazy Eights':'Bolond nyolcas','Match suit or rank • 8s are wild • draw until you can play • 2 CPUs':'Szín vagy érték egyezzen • a nyolcasok jokerek • húzz, amíg tudsz rakni • 2 gép','You':'Te','{0} card':'{0} lap','{0} cards':'{0} lap','Stock {0} • Current suit {1}':'Pakli {0} • Aktuális szín {1}','Choose a suit':'Válassz színt','{0} played {1}':'{0} lerakta: {1}',' → suit {0}':' → szín: {0}',' • LAST CARD!':' • UTOLSÓ LAP!','Draw card':'Húzás','Your turn — tap a lit card':'Te jössz — koppints egy kiemelt lapra','No playable card — draw':'Nincs rakható lap — húzz','Nothing to play or draw — pass':'Nincs mit rakni vagy húzni — passz','Pass':'Passz','{0} is thinking…':'{0} gondolkodik…','{0} passes':'{0} passzol','{0} draws a card':'{0} húz egy lapot','🎉 You win!':'🎉 Nyertél!','{0} wins':'{0} nyer','You win! 🎉':'Nyertél! 🎉','Game blocked — fewest points wins':'A játék elakadt — a legkevesebb pontú nyer','Went out first':'Elsőként lerakta az összes lapját','Play again':'Új játék'});
G.register({id: 'crazy8', name: 'Crazy Eights', icon: '8️⃣', mp: true,
  desc: 'Match suit or rank • 8s are wild • draw until you can play • 2 CPUs', start(root) {
  const h = G.h, say = G.status(root);
  const SU = '♠♥♦♣', RK = [, 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const NM = [G.t('You'), 'Ava', 'Ben'];
  const CSS = `.pc{flex:none;position:relative;width:50px;height:72px;background:#fff;border:1px solid #94a3b8;border-radius:7px;box-shadow:0 1px 3px #0003;color:#0f172a;font-weight:800}
.pc.red{color:#dc2626}.pc b{position:absolute;left:4px;top:3px;font-size:16px;line-height:1}
.pc i{position:absolute;left:4px;top:20px;font-style:normal;font-size:13px;line-height:1}
.pc u{position:absolute;right:5px;bottom:2px;text-decoration:none;font-size:28px;line-height:1}
.pc.sm{width:34px;height:48px;border-radius:5px}
.pc.back{background:repeating-linear-gradient(45deg,#3b82f6,#3b82f6 4px,#60a5fa 4px,#60a5fa 8px);border:2px solid #fff;box-shadow:0 0 0 1px #94a3b8}
.pc.dim{opacity:.45}.pc.ok{transform:translateY(-10px);box-shadow:0 0 0 2px var(--acc),0 3px 8px #0004}
.c8-opps{display:flex;gap:8px;width:100%;max-width:380px}
.c8-o{flex:1;background:#fff;border-radius:10px;padding:8px 4px;text-align:center;font-size:.85rem;box-shadow:0 1px 3px #0002;border:2px solid transparent;display:flex;flex-direction:column;align-items:center;gap:4px}
.c8-o.turn{border-color:var(--acc)}
.c8-mid{display:flex;gap:22px;align-items:center;justify-content:center;margin:16px 0 6px}
.c8-hand{width:100%;overflow-x:auto;padding:18px 4px 6px}.c8-hand>div{display:flex;width:max-content;margin:0 auto}
.c8-ctl{display:flex;flex-wrap:wrap;justify-content:center;min-height:60px}.c8-ctl .btn{min-height:48px;min-width:80px}`;
  const opps = h('div', {class: 'c8-opps'}), mid = h('div', {class: 'c8-mid'}), info = h('div', {class: 'info'}),
    handEl = h('div', {class: 'c8-hand'}), ctl = h('div', {class: 'c8-ctl ctl'});
  root.append(h('style', {}, CSS), opps, mid, info, handEl, ctl);
  const card = (c, cls) => h('div', {class: 'pc' + (cls ? ' ' + cls : '') + (c.s === 1 || c.s === 2 ? ' red' : '')}, h('b', {}, RK[c.r]), h('i', {}, SU[c.s]), h('u', {}, SU[c.s]));
  let stock, disc, hands, suit, turn, over, legalSet = new Set(), onPick = null, canDraw = false, onDraw = null;
  const top = () => disc[disc.length - 1];
  const playable = c => c.r === 8 || c.s === suit || c.r === top().r;
  const sortH = a => a.sort((x, y) => x.s - y.s || x.r - y.r);
  function draw1(p) {
    if (!stock.length && disc.length > 1) { const t = disc.pop(); stock = G.shuffle(disc); disc = [t]; }
    if (!stock.length) return null;
    const c = stock.pop(); hands[p].push(c); if (p === 0) sortH(hands[0]); return c;
  }
  function render() {
    opps.innerHTML = '';
    for (let i = 1; i < 3; i++) opps.append(h('div', {class: 'c8-o' + (turn === i && !over ? ' turn' : '')}, h('b', {}, NM[i]),
      h('div', {class: 'pc sm back'}), G.t(hands[i].length === 1 ? '{0} card' : '{0} cards', hands[i].length)));
    mid.innerHTML = '';
    mid.append(h('div', {class: 'pc back' + (canDraw ? ' ok' : ''), onclick: () => canDraw && onDraw && onDraw()}),
      card(top()), h('div', {style: 'font-size:2rem;font-weight:800;color:' + (suit === 1 || suit === 2 ? '#dc2626' : '#0f172a')}, SU[suit]));
    info.textContent = G.t('Stock {0} • Current suit {1}', stock.length, SU[suit]);
    handEl.innerHTML = '';
    const row = h('div', {}), hand = hands[0], n = hand.length;
    const step = n > 1 ? Math.min(54, Math.max(26, (350 - 50) / (n - 1))) : 0;
    hand.forEach((c, i) => {
      const e = card(c);
      if (i) e.style.marginLeft = (step - 50) + 'px';
      if (legalSet.has(c)) { e.classList.add('ok'); e.onclick = () => onPick && onPick(c); }
      else if (turn === 0 && !over) e.classList.add('dim');
      row.append(e);
    });
    handEl.append(row);
  }
  function chooseSuit() {
    return new Promise(res => {
      ctl.innerHTML = ''; say(G.t('Choose a suit'));
      SU.split('').forEach((s, i) => ctl.append(h('button', {class: 'btn alt', style: 'font-size:1.6rem;color:' + (i === 1 || i === 2 ? '#dc2626' : '#0f172a'), onclick: () => { ctl.innerHTML = ''; res(i); }}, s)));
    });
  }
  const bestSuit = p => { const n = [0, 0, 0, 0]; hands[p].forEach(c => c.r !== 8 && n[c.s]++); const m = Math.max(...n); return m ? n.indexOf(m) : G.rand(4); };
  function place(p, c, s) {
    hands[p].splice(hands[p].indexOf(c), 1); disc.push(c); suit = c.r === 8 ? s : c.s;
    legalSet = new Set(); canDraw = false;
    say(G.t('{0} played {1}', NM[p], RK[c.r] + SU[c.s]) + (c.r === 8 ? G.t(' → suit {0}', SU[suit]) : '') + (hands[p].length === 1 ? G.t(' • LAST CARD!') : ''));
    G.beep(440, .06);
  }
  let passes = 0;
  async function humanTurn() {
    turn = 0;
    return new Promise(res => {
      const refresh = () => {
        legalSet = new Set(hands[0].filter(playable)); canDraw = !legalSet.size && (stock.length || disc.length > 1);
        ctl.innerHTML = '';
        ctl.append(h('button', {class: 'btn alt', disabled: canDraw ? null : '', onclick: () => onDraw && onDraw()}, G.t('Draw card')));
        if (canDraw) ctl.firstChild.removeAttribute('disabled'); else ctl.firstChild.setAttribute('disabled', '');
        render();
        if (legalSet.size) say(G.t('Your turn — tap a lit card'));
        else if (canDraw) say(G.t('No playable card — draw'));
        else { say(G.t('Nothing to play or draw — pass')); ctl.innerHTML = ''; ctl.append(h('button', {class: 'btn', onclick: () => { ctl.innerHTML = ''; passes++; res(); }}, G.t('Pass'))); }
      };
      onDraw = () => { if (!canDraw) return; draw1(0); refresh(); };
      onPick = async c => {
        if (!legalSet.has(c)) return;
        legalSet = new Set(); canDraw = false; render();
        const s = c.r === 8 ? await chooseSuit() : 0;
        ctl.innerHTML = ''; passes = 0; place(0, c, s); res();
      };
      refresh();
    });
  }
  async function cpuTurn(p) {
    turn = p; legalSet = new Set(); canDraw = false; render();
    say(G.t('{0} is thinking…', NM[p])); await G.sleep(800 + G.rand(400));
    let ls = hands[p].filter(playable);
    while (!ls.length) {
      const c = draw1(p);
      if (!c) { passes++; say(G.t('{0} passes', NM[p])); render(); await G.sleep(600); return; }
      render(); say(G.t('{0} draws a card', NM[p])); await G.sleep(500);
      ls = hands[p].filter(playable);
    }
    const non8 = ls.filter(c => c.r !== 8), cnt = [0, 0, 0, 0]; hands[p].forEach(c => cnt[c.s]++);
    const pool = non8.length ? non8 : ls;
    pool.sort((a, b) => (cnt[b.s] + (b.r === top().r ? 0 : 1) + Math.random()) - (cnt[a.s] + (a.r === top().r ? 0 : 1) + Math.random()));
    passes = 0; place(p, pool[0], bestSuit(p));
  }
  function finish(w, blocked) {
    over = true; turn = -1; legalSet = new Set(); render();
    const winner = blocked ? hands.map((hd, i) => [hd.reduce((a, c) => a + (c.r === 8 ? 50 : c.r > 10 ? 10 : c.r), 0), i]).sort((a, b) => a[0] - b[0])[0][1] : w;
    say(winner === 0 ? G.t('🎉 You win!') : G.t('{0} wins', NM[winner]));
    if (winner === 0) G.best('crazy8', (G.best('crazy8') || 0) + 1);
    G.overlay(winner === 0 ? G.t('You win! 🎉') : G.t('{0} wins', NM[winner]), blocked ? G.t('Game blocked — fewest points wins') : G.t('Went out first'), [[G.t('Play again'), start]]);
  }
  async function loop() {
    for (;;) {
      if (turn === 0) await humanTurn(); else await cpuTurn(turn);
      if (!hands[turn].length) return finish(turn);
      if (passes >= 3) return finish(0, true);
      turn = (turn + 1) % 3; render();
    }
  }
  function start() {
    const d = [];
    for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push({r, s});
    stock = G.shuffle(d); hands = [[], [], []]; over = false; passes = 0; legalSet = new Set();
    for (let i = 0; i < 7; i++) for (let p = 0; p < 3; p++) hands[p].push(stock.pop());
    hands.forEach(sortH);
    let t; do t = stock.pop(); while (t.r === 8 && (stock.unshift(t), true));
    disc = [t]; suit = t.s; turn = 0;
    loop();
  }
  start();
}});
