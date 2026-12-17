(function(){
const SU = '♠♥♦♣', RK = [, , '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const HN = ['High card', 'Pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush'];
const CSS = `.pc{flex:none;position:relative;width:50px;height:72px;background:#fff;border:1px solid #94a3b8;border-radius:7px;box-shadow:0 1px 3px #0003;color:#0f172a;font-weight:800}
.pc.red{color:#dc2626}.pc b{position:absolute;left:4px;top:3px;font-size:16px;line-height:1}
.pc i{position:absolute;left:4px;top:20px;font-style:normal;font-size:13px;line-height:1}
.pc u{position:absolute;right:5px;bottom:2px;text-decoration:none;font-size:28px;line-height:1}
.pc.sm{width:34px;height:48px;border-radius:5px}.pc.sm b{font-size:12px;left:3px;top:2px}.pc.sm i{font-size:10px;top:14px;left:3px}.pc.sm u{font-size:18px;right:3px}
.pc.back{background:repeating-linear-gradient(45deg,#3b82f6,#3b82f6 4px,#60a5fa 4px,#60a5fa 8px);border:2px solid #fff;box-shadow:0 0 0 1px #94a3b8}
.pc.ghost{background:#e2e8f0;border:1px dashed #94a3b8;box-shadow:none}
.pc.dim{opacity:.4}
.pk-opps{display:flex;gap:6px;width:100%;max-width:380px}
.pk-o{flex:1;background:#fff;border-radius:10px;padding:6px 4px;text-align:center;font-size:.8rem;box-shadow:0 1px 3px #0002;min-height:112px;border:2px solid transparent}
.pk-o.turn,.pk-me.turn{border-color:var(--acc)}.pk-o.out{opacity:.5}
.pk-o b{display:block}.pk-cards{display:flex;justify-content:center;gap:2px;margin:4px 0;min-height:48px}
.pk-board{display:flex;gap:4px;justify-content:center;margin:10px 0 4px}
.pk-me{background:#fff;border-radius:10px;padding:6px 10px;text-align:center;box-shadow:0 1px 3px #0002;border:2px solid transparent;width:100%;max-width:380px}
.pk-ctl{display:flex;flex-wrap:wrap;justify-content:center;min-height:110px}.pk-ctl .btn{flex:1 1 40%;min-height:48px;margin:3px}
.pk-ctl .btn.fold{background:#ef4444}`;
const deck52 = () => { const d = []; for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) d.push({r, s}); return d; };

function eval5(c) {
  const rs = c.map(x => x.r).sort((a, b) => b - a);
  const fl = c.every(x => x.s === c[0].s);
  let st = 0;
  if (new Set(rs).size === 5) { if (rs[0] - rs[4] === 4) st = rs[0]; else if (rs[0] === 14 && rs[1] === 5) st = 5; }
  const cnt = {}; rs.forEach(r => cnt[r] = (cnt[r] || 0) + 1);
  const g = Object.keys(cnt).map(Number).sort((a, b) => cnt[b] - cnt[a] || b - a);
  let cat, tb;
  if (st && fl) { cat = 8; tb = [st]; }
  else if (cnt[g[0]] === 4) { cat = 7; tb = g; }
  else if (cnt[g[0]] === 3 && cnt[g[1]] === 2) { cat = 6; tb = g; }
  else if (fl) { cat = 5; tb = rs; }
  else if (st) { cat = 4; tb = [st]; }
  else if (cnt[g[0]] === 3) { cat = 3; tb = g; }
  else if (cnt[g[0]] === 2 && cnt[g[1]] === 2) { cat = 2; tb = g; }
  else if (cnt[g[0]] === 2) { cat = 1; tb = g; }
  else { cat = 0; tb = rs; }
  let s = cat;
  for (let i = 0; i < 5; i++) s = s * 15 + (tb[i] || 0);
  return s;
}
// best 5-card hand out of 5..7 cards; higher score = better
function eval7(cs) {
  let best = -1; const n = cs.length;
  const pick = (start, arr) => {
    if (arr.length === 5) { const v = eval5(arr); if (v > best) best = v; return; }
    for (let i = start; i < n; i++) { arr.push(cs[i]); pick(i + 1, arr); arr.pop(); }
  };
  pick(0, []);
  return best;
}
const catOf = s => Math.floor(s / 759375);
G.pokerEval = {eval5, eval7, catOf, names: HN};

function equity(hole, board, nOpp, sims) {
  const used = new Set([...hole, ...board].map(k => k.r * 4 + k.s));
  const rest = deck52().filter(k => !used.has(k.r * 4 + k.s));
  let w = 0;
  for (let i = 0; i < sims; i++) {
    G.shuffle(rest);
    const fb = board.concat(rest.slice(nOpp * 2, nOpp * 2 + 5 - board.length));
    const me = eval7(hole.concat(fb));
    let top = -1;
    for (let o = 0; o < nOpp; o++) top = Math.max(top, eval7([rest[o * 2], rest[o * 2 + 1], ...fb]));
    w += me > top ? 1 : me === top ? .5 : 0;
  }
  return w / sims;
}

G.tr({"Texas Hold'em":"Texas Hold'em",'Poker vs 3 CPUs • blinds, all-in, side pots':'Póker 3 gép ellen • vakok, all-in, mellékpotok','You':'Te','High card':'Magas lap','Pair':'Pár','Two pair':'Két pár','Three of a kind':'Drill','Straight':'Sor','Flush':'Flöss','Full house':'Full','Four of a kind':'Póker','Straight flush':'Színsor','Fold':'Eldob','Check':'Passz','Call':'Megadom','Raise':'Emelés','Bet':'Tét','All-in':'All-in','SB':'KV','BB':'NV',' • bet {0}':' • tét {0}','Pot {0} • Blinds {1}/{2} • Hand #{3}':'Pot {0} • Vakok {1}/{2} • {3}. leosztás','All-in {0}':'All-in {0}','Call {0}':'Megadom {0}','Raise to {0}':'Emelés {0}-ra','Bet {0}':'Tét {0}','Your turn':'Te jössz','{0} is thinking…':'{0} gondolkodik…','Busted! 💸':'Elfogytál! 💸','Rebuy 1000 chips and keep playing?':'Újra beszállsz 1000 zsetonnal, és folytatod?','Rebuy':'Újra beszállok','New hand dealt':'Új leosztás kiosztva','Flop':'Flop','Turn':'Turn','River':'River','{0} wins {1}':'{0} nyer: {1}','{0} wins {1} with {2}':'{0} nyer: {1} ({2})','Pot {0} awarded • Hand #{1}':'Pot {0} kifizetve • {1}. leosztás','Next hand ▶':'Következő leosztás ▶'});
G.register({id: 'poker', name: "Texas Hold'em", icon: '♠️', mp: true,
  desc: 'Poker vs 3 CPUs • blinds, all-in, side pots', start(root) {
  const h = G.h, say = G.status(root);
  const LV = [10, 15, 25, 50, 75, 100, 150, 200];
  const NM = [G.t('You'), 'Ava', 'Ben', 'Cy'];
  const P = NM.map((name, i) => ({name, human: !i, chips: 1000, hand: [], bet: 0, total: 0, folded: false, allin: false, act: '', aggr: .8 + Math.random() * .5, bluff: .04 + Math.random() * .08}));
  let dealer = 3, board = [], cur = 0, minRaise = 20, BB = 20, handNo = 0, reveal = false, turn = -1, acted = new Set();
  const opps = h('div', {class: 'pk-opps'}), boardEl = h('div', {class: 'pk-board'}), info = h('div', {class: 'info'}),
    me = h('div', {class: 'pk-me'}), ctl = h('div', {class: 'pk-ctl ctl'});
  root.append(h('style', {}, CSS), opps, boardEl, info, me, ctl);
  const potSize = () => P.reduce((a, p) => a + p.total, 0);
  const r5 = x => Math.round(x / 5) * 5;
  const card = (c, sm) => h('div', {class: 'pc' + (sm ? ' sm' : '') + (c.s === 1 || c.s === 2 ? ' red' : '')}, h('b', {}, RK[c.r]), h('i', {}, SU[c.s]), h('u', {}, SU[c.s]));
  const back = () => h('div', {class: 'pc sm back'});
  function render() {
    opps.innerHTML = '';
    for (let i = 1; i < 4; i++) {
      const p = P[i];
      const cards = p.hand.length ? p.hand.map(c => (reveal && !p.folded) ? card(c, 1) : back()) : [];
      const el = h('div', {class: 'pk-o' + (turn === i ? ' turn' : '') + (p.folded ? ' out' : '')},
        h('b', {}, p.name + (dealer === i ? ' Ⓓ' : '')), '💰 ' + p.chips,
        h('div', {class: 'pk-cards', style: p.folded ? 'opacity:.25' : ''}, cards),
        h('div', {}, p.act + (p.bet && !p.folded ? G.t(' • bet {0}', p.bet) : '')));
      opps.append(el);
    }
    boardEl.innerHTML = '';
    for (let i = 0; i < 5; i++) boardEl.append(board[i] ? card(board[i]) : h('div', {class: 'pc ghost'}));
    info.textContent = G.t('Pot {0} • Blinds {1}/{2} • Hand #{3}', potSize(), BB / 2, BB, handNo);
    const p = P[0];
    me.className = 'pk-me' + (turn === 0 ? ' turn' : '');
    me.innerHTML = '';
    me.append(h('b', {}, G.t('You') + (dealer === 0 ? ' Ⓓ' : '') + ' • 💰 ' + p.chips + (p.bet ? G.t(' • bet {0}', p.bet) : '') + (p.act ? ' • ' + p.act : '')),
      h('div', {class: 'row', style: 'gap:6px;margin-top:4px;min-height:72px;' + (p.folded ? 'opacity:.4' : '')}, p.hand.map(c => card(c))));
  }
  const btn = (label, cls, fn) => h('button', {class: 'btn ' + cls, onclick: fn}, label);
  const waitBtn = (label) => new Promise(res => { ctl.innerHTML = ''; ctl.append(btn(label, '', () => { ctl.innerHTML = ''; res(); })); });
  function put(p, n) { n = Math.max(0, Math.min(n, p.chips)); p.chips -= n; p.bet += n; p.total += n; if (!p.chips) p.allin = true; }

  function askHuman(p) {
    return new Promise(res => {
      ctl.innerHTML = '';
      const tc = Math.min(cur - p.bet, p.chips), pot = potSize();
      const done = a => { ctl.innerHTML = ''; res(a); };
      if (cur > p.bet) ctl.append(btn(G.t('Fold'), 'fold', () => done({t: 'fold'})));
      ctl.append(btn(cur > p.bet ? (tc === p.chips ? G.t('All-in {0}', tc) : G.t('Call {0}', tc)) : G.t('Check'), 'alt', () => done({t: 'call'})));
      if (p.chips > cur - p.bet) {
        const maxTo = p.chips + p.bet, minTo = Math.min(maxTo, cur + minRaise);
        const opts = new Set([minTo, Math.min(maxTo, Math.max(minTo, r5(cur + (pot + tc) / 2))), Math.min(maxTo, Math.max(minTo, r5(cur + pot + tc))), maxTo]);
        [...opts].sort((a, b) => a - b).forEach(to => ctl.append(btn(to === maxTo ? G.t('All-in {0}', to) : cur ? G.t('Raise to {0}', to) : G.t('Bet {0}', to), '', () => done({t: 'raise', to}))));
      }
    });
  }
  async function cpuAct(p) {
    await G.sleep(600 + G.rand(500));
    const nOpp = P.filter(q => !q.folded).length - 1, eq = equity(p.hand, board, nOpp, 150);
    const base = 1 / (nOpp + 1), e = eq + (Math.random() - .5) * .08;
    const strong = base + (1 - base) * .4 / p.aggr;
    const tc = Math.min(cur - p.bet, p.chips), pot = potSize(), odds = tc / (pot + tc);
    const maxTo = p.chips + p.bet, minTo = Math.min(maxTo, cur + minRaise);
    const rz = f => Math.max(minTo, Math.min(maxTo, r5(cur + (pot + tc) * f)));
    const bluff = Math.random() < p.bluff;
    if (p.chips > cur - p.bet && ((e > strong && Math.random() < .75) || (bluff && tc < pot * .5))) {
      const to = e > .9 && Math.random() < .4 ? maxTo : rz(e > strong + .15 ? 1 : .5 + Math.random() * .3);
      return {t: 'raise', to};
    }
    if (tc === 0 || e > odds + .04 || (tc <= BB && e > base * .9)) return {t: 'call'};
    return {t: 'fold'};
  }
  function apply(p, a) {
    if (a.t === 'fold') { p.folded = true; p.act = G.t('Fold'); }
    else if (a.t === 'raise' && Math.min(a.to, p.chips + p.bet) > cur) {
      const before = cur, to = Math.min(a.to, p.chips + p.bet);
      put(p, to - p.bet);
      if (to - cur >= minRaise) minRaise = to - cur;
      cur = to; acted = new Set();
      p.act = p.allin ? G.t('All-in') : before ? G.t('Raise') : G.t('Bet');
    } else {
      const n = Math.min(cur - p.bet, p.chips); put(p, n);
      p.act = n === 0 ? G.t('Check') : p.allin ? G.t('All-in') : G.t('Call');
    }
    acted.add(p);
  }
  async function betting(start) {
    acted = new Set();
    let i = start;
    for (let guard = 0; guard < 200; guard++) {
      const live = P.filter(p => !p.folded);
      if (live.length === 1) return;
      const can = live.filter(p => !p.allin);
      if (can.every(p => acted.has(p) && p.bet === cur)) return;
      if (can.length <= 1 && can.every(p => p.bet >= cur)) return;
      const p = P[i]; i = (i + 1) % 4;
      if (p.folded || p.allin || (acted.has(p) && p.bet === cur)) continue;
      turn = P.indexOf(p); render();
      say(p.human ? G.t('Your turn') : G.t('{0} is thinking…', p.name));
      const a = p.human ? await askHuman(p) : await cpuAct(p);
      apply(p, a); turn = -1; render();
    }
  }
  function award(live) {
    const lv = [...new Set(P.map(p => p.total).filter(t => t > 0))].sort((a, b) => a - b);
    const scores = new Map(live.map(p => [p, live.length > 1 ? eval7(p.hand.concat(board)) : 0]));
    const won = new Map(); let prev = 0;
    const order = k => (P.indexOf(k) - dealer + 3) % 4;
    for (const t of lv) {
      const amt = P.filter(p => p.total >= t).length * (t - prev); prev = t;
      let el = live.filter(p => p.total >= t);
      if (!el.length) el = live.filter(p => p.total === Math.max(...live.map(q => q.total)));
      const top = Math.max(...el.map(p => scores.get(p)));
      const ws = el.filter(p => scores.get(p) === top).sort((a, b) => order(a) - order(b));
      const share = Math.floor(amt / ws.length);
      ws.forEach((p, k) => { const v = share + (k < amt - share * ws.length ? 1 : 0); p.chips += v; won.set(p, (won.get(p) || 0) + v); });
    }
    return {won, scores};
  }
  async function playHand() {
    for (const p of P) if (p.chips <= 0) {
      if (p.human) await new Promise(res => G.overlay(G.t('Busted! 💸'), G.t('Rebuy 1000 chips and keep playing?'), [[G.t('Rebuy'), res]]));
      p.chips = 1000;
    }
    handNo++; BB = LV[Math.min(LV.length - 1, Math.floor((handNo - 1) / 5))] * 2;
    const d = G.shuffle(deck52());
    board = []; reveal = false; turn = -1; dealer = (dealer + 1) % 4;
    for (const p of P) { p.hand = [d.pop(), d.pop()]; p.bet = p.total = 0; p.folded = p.allin = false; p.act = ''; }
    const sb = (dealer + 1) % 4, bb = (dealer + 2) % 4;
    put(P[sb], BB / 2); put(P[bb], BB); P[sb].act = G.t('SB'); P[bb].act = G.t('BB');
    cur = Math.max(P[sb].bet, P[bb].bet); minRaise = BB;
    render(); say(G.t('New hand dealt')); await G.sleep(500);
    for (let s = 0; s < 4; s++) {
      if (s > 0) {
        const n = s === 1 ? 3 : 1; for (let k = 0; k < n; k++) board.push(d.pop());
        for (const p of P) { p.bet = 0; if (!p.folded && !p.allin) p.act = ''; }
        cur = 0; minRaise = BB;
        render();
        say(['', G.t('Flop'), G.t('Turn'), G.t('River')][s]);
        await G.sleep(400);
      }
      if (P.filter(p => !p.folded).length > 1) await betting(s === 0 ? (bb + 1) % 4 : (dealer + 1) % 4);
      if (P.filter(p => !p.folded).length === 1) break;
      if (P.filter(p => !p.folded && !p.allin).length <= 1 && s < 3) { reveal = true; render(); await G.sleep(800); }
    }
    for (const p of P) p.bet = 0;
    const live = P.filter(p => !p.folded);
    if (live.length > 1) reveal = true;
    const pot = potSize();
    const {won, scores} = award(live);
    for (const p of P) p.total = 0;
    turn = -1; render();
    const msg = [...won].map(([p, v]) => live.length > 1 ? G.t('{0} wins {1} with {2}', p.name, v, G.t(HN[catOf(scores.get(p))])) : G.t('{0} wins {1}', p.name, v)).join(' • ');
    say((won.has(P[0]) ? '🎉 ' : '') + msg);
    info.textContent = G.t('Pot {0} awarded • Hand #{1}', pot, handNo);
    G.best('poker', P[0].chips);
    await waitBtn(G.t('Next hand ▶'));
  }
  (async () => { for (;;) await playHand(); })();
}});
})();
