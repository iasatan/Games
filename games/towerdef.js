G.tr({
  'Tower Defense':'Toronyvédelem','20 waves, 4 towers':'20 hullám, 4 torony',
  'Arrow':'Íj','Cannon':'Ágyú','Frost':'Fagy','Laser':'Lézer',
  'Wave {0}/20  ❤️{1}  💰{2}  ⭐{3}':'{0}/20. hullám  ❤️{1}  💰{2}  ⭐{3}',
  '{0} {1} Lv{2}{3} · dmg {4}{5} · range {6}':'{0} {1} Sz.{2}{3} · sebz. {4}{5} · hatótáv {6}',
  ' (max)':' (max)','Maxed':'Maximum','Sell +{0}':'Eladás +{0}','Sell':'Eladás','⬆ Upgrade':'⬆ Fejlesztés',
  '{0} {1}: tap an empty tile to build. Tap a tower to upgrade/sell.':'{0} {1}: koppints egy üres mezőre az építéshez. Koppints egy toronyra a fejlesztéshez/eladáshoz.',
  'Game over':'Vége a játéknak','Wave in progress…':'Hullám folyamatban…','Clear the field!':'Tisztítsd meg a pályát!','▶ Start wave {0}':'▶ {0}. hullám indul',
  'Victory! 🏆':'Győzelem! 🏆','Overrun 💥':'Elárasztottak 💥',
  'All 20 waves defeated. Score {0} (best {1})':'Mind a 20 hullámot legyőzted. Pontszám: {0} (rekord: {1})',
  'You fell on wave {0}. Score {1} (best {2})':'A(z) {0}. hullámban elbuktál. Pontszám: {1} (rekord: {2})',
  'Play again':'Újra','Not enough gold!':'Nincs elég arany!','Wave {0} cleared! +{1}💰':'{0}. hullám teljesítve! +{1}💰'
});
G.register({id:'towerdef',name:'Tower Defense',icon:'🏰',mp:false,desc:'Build towers to defend your base',start(root,savedState){
  const COLS=9,ROWS=10,W=Math.min(360,innerWidth-24),C=Math.floor(W/COLS),CW=C*COLS,CH=C*ROWS,TAU=Math.PI*2;
  const say=G.status(root),[cv,x]=G.canvas(root,CW,CH);
  const WP=[[0,1],[7,1],[7,3],[1,3],[1,5],[7,5],[7,7],[1,7],[1,9],[8,9]];
  const pts=WP.map(([a,b])=>[(a+.5)*C,(b+.5)*C]),seg=[];let total=0;
  for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(total);total+=l}
  const isPath=new Set();
  for(let i=1;i<WP.length;i++){let [a,b]=WP[i-1];const [c,d]=WP[i];for(;;){isPath.add(a+','+b);if(a===c&&b===d)break;a+=Math.sign(c-a);b+=Math.sign(d-b)}}
  const at=s=>{let i=seg.length-1;while(i>0&&seg[i]>s)i--;const l=(i+1<seg.length?seg[i+1]:total)-seg[i],f=Math.min(1,(s-seg[i])/l);
    return [pts[i][0]+(pts[i+1][0]-pts[i][0])*f,pts[i][1]+(pts[i+1][1]-pts[i][1])*f]};
  const TW={
    arrow:{n:'Arrow',e:'🏹',cost:50,dmg:9,rng:2.7,rate:.55,col:'#fde047'},
    cannon:{n:'Cannon',e:'💣',cost:110,dmg:26,rng:2.4,rate:1.5,splash:1.25,col:'#fb923c'},
    frost:{n:'Frost',e:'❄️',cost:80,dmg:3,rng:2.3,rate:.7,slow:.5,col:'#7dd3fc'},
    laser:{n:'Laser',e:'⚡',cost:170,dmg:28,rng:3,rate:0,beam:1,col:'#f472b6'}};
  const EN={grunt:{e:'👾',hp:24,sp:48,g:4,col:'#4ade80'},fast:{e:'🐇',hp:15,sp:92,g:5,col:'#fbbf24'},tank:{e:'🛡️',hp:130,sp:30,g:13,col:'#94a3b8'},boss:{e:'👹',hp:900,sp:26,g:120,col:'#f87171'}};
  let gameState=savedState||{towers:[],wave:0,gold:160,lives:20,score:0,spd:1};let towers=gameState.towers,enemies=[],shots=[],fx=[],queue=[],spawnT=0,wave=gameState.wave,gold=gameState.gold,lives=gameState.lives,score=gameState.score,spd=gameState.spd,sel=null,pick='arrow',running=false,over=false,blink=0;
  const waveList=w=>{const q=[],hpm=1+.32*(w-1)+.045*(w-1)*(w-1);
    const add=(t,n,gap)=>{for(let i=0;i<n;i++)q.push({t,gap,m:hpm})};
    add('grunt',5+w,Math.max(.45,1-w*.03));
    if(w>=3&&w%2)add('fast',Math.ceil(w/2),.5);
    if(w>=5)add('tank',Math.floor(w/4)+(w%5===0?1:0),1.6);
    if(w%5===0&&w>=10){q.push({t:'boss',gap:2,m:hpm*(w/10)})}
    if(w>=8&&w%2===0)add('fast',w,.35);
    return q};
  const reset=()=>{towers=[];enemies=[];shots=[];fx=[];queue=[];spawnT=0;wave=0;gold=160;lives=20;score=0;spd=1;sel=null;pick='arrow';running=false;over=false;hud();refresh()};
  const hud=()=>say(G.t('Wave {0}/20  ❤️{1}  💰{2}  ⭐{3}',Math.min(wave,20),lives,gold,score));
  const info=G.h('div',{class:'info',style:'min-height:2.4em;max-width:'+CW+'px'});
  const tb={},tbar=G.h('div',{class:'row',style:'gap:4px;margin-top:6px;width:'+CW+'px'});
  for(const k in TW){tb[k]=G.h('button',{class:'btn alt',style:'flex:1;margin:0;padding:6px 2px;font-size:.8rem;line-height:1.2;touch-action:manipulation',onclick:()=>{pick=k;sel=null;refresh()}});tbar.append(tb[k])}
  const bWave=G.h('button',{class:'btn',style:'flex:2;margin:0',onclick:()=>nextWave()}),bSpd=G.h('button',{class:'btn alt',style:'flex:1;margin:0',onclick:()=>{spd=spd===1?2:1;refresh()}}),
    bUp=G.h('button',{class:'btn alt',style:'flex:1;margin:0',onclick:()=>upgrade()}),bSell=G.h('button',{class:'btn alt',style:'flex:1;margin:0',onclick:()=>sell()});
  const row2=G.h('div',{class:'row',style:'gap:4px;margin-top:4px;width:'+CW+'px'},bUp,bSell),row3=G.h('div',{class:'row',style:'gap:4px;margin-top:4px;width:'+CW+'px'},bWave,bSpd);
  root.append(tbar,info,row2,row3);
  const upCost=t=>Math.round(TW[t.k].cost*.8*t.lv),worth=t=>{let v=TW[t.k].cost;for(let i=1;i<t.lv;i++)v+=Math.round(TW[t.k].cost*.8*i);return v};
  const stat=t=>{const b=TW[t.k],m=1+.55*(t.lv-1);return{dmg:b.dmg*m,rng:(b.rng+.25*(t.lv-1))*C,rate:b.rate*(1-.1*(t.lv-1)),splash:b.splash&&b.splash*C*(1+.12*(t.lv-1)),slow:b.slow&&Math.min(.8,b.slow+.1*(t.lv-1))}};
  const refresh=()=>{for(const k in TW){tb[k].textContent='';tb[k].append(TW[k].e,G.h('br'),TW[k].cost+'💰');tb[k].style.outline=pick===k&&!sel?'3px solid #0ea5e9':'none';tb[k].style.opacity=gold>=TW[k].cost?1:.5}
    const t=sel;bUp.disabled=bSell.disabled=!t;
    if(t){const s=stat(t),b=TW[t.k];info.textContent=G.t('{0} {1} Lv{2}{3} · dmg {4}{5} · range {6}',b.e,G.t(b.n),t.lv,t.lv>=4?G.t(' (max)'):'',Math.round(s.dmg),b.beam?'/s':'',(s.rng/C).toFixed(1));
      bUp.textContent=t.lv>=4?G.t('Maxed'):`⬆ ${upCost(t)}💰`;bUp.disabled=t.lv>=4||gold<upCost(t);bSell.textContent=G.t('Sell +{0}',Math.round(worth(t)*.7))}
    else{info.textContent=G.t('{0} {1}: tap an empty tile to build. Tap a tower to upgrade/sell.',TW[pick].e,G.t(TW[pick].n));bUp.textContent=G.t('⬆ Upgrade');bSell.textContent=G.t('Sell')}
    bSpd.textContent=spd+'x';
    bWave.disabled=over||wave>=20&&!queue.length&&!enemies.length||queue.length>0;
    bWave.textContent=over?G.t('Game over'):queue.length?G.t('Wave in progress…'):wave>=20?G.t('Clear the field!'):G.t('▶ Start wave {0}',wave+1)};
  const nextWave=()=>{if(over||queue.length||wave>=20)return;wave++;queue=waveList(wave);spawnT=.3;running=true;hud();refresh()};
  const upgrade=()=>{const t=sel;if(!t||t.lv>=4||gold<upCost(t))return;gold-=upCost(t);t.lv++;G.beep(700,.08);hud();refresh()};
  const sell=()=>{const t=sel;if(!t)return;gold+=Math.round(worth(t)*.7);towers.splice(towers.indexOf(t),1);sel=null;G.beep(300,.08);hud();refresh()};
  const end=win=>{over=true;if(win)score+=lives*50+gold;const b=G.best('towerdef',score);hud();refresh();
    G.overlay(G.t(win?'Victory! 🏆':'Overrun 💥'),win?G.t('All 20 waves defeated. Score {0} (best {1})',score,b):G.t('You fell on wave {0}. Score {1} (best {2})',wave,score,b),[[G.t('Play again'),reset]])};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();if(over)return;const [px,py]=cv.pos(e),a=Math.floor(px/C),b=Math.floor(py/C);
    const t=towers.find(q=>q.a===a&&q.b===b);
    if(t){sel=sel===t?null:t;refresh();return}
    sel=null;if(isPath.has(a+','+b)||a<0||b<0||a>=COLS||b>=ROWS){refresh();return}
    const d=TW[pick];if(gold<d.cost){info.textContent=G.t('Not enough gold!');return}
    gold-=d.cost;towers.push({k:pick,a,b,x:(a+.5)*C,y:(b+.5)*C,lv:1,cd:0,beamT:0,tg:null});G.beep(500,.06);hud();refresh()});
  const dmgE=(e,d)=>{if(e.hp<=0)return;e.hp-=d;if(e.hp<=0){gold+=e.g;score+=e.g*2;fx.push({x:e.x,y:e.y,r:0,l:.3,c:EN[e.t].col});hud();refresh()}};
  const sim=dt=>{
    if(queue.length){spawnT-=dt;if(spawnT<=0){const q=queue.shift(),d=EN[q.t];enemies.push({t:q.t,s:0,x:pts[0][0],y:pts[0][1],hp:d.hp*q.m,mhp:d.hp*q.m,sp:d.sp,g:Math.round(d.g*(1+wave*.03)),slow:0});spawnT=q.gap;if(!queue.length)refresh()}}
    for(const e of enemies){e.slow=Math.max(0,e.slow-dt);e.s+=e.sp*(e.slow>0?1-e.sf:1)*dt;const p=at(Math.min(e.s,total));e.x=p[0];e.y=p[1];
      if(e.s>=total&&e.hp>0){e.hp=0;lives-=e.t==='boss'?5:1;G.vibe(40);G.beep(120,.2);e.esc=1}}
    enemies=enemies.filter(e=>e.hp>0);
    if(lives<=0&&!over){lives=0;hud();end(false);return}
    for(const t of towers){const s=stat(t),b=TW[t.k];t.cd-=dt;
      let tg=null,bs=-1;for(const e of enemies)if(Math.hypot(e.x-t.x,e.y-t.y)<=s.rng&&(b.slow?e.slow<=0||bs<0:1)&&e.s>bs){tg=e;bs=e.s}
      t.tg=tg;
      if(b.beam){t.beamT=tg?1:0;if(tg)dmgE(tg,s.dmg*dt);continue}
      if(tg&&t.cd<=0){t.cd=s.rate;shots.push({x:t.x,y:t.y,tg,k:t.k,dmg:s.dmg,splash:s.splash,slow:s.slow,sp:t.k==='cannon'?230:360,col:b.col});G.beep(t.k==='cannon'?140:t.k==='frost'?900:600,.03)}}
    for(const s of shots){const tg=s.tg;if(tg.hp<=0&&!s.tx){s.tx=tg.x;s.ty=tg.y}const tx=s.tx!=null?s.tx:tg.x,ty=s.ty!=null?s.ty:tg.y,d=Math.hypot(tx-s.x,ty-s.y),st=s.sp*dt;
      if(d<=st+3){s.dead=1;
        if(s.splash){fx.push({x:tx,y:ty,r:s.splash,l:.3,c:'#fb923c',ring:1});for(const e of enemies)if(Math.hypot(e.x-tx,e.y-ty)<=s.splash)dmgE(e,s.dmg)}
        else if(tg.hp>0){dmgE(tg,s.dmg);if(s.slow){tg.slow=1.6;tg.sf=s.slow}}}
      else{s.x+=(tx-s.x)/d*st;s.y+=(ty-s.y)/d*st}}
    shots=shots.filter(s=>!s.dead);enemies=enemies.filter(e=>e.hp>0);
    fx.forEach(f=>f.l-=dt);fx=fx.filter(f=>f.l>0);
    if(running&&!queue.length&&!enemies.length&&!over){running=false;
      if(wave>=20){end(true);return}
      const bonus=15+wave*2;gold+=bonus;score+=wave*25;G.beep(880,.15);hud();refresh();info.textContent=G.t('Wave {0} cleared! +{1}💰',wave,bonus)}};
  G.keys((k)=>{if(k===' '||k==='Enter')nextWave();else if(k==='f')document.activeElement.blur(),bSpd.click()});
  G.autoSave('towerdef',()=>({towers,wave,gold,lives,score,spd}));
  G.loop(dt=>{blink+=dt;
    if(!over)for(let i=0,n=spd,h=dt;i<n;i++)sim(h);
    x.fillStyle='#14532d';x.fillRect(0,0,CW,CH);
    for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++)if((i+j)%2===0){x.fillStyle='#16603300';x.fillStyle='#166534';x.fillRect(i*C,j*C,C,C)}
    x.strokeStyle='#d6b36a';x.lineWidth=C*.78;x.lineCap='round';x.lineJoin='round';x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();
    x.strokeStyle='#e7c987';x.lineWidth=C*.6;x.stroke();
    x.font=C*.45+'px serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText('🚪',pts[pts.length-1][0]-4,pts[pts.length-1][1]);
    if(sel){x.fillStyle='#ffffff25';x.strokeStyle='#fff';x.lineWidth=1.5;x.beginPath();x.arc(sel.x,sel.y,stat(sel).rng,0,TAU);x.fill();x.stroke()}
    towers.forEach(t=>{x.fillStyle='#1e293b';x.fillRect(t.a*C+3,t.b*C+3,C-6,C-6);x.strokeStyle=TW[t.k].col;x.lineWidth=2;x.strokeRect(t.a*C+3,t.b*C+3,C-6,C-6);
      x.font=C*.5+'px serif';x.fillText(TW[t.k].e,t.x,t.y+1);x.fillStyle='#fde047';for(let i=1;i<t.lv;i++)x.fillRect(t.a*C+5+(i-1)*6,t.b*C+C-9,4,4);
      if(t.tg&&TW[t.k].beam&&t.tg.hp>0){x.strokeStyle='#f472b6';x.lineWidth=2+Math.sin(blink*40);x.beginPath();x.moveTo(t.x,t.y);x.lineTo(t.tg.x,t.tg.y);x.stroke()}});
    enemies.forEach(e=>{x.font=C*(e.t==='boss'?.8:e.t==='tank'?.6:.5)+'px serif';x.fillText(EN[e.t].e,e.x,e.y+1);
      if(e.slow>0){x.strokeStyle='#7dd3fc';x.lineWidth=2;x.beginPath();x.arc(e.x,e.y,C*.3,0,TAU);x.stroke()}
      x.fillStyle='#7f1d1d';x.fillRect(e.x-C*.3,e.y-C*.4,C*.6,3);x.fillStyle='#4ade80';x.fillRect(e.x-C*.3,e.y-C*.4,C*.6*Math.max(0,e.hp/e.mhp),3)});
    shots.forEach(s=>{x.fillStyle=s.col;x.beginPath();x.arc(s.x,s.y,s.k==='cannon'?5:3,0,TAU);x.fill()});
    fx.forEach(f=>{x.globalAlpha=Math.max(0,f.l*3);if(f.ring){x.strokeStyle=f.c;x.lineWidth=3;x.beginPath();x.arc(f.x,f.y,f.r*(1-f.l/.3*.7),0,TAU);x.stroke()}else{x.fillStyle=f.c;x.beginPath();x.arc(f.x,f.y,8*(1-f.l/.3)+3,0,TAU);x.fill()}x.globalAlpha=1});
  });
  if(window.__DBG)__DBG.td={get:()=>({gold,lives,wave,score,over,towers,enemies,running}),isPath,COLS,ROWS,C,setSpd:n=>{spd=n}};
  reset();
}});
