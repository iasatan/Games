G.tr({'Tactics':'Taktika','Mini turn-based battle':'Mini körönkénti csata','Knight':'Lovag','Archer':'Íjász','Mage':'Varázsló','Healer':'Gyógyító','✋ Wait':'✋ Vár','↩ Cancel':'↩ Mégse','End Turn':'Kör vége','{0} {1}  HP {2}/{3} • Move {4} • Range {5} • Heal {6}':'{0} {1}  Élet {2}/{3} • Lépés {4} • Táv {5} • Gyógy {6}','{0} {1}  HP {2}/{3} • Move {4} • Range {5} • Dmg {6} (splash {7})':'{0} {1}  Élet {2}/{3} • Lépés {4} • Táv {5} • Sebzés {6} (szórt {7})','{0} {1}  HP {2}/{3} • Move {4} • Range {5} • Dmg {6}':'{0} {1}  Élet {2}/{3} • Lépés {4} • Táv {5} • Sebzés {6}','Your turn':'Te jössz','Tap a blue tile to move (or your unit to attack from here)':'Koppints egy kék mezőre a lépéshez (vagy az egységedre a támadáshoz innen)','Tap a target, or Wait':'Koppints egy célpontra, vagy Vár','No targets — tap Wait':'Nincs célpont — koppints a Vár gombra','Your turn — pick another unit or End Turn':'Te jössz — válassz másik egységet vagy Kör vége','{0} heals {1} +{2}':'{0} gyógyítja: {1} +{2}','{0} hits {1} for {2}':'{0} megsebzi: {1} ({2})','CPU {0}':'Gép: {0}',' + splash':' + szórt sebzés','{0} (enemy)':'{0} (ellenség)',' — {0} defeated!':' — {0} legyőzve!','Victory! 🎉':'Győzelem! 🎉','Defeat':'Vereség','All enemy units eliminated.':'Minden ellenséges egység megsemmisült.','All your units have fallen.':'Minden egységed elesett.','Close':'Bezár','Enemy turn…':'Ellenség köre…','CPU {0} heals {1}':'Gép: {0} gyógyítja: {1}','CPU {0} hits your {1} for {2}':'Gép: {0} megsebzi a(z) {1} egységedet ({2})','Tap one of your blue units (bottom) • defeat all enemies':'Koppints egy kék egységedre (alul) • győzd le az ellenséget'});
G.register({id:'tactics',name:'Tactics',icon:'⚔️',mp:true,desc:'Turn-based tactical battles',start(root){
  const N=8,say=G.status(root);
  const T={
    knight:{n:'Knight',e:'🤺',hp:16,mv:3,rg:1,dmg:6},
    archer:{n:'Archer',e:'🏹',hp:9,mv:3,rg:2,dmg:5},
    mage:{n:'Mage',e:'🧙',hp:7,mv:2,rg:2,dmg:6,splash:3},
    healer:{n:'Healer',e:'🧚',hp:8,mv:3,rg:2,dmg:2,heal:6},
  };
  const dist=(a,b)=>Math.abs(a.r-b.r)+Math.abs(a.c-b.c);
  let obs,units,turn,sel,phase,busy,over,moveTiles,targets,origin;
  function genMap(){
    for(;;){
      const o=new Set(),cells=[];
      for(let r=2;r<=5;r++)for(let c=0;c<N;c++)cells.push([r,c]);
      G.shuffle(cells);
      for(const [r,c] of cells.slice(0,5)){o.add(r*N+c);o.add((7-r)*N+(7-c))}
      // reachability from player's side to the enemy's side
      const seen=new Set([7*N+0]),st=[[7,0]];
      for(let k=0;k<st.length;k++){const [r,c]=st[k];for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const y=r+dr,x=c+dc;if(y<0||x<0||y>=N||x>=N||o.has(y*N+x)||seen.has(y*N+x))continue;seen.add(y*N+x);st.push([y,x])}}
      let ok=true;for(let i=0;i<N*N;i++)if(!o.has(i)&&!seen.has(i))ok=false;
      if(ok)return o;
    }
  }
  const spawn=()=>{
    const l=[['knight',6,3],['archer',7,4],['mage',7,3],['healer',7,2]],u=[];
    for(const [t,r,c] of l){u.push({t,team:0,r,c,hp:T[t].hp,done:false});u.push({t,team:1,r:7-r,c:7-c,hp:T[t].hp,done:false})}
    return u;
  };
  const gap=2,cs=Math.floor((Math.min(innerWidth-24,440)-gap*(N-1))/N);
  const {cells}=G.grid(root,N,N,cs,(c,i)=>{c.style.gap=0;c.style.position='relative';c.style.overflow='hidden';c.onclick=()=>tap((i/N)|0,i%N)});
  cells[0].parentNode.style.gap=gap+'px';
  const info=G.h('div',{class:'info',style:'min-height:2.4em'});
  const waitBtn=G.h('button',{class:'btn alt',onclick:()=>{if(canAct()&&sel&&phase==='attack')finishUnit(sel)}},G.t('✋ Wait'));
  const cancelBtn=G.h('button',{class:'btn alt',onclick:()=>cancel()},G.t('↩ Cancel'));
  const endBtn=G.h('button',{class:'btn',onclick:()=>{if(canAct())endTurn()}},G.t('End Turn'));
  root.append(info,G.h('div',{class:'row'},waitBtn,cancelBtn,endBtn));
  const canAct=()=>!busy&&!over&&turn===0;
  const at=(r,c)=>units.find(u=>u.hp>0&&u.r===r&&u.c===c);
  const alive=t=>units.filter(u=>u.hp>0&&u.team===t);
  function reach(u){
    const m=new Map([[u.r*N+u.c,0]]),q=[[u.r,u.c]];
    for(let k=0;k<q.length;k++){const [r,c]=q[k],d=m.get(r*N+c);if(d>=T[u.t].mv)continue;
      for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const y=r+dr,x=c+dc,i=y*N+x;if(y<0||x<0||y>=N||x>=N||obs.has(i)||m.has(i)||at(y,x))continue;m.set(i,d+1);q.push([y,x])}}
    return m;
  }
  // targets from a position: {unit, kind}
  function targetsFrom(u,r,c){
    const R=T[u.t].rg,out=[];
    for(const v of units){if(v.hp<=0||v===u)continue;const d=Math.abs(v.r-r)+Math.abs(v.c-c);if(d<1||d>R)continue;
      if(v.team!==u.team)out.push({v,kind:'atk'});
      else if(T[u.t].heal&&v.hp<T[v.t].hp)out.push({v,kind:'heal'})}
    return out;
  }
  function affected(u,v,kind){ // list of [unit, delta] for an action
    if(kind==='heal')return [[v,Math.min(T[u.t].heal,T[v.t].hp-v.hp)]];
    const res=[[v,-Math.min(T[u.t].dmg,v.hp)]];
    if(T[u.t].splash)for(const w of units)if(w.hp>0&&w!==u&&w!==v&&dist(w,v)===1)res.push([w,-Math.min(T[u.t].splash,w.hp)]);
    return res;
  }
  function render(){
    for(let i=0;i<N*N;i++){
      const r=(i/N)|0,c=i%N,e=cells[i],u=at(r,c);
      let bg='#e2e8f0',txt='';
      if(obs.has(i)){bg='#cbd5e1';txt='🌲'}
      const mt=moveTiles&&moveTiles.has(i),tg=targets&&targets.find(t=>t.v===u&&u);
      if(mt)bg='#bfdbfe';
      if(u){bg=u.team===0?'#dbeafe':'#fee2e2';if(sel===u)bg='#fde68a';if(tg)bg=tg.kind==='heal'?'#86efac':'#fca5a5'}
      e.style.background=bg;e.innerHTML='';
      if(mt&&!u)e.style.boxShadow='inset 0 0 0 2px #3b82f6';else if(tg)e.style.boxShadow='inset 0 0 0 3px '+(tg.kind==='heal'?'#16a34a':'#dc2626');else e.style.boxShadow=u&&u.team===0?'inset 0 0 0 1px #3b82f6':u?'inset 0 0 0 1px #ef4444':'0 1px 2px #0002';
      if(u){
        const f=u.hp/T[u.t].hp;
        e.append(G.h('div',{style:`font-size:${cs*.55}px;line-height:1;opacity:${u.done&&u.team===0?.45:1}`},T[u.t].e),
          G.h('div',{style:`position:absolute;left:3px;right:3px;bottom:2px;height:5px;background:#0003;border-radius:3px;overflow:hidden`},G.h('div',{style:`width:${f*100}%;height:100%;background:${f>.5?'#22c55e':f>.25?'#f59e0b':'#ef4444'}`})),
          G.h('div',{style:`position:absolute;top:1px;right:3px;font-size:${cs*.22}px;font-weight:700;color:#334155`},u.hp));
      }else if(txt)e.textContent=txt;
    }
    waitBtn.disabled=!(canAct()&&sel&&phase==='attack');cancelBtn.disabled=!(canAct()&&sel);endBtn.disabled=!canAct();
  }
  function describe(u){const s=T[u.t];const a=[s.e,G.t(s.n),u.hp,s.hp,s.mv,s.rg,s.heal||s.dmg,s.splash];return s.heal?G.t('{0} {1}  HP {2}/{3} • Move {4} • Range {5} • Heal {6}',...a):s.splash?G.t('{0} {1}  HP {2}/{3} • Move {4} • Range {5} • Dmg {6} (splash {7})',...a):G.t('{0} {1}  HP {2}/{3} • Move {4} • Range {5} • Dmg {6}',...a)}
  function clearSel(){sel=null;phase='idle';moveTiles=null;targets=null}
  function cancel(){
    if(!canAct()||!sel)return;
    if(phase==='attack'){sel.r=origin.r;sel.c=origin.c}
    clearSel();info.textContent='';say(G.t('Your turn'));render();
  }
  function selectUnit(u){
    sel=u;origin={r:u.r,c:u.c};phase='move';moveTiles=new Set(reach(u).keys());targets=null;
    info.textContent=describe(u);say(G.t('Tap a blue tile to move (or your unit to attack from here)'));render();
  }
  function beginAttack(u){
    phase='attack';moveTiles=null;targets=targetsFrom(u,u.r,u.c);
    say(targets.length?G.t('Tap a target, or Wait'):G.t('No targets — tap Wait'));render();
  }
  function tap(r,c){
    if(!canAct())return;
    const i=r*N+c,u=at(r,c);
    if(phase==='attack'){
      const t=targets.find(t=>t.v===u&&u);
      if(t){perform(sel,t.v,t.kind);return}
      if(u===sel){finishUnit(sel);return}
      return;
    }
    if(u&&u.team===0&&!u.done){if(phase==='move'&&sel===u){beginAttack(u);return}selectUnit(u);return}
    if(phase==='move'&&moveTiles.has(i)&&!u){sel.r=r;sel.c=c;beginAttack(sel);return}
    if(u&&u.team===1){info.textContent=describe(u);}
    if(phase==='move'){clearSel();say(G.t('Your turn'));render()}
  }
  function finishUnit(u){u.done=true;clearSel();say(G.t('Your turn — pick another unit or End Turn'));render();checkEnd()||autoEnd()}
  async function perform(u,v,kind){
    const aff=affected(u,v,kind);
    busy=true;
    for(const [w,d] of aff)w.hp+=d;
    const verb=kind==='heal'?G.t('{0} heals {1} +{2}',G.t(T[u.t].n),G.t(T[v.t].n),aff[0][1]):G.t('{0} hits {1} for {2}',G.t(T[u.t].n),G.t(T[v.t].n),-aff[0][1]);
    G.beep(kind==='heal'?700:200,.1);G.vibe(15);
    const dead=aff.filter(([w])=>w.hp<=0).map(([w])=>w.team?G.t('{0} (enemy)',G.t(T[w.t].n)):G.t(T[w.t].n));
    say((u.team?G.t('CPU {0}',verb):verb)+(aff.length>1?G.t(' + splash'):'')+(dead.length?G.t(' — {0} defeated!',dead.join(', ')):''));
    u.done=true;clearSel();render();
    await G.sleep(u.team?650:350);
    busy=false;render();
    if(u.team===0&&!checkEnd())autoEnd();
  }
  function checkEnd(){
    const a=alive(0).length,b=alive(1).length;
    if(a&&b)return false;
    over=true;render();
    const w=a>0;say(w?G.t('Victory! 🎉'):G.t('Defeat'));G.overlay(w?G.t('Victory! 🎉'):G.t('Defeat'),w?G.t('All enemy units eliminated.'):G.t('All your units have fallen.'),[[G.t('Close'),()=>{}]]);
    return true;
  }
  function autoEnd(){if(alive(0).every(u=>u.done))endTurn()}
  async function endTurn(){
    clearSel();turn=1;busy=true;units.forEach(u=>u.done=false);render();say(G.t('Enemy turn…'));
    await G.sleep(500);
    for(const u of alive(1).sort((a,b)=>nearestEnemy(a)-nearestEnemy(b))){
      if(u.hp<=0)continue;
      const act=cpuPlan(u);
      if(act.tile&&(act.tile.r!==u.r||act.tile.c!==u.c)){u.r=act.tile.r;u.c=act.tile.c;G.beep(330,.05);render();await G.sleep(450)}
      if(act.target){
        const aff=affected(u,act.target.v,act.target.kind);for(const [w,d] of aff)w.hp+=d;
        const dead=aff.filter(([w])=>w.hp<=0).map(([w])=>G.t(T[w.t].n));
        G.beep(act.target.kind==='heal'?700:150,.1);
        say((act.target.kind==='heal'?G.t('CPU {0} heals {1}',G.t(T[u.t].n),G.t(T[act.target.v.t].n)):G.t('CPU {0} hits your {1} for {2}',G.t(T[u.t].n),G.t(T[act.target.v.t].n),-aff[0][1]))+(dead.length?G.t(' — {0} defeated!',dead.join(', ')):''));
        render();await G.sleep(750);
        if(checkEnd()){busy=false;return}
      }
    }
    units.forEach(u=>u.done=false);turn=0;busy=false;clearSel();render();say(G.t('Your turn'));
  }
  const nearestEnemy=u=>Math.min(...units.filter(v=>v.hp>0&&v.team!==u.team).map(v=>dist(u,v)),99);
  function threatAt(u,r,c){ // damage enemies could deal to u standing at (r,c) next turn
    let t=0;
    for(const e of units){if(e.hp<=0||e.team===u.team)continue;
      if(Math.abs(e.r-r)+Math.abs(e.c-c)<=T[e.t].mv+T[e.t].rg)t+=T[e.t].dmg}
    return t;
  }
  function cpuPlan(u){
    const m=reach(u);let best={tile:{r:u.r,c:u.c},target:null},bv=-1e9;
    const hurt=units.filter(v=>v.hp>0&&v.team===u.team&&v!==u&&v.hp<T[v.t].hp);
    const foes=units.filter(v=>v.hp>0&&v.team!==u.team);
    for(const k of m.keys()){
      const r=(k/N)|0,c=k%N,opts=[null,...targetsFrom(u,r,c)];
      for(const tg of opts){
        let v=0;
        if(tg){
          for(const [w,d] of affected(u,tg.v,tg.kind)){
            const ally=w.team===u.team;
            if(d<0){const kill=w.hp+d<=0;v+=(ally?-1:1)*(kill?100+T[w.t].hp:0)+(ally?-1:1)*(-d)*3+(!ally&&T[w.t].heal?4:0)}
            else v+=d*3.5;
          }
        }
        const dd=foes.length?Math.min(...foes.map(f=>Math.abs(f.r-r)+Math.abs(f.c-c))):0;
        const me=T[u.t];
        if(me.heal){ // stay near wounded allies, away from foes
          const hd=hurt.length?Math.min(...hurt.map(h=>Math.abs(h.r-r)+Math.abs(h.c-c))):0;
          v-=hd*1.5;if(dd<=3)v-=(4-dd)*3;
        }else{
          if(!tg)v-=dd*1.2;
          if(me.rg>1&&dd<me.rg)v-=2; // ranged prefer a little distance
        }
        v-=threatAt(u,r,c)*(me.hp<=10?.35:.15)*(T[u.t].hp-u.hp+8)/8*.5;
        v+=Math.random()*.3;
        if(v>bv){bv=v;best={tile:{r,c},target:tg}}
      }
    }
    return best;
  }
  function init(){
    obs=genMap();units=spawn();turn=0;sel=null;phase='idle';busy=false;over=false;moveTiles=null;targets=null;
    info.textContent=G.t('Tap one of your blue units (bottom) • defeat all enemies');say(G.t('Your turn'));render();
  }
  init();
}});
