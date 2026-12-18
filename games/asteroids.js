G.tr({
  'Asteroids':'Aszteroidák','Rotate, thrust, blast rocks':'Forogj, gyorsíts, lődd szét a sziklákat',
  'Wave {0}':'{0}. hullám','Score {0}  {1}  Wave {2}':'Pont {0}  {1}  Hullám {2}',
  'Game over — {0} (best {1}) · tap to retry':'Vége a játéknak — {0} (rekord: {1}) · koppints az újrakezdéshez'
});
G.register({id:'asteroids',name:'Asteroids',icon:'☄️',mp:false,desc:'Destroy asteroids - classic arcade',start(root){
  const W=Math.min(360,innerWidth-24),H=Math.max(260,Math.min(480,innerHeight-240)),say=G.status(root),[cv,x]=G.canvas(root,W,H);
  const inp={l:0,r:0,t:0,f:0},TAU=Math.PI*2;
  let ship,rocks,bullets,parts,wave,score,lives,over,cool,inv,nextLife,msg,msgT;
  const mkRock=(px,py,sz)=>{const a=Math.random()*TAU,sp=(25+Math.random()*30+wave*4)*(4-sz)*.6+15,n=9,R=[7,16,30][sz-1];
    return{x:px,y:py,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,sz,r:R,a:0,va:(Math.random()-.5)*1.5,
      pts:Array.from({length:n},(_,i)=>R*(.72+Math.random()*.38))}};
  const spawnShip=()=>{ship={x:W/2,y:H/2,vx:0,vy:0,a:-Math.PI/2};inv=2.2};
  const burst=(px,py,n,c)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,s=30+Math.random()*90;parts.push({x:px,y:py,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.5+Math.random()*.5,c})}};
  const startWave=()=>{wave++;rocks=[];const n=Math.min(10,2+wave);
    for(let i=0;i<n;i++){let px,py;do{px=Math.random()*W;py=Math.random()*H}while(Math.hypot(px-W/2,py-H/2)<110);rocks.push(mkRock(px,py,3))}
    msg=G.t('Wave {0}',wave);msgT=1.6;inv=Math.max(inv||0,2)};
  const hud=()=>say(G.t('Score {0}  {1}  Wave {2}',score,'🛩️'.repeat(Math.max(0,lives)),wave));
  const reset=()=>{score=0;lives=3;wave=0;over=false;bullets=[];parts=[];cool=0;nextLife=5000;spawnShip();startWave();hud()};
  reset();
  const wrap=o=>{o.x=(o.x+W)%W;o.y=(o.y+H)%H};
  const hold=(label,k,style)=>{const b=G.h('button',{class:'btn alt',style:'touch-action:none;width:'+style+'px;height:60px;font-size:1.5rem;margin:3px'},label);
    const on=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}inp[k]=1},off=e=>{e.preventDefault();inp[k]=0};
    b.addEventListener('pointerdown',on);['pointerup','pointercancel','lostpointercapture'].forEach(n=>b.addEventListener(n,off));
    b.addEventListener('contextmenu',e=>e.preventDefault());return b};
  root.append(G.h('div',{class:'row',style:'width:100%'},hold('⟲','l',64),hold('⟳','r',64),hold('🔥','t',64),hold('💥','f',76)));
  const km={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowUp:'t',w:'t',' ':'f'};
  G.keys((k,e)=>{if(km[k]){inp[km[k]]=1;e.preventDefault()}if(over&&(k==='Enter'))reset()});
  const ku=e=>{if(km[e.key])inp[km[e.key]]=0};addEventListener('keyup',ku);G.onExit(()=>removeEventListener('keyup',ku));
  cv.addEventListener('pointerdown',()=>{if(over)reset()});
  const die=()=>{burst(ship.x,ship.y,24,'#fbbf24');G.vibe(60);G.beep(120,.3);lives--;ship=null;hud();
    if(lives<=0){over=true;say(G.t('Game over — {0} (best {1}) · tap to retry',score,G.best('asteroids',score)))}else G.later(()=>{if(!over&&!ship)spawnShip()},900)};
  const hit=(r)=>{score+=[0,100,50,20][r.sz];if(score>=nextLife){lives++;nextLife+=5000;G.beep(900,.2)}
    burst(r.x,r.y,6+r.sz*3,'#94a3b8');G.beep(180+r.sz*60,.08);
    if(r.sz>1){rocks.push(mkRock(r.x,r.y,r.sz-1),mkRock(r.x,r.y,r.sz-1))}hud()};
  G.loop(dt=>{
    if(!over){
      if(ship){
        ship.a+=(inp.r-inp.l)*4.2*dt;
        if(inp.t){ship.vx+=Math.cos(ship.a)*230*dt;ship.vy+=Math.sin(ship.a)*230*dt;if(Math.random()<.6)parts.push({x:ship.x-Math.cos(ship.a)*9,y:ship.y-Math.sin(ship.a)*9,vx:-Math.cos(ship.a)*60+(Math.random()-.5)*30,vy:-Math.sin(ship.a)*60+(Math.random()-.5)*30,l:.3,c:'#f97316'})}
        const sp=Math.hypot(ship.vx,ship.vy);if(sp>260){ship.vx*=260/sp;ship.vy*=260/sp}
        ship.vx*=Math.pow(.6,dt);ship.vy*=Math.pow(.6,dt);ship.x+=ship.vx*dt;ship.y+=ship.vy*dt;wrap(ship);
        cool-=dt;if(inp.f&&cool<=0&&bullets.length<4+Math.min(3,wave>>2)){cool=.22;bullets.push({x:ship.x+Math.cos(ship.a)*10,y:ship.y+Math.sin(ship.a)*10,vx:ship.vx+Math.cos(ship.a)*380,vy:ship.vy+Math.sin(ship.a)*380,l:1.1});G.beep(800,.04)}
        inv-=dt;
      }
      rocks.forEach(r=>{r.x+=r.vx*dt;r.y+=r.vy*dt;r.a+=r.va*dt;wrap(r)});
      bullets.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;wrap(b)});bullets=bullets.filter(b=>b.l>0);
      for(const b of bullets){const i=rocks.findIndex(r=>Math.hypot(r.x-b.x,r.y-b.y)<r.r);
        if(i>=0){b.l=0;const r=rocks.splice(i,1)[0];hit(r)}}
      bullets=bullets.filter(b=>b.l>0);
      if(ship&&inv<=0&&rocks.some(r=>Math.hypot(r.x-ship.x,r.y-ship.y)<r.r*.85+6))die();
      if(!rocks.length&&!over){score+=wave*50;startWave();hud()}
      if(msgT>0)msgT-=dt;
    }
    parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt});parts=parts.filter(p=>p.l>0);
    x.fillStyle='#020617';x.fillRect(0,0,W,H);
    x.strokeStyle='#e2e8f0';x.lineWidth=1.6;
    rocks.forEach(r=>{x.beginPath();r.pts.forEach((d,i)=>{const a=r.a+i/r.pts.length*TAU;i?x.lineTo(r.x+Math.cos(a)*d,r.y+Math.sin(a)*d):x.moveTo(r.x+Math.cos(a)*d,r.y+Math.sin(a)*d)});x.closePath();x.stroke()});
    x.fillStyle='#38bdf8';bullets.forEach(b=>{x.beginPath();x.arc(b.x,b.y,2.2,0,TAU);x.fill()});
    parts.forEach(p=>{x.globalAlpha=Math.max(0,p.l*1.5);x.fillStyle=p.c;x.fillRect(p.x,p.y,2,2)});x.globalAlpha=1;
    if(ship&&(inv<=0||Math.floor(inv*10)%2)){x.save();x.translate(ship.x,ship.y);x.rotate(ship.a);x.strokeStyle='#4ade80';x.lineWidth=2;x.beginPath();x.moveTo(12,0);x.lineTo(-8,7);x.lineTo(-4,0);x.lineTo(-8,-7);x.closePath();x.stroke();x.restore()}
    if(msgT>0){x.fillStyle='#fde047';x.font='bold 26px sans-serif';x.textAlign='center';x.fillText(msg,W/2,H/2-60)}
  });
}});
