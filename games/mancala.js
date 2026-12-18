G.tr({'Mancala':'Mancala','Kalah: sow seeds, capture':'Kalah: vess magokat, ejts foglyul','CPU ↑ (top)':'Gép ↑ (felül)','You ↓ (bottom) • tap a pit':'Te ↓ (alul) • koppints egy mélyedésre','CPU captures {0}!':'A gép elfog {0} magot!','Captured {0}!':'Elfogtál {0} magot!','You win {0}–{1}! 🎉':'Nyertél {0}–{1}! 🎉','CPU wins {0}–{1}':'A gép nyert {0}–{1}','Draw {0}–{1}':'Döntetlen {0}–{1}','CPU goes again':'A gép még egyszer lép','Extra turn! Go again':'Extra kör! Lépj még egyszer','Your turn':'Te jössz','CPU thinking…':'A gép gondolkodik…'});
G.register({id:'mancala',name:'Mancala',icon:'🥜',mp:true,desc:'Capture stones - African strategy game',start(root){
  const say=G.status(root);
  // board: 0-5 your pits (left→right), 6 your store, 7-12 CPU pits (CPU sows 7→12), 13 CPU store
  let b,turn,busy,over;
  const side=i=>i<6?0:1, store=p=>p?13:6;
  const sideEmpty=(b,p)=>{for(let i=p*7;i<p*7+6;i++)if(b[i])return false;return true};
  // returns {b, extra, path, ended}
  function apply(b0,i){
    const b=b0.slice(),p=side(i),opp=store(1-p),path=[];
    let n=b[i];b[i]=0;let j=i;
    while(n--){j=(j+1)%14;if(j===opp)j=(j+1)%14;b[j]++;path.push(j)}
    let extra=j===store(p),cap=0;
    if(!extra&&side(j)===p&&j!==store(p)&&b[j]===1&&b[12-j]>0){cap=b[12-j]+1;b[store(p)]+=cap;b[j]=0;b[12-j]=0}
    let ended=false;
    if(sideEmpty(b,0)||sideEmpty(b,1)){ended=true;for(let q=0;q<2;q++)for(let k=q*7;k<q*7+6;k++){b[store(q)]+=b[k];b[k]=0}}
    return {b,extra:extra&&!ended,path,ended,cap};
  }
  const moves=(b,p)=>{const r=[];for(let i=p*7;i<p*7+6;i++)if(b[i])r.push(i);return r};
  // negamax-style alpha-beta; value from CPU (player 1) perspective
  function ab(b,p,d,al,be){
    if(sideEmpty(b,0)||sideEmpty(b,1)||d===0)return b[13]-b[6];
    const ms=moves(b,p);if(p===1)ms.reverse();
    if(p===1){let v=-1e9;for(const m of ms){const r=apply(b,m);const x=ab(r.b,r.extra?1:0,d-1,al,be);if(x>v)v=x;if(v>al)al=v;if(al>=be)break}return v}
    let v=1e9;for(const m of ms){const r=apply(b,m);const x=ab(r.b,r.extra?0:1,d-1,al,be);if(x<v)v=x;if(v<be)be=v;if(al>=be)break}return v;
  }
  function cpuPick(){
    let best=-1,bv=-1e9;
    for(const m of G.shuffle(moves(b,1))){const r=apply(b,m);const v=ab(r.b,r.extra?1:0,7,-1e9,1e9)+(r.extra?.5:0);if(v>bv){bv=v;best=m}}
    return best;
  }
  const top=G.h('div',{class:'row',style:'gap:6px'}),bot=G.h('div',{class:'row',style:'gap:6px'});
  const W=Math.min(56,Math.floor((innerWidth-24-7*6)/8)),S=W+'px';
  const stoneEl=n=>{const e=G.h('div',{style:`width:${W}px;height:${W*2.4}px;border-radius:${W/2}px;background:#fde68a;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:${W*.45}px;flex:none`});e.textContent=n;return e};
  const el=[];
  const mk=(i,tap)=>{const e=G.h('button',{class:'cell',style:`width:${S};height:${S};border-radius:50%;font-size:${W*.42}px;background:#e2e8f0`,onclick:tap?()=>play(i):null});el[i]=e;return e};
  for(let c=0;c<6;c++){top.append(mk(12-c,false));bot.append(mk(c,true))}
  const sL=stoneEl(0),sR=stoneEl(0);el[13]=sL;el[6]=sR;
  sL.style.background='#fecaca';sR.style.background='#bfdbfe';
  const mid=G.h('div',{style:'display:flex;flex-direction:column;gap:6px'},top,bot);
  root.append(G.h('div',{class:'info'},G.t('CPU ↑ (top)')),G.h('div',{style:'display:flex;gap:6px;align-items:center;margin:6px 0'},sL,mid,sR),G.h('div',{class:'info'},G.t('You ↓ (bottom) • tap a pit')));
  const render=(bb=b)=>{for(let i=0;i<14;i++)el[i].textContent=bb[i];for(let i=0;i<14;i++)if(i!==6&&i!==13)el[i].style.opacity=bb[i]?1:.5;
    if(turn===0&&!busy&&!over)for(let i=0;i<6;i++)el[i].style.background=bb[i]?'#bfdbfe':'#e2e8f0';else for(let i=0;i<6;i++)el[i].style.background='#e2e8f0';
    for(let i=7;i<13;i++)el[i].style.background='#e2e8f0'};
  async function run(i){
    busy=true;
    const r=apply(b,i),d=b.slice();d[i]=0;render(d);
    for(const j of r.path){await G.sleep(220);d[j]++;render(d);G.beep(300+j*20,.05)}
    if(r.cap){await G.sleep(250);G.vibe(20);say(side(i)?G.t('CPU captures {0}!',r.cap):G.t('Captured {0}!',r.cap))}
    b=r.b;await G.sleep(r.cap?300:100);render();busy=false;
    if(r.ended){over=true;const a=b[6],c=b[13];say(a>c?G.t('You win {0}–{1}! 🎉',a,c):a<c?G.t('CPU wins {0}–{1}',c,a):G.t('Draw {0}–{1}',a,a));return}
    turn=r.extra?side(i):1-side(i);
    next(r.extra?(side(i)?G.t('CPU goes again'):G.t('Extra turn! Go again')):'');
  }
  async function next(msg){
    render();
    if(turn===0){say(msg||G.t('Your turn'));return}
    say(msg||G.t('CPU thinking…'));busy=true;await G.sleep(500);const m=cpuPick();busy=false;run(m);
  }
  function play(i){if(busy||over||turn!==0||!b[i])return;run(i)}
  b=[4,4,4,4,4,4,0,4,4,4,4,4,4,0];turn=0;busy=false;over=false;render();say(G.t('Your turn'));
}});
