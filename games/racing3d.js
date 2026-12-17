G.tr({'Turbo Racing':'Turbó verseny','Tilt to steer, 3 laps vs 3 CPUs':'Döntsd az irányításhoz, 3 kör 3 gép ellen',
'Sunny Loop':'Napos kör','Twisty Hills':'Kanyargós dombok','Frosty Ring':'Fagyos gyűrű','You':'Te','Choose a track':'Válassz pályát',
'1st!':'1.!','2nd':'2.','3rd':'3.','4th':'4.','Your time {0}s':'Időd: {0} mp','Your time {0}s – NEW BEST!':'Időd: {0} mp – ÚJ REKORD!','Your time {0}s (best {1}s)':'Időd: {0} mp (rekord: {1} mp)',
'Race again':'Újra','Change track':'Pályaváltás','Pick a track':'Válassz pályát','3 laps vs 3 CPU racers':'3 kör 3 gépi versenyző ellen',
'🛑 Brake':'🛑 Fék','⛽ Gas':'⛽ Gáz','Auto-gas: ON':'Auto-gáz: BE','Auto-gas: OFF':'Auto-gáz: KI','GO!':'RAJT!','Get ready…':'Készülj…',
'P{0}/4 · Lap {1}/{2} · {3} km/h · {4}s':'{0}./4 · {1}/{2}. kör · {3} km/h · {4} mp'});
G.register({id:'racing3d',name:'Turbo Racing',icon:'🏎️',mp:true,d3:true,desc:'Tilt to steer, 3 laps vs 3 CPUs',start(root){
const TRACKS=[
  {n:'Sunny Loop',R:105,a:.14,b:0,c:0,ph:0,sky:0x9fd8ff,grass:0x6bbf59,road:0x4b5563,tree:0x2f8f4e},
  {n:'Twisty Hills',R:110,a:.1,b:.13,c:0,ph:.6,sky:0xffc79a,grass:0x8fb04f,road:0x57534e,tree:0xb45f2a},
  {n:'Frosty Ring',R:115,a:.12,b:.07,c:.06,ph:1.4,sky:0xd5e2f5,grass:0xeaf1fa,road:0x475569,tree:0x3f7f9f}];
const CARCOL=[0x38bdf8,0xf43f5e,0xfacc15,0x22c55e],NAMES=['You','Rex','Mia','Zed'],LAPS=3,HW=8,N=700,GAS=24,VMAX=42;
let dead=false,raf=null;G.onExit(()=>{dead=true});
const say=G.status(root),box=G.h('div',{style:'position:relative'});root.append(box);
const banner=G.h('div',{style:'position:absolute;left:0;right:0;top:30%;text-align:center;font-size:4rem;font-weight:900;color:#fff;text-shadow:0 3px 8px #0008;pointer-events:none'});
say(G.t('Choose a track'));
let trackI=+(localStorage.getItem('racing3d:track')||0),auto=true,gas=false,brake=false,gl=null,st=null,S=null,state='idle';
const dispose=o=>o.traverse(c=>{if(c.geometry)c.geometry.dispose();if(c.material)[].concat(c.material).forEach(m=>m.dispose())});
const ang=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function buildTrack(T){
  const {THREE,scene}=gl,pts=[];
  for(let i=0;i<28;i++){const t=i/28*Math.PI*2,r=T.R*(1+T.a*Math.cos(2*t+T.ph)+T.b*Math.sin(3*t+T.ph)+T.c*Math.cos(5*t));pts.push(new THREE.Vector3(Math.cos(t)*r,0,Math.sin(t)*r))}
  const cur=new THREE.CatmullRomCurve3(pts,true,'centripetal'),sp=cur.getSpacedPoints(N);sp.pop();
  const P=sp.map(p=>({x:p.x,z:p.z})),L=cur.getLength(),ds=L/N;
  P.forEach((p,i)=>{const q=P[(i+1)%N],o=P[(i+N-1)%N];let tx=q.x-o.x,tz=q.z-o.z;const l=Math.hypot(tx,tz);p.tx=tx/l;p.tz=tz/l;p.nx=p.tz;p.nz=-p.tx});
  const k=P.map((p,i)=>{const q=P[(i+3)%N];return Math.abs(ang(Math.atan2(q.tx,q.tz)-Math.atan2(p.tx,p.tz)))/(3*ds)});
  P.forEach((p,i)=>{let m=0;for(let j=0;j<40;j++)m=Math.max(m,k[(i+j)%N]);p.vl=cl(Math.sqrt(34/Math.max(m,1e-4)),18,99)});
  const ribbon=(w0,w1,y,colf)=>{const pos=[],nor=[],col=[],idx=[];
    for(let i=0;i<=N;i++){const p=P[i%N],c=new THREE.Color(colf(i));
      pos.push(p.x+p.nx*w0,y,p.z+p.nz*w0,p.x+p.nx*w1,y,p.z+p.nz*w1);nor.push(0,1,0,0,1,0);col.push(c.r,c.g,c.b,c.r,c.g,c.b);
      if(i<N){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);
    const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.FrontSide}));scene.add(m)};
  const rc=new THREE.Color(T.road),r2=rc.clone().multiplyScalar(1.12);
  ribbon(-HW,HW,.03,i=>(i>>3)&1?r2:rc);
  ribbon(HW,HW+1.6,.05,i=>(i>>2)&1?0xef4444:0xffffff);ribbon(-HW-1.6,-HW,.05,i=>(i>>2)&1?0xef4444:0xffffff);
  ribbon(-.15,.15,.06,i=>(i%12)<6?0xfef3c7:rc.getHex());
  const sl=new THREE.Mesh(new THREE.PlaneGeometry(HW*2,2.4),new THREE.MeshBasicMaterial({color:0xffffff}));sl.rotation.order='YXZ';sl.rotation.x=-Math.PI/2;sl.rotation.y=Math.atan2(P[0].tx,P[0].tz);sl.position.set(P[0].x,.08,P[0].z);scene.add(sl);
  const gnd=new THREE.Mesh(new THREE.CircleGeometry(420,32),new THREE.MeshLambertMaterial({color:T.grass}));gnd.rotation.x=-Math.PI/2;scene.add(gnd);
  const far=d=>{let m=1e9;for(let i=0;i<N;i+=6)m=Math.min(m,Math.hypot(P[i].x-d[0],P[i].z-d[1]));return m};
  const tp=[];let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let n=0;n<900&&tp.length<140;n++){const a=rnd()*6.283,r=20+rnd()*260,d=[Math.cos(a)*r,Math.sin(a)*r];if(far(d)>HW+9)tp.push(d)}
  const tr=new THREE.InstancedMesh(new THREE.CylinderGeometry(.35,.45,2,5),new THREE.MeshLambertMaterial({color:0x7c4a2d}),tp.length),
    lf=new THREE.InstancedMesh(new THREE.ConeGeometry(2.4,6,6),new THREE.MeshLambertMaterial({color:T.tree}),tp.length),m4=new THREE.Matrix4();
  tp.forEach((d,i)=>{const s=.8+rnd()*.7;m4.makeScale(s,s,s).setPosition(d[0],s,d[1]);tr.setMatrixAt(i,m4);m4.makeScale(s,s,s).setPosition(d[0],s*5,d[1]);lf.setMatrixAt(i,m4)});scene.add(tr,lf);
  const hm=new THREE.MeshLambertMaterial({color:T.tree,flatShading:true});
  for(let i=0;i<14;i++){const a=i/14*6.283,h=new THREE.Mesh(new THREE.ConeGeometry(60+rnd()*40,70+rnd()*60,5),hm);h.position.set(Math.cos(a)*400,20,Math.sin(a)*400);scene.add(h)}
  return {P,L,ds,cur}
}
function mkCar(THREE,col){
  const g=new THREE.Group(),bm=new THREE.MeshLambertMaterial({color:col}),dk=new THREE.MeshLambertMaterial({color:0x1e293b});
  const b=new THREE.Mesh(new THREE.BoxGeometry(2,.7,4.2),bm);b.position.y=.7;g.add(b);
  const c=new THREE.Mesh(new THREE.BoxGeometry(1.5,.6,1.7),dk);c.position.set(0,1.3,-.2);g.add(c);
  const w=new THREE.Mesh(new THREE.BoxGeometry(2.2,.12,.7),bm);w.position.set(0,1.15,-2);g.add(w);
  const wg=new THREE.CylinderGeometry(.45,.45,.4,8);
  for(const[x,z]of[[-1.05,1.4],[1.05,1.4],[-1.05,-1.4],[1.05,-1.4]]){const m=new THREE.Mesh(wg,dk);m.rotation.z=Math.PI/2;m.position.set(x,.45,z);g.add(m)}
  return g
}
function setup(ti){
  trackI=ti;localStorage.setItem('racing3d:track',ti);
  const T=TRACKS[ti],{THREE,scene,camera}=gl;
  if(S)dispose(S.root);
  scene.clear();scene.background=new THREE.Color(T.sky);scene.fog=new THREE.Fog(T.sky,70,330);
  scene.add(new THREE.HemisphereLight(0xffffff,0x889977,.85));const dl=new THREE.DirectionalLight(0xffffff,.7);dl.position.set(60,100,40);scene.add(dl);
  const tk=buildTrack(T),cars=[],order=G.shuffle([0,1,2,3]);
  const skills=[0,.9,.95,1];
  for(let i=0;i<4;i++){
    const m=mkCar(THREE,CARCOL[i]);scene.add(m);
    const slot=order.indexOf(i),idx=N-8-slot*9,p=tk.P[idx],side=slot%2?1:-1;
    cars.push({i,m,x:p.x+p.nx*side*3.2,z:p.z+p.nz*side*3.2,h:Math.atan2(p.tx,p.tz),v:0,idx,lap:-1,prog:0,fin:null,steer:0,
      sk:skills[i],lane:(Math.random()-.5)*5,wob:Math.random()*9});
  }
  S={root:scene,T,tk,cars,t:0,cd:3.99,lapT:0,hud:null,camH:cars[0].h,finished:0};
  cars.forEach(c=>{c.prog=c.lap*N+c.idx});
  const me=cars[0];camera.position.set(me.x,5,me.z);
}
function stepCar(c,dt,steer,gasOn,brk,cap){
  const k=S.tk,P=k.P;
  const old=c.idx;let bi=c.idx,bd=1e12;
  for(let j=-25;j<=25;j++){const q=(c.idx+j+N)%N,d=(P[q].x-c.x)**2+(P[q].z-c.z)**2;if(d<bd){bd=d;bi=q}}
  if(old>N*.75&&bi<N*.25)c.lap++;else if(old<N*.25&&bi>N*.75)c.lap--;
  c.idx=bi;c.prog=c.lap*N+bi;
  const p=P[bi],lat=(c.x-p.x)*p.nx+(c.z-p.z)*p.nz;c.lat=lat;
  const off=Math.abs(lat)>HW+1.6;
  const lim=(off?VMAX*.42:VMAX)*cap;
  if(brk)c.v-=48*dt;else if(gasOn&&c.v<lim)c.v+=GAS*dt*(1-c.v/(VMAX*1.25));else c.v-=(c.v>lim?30:6)*dt;
  if(c.v>lim&&!brk)c.v-=(off?40:10)*dt;
  c.v=Math.max(0,c.v);
  const yaw=steer*1.9*Math.min(1,c.v/8)/(1+c.v/70);
  c.h-=yaw*dt;c.x+=Math.sin(c.h)*c.v*dt;c.z+=Math.cos(c.h)*c.v*dt;
  if(Math.abs(lat)>HW+30){c.x=p.x;c.z=p.z;c.h=Math.atan2(p.tx,p.tz);c.v=0}
  c.m.position.set(c.x,0,c.z);c.m.rotation.y=c.h;c.m.rotation.z=-yaw*.05*c.v/10;
}
function stepAI(c,dt,me){
  const P=S.tk.P,look=Math.round((7+c.v*.3)/S.tk.ds),t=P[(c.idx+look)%N];
  const tx=t.x+t.nx*c.lane,tz=t.z+t.nz*c.lane;
  const want=Math.atan2(tx-c.x,tz-c.z),steer=cl(-ang(want-c.h)*2.6,-1,1);
  const gap=(me.prog-c.prog)/N;
  const rub=cl(1+gap*2.2,.86,1.1);
  const wob=1+Math.sin(S.t*.4+c.wob)*.025;
  let cap=(33+c.sk*9)/VMAX*rub*wob;
  const vl=P[(c.idx+Math.round(6/S.tk.ds))%N].vl;
  const stp=Math.min(cap*VMAX,vl*(.92+c.sk*.1)*1.0);
  stepCar(c,dt,steer,c.v<stp,c.v>stp*1.15,stp/VMAX);
}
function collide(me){
  const cs=S.cars;
  for(let a=0;a<4;a++)for(let b=a+1;b<4;b++){
    const A=cs[a],B=cs[b],dx=B.x-A.x,dz=B.z-A.z,d=Math.hypot(dx,dz);
    if(d<2.7&&d>.001){const nx=dx/d,nz=dz/d,o=(2.7-d)/2;A.x-=nx*o;A.z-=nz*o;B.x+=nx*o;B.z+=nz*o;
      const f=(a==0||b==0)?.97:.985;A.v*=f;B.v*=f;
      const fa=Math.sin(A.h)*nx+Math.cos(A.h)*nz;if(fa>0)A.v*=.96;else B.v*=.96;
      if(a==0&&A.bt==null||a==0&&S.t-A.bt>.4){A.bt=S.t;G.beep(120,.08);G.vibe(15)}}
  }
}
function finishRace(){
  state='over';const cs=S.cars,me=cs[0];
  const rank=cs.slice().sort((a,b)=>(a.fin!=null&&b.fin!=null)?a.fin-b.fin:a.fin!=null?-1:b.fin!=null?1:b.prog-a.prog);
  const pl=rank.indexOf(me)+1,tm=me.fin,key='racing3d-'+trackI,old=G.best(key,null,true),nb=G.best(key,tm,true)===tm&&old!==tm;
  const medal=['🥇','🥈','🥉','4️⃣'][pl-1];G.beep(pl==1?880:330,.4);
  G.later(()=>{if(dead)return;
    G.overlay(medal+' '+G.t(['1st!','2nd','3rd','4th'][pl-1]),rank.map((c,i)=>(i+1)+'. '+G.t(NAMES[c.i])+(c.fin!=null?'  '+c.fin.toFixed(1)+'s':'')).join('\n')+'\n'+(nb?G.t('Your time {0}s – NEW BEST!',tm.toFixed(1)):old!=null?G.t('Your time {0}s (best {1}s)',tm.toFixed(1),old.toFixed(1)):G.t('Your time {0}s',tm.toFixed(1))),
      [[G.t('Race again'),()=>go(trackI)],[G.t('Change track'),()=>pick()]]).querySelector('p').style.whiteSpace='pre-line'},900);
}
function pick(){
  state='idle';say(G.t('Choose a track'));
  const b=TRACKS.map((t,i)=>{const r=G.best('racing3d-'+i,null,true);return [G.t(t.n)+(r?' ('+r.toFixed(1)+'s)':''),()=>go(i)]});
  G.overlay(G.t('Pick a track'),G.t('3 laps vs 3 CPU racers'),b)
}
function go(ti){if(dead)return;setup(ti);state='count';banner.textContent='';S.lastCd=4}
function makeUI(){
  const btn=(txt,st,on,off)=>{const b=G.h('button',{class:'btn',style:'flex:1;height:64px;font-size:1.2rem;touch-action:none;margin:3px;'+st},txt);
    b.addEventListener('pointerdown',e=>{e.preventDefault();on(b)});for(const ev of['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,()=>off&&off(b));return b};
  const bk=btn(G.t('🛑 Brake'),'background:#f87171',()=>brake=true,()=>brake=false);
  const gb=btn(G.t('⛽ Gas'),'background:#4ade80;color:#0f172a',()=>gas=true,()=>gas=false);
  const ab=G.h('button',{class:'btn alt',style:'font-size:.85rem',onclick:()=>{auto=!auto;ab.textContent=auto?G.t('Auto-gas: ON'):G.t('Auto-gas: OFF')}},G.t('Auto-gas: ON'));
  root.append(G.h('div',{style:'display:flex;width:100%;max-width:420px;align-items:center'},bk,gb),ab);
}
G.gl(root,{bg:0x9fd8ff,reserve:310,fov:68}).then(g=>{
  if(dead)return;gl=g;box.append(g.canvas,banner);
  st=G.tilt(root,g.canvas,{range:22});makeUI();
  G.onExit(()=>{if(S)dispose(S.root);S=null});
  pick();
  const cam=gl.camera;
  G.loop(dt=>{
    if(dead||!S)return;
    gl.renderer.render(gl.scene,cam);
    const me=S.cars[0];st.update();
    if(state==='count'){
      S.cd-=dt;const n=Math.ceil(S.cd);
      if(n!==S.lastCd){S.lastCd=n;if(n>0){banner.textContent=n;G.beep(440,.15)}else{banner.textContent=G.t('GO!');G.beep(880,.35);state='race';S.t=0;G.later(()=>banner.textContent='',900)}}
      say(G.t('Get ready…'));
    }else if(state==='race'||state==='over'){
      S.t+=dt;
      const ctl=state==='race'&&!me.fin;
      stepCar(me,dt,ctl?st.x:0,ctl?(auto||gas):false,ctl?brake:(!ctl),1);
      for(let i=1;i<4;i++)stepAI(S.cars[i],dt,me);
      collide(me);
      for(const c of S.cars)if(c.fin==null&&c.lap>=LAPS){c.fin=S.t;if(c===me){finishRace()}}
      const rank=S.cars.slice().sort((a,b)=>b.prog-a.prog),pl=rank.indexOf(me)+1;
      if(state==='race')say(G.t('P{0}/4 · Lap {1}/{2} · {3} km/h · {4}s',pl,Math.min(LAPS,Math.max(1,me.lap+1)),LAPS,Math.round(me.v*3),S.t.toFixed(1)));
      if(Math.abs(me.lat||0)>HW+1.6&&state==='race'&&me.v>10&&(S.t*10|0)%8==0)G.beep(90,.05);
    }
    const fh=me.h;S.camH+=ang(fh-S.camH)*Math.min(1,dt*5);
    const fx=Math.sin(S.camH),fz=Math.cos(S.camH);
    cam.position.set(me.x-fx*9.5,4.6+me.v*.015,me.z-fz*9.5);cam.lookAt(me.x+fx*8,1.2,me.z+fz*8);
  });
});
}});
