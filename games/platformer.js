G.tr({
  'Sky Runner':'Égi futár','Run, jump, stomp, reach the flag':'Fuss, ugorj, taposs, érd el a zászlót',
  'Level {0}':'{0}. pálya','Lvl {0}/{1}  {2}  🪙{3}  Score {4}':'Pálya {0}/{1}  {2}  🪙{3}  Pont {4}',
  'Game over':'Vége a játéknak','Reached level {0} · score {1} (best {2})':'Elért pálya: {0} · pontszám: {1} (rekord: {2})',
  'Retry level':'Pálya újra','From level 1':'Az 1. pályától','⤒ Jump':'⤒ Ugrás',
  'Continue (level {0})':'Folytatás ({0}. pálya)','New game':'Új játék',
  '{0} levels · stomp enemies, grab coins, reach the flag. Best {1}':'{0} pálya · taposd le az ellenfeleket, szedd össze az érméket, érd el a zászlót. Rekord: {1}',
  'Level clear! 🎉':'Pálya kész! 🎉','Time bonus +{0}. Score {1}':'Időbónusz +{0}. Pontszám: {1}','Next level':'Következő pálya',
  'You finished! 🏆':'Végigértél! 🏆','Final score {0} (best {1})':'Végső pontszám: {0} (rekord: {1})','Play again':'Újra'
});
G.register({id:'platformer',name:'Sky Runner',icon:'🏃',mp:false,desc:'Jump and avoid obstacles',start(root,savedState){
  const T=24,ROWS=14,W=Math.min(360,innerWidth-24),H=T*ROWS,say=G.status(root),[cv,x]=G.canvas(root,W,H);
  // gaps [x,len], plats [x,row,len], spikes [x,len], walls [x,height], en [x,row,type], flag x
  const LV=[
    {w:60,sky:['#7dd3fc','#e0f2fe'],gaps:[[16,2],[33,3]],plats:[[9,9,3],[21,9,3],[26,8,4],[38,9,4],[44,8,3],[48,6,3]],spikes:[],walls:[[56,1]],en:[[13,11,'e'],[30,11,'e'],[42,11,'e'],[53,11,'e']],bats:[],flag:57,extra:[[5,11,3],[52,11,3]]},
    {w:70,sky:['#93c5fd','#dbeafe'],gaps:[[14,2],[27,3],[46,3]],plats:[[8,9,3],[18,9,3],[22,7,3],[30,9,3],[34,7,3],[39,9,4],[50,9,3],[55,7,3]],spikes:[[36,2],[42,1]],walls:[[62,2]],en:[[11,11,'e'],[24,11,'e'],[41,11,'f'],[52,11,'e'],[60,11,'e']],bats:[],flag:66,extra:[[40,11,3]]},
    {w:80,sky:['#fdba74','#fef3c7'],gaps:[[12,3],[24,2],[38,3],[52,3],[64,2]],plats:[[6,9,3],[16,8,4],[27,9,3],[31,7,3],[42,9,3],[46,7,3],[56,9,3],[60,7,3]],spikes:[[18,2],[32,2],[69,2]],walls:[[50,3],[73,2]],en:[[9,11,'e'],[17,11,'f'],[30,11,'e'],[45,11,'f'],[58,11,'e'],[67,11,'f']],bats:[[34,6],[55,5]],flag:76,extra:[]},
    {w:90,sky:['#c4b5fd','#fce7f3'],gaps:[[10,3],[22,3],[34,3],[46,3],[58,3],[70,3]],plats:[[27,8,3],[51,8,3],[4,9,3],[74,9,3]],spikes:[[16,2],[28,1],[40,2],[52,2],[64,2],[76,2]],walls:[[19,2],[43,3],[67,2],[80,2]],en:[[6,11,'e'],[14,11,'e'],[27,11,'f'],[39,11,'e'],[51,11,'f'],[63,11,'e'],[75,11,'f'],[84,11,'e']],bats:[[20,5],[56,5]],flag:86,extra:[]},
    {w:90,sky:['#5eead4','#ecfccb'],gaps:[[14,3],[30,3],[44,3],[58,3],[72,3]],plats:[[18,9,2],[21,7,2],[24,5,3],[34,9,3],[38,7,3],[48,9,2],[52,7,3],[62,9,3],[66,7,3],[76,9,3]],spikes:[[24,2],[50,2],[66,1],[80,2]],walls:[[8,2],[40,2],[84,3]],en:[[5,11,'f'],[11,11,'e'],[26,11,'f'],[36,11,'e'],[52,11,'f'],[62,11,'e'],[78,11,'f']],bats:[[19,4],[36,5],[56,5],[70,5]],flag:87,extra:[]},
    {w:100,sky:['#1e293b','#475569'],gaps:[[10,3],[20,3],[28,3],[40,3],[52,3],[63,3],[75,3],[86,3]],plats:[[2,9,3],[60,9,2],[94,9,3]],spikes:[[15,2],[34,2],[46,2],[57,1],[69,2],[80,2]],walls:[[49,3],[91,2]],en:[[6,11,'e'],[17,11,'f'],[33,11,'e'],[37,11,'f'],[45,11,'f'],[58,11,'e'],[70,11,'f'],[82,11,'f'],[94,11,'f']],bats:[[22,6],[38,5],[54,6],[72,5],[88,6]],flag:96,extra:[]}
  ];
  const SAVE='platformer:level';
  let lvl,map,lw,coins,ens,px,py,vx,vy,ground,facing,cam,lives,score,lvScore,got,inv,over,done,cd,jb,t,coyote,jbuf,jumpHeld,parts,msg,msgT,paused=true,deadT=0;
  let gameState=savedState||{};
  if(gameState.lvl){lvl=gameState.lvl;map=gameState.map;px=gameState.px;py=gameState.py;vx=gameState.vx;vy=gameState.vy;ground=gameState.ground;lives=gameState.lives;score=gameState.score;got=gameState.got;}
  const inp={l:0,r:0,j:0};
  const unlocked=()=>Math.min(LV.length-1,+localStorage.getItem(SAVE)||0);
  const build=n=>{lvl=n;const L=LV[n];lw=L.w;map=Array.from({length:ROWS},()=>new Array(lw).fill(0));
    for(let c=0;c<lw;c++){map[12][c]=1;map[13][c]=2}
    L.gaps.forEach(([g,l])=>{for(let c=g;c<g+l;c++){map[12][c]=0;map[13][c]=0}});
    L.plats.forEach(([a,r,l])=>{for(let c=a;c<a+l;c++)map[r][c]=3});
    L.walls.forEach(([a,h])=>{for(let i=0;i<h;i++)map[11-i][a]=4});
    L.spikes.forEach(([a,l])=>{for(let c=a;c<a+l;c++)map[11][c]=5});
    coins=[];L.plats.forEach(([a,r,l])=>{for(let c=a;c<a+l;c++)coins.push({x:c*T+T/2,y:(r-1)*T+T/2})});
    L.gaps.forEach(([g,l])=>{for(let i=0;i<l;i++)coins.push({x:(g+i)*T+T/2,y:(9.3-Math.sin((i+.5)/l*Math.PI)*1.4)*T})});
    L.extra.forEach(([a,r,l])=>{for(let c=a;c<a+l;c++)coins.push({x:c*T+T/2,y:r*T+T/2})});
    ens=L.en.map(([a,r,ty])=>({x:a*T+T/2,y:(r+1)*T,w:T*.7,h:T*.7,dir:-1,v:ty==='f'?75:38,f:ty==='f',alive:1,bat:0}));
    L.bats.forEach(([a,r])=>ens.push({x:a*T+T/2,y:r*T,w:T*.7,h:T*.6,dir:-1,v:45,bat:1,by:r*T,alive:1,ph:Math.random()*6}));
    t=0;lvScore=score;got=0;spawn()};
  const spawn=()=>{px=T*1.5;py=12*T;vx=vy=0;ground=1;facing=1;inv=1.2;done=0;cam=0;parts=[];deadT=0;msg=G.t('Level {0}',lvl+1);msgT=1.4;hud()};
  const hud=()=>say(G.t('Lvl {0}/{1}  {2}  🪙{3}  Score {4}',lvl+1,LV.length,'❤️'.repeat(Math.max(0,lives)),got,score));
  const tile=(c,r)=>r<0?0:r>=ROWS?0:c<0||c>=lw?(r<12?4:0):map[r][c];
  const solid=(c,r)=>{const v=tile(c,r);return v===1||v===2||v===3||v===4};
  const PW=T*.6,PH=T*.85;
  const hitsSolid=(nx,ny)=>{ // box bottom-center (nx,ny)
    for(let c=Math.floor((nx-PW/2)/T);c<=Math.floor((nx+PW/2-.01)/T);c++)for(let r=Math.floor((ny-PH)/T);r<=Math.floor((ny-.01)/T);r++)if(solid(c,r))return true;return false};
  const puff=(a,b,c,n)=>{for(let i=0;i<n;i++)parts.push({x:a,y:b,vx:(Math.random()-.5)*120,vy:-Math.random()*120,l:.5,c})};
  const hurt=force=>{if(window.__DBG&&__DBG.god&&!force)return;if((inv>0&&!force)||deadT>0)return;deadT=1;vy=-380;vx=0;G.vibe(80);G.beep(130,.4);lives--};
  const finishDeath=()=>{score=lvScore;if(lives<=0){over=true;hud();const b=G.best('platformer',score);
      G.overlay(G.t('Game over'),G.t('Reached level {0} · score {1} (best {2})',lvl+1,score,b),[[G.t('Retry level'),()=>{lives=3;over=false;build(lvl)}],[G.t('From level 1'),()=>{lives=3;over=false;score=0;build(0)}]])}
    else build(lvl)};
  const jump=()=>{jumpHeld=1;jbuf=.12};
  const setIn=(k,v)=>{inp[k]=v;if(k==='j'){v?jump():jumpHeld=0}};
  const hold=(label,k,w,cls)=>{const b=G.h('button',{class:'btn '+(cls||'alt'),style:'touch-action:none;width:'+w+'px;height:64px;font-size:1.4rem;margin:3px'},label);
    const on=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}setIn(k,1)},off=e=>{e.preventDefault();setIn(k,0)};
    b.addEventListener('pointerdown',on);['pointerup','pointercancel','lostpointercapture'].forEach(n=>b.addEventListener(n,off));
    b.addEventListener('contextmenu',e=>e.preventDefault());return b};
  root.append(G.h('div',{style:'display:flex;justify-content:space-between;width:'+W+'px'},G.h('div',{},hold('◀','l',72),hold('▶','r',72)),hold(G.t('⤒ Jump'),'j',120,'')));
  const km={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowUp:'j',w:'j',' ':'j'};
  G.keys((k,e)=>{if(km[k]){e.preventDefault();if(!e.repeat)setIn(km[k],1)}});
  const ku=e=>{if(km[e.key])setIn(km[e.key],0)};addEventListener('keyup',ku);G.onExit(()=>removeEventListener('keyup',ku));
  const menu=()=>{const u=unlocked();
    const go=n=>()=>{lives=3;score=0;over=false;paused=false;build(n)};
    const bs=[];if(u>0)bs.push([G.t('Continue (level {0})',u+1),go(u)]);bs.push([G.t('New game'),go(0)]);
    G.overlay(G.t('Sky Runner'),G.t('{0} levels · stomp enemies, grab coins, reach the flag. Best {1}',LV.length,G.best('platformer')||0),bs)};
  lives=3;score=0;build(0);menu();
  if(window.__DBG)__DBG.plat=()=>({px,py,vy,ground,lvl,lives,score,map,ens,lw,done,over,deadT,flag:LV[lvl].flag});
  const win=()=>{done=1;G.beep(880,.3);G.vibe(40);const bonus=Math.max(0,Math.round(300-t*3));score+=bonus+100;
    if(lvl+1<LV.length){localStorage.setItem(SAVE,Math.max(unlocked(),lvl+1));hud();
      G.overlay(G.t('Level clear! 🎉'),G.t('Time bonus +{0}. Score {1}',bonus,score),[[G.t('Next level'),()=>build(lvl+1)]])}
    else{localStorage.setItem(SAVE,0);const b=G.best('platformer',score);
      G.overlay(G.t('You finished! 🏆'),G.t('Final score {0} (best {1})',score,b),[[G.t('Play again'),()=>{lives=3;score=0;build(0)}]])}};
  const step=dt=>{
    t+=dt;inv-=dt;coyote-=dt;jbuf-=dt;
    if(deadT>0){deadT+=dt;vy+=1500*dt;py+=vy*dt;if(deadT>1.4)finishDeath();return}
    const dir=inp.r-inp.l,tgt=dir*150,acc=(ground?1400:900)*dt;
    vx=vx<tgt?Math.min(tgt,vx+acc):Math.max(tgt,vx-acc);if(!dir&&ground)vx*=.8;if(dir)facing=dir;
    if(ground)coyote=.1;
    if(jbuf>0&&coyote>0){vy=-540;ground=0;coyote=0;jbuf=0;G.beep(520,.05)}
    if(!jumpHeld&&vy<-200)vy=-200;
    vy=Math.min(700,vy+1500*dt);
    let nx=px+vx*dt;if(hitsSolid(nx,py)){nx=px;vx=0}px=nx;
    let ny=py+vy*dt;ground=0;
    if(hitsSolid(px,ny)){if(vy>0){ny=Math.floor((ny-.01)/T)*T;ground=1}else ny=(Math.floor((ny-PH)/T)+1)*T+PH;vy=0}
    py=ny;ground=vy>=0&&hitsSolid(px,py+1);if(py>ROWS*T+40)hurt(true);
    px=Math.max(PW/2,px);
    // spikes / flag / coins
    const bx0=px-PW/2,bx1=px+PW/2,by0=py-PH,by1=py;
    for(let c=Math.floor(bx0/T);c<=Math.floor(bx1/T);c++)if(tile(c,11)===5&&by1>11*T+T*.55)hurt();
    for(const c of coins)if(!c.g&&Math.abs(c.x-px)<T*.6&&Math.abs(c.y-(py-PH/2))<T*.7){c.g=1;got++;score+=10;G.beep(1100,.05);hud()}
    if(!done&&px>LV[lvl].flag*T&&!over)win();
    for(const e of ens){if(!e.alive)continue;
      if(e.bat){e.ph+=dt*2.5;e.x+=e.dir*e.v*dt;e.y=e.by+Math.sin(e.ph)*T*1.2;if(tile(Math.floor((e.x+e.dir*10)/T),Math.floor((e.y-4)/T))===4||e.x<T||e.x>(lw-2)*T)e.dir*=-1}
      else{const nx=e.x+e.dir*e.v*dt,ahead=Math.floor((nx+e.dir*e.w/2)/T);
        if(solid(ahead,Math.floor((e.y-4)/T))||!solid(ahead,Math.floor(e.y/T))||tile(ahead,11)===5)e.dir*=-1;else e.x=nx}
      const dx=Math.abs(e.x-px),dyc=(py-PH/2)-(e.y-e.h/2);
      if(dx<(PW+e.w)/2-2&&Math.abs(dyc)<(PH+e.h)/2-2&&deadT===0){
        if(vy>0&&py<e.y-e.h*.3){e.alive=0;vy=-340;jbuf=0;score+=e.f||e.bat?50:25;puff(e.x,e.y-8,'#fde047',10);G.beep(300,.1);hud()}
        else hurt()}}
  };
  G.autoSave('platformer',()=>({lvl,map,px,py,vx,vy,ground,lives,score,got}));
  G.loop(dt=>{
    if(!paused&&!over&&!done){let r=dt;while(r>0){const s=Math.min(r,1/120);step(s);r-=s}}
    if(msgT>0)msgT-=dt;
    parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt;p.l-=dt});parts=parts.filter(p=>p.l>0);
    cam=Math.max(0,Math.min(lw*T-W,px-W*.4));
    const L=LV[lvl],g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,L.sky[0]);g.addColorStop(1,L.sky[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle='#ffffff88';for(let i=0;i<6;i++){const cx=((i*170-cam*.3)%(W+120)+W+120)%(W+120)-60;x.beginPath();x.ellipse(cx,50+(i%3)*45,34,13,0,0,7);x.fill()}
    const c0=Math.floor(cam/T),c1=Math.min(lw-1,c0+Math.ceil(W/T)+1);
    for(let r=0;r<ROWS;r++)for(let c=c0;c<=c1;c++){const v=map[r][c];if(!v)continue;const tx=c*T-cam,ty=r*T;
      if(v===1){x.fillStyle='#8b5a2b';x.fillRect(tx,ty,T,T);x.fillStyle='#22c55e';x.fillRect(tx,ty,T,6)}
      else if(v===2){x.fillStyle='#6b4423';x.fillRect(tx,ty,T,T)}
      else if(v===3){x.fillStyle='#f59e0b';x.fillRect(tx,ty,T,T);x.fillStyle='#b45309';x.fillRect(tx+1,ty+T/2,T-2,1.5);x.fillRect(tx+T/2,ty+2,1.5,T/2-2);x.fillStyle='#fde68a';x.fillRect(tx,ty,T,2)}
      else if(v===4){x.fillStyle='#64748b';x.fillRect(tx,ty,T,T);x.strokeStyle='#334155';x.strokeRect(tx+.5,ty+.5,T-1,T-1)}
      else if(v===5){x.fillStyle='#ef4444';x.beginPath();x.moveTo(tx+1,ty+T);x.lineTo(tx+T/4,ty+T*.45);x.lineTo(tx+T/2,ty+T);x.lineTo(tx+T*.75,ty+T*.45);x.lineTo(tx+T-1,ty+T);x.fill()}}
    // flag
    const fx=L.flag*T-cam;x.fillStyle='#e2e8f0';x.fillRect(fx,8*T,3,4*T);x.fillStyle='#ef4444';x.beginPath();x.moveTo(fx+3,8*T);x.lineTo(fx+24,8*T+8);x.lineTo(fx+3,8*T+16);x.fill();
    x.fillStyle='#facc15';coins.forEach(c=>{if(c.g)return;const w=Math.abs(Math.cos(t*4+c.x))*5+2;x.beginPath();x.ellipse(c.x-cam,c.y,w,6,0,0,7);x.fill()});
    ens.forEach(e=>{if(!e.alive)return;const ex=e.x-cam;
      if(e.bat){x.font='20px serif';x.textAlign='center';x.textBaseline='middle';x.fillText('🦇',ex,e.y-6)}
      else{x.fillStyle=e.f?'#a855f7':'#ef4444';x.beginPath();x.ellipse(ex,e.y-e.h/2,e.w/2+1,e.h/2,0,0,7);x.fill();x.fillStyle='#fff';x.fillRect(ex-5,e.y-e.h/2-3,4,4);x.fillRect(ex+1,e.y-e.h/2-3,4,4);x.fillStyle='#000';x.fillRect(ex-4+(e.dir>0?1:0),e.y-e.h/2-2,2,2);x.fillRect(ex+2+(e.dir>0?1:0),e.y-e.h/2-2,2,2)}});
    if(!(inv>0&&deadT===0&&Math.floor(inv*12)%2)){const X=px-cam;x.fillStyle='#2563eb';x.beginPath();x.roundRect?x.roundRect(X-PW/2,py-PH,PW,PH,5):x.rect(X-PW/2,py-PH,PW,PH);x.fill();
      x.fillStyle='#fff';x.fillRect(X+(facing>0?1:-6),py-PH+6,5,5);x.fillStyle='#000';x.fillRect(X+(facing>0?3:-4),py-PH+8,2,2);x.fillStyle='#f97316';x.fillRect(X-PW/2,py-PH,PW,4)}
    parts.forEach(p=>{x.globalAlpha=Math.max(0,p.l*2);x.fillStyle=p.c;x.fillRect(p.x-cam,p.y,3,3)});x.globalAlpha=1;
    if(msgT>0){x.fillStyle='#0f172a';x.font='bold 26px sans-serif';x.textAlign='center';x.fillText(msg,W/2,70)}
  });
}});
