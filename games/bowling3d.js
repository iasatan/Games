(function(){
// ---- scoring (pure) ----
// rolls: flat list of pins knocked per roll. Returns {frames:[{r:[],sym:[],cum:number|null}],total,done}
function score(rolls){
  const frames=[];let i=0,cum=0,ok=true;
  for(let f=0;f<10;f++){
    const fr={r:[],sym:[],cum:null};frames.push(fr);
    if(i>=rolls.length){ok=false;continue}
    let take,pts=null;
    if(f<9){
      if(rolls[i]===10){take=1;if(i+2<rolls.length)pts=10+rolls[i+1]+rolls[i+2]}
      else{take=Math.min(2,rolls.length-i);if(take===2){const s=rolls[i]+rolls[i+1];if(s<10)pts=s;else if(i+2<rolls.length)pts=10+rolls[i+2]}}
    }else{
      const a=rolls[i],b=rolls[i+1],c=rolls[i+2];
      const need=a===10||(b!==undefined&&a+b===10)?3:2;
      take=Math.min(need,rolls.length-i);
      if(take===need)pts=rolls.slice(i,i+need).reduce((x,y)=>x+y,0);
    }
    fr.r=rolls.slice(i,i+take);i+=take;
    let p=10;fr.sym=fr.r.map(v=>{const s=v===p?(p===10?'X':'/'):v===0?'-':String(v);p-=v;if(p===0)p=10;return s});
    if(f<9&&fr.r[0]===10)fr.sym=['','X'];
    if(pts==null)ok=false;
    if(ok){cum+=pts;fr.cum=cum}
  }
  return {frames,total:cum,done:rolls.length>=totalRolls(rolls)&&frames[9].cum!=null};
}
// number of rolls a complete game with these throws would have
function totalRolls(rolls){
  let i=0;for(let f=0;f<9;f++){if(i>=rolls.length)return 99;i+=rolls[i]===10?1:2}
  if(i>=rolls.length)return 99;
  return i+(rolls[i]===10||rolls[i]+(rolls[i+1]||0)===10&&rolls[i+1]!==undefined?3:2)
}
// state before the next roll: {f:0-9, n:roll in frame, standing, done}
function next(rolls){
  let i=0;
  for(let f=0;f<9;f++){
    if(i>=rolls.length)return {f,n:0,standing:10,done:false};
    if(rolls[i]===10){i++;continue}
    if(i+1>=rolls.length)return {f,n:1,standing:10-rolls[i],done:false};
    i+=2;
  }
  const r=rolls.slice(i);
  if(!r.length)return {f:9,n:0,standing:10,done:false};
  if(r.length===1)return {f:9,n:1,standing:r[0]===10?10:10-r[0],done:false};
  if(r.length===2){
    if(r[0]===10)return {f:9,n:2,standing:r[1]===10?10:10-r[1],done:false};
    if(r[0]+r[1]===10)return {f:9,n:2,standing:10,done:false};
    return {f:9,n:2,standing:0,done:true};
  }
  return {f:9,n:3,standing:0,done:true};
}
G.bowling={score,next};

// ---- physics (pure, top-down discs) ----
const HEADZ=-20,LW=2.1,RB=.45,RP=.32,RF=.42,PIT=-24.6;
function Sim(){this.pins=[];this.ball=null;this.t=0;this.contact=0;this.hits=0;}
Sim.prototype.rack=function(only){
  this.pins=[];let k=0;
  for(let r=0;r<4;r++)for(let j=0;j<=r;j++,k++){
    const x=(j-r/2)*1.2,z=HEADZ-r*1.04;
    this.pins.push({x,z,vx:0,vz:0,hx:x,hz:z,fall:0,ft:0,dx:0,dz:1,gone:false,down:false,thr:2.4+Math.random()*2.6,y:0,swept:false,wob:0,present:!only||only.includes(k)});
  }
  this.ball=null;
};
Sim.prototype.throwBall=function(x,vx,vz,spin){this.ball={x,z:1.5,vx,vz,spin,gutter:false,done:false,roll:0};this.t=0;this.contact=0};
const nudge=(p,vn,nx,nz)=>{ // pin struck: topple if hard enough
  if(p.fall===0&&vn>p.thr){p.fall=1;p.ft=0;const l=Math.hypot(p.vx,p.vz)||1;p.dx=p.vx/l;p.dz=p.vz/l}
  else if(p.fall===0)p.wob=1;
};
function collide(a,ra,ma,b,rb,mb,e,onHit){
  const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),R=ra+rb;
  if(d>=R||d<1e-6)return false;
  const nx=dx/d,nz=dz/d,o=R-d,tm=ma+mb;
  a.x-=nx*o*mb/tm;a.z-=nz*o*mb/tm;b.x+=nx*o*ma/tm;b.z+=nz*o*ma/tm;
  const vn=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;
  if(vn<0){const j=-(1+e)*vn/(1/ma+1/mb);a.vx-=j*nx/ma;a.vz-=j*nz/ma;b.vx+=j*nx/mb;b.vz+=j*nz/mb;onHit&&onHit(-vn,nx,nz)}
  return true;
}
Sim.prototype.step=function(h,ax){
  const b=this.ball,pins=this.pins;this.t+=h;
  if(b&&!b.done){
    if(b.z>-18.5)b.vx+=(b.spin*3+(ax||0))*h*(b.gutter?0:1);
    b.x+=b.vx*h;b.z+=b.vz*h;b.roll+=Math.hypot(b.vx,b.vz)*h;
    if(!b.gutter&&Math.abs(b.x)>LW+.15){b.gutter=true;b.vx=0;b.spin=0}
    if(b.gutter){const s=b.x<0?-1:1;b.x+=(s*2.5-b.x)*Math.min(1,h*20)}
    if(b.z<PIT-1.5||(Math.hypot(b.vx,b.vz)<.4&&this.t>.3))b.done=true;
    if(!b.gutter)for(const p of pins){if(p.gone||!p.present)continue;
      collide(b,RB,4.5,p,p.fall?RF:RP,1,.35,(v,nx,nz)=>{this.contact=this.t;this.hits++;this.onHit&&this.onHit(v);nudge(p,v,nx,nz)})}
  }
  for(let i=0;i<pins.length;i++){const p=pins[i];if(p.gone||!p.present)continue;
    for(let j=i+1;j<pins.length;j++){const q=pins[j];if(q.gone||!q.present)continue;
      collide(p,p.fall?RF:RP,1,q,q.fall?RF:RP,1,.35,v=>{this.contact=this.t;if(v>1.2)this.onHit&&this.onHit(v*.4);nudge(p,v,0,0);nudge(q,v,0,0)})}
    p.x+=p.vx*h;p.z+=p.vz*h;
    const fr=Math.exp(-(p.fall?3.5:10)*h);p.vx*=fr;p.vz*=fr;
    if(p.fall){p.ft+=h}
    if(p.wob>0)p.wob=Math.max(0,p.wob-h*2);
    if(Math.abs(p.x)>LW+.1||p.z<PIT||p.z>3){p.gone=true;p.fall=p.fall||1;p.ft=p.ft||0}
  }
};
Sim.prototype.settled=function(){
  const b=this.ball;if(b&&!b.done)return false;
  if(this.t>9)return true;
  for(const p of this.pins)if(p.present&&!p.gone&&Math.hypot(p.vx,p.vz)>.15)return this.t-this.contact>4;
  return true;
};
Sim.prototype.standing=function(){return this.pins.filter(p=>p.present&&!p.fall&&!p.gone)};
Sim.prototype.count=function(){let n=0;for(const p of this.pins)if(p.present&&!p.down&&(p.fall||p.gone)){p.down=true;n++}return n};
G.bowling.Sim=Sim;
// CPU throw plan [startX, vx, vz, spin]
G.bowling.cpuPlan=function(sim,skill){
  const st=sim.standing(),n=st.length,g=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.15;
  let tx,x0,v=18.5+Math.random()*3;
  if(n===10){const side=Math.random()<.7?1:-1;tx=side*.3+g()*1.0*skill;x0=side*(.7+Math.random()*.6)}
  else{const t=st.reduce((a,p)=>Math.random()<.5?p:a,st[0]);tx=t.x+g()*.65*skill;x0=Math.max(-1.6,Math.min(1.6,t.x*.85))}
  const dist=1.5-HEADZ-(n===10?0:.5),ang=(tx-x0)/dist;
  return [x0,ang*v,-v,0];
};

// ---- game ----
G.tr({
  'Bowling 3D': '3D bowling', 'Swipe to throw, 10 frames vs CPU': 'Húzd a dobáshoz, 10 menet a gép ellen',
  'Loading…': 'Betöltés…', 'Swipe up to throw · curve the swipe to hook · tilt to steer the ball': 'Húzd fel a dobáshoz · ívelt húzással csavarsz · döntéssel irányítod a golyót',
  'You': 'Te', 'CPU': 'Gép', 'Game over': 'Vége a játéknak',
  'Your turn · Frame {0} · Roll {1}': 'Te jössz · {0}. menet · {1}. dobás', 'CPU turn · Frame {0} · Roll {1}': 'Gép jön · {0}. menet · {1}. dobás',
  'STRIKE!': 'STRIKE!', 'SPARE!': 'SPARE!', 'Gutter…': 'Csatorna…', 'Miss': 'Mellé',
  '🏆 You win!': '🏆 Nyertél!', 'Tie game': 'Döntetlen', 'CPU wins': 'A gép nyert',
  'You {0} – CPU {1}\nBest score: {2}{3} · Wins: {4}': 'Te {0} – Gép {1}\nLegjobb pontszám: {2}{3} · Győzelmek: {4}', ' (new!)': ' (új!)', 'Play again': 'Új játék'
});
G.register({id:'bowling',name:'Bowling 3D',icon:'🎳',mp:true,d3:true,desc:'Swipe to throw, 10 frames vs CPU',start(root){
let dead=false;G.onExit(()=>{dead=true});
const say=G.status(root),box=G.h('div',{style:'position:relative'});root.append(box);
const banner=G.h('div',{style:'position:absolute;left:0;right:0;top:22%;text-align:center;font-size:3rem;font-weight:900;color:#fff;text-shadow:0 3px 8px #000a;pointer-events:none'});
const board=G.h('div',{style:'width:100%;max-width:400px;margin:6px 0 2px'});
say(G.t('Loading…'));
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
G.gl(root,{bg:0x241b4d,fov:52,reserve:360}).then(gl=>{
  if(dead)return;
  const {THREE,scene,camera,renderer,canvas}=gl;box.append(canvas,banner);root.append(board);
  const st=G.tilt(root,canvas,{range:20});
  root.append(G.h('p',{class:'info'},G.t('Swipe up to throw · curve the swipe to hook · tilt to steer the ball')));
  const res=[];const tr=o=>{res.push(o);return o};
  G.onExit(()=>res.forEach(o=>{if(o.map)o.map.dispose();o.dispose()}));
  scene.fog=new THREE.Fog(0x241b4d,26,60);
  scene.add(new THREE.HemisphereLight(0xffffff,0x6b5fa8,.85));
  const dl=new THREE.DirectionalLight(0xfff3d6,.6);dl.position.set(-4,12,6);scene.add(dl);
  const add=(g,m,x,y,z)=>{tr(g);tr(m);const o=new THREE.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o};
  // lane texture
  const c=document.createElement('canvas');c.width=128;c.height=512;const x=c.getContext('2d');
  for(let i=0;i<21;i++){x.fillStyle=i%2?'#e9b872':'#f0c584';x.fillRect(i*6.1,0,6.2,512)}
  x.fillStyle='#8b5a2b';for(let i=0;i<7;i++){const yy=300+Math.abs(i-3)*-14;x.beginPath();x.moveTo(64+(i-3)*14,yy+0);x.lineTo(64+(i-3)*14-4,yy+16);x.lineTo(64+(i-3)*14+4,yy+16);x.fill()}
  for(let i=0;i<7;i++){x.beginPath();x.arc(64+(i-3)*14,440,2,0,7);x.fill()}
  x.fillStyle='#ef4444';x.fillRect(0,478,128,3);
  const tex=tr(new THREE.CanvasTexture(c));tex.colorSpace=THREE.SRGBColorSpace;
  add(new THREE.PlaneGeometry(LW*2,29),new THREE.MeshLambertMaterial({map:tex}),0,0,-11).rotation.x=-Math.PI/2;
  const gm=new THREE.MeshLambertMaterial({color:0x1f2937});
  for(const s of[-1,1]){add(new THREE.BoxGeometry(.7,.1,29),gm,s*(LW+.4),-.25,-11);add(new THREE.BoxGeometry(.5,1.2,29),new THREE.MeshLambertMaterial({color:0x3b2f6e}),s*(LW+1),.1,-11);
    add(new THREE.BoxGeometry(.12,.12,29),new THREE.MeshBasicMaterial({color:s<0?0x22d3ee:0xf472b6}),s*(LW+.75),.75,-11)}
  add(new THREE.BoxGeometry(LW*2+3,3,.5),new THREE.MeshLambertMaterial({color:0x111827}),0,.6,-26.2);
  add(new THREE.BoxGeometry(LW*2+3,.3,.3),new THREE.MeshBasicMaterial({color:0xfacc15}),0,2.2,-26.2);
  add(new THREE.BoxGeometry(LW*2+3,.1,3),new THREE.MeshLambertMaterial({color:0x0b1020}),0,-.5,-25);
  add(new THREE.PlaneGeometry(80,80),new THREE.MeshLambertMaterial({color:0x2d2563}),0,-.6,-15).rotation.x=-Math.PI/2;
  // pins
  const prof=[[0,0],[.22,0],[.3,.12],[.32,.4],[.25,.75],[.14,1],[.16,1.15],[.21,1.3],[.17,1.46],[0,1.5]].map(p=>new THREE.Vector2(p[0],p[1]-.75));
  const pg=tr(new THREE.LatheGeometry(prof,12)),cols=[],pa=pg.attributes.position;
  for(let i=0;i<pa.count;i++){const y=pa.getY(i)+.75,r=(y>.95&&y<1.1)?[.9,.1,.1]:[.95,.95,.9];cols.push(...r)}
  pg.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
  const pmat=tr(new THREE.MeshLambertMaterial({vertexColors:true}));
  const pinM=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(pg,pmat);scene.add(m);pinM.push(m)}
  const bm=tr(new THREE.MeshLambertMaterial({color:0x2563eb,flatShading:true})),bg=tr(new THREE.IcosahedronGeometry(RB,1)),ball=new THREE.Mesh(bg,bm);scene.add(ball);
  const bsh=new THREE.Mesh(tr(new THREE.CircleGeometry(.5,14)),tr(new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.25})));bsh.rotation.x=-Math.PI/2;bsh.position.y=.01;scene.add(bsh);
  const hole=new THREE.Mesh(tr(new THREE.CylinderGeometry(.07,.07,.1,6)),tr(new THREE.MeshBasicMaterial({color:0xfacc15})));hole.position.set(.2,.3,.2);ball.add(hole);
  // state
  const sim=new Sim();sim.rack();
  const rolls=[[],[]],names=[G.t('You'),G.t('CPU')];
  let turn=0,phase='ready',wait=.4,bx=0,over=false,dragging=false,pts=[],camZ=7.5,camX=0,camY=3.3,rest=0,wins=+(G.best('bowling-wins')||0);
  sim.onHit=v=>{if(sim.hits%2===1)G.beep(180+Math.min(v,20)*18,.05)};
  const ray=new THREE.Raycaster(),fingerX=e=>{const b=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:-((e.clientY-b.top)/b.height*2-1)},camera);const o=ray.ray.origin,d=ray.ray.direction;if(d.y>=0)return bx;const t=(RB-o.y)/d.y;return cl(o.x+d.x*t,-LW+RB,LW-RB)};
  // scoreboard
  const drawBoard=()=>{
    board.innerHTML='';
    [0,1].forEach(pl=>{
      const sc=score(rolls[pl]),cell='border:1px solid #cbd5e1;text-align:center;padding:0;font-size:11px;height:15px;line-height:15px;',
        row=(f)=>{const fr=sc.frames[f],nb=f===9?3:2;return G.h('td',{style:'width:10%;border:1px solid #cbd5e1;padding:0;'+(turn===pl&&!over&&next(rolls[pl]).f===f?'background:#e0f2fe':'')},
          G.h('div',{style:'display:flex;border-bottom:1px solid #e2e8f0'},...Array.from({length:nb},(_,k)=>G.h('div',{style:'flex:1;text-align:center;font-size:11px;height:15px;line-height:15px;font-weight:700;color:'+(fr.sym[k]==='X'||fr.sym[k]==='/'?'#dc2626':'#0f172a')},fr.sym[k]||''))),
          G.h('div',{style:'text-align:center;font-size:12px;height:17px;line-height:17px;font-weight:700'},fr.cum==null?'':fr.cum))};
      board.append(G.h('div',{style:'display:flex;align-items:stretch;margin-bottom:4px;background:var(--card);border-radius:8px;overflow:hidden;box-shadow:0 1px 3px #0002'},
        G.h('div',{style:'width:34px;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;color:'+(pl?'#e11d48':'#0284c7')},names[pl]),
        G.h('table',{style:'flex:1;border-collapse:collapse;table-layout:fixed'},G.h('tr',{},...Array.from({length:10},(_,f)=>row(f)))),
        G.h('div',{style:'width:36px;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:14px'},sc.total)))});
  };
  const setStatus=()=>{const n=next(rolls[turn]);say(over?G.t('Game over'):G.t(turn?'CPU turn · Frame {0} · Roll {1}':'Your turn · Frame {0} · Roll {1}',n.f+1,n.n+1))};
  // input
  canvas.addEventListener('pointerdown',e=>{if(phase!=='ready'||turn||over)return;dragging=true;try{canvas.setPointerCapture(e.pointerId)}catch(_){}pts=[{t:performance.now(),x:e.clientX,y:e.clientY}];bx=fingerX(e)});
  canvas.addEventListener('pointermove',e=>{if(!dragging)return;pts.push({t:performance.now(),x:e.clientX,y:e.clientY});const p0=pts[0];if(p0.y-e.clientY<28)bx=fingerX(e)});
  const release=e=>{if(!dragging)return;dragging=false;if(e.type==='pointercancel')return;
    const p0=pts[0],p1=pts[pts.length-1],dy=p0.y-p1.y,dx=p1.x-p0.x;
    if(dy<40)return;
    const ref=pts.find(p=>p1.t-p.t<130)||p0,dtm=Math.max(16,p1.t-ref.t),vy=Math.max(0,(ref.y-p1.y)/dtm);
    const v=cl(8+vy*15,11,27),len=Math.hypot(dx,dy),mid=pts[pts.length>>1],ch=(p0.x+p1.x)/2,dev=(mid.x-ch);
    const spin=cl(-dev/len*3,-1,1),ang=cl(Math.atan2(dx,dy)*.5,-.2,.2);
    launch(bx,Math.sin(ang)*v,-Math.cos(ang)*v,spin)};
  canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
  const launch=(x0,vx,vz,spin)=>{sim.throwBall(x0,vx,vz,spin);phase='roll';rest=0;banner.textContent='';G.beep(130,.2)};
  const cpuThrow=()=>{const p=G.bowling.cpuPlan(sim,1);bx=cl(p[0],-LW+RB,LW-RB);launch(bx,p[1],p[2],p[3])};
  const beginTurn=()=>{sim.ball=null;bx=0;phase='ready';wait=turn?1.1:.5;setStatus();drawBoard()};
  const afterRoll=()=>{
    const k=sim.count(),R=rolls[turn],before=next(R);R.push(k);const a=next(R);
    const strike=k===10&&before.standing===10,spare=before.standing<10&&k===before.standing;
    banner.textContent=strike?G.t('STRIKE!'):spare?G.t('SPARE!'):k===0?(sim.ball&&sim.ball.gutter?G.t('Gutter…'):G.t('Miss')):'';
    if(strike){G.beep(880,.2);G.later(()=>G.beep(1175,.3),180);G.vibe(40)}else if(spare)G.beep(780,.25);else if(k===0)G.beep(110,.3);
    sim.pins.forEach(p=>{if(p.down)p.swept=true});
    sim.frameOver=a.n===0||a.done;sim.reRack=sim.frameOver||(a.f===9&&a.standing===10);
    phase='clear';wait=1.1;drawBoard();
  };
  const afterClear=()=>{
    if(sim.frameOver){if(next(rolls[0]).done&&next(rolls[1]).done)return endGame();turn=1-turn;if(next(rolls[turn]).done)turn=1-turn}
    if(sim.reRack)sim.rack();else sim.pins.forEach(p=>{if(p.down||p.gone)p.present=false;p.vx=p.vz=0;p.wob=0});
    beginTurn();
  };
  const endGame=()=>{
    over=true;phase='over';const a=score(rolls[0]).total,b=score(rolls[1]).total;setStatus();drawBoard();
    const win=a>b,tie=a===b,old=G.best('bowling',null),nb=G.best('bowling',a)===a&&old!==a;if(win){wins++;G.best('bowling-wins',wins)}
    banner.textContent=win?'🏆':tie?'🤝':'';
    G.later(()=>{if(dead)return;banner.textContent='';G.overlay(win?G.t('🏆 You win!'):tie?G.t('Tie game'):G.t('CPU wins'),G.t('You {0} – CPU {1}\nBest score: {2}{3} · Wins: {4}',a,b,G.best('bowling'),nb?G.t(' (new!)'):'',wins),[[G.t('Play again'),reset]]).querySelector('p').style.whiteSpace='pre-line'},1200);
  };
  const reset=()=>{rolls[0]=[];rolls[1]=[];turn=0;over=false;sim.rack();beginTurn()};
  beginTurn();
  let ptime=0;
  G.loop(dt=>{
    if(dead)return;
    ptime+=dt;
    st.update();
    if(phase==='ready'){wait-=dt;if(turn&&wait<=0&&!over)cpuThrow();}
    else if(phase==='roll'){
      const steps=Math.ceil(dt/.004),h=dt/steps;for(let i=0;i<steps;i++)sim.step(h,turn?0:st.x*3);
      if(sim.settled()){rest+=dt;if(rest>.6)afterRoll()}else rest=0;
    }else if(phase==='clear'){
      const steps=Math.ceil(dt/.01);for(let i=0;i<steps;i++)sim.step(dt/steps,0);
      wait-=dt;if(wait<=0)afterClear();
    }
    // render ball
    const b=sim.ball;
    if(phase==='ready'){ball.visible=!over;ball.position.set(bx,RB,1.5);ball.rotation.x=0}
    else if(b){ball.visible=true;const y=b.gutter?.1:RB;ball.position.set(b.x,y,b.z);ball.rotation.x-=Math.hypot(b.vx,b.vz)*dt/RB;if(b.z<PIT-1)ball.visible=false}
    bsh.visible=ball.visible;bsh.position.x=ball.position.x;bsh.position.z=ball.position.z;
    // pins
    sim.pins.forEach((p,i)=>{
      const m=pinM[i];m.visible=p.present&&!(p.swept&&p.y<-2.5);if(!m.visible)return;
      let y=.75,ang=0;
      if(p.fall){ang=Math.min(Math.PI/2,p.ft*(3+p.ft*8));y=.75*Math.cos(ang)+RP*Math.sin(ang)}
      else if(p.wob>0)ang=Math.sin(p.wob*18)*.08*p.wob;
      if(p.gone||p.swept){p.y-=dt*(p.swept?6:8);if(p.y<0)y+=p.y}
      m.position.set(p.x,y,p.z);
      if(p.fall){m.quaternion.setFromAxisAngle(new THREE.Vector3(p.dz,0,-p.dx),ang)}else{m.quaternion.setFromAxisAngle(new THREE.Vector3(1,0,0),ang)}
    });
    // camera
    let tx=0,tz=7.5,ty=3.3,lz=-12;
    if(phase==='roll'&&b){tz=cl(b.z+6.5,-11,7.5);tx=b.x*.6;ty=3.3-(7.5-tz)*.06;lz=tz-19}
    else if(phase==='clear'){tz=-11;ty=3.4;lz=-30}
    else if(phase==='ready'){tx=turn?0:bx*.4}
    camX+=(tx-camX)*Math.min(1,dt*5);camZ+=(tz-camZ)*Math.min(1,dt*(phase==='roll'?9:3));camY+=(ty-camY)*Math.min(1,dt*3);
    camera.position.set(camX,camY,camZ);camera.lookAt(camX*.5,.4,phase==='ready'?-12:Math.min(lz,camZ-15));
    renderer.render(scene,camera);
  });
  drawBoard();
});
}});
})();
