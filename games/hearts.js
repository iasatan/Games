G.register({id: 'hearts', name: 'Hearts', icon: '♥️', mp: true,
  desc: '4 players • pass 3 left (skipped every 4th hand) • Q♠=13 • shoot the moon • first to 100 ends', start(root) {
  const h = G.h, say = G.status(root);
  const SU = '♣♦♠♥', RK = [, , '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  const NM = ['You', 'Ava', 'Ben', 'Cy'];
  const CSS = `.pc{flex:none;position:relative;width:50px;height:72px;background:#fff;border:1px solid #94a3b8;border-radius:7px;box-shadow:0 1px 3px #0003;color:#0f172a;font-weight:800}
.pc.red{color:#dc2626}.pc b{position:absolute;left:4px;top:3px;font-size:16px;line-height:1}
.pc i{position:absolute;left:4px;top:20px;font-style:normal;font-size:13px;line-height:1}
.pc u{position:absolute;right:5px;bottom:2px;text-decoration:none;font-size:28px;line-height:1}
.pc.ghost{background:#e2e8f0;border:1px dashed #94a3b8;box-shadow:none}
.pc.dim{opacity:.45}.pc.ok{transform:translateY(-8px);box-shadow:0 0 0 2px var(--acc),0 2px 6px #0004}
.pc.sel{transform:translateY(-18px);box-shadow:0 0 0 3px #f472b6,0 2px 6px #0004}
.ht-sc{display:flex;gap:6px;width:100%;max-width:380px}
.ht-sc div{flex:1;background:#fff;border-radius:10px;padding:5px 2px;text-align:center;font-size:.78rem;box-shadow:0 1px 3px #0002;border:2px solid transparent}
.ht-sc div.turn{border-color:var(--acc)}
.ht-t{display:grid;grid-template-columns:repeat(3,64px);grid-template-rows:repeat(3,76px);gap:4px;justify-content:center;align-items:center;justify-items:center;margin:10px 0 2px}
.ht-t small{font-size:.7rem;color:var(--mut)}
.ht-hand{width:100%;overflow-x:auto;padding:24px 4px 6px}.ht-hand>div{display:flex;width:max-content;margin:0 auto}
.ht-ctl{display:flex;justify-content:center;min-height:56px}.ht-ctl .btn{min-height:48px;min-width:140px}`;
  const sc = h('div', {class: 'ht-sc'}), tbl = h('div', {class: 'ht-t'}), info = h('div', {class: 'info'}),
    handEl = h('div', {class: 'ht-hand'}), ctl = h('div', {class: 'ht-ctl ctl'});
  root.append(h('style', {}, CSS), sc, tbl, info, handEl, ctl);
  const pts = c => c.s === 3 ? 1 : c.s === 2 && c.r === 12 ? 13 : 0;
  const card = c => h('div', {class: 'pc' + (c.s === 1 || c.s === 3 ? ' red' : '')}, h('b', {}, RK[c.r]), h('i', {}, SU[c.s]), h('u', {}, SU[c.s]));
  const name = c => RK[c.r] + SU[c.s];
  const sortH = a => a.sort((x, y) => x.s - y.s || x.r - y.r);
  let total = [0, 0, 0, 0], hands, trick = [], taken, broken, first, turn = -1, handNo = 0, legalSet = new Set(), selected = new Set(), onPick = null, passing = false, over = false;
  function legal(hand, tr, brk, fst) {
    if (tr.length) {
      const f = hand.filter(c => c.s === tr[0].c.s);
      if (f.length) return f;
      if (fst) { const np = hand.filter(c => !pts(c)); if (np.length) return np; }
      return hand;
    }
    if (fst) return hand.filter(c => c.s === 0 && c.r === 2);
    if (!brk) { const nh = hand.filter(c => c.s !== 3); if (nh.length) return nh; }
    return hand;
  }
  function render() {
    sc.innerHTML = '';
    NM.forEach((n, i) => sc.append(h('div', {class: turn === i ? 'turn' : ''}, h('b', {}, n), h('br'), `Total ${total[i]}`, h('br'), `Hand ${taken ? taken[i] : 0}`)));
    tbl.innerHTML = '';
    // grid cells: top(1), left(3), center(4), right(5), bottom(7)
    const pos = {2: 1, 1: 3, 3: 5, 0: 7};
    for (let i = 0; i < 9; i++) {
      const p = Object.keys(pos).find(k => pos[k] === i);
      if (p == null) { tbl.append(h('div')); continue; }
      const t = trick.find(x => x.p === +p);
      tbl.append(t ? card(t.c) : h('div', {class: 'pc ghost', style: 'display:flex;align-items:center;justify-content:center'}, h('small', {}, NM[p])));
    }
    info.textContent = broken ? '💔 Hearts broken' : 'Hearts not yet broken';
    handEl.innerHTML = '';
    const row = h('div', {}), hand = hands ? hands[0] : [], n = hand.length;
    const step = n > 1 ? Math.min(54, (350 - 50) / (n - 1)) : 0;
    hand.forEach((c, i) => {
      const e = card(c);
      if (i) e.style.marginLeft = (step - 50) + 'px';
      if (selected.has(c)) e.classList.add('sel');
      if (legalSet.has(c)) { e.classList.add('ok'); e.onclick = () => onPick && onPick(c); }
      else if (turn === 0 || passing) e.classList.add('dim');
      row.append(e);
    });
    handEl.append(row);
  }
  function cpuPass(hand) {
    const risk = c => c.s === 2 && c.r === 12 ? 100 : c.s === 2 && c.r > 12 ? 60 : c.s === 3 ? 10 + c.r * 2 : c.r + (c.s === 0 && c.r === 2 ? -30 : 0);
    return [...hand].sort((a, b) => risk(b) - risk(a)).slice(0, 3);
  }
  function cpuChoose(p, ls) {
    const hand = hands[p];
    if (!trick.length) {
      const bad = c => c.s === 2 && c.r >= 12 ? 20 : c.s === 3 ? 30 : 0;
      return [...ls].sort((a, b) => (a.r + bad(a)) - (b.r + bad(b)))[0];
    }
    const ls0 = trick[0].c.s, follow = ls.filter(c => c.s === ls0).length > 0 && ls[0].s === ls0;
    if (follow) {
      const win = Math.max(...trick.filter(t => t.c.s === ls0).map(t => t.c.r));
      const under = ls.filter(c => c.r < win).sort((a, b) => b.r - a.r);
      if (under.length) return under[0];
      const low = [...ls].sort((a, b) => a.r - b.r);
      const worth = trick.reduce((a, t) => a + pts(t.c), 0);
      if (trick.length === 3 && worth === 0) { const safe = low.filter(c => !pts(c)); return (safe.length ? safe : low).slice(-1)[0]; }
      return low[0];
    }
    const q = ls.find(c => c.s === 2 && c.r === 12); if (q) return q;
    const hs = ls.filter(c => c.s === 3).sort((a, b) => b.r - a.r); if (hs.length) return hs[0];
    return [...ls].sort((a, b) => b.r - a.r)[0];
  }
  const pickHuman = ls => new Promise(res => { legalSet = new Set(ls); onPick = c => { if (!legalSet.has(c)) return; legalSet = new Set(); onPick = null; res(c); }; render(); });
  async function passPhase() {
    passing = true; turn = -1;
    const give = [cpuPass(hands[1]), cpuPass(hands[2]), cpuPass(hands[3])];
    selected = new Set(); legalSet = new Set(hands[0]);
    const mine = await new Promise(res => {
      const upd = () => {
        ctl.innerHTML = '';
        ctl.append(h('button', {class: 'btn', disabled: selected.size === 3 ? null : 'disabled', onclick: () => { ctl.innerHTML = ''; res([...selected]); }}, selected.size === 3 ? 'Pass 3 cards ▶' : `Select ${3 - selected.size} more`));
        if (selected.size === 3) ctl.firstChild.removeAttribute('disabled'); else ctl.firstChild.setAttribute('disabled', '');
        render();
      };
      onPick = c => { if (selected.has(c)) selected.delete(c); else if (selected.size < 3) selected.add(c); upd(); };
      say('Pick 3 cards to pass to Ava (left)'); upd();
    });
    give.unshift(mine);
    legalSet = new Set(); selected = new Set(); onPick = null; passing = false;
    const recvd = give[3];
    for (let p = 0; p < 4; p++) hands[p] = hands[p].filter(c => !give[p].includes(c)).concat(give[(p + 3) % 4]);
    hands.forEach(sortH);
    say('You received ' + recvd.map(name).join(' ')); render(); await G.sleep(1800);
  }
  async function playHand() {
    const d = [];
    for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) d.push({r, s});
    G.shuffle(d);
    hands = [0, 1, 2, 3].map(i => sortH(d.slice(i * 13, i * 13 + 13)));
    taken = [0, 0, 0, 0]; broken = false; trick = []; turn = -1;
    const wins = [0, 0, 0, 0];
    render();
    if (handNo % 4 !== 3) await passPhase(); else { say('Hold hand — no passing'); await G.sleep(900); }
    handNo++;
    let lead = hands.findIndex(hd => hd.some(c => c.s === 0 && c.r === 2));
    for (let t = 0; t < 13; t++) {
      first = t === 0; trick = [];
      for (let k = 0; k < 4; k++) {
        const p = (lead + k) % 4; turn = p; render();
        const ls = legal(hands[p], trick, broken, first);
        let c;
        if (p === 0) { say(k === 0 ? 'Your lead' : 'Your turn'); c = await pickHuman(ls); }
        else { say(NM[p] + ' is thinking…'); await G.sleep(600 + G.rand(300)); c = cpuChoose(p, ls); }
        hands[p].splice(hands[p].indexOf(c), 1); trick.push({p, c});
        if (c.s === 3) broken = true;
        render(); G.beep(300 + c.r * 10, .05);
      }
      const ls0 = trick[0].c.s;
      const w = trick.filter(x => x.c.s === ls0).sort((a, b) => b.c.r - a.c.r)[0].p;
      const worth = trick.reduce((a, x) => a + pts(x.c), 0);
      taken[w] += worth; wins[w]++; turn = w; render();
      say(NM[w] + ' takes the trick' + (worth ? ` (+${worth})` : '')); await G.sleep(1100);
      lead = w;
    }
    trick = []; turn = -1;
    const moon = taken.findIndex(x => x === 26);
    let add = taken.slice(), msg;
    if (moon >= 0) { add = add.map((_, i) => i === moon ? 0 : 26); msg = (moon === 0 ? 'You shot' : NM[moon] + ' shot') + ' the moon! Everyone else +26'; }
    else msg = 'Hand points: ' + NM.map((n, i) => n + ' ' + taken[i]).join(', ');
    add.forEach((a, i) => total[i] += a);
    render(); say(msg);
    const lo = Math.min(...total), end = Math.max(...total) >= 100;
    const board = NM.map((n, i) => `${n}: ${total[i]}`).join('  •  ');
    await new Promise(res => G.overlay(end ? (total[0] === lo ? 'You win! 🎉' : NM[total.indexOf(lo)] + ' wins') : 'Hand over', msg + '\nTotals — ' + board, [[end ? 'New game' : 'Next hand', res]]));
    if (end) { if (total[0] === lo) G.best('hearts', total[0], true); total = [0, 0, 0, 0]; handNo = 0; }
  }
  (async () => { for (;;) await playHand(); })();
}});
