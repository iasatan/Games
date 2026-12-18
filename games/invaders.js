G.tr({
  'Invaders':'Betolakodók','Drag to move, auto-fire':'Húzd a mozgáshoz, automatikus tűz',
  'Wave {0}':'{0}. hullám','Score {0}  {1}  Wave {2}':'Pont {0}  {1}  Hullám {2}','🔥 Fire':'🔥 Tűz',
  'UFO +{0}':'UFO +{0}','Game over — {0} (best {1}) · tap to retry':'Vége a játéknak — {0} (rekord: {1}) · koppints az újrakezdéshez',
  'Invaded! {0} (best {1}) · tap to retry':'Lerohantak! {0} (rekord: {1}) · koppints az újrakezdéshez'
});
G.register({id:'invaders',name:'Invaders',icon:'👾',mp:false,desc:'Shoot down invading aliens',start(root){
  const W=Math.min(360,innerWidth-24),H=Math.max(300,Math.min(500,innerHeight-240)),say=G.status(root),[cv,x]=G.canvas(root,W,H);
  const COLS=8,SX=Math.min(36,(W-30)/COLS),SY=26,PY=H-24,SHY=H-90,CS=3,TAU=Math.PI*2;
  const inp={l:0,r:0,f:0},ICON=['👾','👽','🤖','🐙','👹'];
  let px,aliens,dir,stepT,bullets,ebullets,shields,wave,score,lives,over,cool,inv,ufo,ufoT,parts,drag,total,msg,msgT,ax,ay,tick;
  const hud=()=>say(G.t('Score {0}  {1}  Wave {2}',score,'🛩️'.repeat(Math.max(0,lives)),wave));
  const mkShields=()=>{shields=[];const n=4,w=Math.floor(34/CS),h=Math.floor(22/CS);
    for(let s=0;s<n;s++){const cx=W/n*(s+.5)-w*CS/2,cells=[];
      for(let i=0;i<h;i++)for(let j=0;j<w;j++){if(i<2&&(j<2||j>w-3))continue;if(i>h-3&&j>w/2-3&&j<w/2+2)continue;cells.push({x:cx+j*CS,y:SHY+i*CS,a:1})}
      shields.push(...cells)}};
  const startWave=()=>{wave++;const rows=Math.min(5,3+(wave>>1));aliens=[];
    for(let r=0;r<rows;r++)for(let c=0;c<COLS;c++)aliens.push({c,r,a:1});
    total=aliens.length;ax=(W-COLS*SX)/2+4;ay=34+Math.min(5,wave-1)*10;dir=1;stepT=0;bullets=[];ebullets=[];tick=0;mkShields();msg=G.t('Wave {0}',wave);msgT=1.5;inv=1.5};
  const reset=()=>{score=0;lives=3;wave=0;over=false;cool=0;px=W/2;ufo=null;ufoT=14;parts=[];startWave();hud()};
  reset();
  const burst=(bx,by,c)=>{for(let i=0;i<10;i++){const a=Math.random()*TAU,s=30+Math.random()*70;parts.push({x:bx,y:by,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.5,c})}};
  const alive=()=>aliens.filter(a=>a.a);
  const hold=(label,k,w)=>{const b=G.h('button',{class:'btn alt',style:'touch-action:none;width:'+w+'px;height:56px;font-size:1.4rem;margin:3px'},label);
    const on=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}inp[k]=1},off=e=>{e.preventDefault();inp[k]=0};
    b.addEventListener('pointerdown',on);['pointerup','pointercancel','lostpointercapture'].forEach(n=>b.addEventListener(n,off));
    b.addEventListener('contextmenu',e=>e.preventDefault());return b};
  root.append(G.h('div',{class:'row'},hold('◀','l',80),hold(G.t('🔥 Fire'),'f',110),hold('▶','r',80)));
  const km={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',' ':'f'};
  G.keys((k,e)=>{if(km[k]){inp[km[k]]=1;e.preventDefault()}if(over&&k==='Enter')reset()});
  const ku=e=>{if(km[e.key])inp[km[e.key]]=0};addEventListener('keyup',ku);G.onExit(()=>removeEventListener('keyup',ku));
  const mv=e=>{e.preventDefault();px=Math.max(14,Math.min(W-14,cv.pos(e)[0]))};
  cv.addEventListener('pointerdown',e=>{if(over){reset();return}drag=1;inp.auto=1;mv(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener('pointermove',e=>{if(drag)mv(e)});
  ['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>{drag=0;inp.auto=0}));
  const hurt=()=>{burst(px,PY,'#4ade80');G.vibe(70);G.beep(110,.35);lives--;ebullets=[];inv=1.8;hud();
    if(lives<=0){over=true;say(G.t('Game over — {0} (best {1}) · tap to retry',score,G.best('invaders',score)))}};
  const hitShield=(b)=>{const i=shields.findIndex(s=>s.a&&b.x>=s.x-1&&b.x<=s.x+CS+1&&b.y>=s.y-1&&b.y<=s.y+CS+1);
    if(i<0)return false;shields[i].a=0;shields.forEach(s=>{if(s.a&&Math.abs(s.x-shields[i].x)<=CS&&Math.abs(s.y-shields[i].y)<=CS&&Math.random()<.5)s.a=0});shields=shields.filter(s=>s.a);return true};
  G.loop(dt=>{
    if(!over){
      px+=(inp.r-inp.l)*230*dt;px=Math.max(14,Math.min(W-14,px));
      cool-=dt;inv-=dt;msgT-=dt;
      if((inp.f||inp.auto)&&cool<=0&&bullets.length<1+(wave>3?1:0)){cool=.4;bullets.push({x:px,y:PY-12});G.beep(900,.04)}
      bullets.forEach(b=>b.y-=420*dt);
      const al=alive(),n=al.length;
      stepT+=dt;const iv=Math.max(.035,.7*n/total-wave*.02+.03);
      if(stepT>=iv){stepT=0;tick++;const sp=5+Math.min(4,wave*.5);let edge=false;
        al.forEach(a=>{const gx=ax+a.c*SX+dir*sp;if(gx<4||gx>W-24)edge=true});
        if(edge){ay+=12;dir*=-1}else ax+=dir*sp;G.beep(80+(tick%4)*20,.03)}
      al.forEach(a=>{a.x=ax+a.c*SX;a.y=ay+a.r*SY});
      if(Math.random()<dt*(.9+wave*.35)&&al.length){const cols={};al.forEach(a=>{if(!cols[a.c]||cols[a.c].y<a.y)cols[a.c]=a});const bot=Object.values(cols),s=bot[G.rand(bot.length)];
        if(ebullets.length<3+wave)ebullets.push({x:s.x+10,y:s.y+14,v:130+wave*12})}
      ebullets.forEach(b=>b.y+=b.v*dt);
      for(const b of bullets){
        const a=al.find(a=>a.a&&b.x>a.x-2&&b.x<a.x+22&&b.y>a.y-2&&b.y<a.y+20);
        if(a){a.a=0;b.y=-99;score+=10*(5-a.r%5)+10;burst(a.x+10,a.y+10,'#a78bfa');G.beep(300,.06);hud()}
        else if(ufo&&b.y<36&&b.y>12&&Math.abs(b.x-ufo.x)<16){const p=[50,100,150,300][G.rand(4)];score+=p;burst(ufo.x,24,'#f43f5e');ufo=null;b.y=-99;G.beep(1000,.2);msg=G.t('UFO +{0}',p);msgT=1;hud()}
        else if(hitShield(b))b.y=-99}
      bullets=bullets.filter(b=>b.y>0);
      for(const b of ebullets){if(hitShield(b)){b.y=999;continue}
        if(inv<=0&&b.y>PY-10&&b.y<PY+8&&Math.abs(b.x-px)<14){b.y=999;hurt()}}
      ebullets=ebullets.filter(b=>b.y<H);
      // collisions between bullets
      bullets.forEach(b=>ebullets.forEach(e=>{if(Math.abs(e.x-b.x)<4&&Math.abs(e.y-b.y)<8){e.y=999;b.y=-99}}));
      ufoT-=dt;if(ufoT<=0&&!ufo){ufo={x:-20,v:90}}
      if(ufo){ufo.x+=ufo.v*dt;if(ufo.x>W+20){ufo=null;ufoT=15+Math.random()*10}}
      if(!over){
        al.forEach(a=>{if(a.a&&a.y+20>SHY)shields=shields.filter(s=>s.y<a.y||s.x<a.x-2||s.x>a.x+22)});
        if(al.some(a=>a.a&&a.y+20>PY-10)){lives=1;hurt();lives=0;over=true;say(G.t('Invaded! {0} (best {1}) · tap to retry',score,G.best('invaders',score)))}
        else if(!al.some(a=>a.a)){score+=100*wave;startWave();hud()}}
    }
    parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt});parts=parts.filter(p=>p.l>0);
    x.fillStyle='#020617';x.fillRect(0,0,W,H);
    x.fillStyle='#22c55e';shields.forEach(s=>x.fillRect(s.x,s.y,CS-.5,CS-.5));
    x.font='19px serif';x.textBaseline='top';x.textAlign='left';
    alive().forEach(a=>x.fillText(ICON[a.r%5],a.x,a.y));
    if(ufo){x.font='22px serif';x.fillText('🛸',ufo.x-12,10)}
    x.fillStyle='#fde047';bullets.forEach(b=>x.fillRect(b.x-1.5,b.y,3,10));
    x.fillStyle='#f87171';ebullets.forEach(b=>x.fillRect(b.x-1.5,b.y,3,10));
    parts.forEach(p=>{x.globalAlpha=Math.max(0,p.l*2);x.fillStyle=p.c;x.fillRect(p.x,p.y,3,3)});x.globalAlpha=1;
    if(!over&&(inv<=0||Math.floor(inv*10)%2)){x.fillStyle='#38bdf8';x.beginPath();x.moveTo(px,PY-14);x.lineTo(px+13,PY+8);x.lineTo(px,PY+3);x.lineTo(px-13,PY+8);x.closePath();x.fill()}
    x.strokeStyle='#334155';x.beginPath();x.moveTo(0,PY+14);x.lineTo(W,PY+14);x.stroke();
    if(msgT>0){x.fillStyle='#fde047';x.font='bold 24px sans-serif';x.textAlign='center';x.fillText(msg,W/2,H/2-30);x.textAlign='left'}
  });
}});
