G.tr({'Backgammon':'Triktrak','Race, hit and bear off':'Versenyezz, üss le és vidd le a korongokat','🎲 Roll':'🎲 Dobás','↩ Undo':'↩ Vissza','OFF':'KI','Turn complete':'A kör véget ért','No legal moves — turn skipped':'Nincs érvényes lépés — kimarad a kör','{0} moves left — tap a checker':'{0} lépés maradt — koppints egy korongra','{0} move left — tap a checker':'{0} lépés maradt — koppints egy korongra','Tap a highlighted destination':'Koppints egy kiemelt célmezőre','Tap a checker':'Koppints egy korongra','You win! 🎉':'Nyertél! 🎉','CPU wins':'A gép nyert','Bear-off complete: {0} – {1}':'Kivitel kész: {0} – {1}','Close':'Bezár','CPU rolling…':'A gép dob…','CPU has no legal moves':'A gépnek nincs érvényes lépése','CPU hit you!':'A gép leütött!','CPU moving…':'A gép lép…','You are on the bar — roll':'A bárban vagy — dobj','Your turn — roll the dice':'Te jössz — dobj a kockával','You are white ⚪ moving 24→1. Roll to start':'Te vagy a fehér ⚪, 24→1 irányba lépsz. Dobj a kezdéshez'});
G.register({id:'backgammon',name:'Backgammon',icon:'🎲',mp:true,desc:'Ancient dice and strategy game',start(root){
  const say=G.status(root);
  // State: a[1..24] signed counts (+ you, − CPU), bar[0]=you bar[1]=CPU, off[0]/off[1].
  // You move 24→1 (home 1-6); CPU moves 1→24 (home 19-24). "Relative" r: mover's own distance (24 = start, 1 = last point, 25 = bar).
  const pi=p=>p===1?0:1;
  const at=(s,p,r)=>s.a[p===1?r:25-r]*p;
  const key=s=>s.a.join(',')+'|'+s.bar+'|'+s.off;
  const clone=s=>({a:s.a.slice(),bar:s.bar.slice(),off:s.off.slice()});
  function newState(){const a=new Array(25).fill(0);a[24]=2;a[13]=5;a[8]=3;a[6]=5;a[1]=-2;a[12]=-5;a[17]=-3;a[19]=-5;return {a,bar:[0,0],off:[0,0]}}
  const allHome=(s,p)=>{if(s.bar[pi(p)])return false;for(let r=7;r<=24;r++)if(at(s,p,r)>0)return false;return true};
  function single(s,p,d){
    const out=[];
    if(s.bar[pi(p)]){const t=25-d;if(at(s,p,t)>=-1)out.push({from:25,to:t,die:d});return out}
    const home=allHome(s,p);
    for(let r=1;r<=24;r++){if(at(s,p,r)<=0)continue;const t=r-d;
      if(t>=1){if(at(s,p,t)>=-1)out.push({from:r,to:t,die:d})}
      else if(home){if(t===0)out.push({from:r,to:0,die:d});else{let higher=false;for(let q=r+1;q<=6;q++)if(at(s,p,q)>0)higher=true;if(!higher)out.push({from:r,to:0,die:d})}}}
    return out;
  }
  function doMove(s,p,m){
    const n=clone(s),i=p===1?m=>m:m=>25-m;
    if(m.from===25)n.bar[pi(p)]--;else n.a[i(m.from)]-=p;
    if(m.to===0)n.off[pi(p)]++;
    else{const ti=i(m.to);if(n.a[ti]*p===-1){n.a[ti]=0;n.bar[pi(-p)]++}n.a[ti]+=p}
    return n;
  }
  let memo=new Map();
  function maxLen(s,p,dice){
    if(!dice.length)return 0;
    const k=key(s)+p+dice.join('');
    if(memo.has(k))return memo.get(k);
    let best=0;const tried=new Set();
    for(let di=0;di<dice.length;di++){const d=dice[di];if(tried.has(d))continue;tried.add(d);
      const rest=dice.filter((_,j)=>j!==di);
      for(const m of single(s,p,d)){best=Math.max(best,1+maxLen(doMove(s,p,m),p,rest));if(best===dice.length)break}
      if(best===dice.length)break}
    memo.set(k,best);return best;
  }
  // all allowed next moves obeying the "use as many dice as possible / larger die" rules
  function allowed(s,p,dice){
    const L=maxLen(s,p,dice);if(!L)return [];
    let out=[];const tried=new Set();
    for(let di=0;di<dice.length;di++){const d=dice[di];if(tried.has(d))continue;tried.add(d);
      const rest=dice.filter((_,j)=>j!==di);
      for(const m of single(s,p,d))if(1+maxLen(doMove(s,p,m),p,rest)===L)out.push(m)}
    if(L===1&&dice.length===2&&dice[0]!==dice[1]){const mx=Math.max(...dice);if(out.some(m=>m.die===mx))out=out.filter(m=>m.die===mx)}
    return out;
  }
  const pips=(s,p)=>{let t=s.bar[pi(p)]*25;for(let r=1;r<=24;r++){const c=at(s,p,r);if(c>0)t+=c*r}return t};
  const SHOT=[0,11,12,14,15,15,17,6,6,5,3,2,3];
  function evalS(s,p){ // higher is better for p
    const o=-p;let v=(pips(s,o)-pips(s,p))*1.0+(s.off[pi(p)]-s.off[pi(o)])*2;
    v+=s.bar[pi(o)]*14-s.bar[pi(p)]*14;
    const oppBar=s.bar[pi(o)]>0;
    let prime=0;
    for(let r=1;r<=24;r++){const c=at(s,p,r);
      if(c===1){ // blot: how likely can the opponent hit it
        let pr=0;
        const od=25-r; // opponent's relative point of my relative r is 25-r
        for(let q=od+1;q<=25;q++){const oc=q===25?s.bar[pi(o)]:at(s,o,q);if(oc>0){const dist=q-od;if(dist<=12)pr+=SHOT[dist]/36*(q===25?1.2:1)}}
        pr=Math.min(pr,.9);
        v-=pr*(25-r+12)*(oppBar?.7:1);
        if(r>=19)v-=1;
      }else if(c>=2){v+=3+(r<=6?2:0)+(r>=7&&r<=12?1.5:0);prime++;if(c>4)v-=(c-4)*.5}
      else prime=0;
      if(c>=2&&r<=11&&at(s,p,r+1)>=2)v+=1.5;
    }
    return v;
  }
  function cpuSeq(s,p,dice){
    let best=null,bv=-1e9;const seen=new Set();
    (function rec(st,ds,path){
      const al=allowed(st,p,ds);
      if(!al.length){const k=key(st);if(seen.has(k))return;seen.add(k);const v=evalS(st,p)+Math.random()*.3;if(v>bv){bv=v;best=path}return}
      const sk=new Set();
      for(const m of al){const k=m.from+'-'+m.die;if(sk.has(k))continue;sk.add(k);
        const ds2=ds.slice();ds2.splice(ds2.indexOf(m.die),1);rec(doMove(st,p,m),ds2,path.concat(m))}
    })(s,dice,[]);
    return best||[];
  }
  // ---- UI ----
  let S=newState(),turn=1,dice=[],used=[],hist=[],sel=null,busy=false,over=false,hl=[],rolled=false,lastTo=-1;
  const W=Math.min(innerWidth-20,400),u=W/14,TH=6*u,H=TH*2+u*.5,pad=u*.25;
  const [cv,cx]=G.canvas(root,W,H+pad*2);cv.style.background='#f5e6c4';
  const diceEl=G.h('div',{class:'row',style:'font-size:2.6rem;min-height:3.4rem;gap:10px'});
  const rollBtn=G.h('button',{class:'btn',onclick:()=>humanRoll()},G.t('🎲 Roll')),undoBtn=G.h('button',{class:'btn alt',onclick:()=>undo()},G.t('↩ Undo'));
  root.append(diceEl,G.h('div',{class:'row'},rollBtn,undoBtn));
  const colX=pt=>{const c=pt>=13?(pt<=18?pt-13:pt-19+7):(pt>=7?12-pt:13-pt);return c*u};
  const isTop=pt=>pt>=13;
  const F='⚀⚁⚂⚃⚄⚅';
  function checker(x,y,p,lbl){cx.beginPath();cx.arc(x,y,u*.43,0,7);cx.fillStyle=p===1?'#f8fafc':'#1e293b';cx.fill();cx.strokeStyle=p===1?'#475569':'#000';cx.lineWidth=1.5;cx.stroke();
    if(lbl){cx.fillStyle=p===1?'#0f172a':'#f8fafc';cx.font=`700 ${u*.5}px sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(lbl,x,y+1)}}
  function stack(x0,top,n,p,fromTop){ // draw a stack of checkers in column starting at edge
    const max=5,step=n>max?(TH-u)/(n-1):u*.9;
    for(let k=0;k<n;k++){const y=fromTop?pad+u*.45+k*Math.min(step,u*.9):pad+H-u*.45-k*Math.min(step,u*.9);checker(x0+u/2,y,p,n>max&&k===n-1?n:0)}
  }
  function draw(){
    cx.clearRect(0,0,W,H+pad*2);cx.fillStyle='#f5e6c4';cx.fillRect(0,0,W,H+pad*2);
    cx.fillStyle='#c9a96a';cx.fillRect(6*u,pad,u,H);cx.fillRect(13*u,pad,u,H);
    cx.fillStyle='#e9d5a1';cx.fillRect(13*u+2,pad+2,u-4,H-4);
    for(let pt=1;pt<=24;pt++){
      const x=colX(pt),top=isTop(pt),dark=pt%2===0;
      cx.beginPath();
      if(top){cx.moveTo(x,pad);cx.lineTo(x+u,pad);cx.lineTo(x+u/2,pad+TH)}else{cx.moveTo(x,pad+H);cx.lineTo(x+u,pad+H);cx.lineTo(x+u/2,pad+H-TH)}
      cx.closePath();cx.fillStyle=dark?'#b45309':'#fbbf77';cx.fill();
      if(hl.some(m=>m.to===pt)){cx.fillStyle='#22c55e99';cx.fill();cx.strokeStyle='#16a34a';cx.lineWidth=2;cx.stroke()}
      if(sel===pt){cx.strokeStyle='#0ea5e9';cx.lineWidth=3;cx.stroke()}
      const c=S.a[pt];if(c)stack(x,top,Math.abs(c),c>0?1:-1,top);
      if(pt===lastTo){cx.fillStyle='#ef4444';cx.beginPath();cx.arc(x+u/2,top?pad+TH+5:pad+H-TH-5,3,0,7);cx.fill()}
    }
    // bar
    if(S.bar[1])stack(6*u,0,S.bar[1],-1,true);
    if(S.bar[0]){stack(6*u,0,S.bar[0],1,false);if(sel===25){cx.strokeStyle='#0ea5e9';cx.lineWidth=3;cx.strokeRect(6*u+2,pad+H/2,u-4,H/2-2)}}
    // off trays
    const tray=(n,p,topSide)=>{for(let k=0;k<n;k++){const y=topSide?pad+4+k*(H/2-8)/15:pad+H-4-(k+1)*(H/2-8)/15+ (H/2-8)/15*0;
      cx.fillStyle=p===1?'#f8fafc':'#1e293b';cx.strokeStyle=p===1?'#475569':'#000';cx.lineWidth=1;cx.fillRect(13*u+4,topSide?y:y,u-8,(H/2-8)/15-1);cx.strokeRect(13*u+4,y,u-8,(H/2-8)/15-1)}};
    tray(S.off[1],-1,true);tray(S.off[0],1,false);
    if(hl.some(m=>m.to===0)){cx.fillStyle='#22c55e88';cx.fillRect(13*u+2,pad+H/2,u-4,H/2-2);cx.fillStyle='#052e16';cx.font=`700 ${u*.45}px sans-serif`;cx.textAlign='center';cx.fillText(G.t('OFF'),13*u+u/2,pad+H*.75)}
    // dice
    diceEl.innerHTML='';
    dice.forEach((d,i)=>diceEl.append(G.h('span',{style:used[i]?'opacity:.25':''},F[d-1])));
    undoBtn.disabled=!hist.length||turn!==1||busy;
  }
  const remaining=()=>dice.filter((_,i)=>!used[i]);
  function mark(d){const i=dice.findIndex((x,j)=>x===d&&!used[j]);if(i>=0)used[i]=true}
  function humanRoll(){
    if(busy||over||turn!==1||rolled)return;
    dice=[1+G.rand(6),1+G.rand(6)];if(dice[0]===dice[1])dice=[dice[0],dice[0],dice[0],dice[0]];
    used=dice.map(()=>false);rolled=true;hist=[];sel=null;hl=[];memo=new Map();rollBtn.disabled=true;G.beep(500,.05);
    afterHumanMove();
  }
  function srcs(){return [...new Set(allowed(S,1,remaining()).map(m=>m.from))]}
  function afterHumanMove(){
    const al=allowed(S,1,remaining());
    if(!al.length){
      draw();say(hist.length?G.t('Turn complete'):G.t('No legal moves — turn skipped'));busy=true;
      G.later(()=>{busy=false;endHuman()},hist.length?400:1200);return;
    }
    sel=null;hl=[];
    if(S.bar[0]){select(25)}
    else say(remaining().length>1?G.t('{0} moves left — tap a checker',remaining().length):G.t('{0} move left — tap a checker',remaining().length));
    draw();
  }
  function select(from){sel=from;hl=allowed(S,1,remaining()).filter(m=>m.from===from);say(G.t('Tap a highlighted destination'));draw()}
  function undo(){if(busy||over||turn!==1||!hist.length)return;const h=hist.pop();S=h.s;used=h.used;lastTo=-1;sel=null;hl=[];afterHumanMove()}
  function tap(e){
    if(busy||over||turn!==1||!rolled)return;
    const [x,y]=cv.pos(e),col=Math.floor(x/u),bottom=y>pad+H/2;
    let pt=null;
    if(col===13)pt=0;else if(col===6)pt=bottom?25:-1;
    else if(col>=0&&col<=12&&col!==6)pt=bottom?(col<6?12-col:13-col):(col<6?13+col:12+col);
    if(pt===null||pt<0)return;
    if(pt===0&&!bottom)return;
    const dest=hl.filter(m=>m.to===pt);
    if(sel!==null&&dest.length){const m=dest.reduce((a,b)=>b.die<a.die?b:a);hist.push({s:S,used:used.slice()});S=doMove(S,1,m);mark(m.die);lastTo=pt;G.beep(400,.05);G.vibe(8);afterHumanMove();return}
    if(pt>=1&&srcs().includes(pt)){select(pt);return}
    if(sel!==null){sel=null;hl=[];say(G.t('Tap a checker'));draw()}
  }
  cv.addEventListener('click',tap);
  function endHuman(){
    rolled=false;dice=[];used=[];hl=[];sel=null;
    if(S.off[0]===15){fin();return}
    turn=-1;draw();cpuTurn();
  }
  function fin(){over=true;const w=S.off[0]===15;say(w?G.t('You win! 🎉'):G.t('CPU wins'));G.overlay(w?G.t('You win! 🎉'):G.t('CPU wins'),G.t('Bear-off complete: {0} – {1}',S.off[0],S.off[1]),[[G.t('Close'),()=>{}]]);draw()}
  async function cpuTurn(){
    busy=true;say(G.t('CPU rolling…'));await G.sleep(600);
    dice=[1+G.rand(6),1+G.rand(6)];if(dice[0]===dice[1])dice=[dice[0],dice[0],dice[0],dice[0]];
    used=dice.map(()=>false);memo=new Map();draw();
    const seq=cpuSeq(S,-1,dice.slice());
    if(!seq.length){say(G.t('CPU has no legal moves'));await G.sleep(1200)}
    for(const m of seq){await G.sleep(650);S=doMove(S,-1,m);mark(m.die);lastTo=25-m.to;draw();G.beep(300,.05);
      say(S.bar[0]?G.t('CPU hit you!'):G.t('CPU moving…'))}
    await G.sleep(300);busy=false;
    if(S.off[1]===15){fin();return}
    turn=1;dice=[];used=[];lastTo=-1;rolled=false;rollBtn.disabled=false;draw();
    say(S.bar[0]?G.t('You are on the bar — roll'):G.t('Your turn — roll the dice'));
  }
  draw();say(G.t('You are white ⚪ moving 24→1. Roll to start'));
}});
