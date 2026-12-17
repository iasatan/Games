G.tr({
  'Tank Battle 3D': '3D tankcsata', 'Move & aim sticks, ricochet shots, 1 vs 3 CPUs': 'Mozgató és célzó kar, lövedékvisszapattanás, 1 a 3 gép ellen',
  'Loading…': 'Betöltés…', 'MOVE': 'MOZGÁS', 'AIM / FIRE': 'CÉLZÁS / TŰZ', '📱 Tilt drives': '📱 Döntéssel', '🕹 Stick drives': '🕹 Karral',
  'Round {0} · {1}{2} · {3} pts · 👾{4}': '{0}. kör · {1}{2} · {3} pont · 👾{4}', 'Round {0}': '{0}. kör', 'DESTROYED': 'MEGSEMMISÜLTÉL',
  'Round clear!\n+{0}': 'Kör teljesítve!\n+{0}', 'Game over': 'Vége a játéknak',
  'Reached round {0} · {1} pts\nBest: {2}': 'Elért kör: {0} · {1} pont\nLegjobb: {2}', 'Play again': 'Új játék'
});
G.register({id:'tanks',name:'Tank Battle 3D',icon:'🪖',mp:true,d3:true,desc:'Move & aim sticks, ricochet shots, 1 vs 3 CPUs',start(root){
const AW=28,AD=38,TR=.95,CELL=1,GX=AW/CELL,GZ=AD/CELL,PHP=4;
let dead=false;G.onExit(()=>{dead=true});
const say=G.status(root),box=G.h('div',{style:'position:relative'});root.append(box);
const banner=G.h('div',{style:'position:absolute;left:0;right:0;top:34%;text-align:center;font-size:2.6rem;font-weight:900;color:#fff;text-shadow:0 3px 8px #000a;pointer-events:none;white-space:pre-line'});
say(G.t('Loading…'));
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ang=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
// virtual stick (pointer events, one per pad so both can be used at once)
const pad=(label,col)=>{
  const knob=G.h('div',{style:`position:absolute;width:46px;height:46px;border-radius:50%;background:${col};left:37px;top:37px;box-shadow:0 2px 6px #0004;pointer-events:none`});
  const el=G.h('div',{style:'position:relative;width:120px;height:120px;border-radius:50%;background:#e2e8f0;touch-action:none;box-shadow:inset 0 0 0 3px #cbd5e1;flex:none'},knob,G.h('div',{style:'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:.7rem;pointer-events:none;padding-bottom:82px'},label));
  const v={x:0,y:0,on:false,id:null},set=e=>{const b=el.getBoundingClientRect(),r=b.width/2;let x=(e.clientX-b.left-r)/(r*.8),y=(e.clientY-b.top-r)/(r*.8);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}v.x=x;v.y=y;knob.style.transform=`translate(${x*38}px,${y*38}px)`};
  el.addEventListener('pointerdown',e=>{e.preventDefault();v.on=true;v.id=e.pointerId;try{el.setPointerCapture(e.pointerId)}catch(_){}set(e)});
  el.addEventListener('pointermove',e=>{if(v.on&&e.pointerId===v.id)set(e)});
  const up=e=>{if(e.pointerId!==v.id)return;v.on=false;v.x=v.y=0;knob.style.transform=''};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  return {el,v}};
const mv=pad(G.t('MOVE'),'#0ea5e9'),aim=pad(G.t('AIM / FIRE'),'#f43f5e');
let tiltMove=false;
G.gl(root,{bg:0x9bd1e8,fov:44,reserve:390}).then(gl=>{
  if(dead)return;
  const {THREE,scene,camera,renderer,canvas}=gl;box.append(canvas,banner);
  const st=G.tilt(root,canvas,{range:18});
  const tb=G.h('button',{class:'btn alt',style:'font-size:.8rem;padding:8px;width:100px',onclick:()=>{tiltMove=!tiltMove;tb.textContent=tiltMove?G.t('📱 Tilt drives'):G.t('🕹 Stick drives')}},G.t('🕹 Stick drives'));
  root.append(G.h('div',{style:'display:flex;justify-content:space-between;align-items:center;width:100%;max-width:380px;margin-top:4px'},mv.el,tb,aim.el));
  const res=[];const tr=o=>{res.push(o);return o};
  G.onExit(()=>res.forEach(o=>{if(o.map)o.map.dispose();o.dispose()}));
  scene.fog=new THREE.Fog(0x9bd1e8,60,120);
  scene.add(new THREE.HemisphereLight(0xffffff,0x8aa070,.95));const dl=new THREE.DirectionalLight(0xffffff,.6);dl.position.set(-10,30,14);scene.add(dl);
  const lam=c=>tr(new THREE.MeshLambertMaterial({color:c}));
  const addM=(g,m,p)=>{const o=new THREE.Mesh(tr(g),m);if(p)o.position.set(...p);return o};
  // ground
  const gc=document.createElement('canvas');gc.width=gc.height=128;const gx=gc.getContext('2d');gx.fillStyle='#b7d98b';gx.fillRect(0,0,128,128);gx.fillStyle='#a8cd7a';gx.fillRect(0,0,64,64);gx.fillRect(64,64,64,64);
  const gtex=tr(new THREE.CanvasTexture(gc));gtex.colorSpace=THREE.SRGBColorSpace;gtex.wrapS=gtex.wrapT=THREE.RepeatWrapping;gtex.repeat.set(AW/4,AD/4);
  const ground=addM(new THREE.PlaneGeometry(AW,AD),tr(new THREE.MeshLambertMaterial({map:gtex})));ground.rotation.x=-Math.PI/2;scene.add(ground);
  scene.add(addM(new THREE.PlaneGeometry(200,200),lam(0x6aa56a),[0,-.05,0]).rotateX(-Math.PI/2));
  const wallM=lam(0x64748b),obsM=[lam(0xf59e0b),lam(0xa78bfa),lam(0xfb7185)];
  let boxes=[],boxMesh=[];
  const bgeo=new THREE.BoxGeometry(1,1,1);
  const addBox=(x,z,w,d,h,m)=>{const o=new THREE.Mesh(bgeo,m);o.scale.set(w,h,d);o.position.set(x,h/2,z);scene.add(o);boxMesh.push(o);boxes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2})};
  // tanks
  const mkTank=(col)=>{
    const g=new THREE.Group(),bodyM=new THREE.MeshLambertMaterial({color:col}),dark=new THREE.MeshLambertMaterial({color:0x1f2937}),body=new THREE.Group(),tur=new THREE.Group(),own=[bodyM,dark];
    const mk=(geo,m,p)=>{own.push(geo);const o=new THREE.Mesh(geo,m);o.position.set(...p);return o};
    body.add(mk(new THREE.BoxGeometry(1.5,.6,2.2),bodyM,[0,.55,0]));
    for(const s of[-1,1])body.add(mk(new THREE.BoxGeometry(.5,.55,2.5),dark,[s*1.0,.3,0]));
    tur.position.y=1.1;const barrel=mk(new THREE.CylinderGeometry(.15,.15,1.6,8),dark,[0,0,.9]);barrel.rotation.x=Math.PI/2;
    tur.add(mk(new THREE.BoxGeometry(1.15,.5,1.2),bodyM,[0,0,-.1]),barrel);
    g.add(body,tur);scene.add(g);return {g,body,tur,bodyM,col,own}};
  const rmTank=t=>{scene.remove(t.g);t.own.forEach(o=>o.dispose())};
  G.onExit(()=>{[player,...cpus].forEach(t=>t&&t.own.forEach(o=>o.dispose()))});
  const bulletG=tr(new THREE.SphereGeometry(.24,8,6)),bulletM=[tr(new THREE.MeshBasicMaterial({color:0x1d4ed8})),tr(new THREE.MeshBasicMaterial({color:0xdc2626}))];
  const bMesh=[];for(let i=0;i<24;i++){const m=new THREE.Mesh(bulletG,bulletM[1]);m.visible=false;scene.add(m);bMesh.push(m)}
  const pG=tr(new THREE.BoxGeometry(.3,.3,.3)),pMat=tr(new THREE.MeshBasicMaterial({color:0xfbbf24})),parts=[];
  for(let i=0;i<30;i++){const m=new THREE.Mesh(pG,pMat);m.visible=false;scene.add(m);parts.push({m,life:0,vx:0,vy:0,vz:0})}
  const boom=(x,z,n,big)=>{let k=0;for(const p of parts){if(p.life>0)continue;p.life=big?.7:.4;p.m.visible=true;p.m.position.set(x,.8,z);const a=Math.random()*6.28,s=(big?7:4)*(.4+Math.random());p.vx=Math.cos(a)*s;p.vz=Math.sin(a)*s;p.vy=3+Math.random()*4;if(++k>=n)break}};
  // game state
  const CPUC=[0xef4444,0xf97316,0xa855f7];
  let player=null,cpus=[],bullets=[],round=0,score=0,phase='intro',wait=1.2,over=false,dist=null,distT=0,shake=0,shakeT=0;
  const best=()=>G.best('tanks',null)||0;
  const info=()=>say(G.t('Round {0} · {1}{2} · {3} pts · 👾{4}',round,'❤️'.repeat(Math.max(0,player?player.hp:PHP)),'🖤'.repeat(Math.max(0,PHP-(player?player.hp:PHP))),score,cpus.filter(c=>c.hp>0).length));
  const rectHit=(x,z,r,b)=>{const nx=cl(x,b.x0,b.x1),nz=cl(z,b.z0,b.z1),dx=x-nx,dz=z-nz,d=Math.hypot(dx,dz);return {d,nx,nz,dx,dz}};
  const clearOf=(x,z,r)=>boxes.every(b=>rectHit(x,z,0,b).d>r);
  // segment vs inflated boxes: true if clear
  const los=(x0,z0,x1,z1,r)=>{
    const dx=x1-x0,dz=z1-z0;
    for(const b of boxes){let t0=0,t1=1;
      for(const [p,d,lo,hi] of[[x0,dx,b.x0-r,b.x1+r],[z0,dz,b.z0-r,b.z1+r]]){
        if(Math.abs(d)<1e-9){if(p<lo||p>hi){t0=2;break}}
        else{let a=(lo-p)/d,c=(hi-p)/d;if(a>c)[a,c]=[c,a];t0=Math.max(t0,a);t1=Math.min(t1,c);if(t0>t1)break}}
      if(t0<=t1)return false}
    return true};
  const genLevel=()=>{
    boxMesh.forEach(m=>scene.remove(m));boxMesh=[];boxes=[];
    const hw=AW/2,hd=AD/2;
    for(const[x,z,w,d]of[[0,-hd-.5,AW+2,1],[0,hd+.5,AW+2,1],[-hw-.5,0,1,AD],[hw+.5,0,1,AD]])addBox(x,z,w,d,1.4,wallM);
    for(let tries=0;tries<60;tries++){
      boxes.length=4;boxMesh.slice(4).forEach(m=>scene.remove(m));boxMesh.length=4;
      const n=4+Math.min(3,round>>1);
      for(let i=0;i<n;i++){const w=2+Math.random()*3,d=1.5+Math.random()*3.5,x=Math.random()*(hw-3),z=(Math.random()*2-1)*(hd-9),m=obsM[i%3];
        if(Math.abs(z)>hd-8&&Math.abs(x)<8)continue;
        addBox(x,z,w,d,1.6,m);if(x>.8)addBox(-x,z,w,d,1.6,m)}
      // keep spawns open and level connected
      if(!spawnsOk())continue;break}
  };
  const SP=[[0,hdz()],[-9,-hdz()],[0,-hdz()],[9,-hdz()]];
  function hdz(){return AD/2-3.5}
  const cellOf=(x,z)=>[cl(Math.floor((x+AW/2)/CELL),0,GX-1),cl(Math.floor((z+AD/2)/CELL),0,GZ-1)];
  const blocked=()=>{const b=new Uint8Array(GX*GZ);for(let j=0;j<GZ;j++)for(let i=0;i<GX;i++){const x=-AW/2+(i+.5)*CELL,z=-AD/2+(j+.5)*CELL;if(!clearOf(x,z,TR+.15))b[j*GX+i]=1}return b};
  const flood=(x,z)=>{
    const bl=blocked(),d=new Int16Array(GX*GZ).fill(-1),[si,sj]=cellOf(x,z),q=[sj*GX+si];d[q[0]]=0;
    for(let h=0;h<q.length;h++){const c=q[h],i=c%GX,j=(c/GX)|0;
      for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=GX||nj>=GZ)continue;const n=nj*GX+ni;if(d[n]>=0||bl[n]&&n!==q[0])continue;
        if(di&&dj&&(bl[j*GX+ni]||bl[nj*GX+i]))continue;d[n]=d[c]+1;q.push(n)}}
    return d};
  function spawnsOk(){const d=flood(SP[0][0],SP[0][1]);return SP.slice(1).every(s=>{const [i,j]=cellOf(s[0],s[1]);return d[j*GX+i]>=0&&clearOf(s[0],s[1],TR+.5)})&&clearOf(SP[0][0],SP[0][1],TR+.5)}
  const dirOf=a=>[Math.sin(a),Math.cos(a)];
  const killTank=t=>{boom(t.x,t.z,t===player?30:18,true);t.g.visible=false;G.beep(t===player?90:160,.5);G.vibe(t===player?100:30)};
  const fire=(t,own)=>{
    if(t.cd>0||bullets.filter(b=>b.own===own).length>=(own?3:2))return;
    const m=bMesh.find(m=>!m.visible);if(!m)return;
    t.cd=own===0?.42:t.fireCd;const [dx,dz]=dirOf(t.aim),sp=own===0?17:12+Math.min(4,round*.5);
    m.visible=true;m.scale.setScalar(1.3);m.material=bulletM[own===0?0:1];
    bullets.push({m,x:t.x+dx*1.5,z:t.z+dz*1.5,vx:dx*sp,vz:dz*sp,bn:0,own,age:0,t});G.beep(own===0?420:260,.06);t.kick=.25};
  const newTank=(col,x,z)=>{const t=mkTank(col);t.x=x;t.z=z;t.hp=2;t.cd=0;t.aim=0;t.head=0;t.flash=0;t.kick=0;t.fireCd=1.6;t.g.position.set(x,0,z);return t};
  const startRound=()=>{
    round++;genLevel();
    if(!player)player=newTank(0x2563eb,SP[0][0],SP[0][1]);
    player.hp=Math.min(PHP,(round===1?PHP:player.hp+2));player.x=SP[0][0];player.z=SP[0][1];player.aim=player.head=Math.PI;player.g.visible=true;player.cd=.5;
    cpus.forEach(rmTank);cpus=[];
    const n=Math.min(3,round);
    for(let i=0;i<n;i++){const s=SP[[[2],[1,3],[1,2,3]][n-1][i]],c=newTank(CPUC[i],s[0],s[1]);c.hp=round>3&&i===0?3:2;c.maxhp=c.hp;c.aim=c.head=0;c.fireCd=Math.max(.9,2.1-round*.15);c.cd=1.5+i*.5;c.err=Math.max(.04,.28-round*.03);c.sp=4.6+Math.min(2,round*.25);c.react=1.2;c.strafe=Math.random()<.5?1:-1;c.strafeT=1+Math.random()*2;cpus.push(c)}
    bullets.forEach(b=>b.m.visible=false);bullets=[];phase='intro';wait=1.6;banner.textContent=G.t('Round {0}',round);dist=null;info();
  };
  const reset=()=>{if(player){rmTank(player);player=null}round=0;score=0;over=false;startRound()};
  const endGame=()=>{
    over=true;phase='over';G.best('tanks',score);
    banner.textContent=G.t('DESTROYED');
    G.later(()=>{if(dead)return;banner.textContent='';G.overlay(G.t('Game over'),G.t('Reached round {0} · {1} pts\nBest: {2}',round,score,best()),[[G.t('Play again'),reset]]).querySelector('p').style.whiteSpace='pre-line'},1300)};
  const moveTank=(t,vx,vz,dt)=>{
    t.x=cl(t.x+vx*dt,-AW/2+TR,AW/2-TR);t.z=cl(t.z+vz*dt,-AD/2+TR,AD/2-TR);
    for(const b of boxes){const h=rectHit(t.x,t.z,TR,b);
      if(h.d<TR){if(h.d>1e-5){t.x=h.nx+h.dx/h.d*TR;t.z=h.nz+h.dz/h.d*TR}else{const c=[(b.x0+b.x1)/2,(b.z0+b.z1)/2];const dx=t.x-c[0],dz=t.z-c[1];if(Math.abs(dx)>Math.abs(dz))t.x=dx>0?b.x1+TR:b.x0-TR;else t.z=dz>0?b.z1+TR:b.z0-TR}}}
    for(const o of[player,...cpus]){if(!o||o===t||o.hp<=0||t.hp<=0)continue;const dx=t.x-o.x,dz=t.z-o.z,d=Math.hypot(dx,dz);if(d<TR*2&&d>1e-5){const p=(TR*2-d)/2;t.x+=dx/d*p;t.z+=dz/d*p;o.x-=dx/d*p;o.z-=dz/d*p}}
  };
  const aiTank=(c,dt)=>{
    c.react-=dt;c.cd-=dt;const p=player;if(c.react>0||p.hp<=0)return;
    const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz),see=los(c.x,c.z,p.x,p.z,.3);
    let mx=0,mz=0;
    const want=Math.atan2(dx,dz)+(c.errT||0);
    c.aim+=cl(ang(want-c.aim),-dt*(3+round*.3),dt*(3+round*.3));
    if(see&&d<17){
      c.strafeT-=dt;if(c.strafeT<=0){c.strafe*=-1;c.strafeT=1+Math.random()*2.2}
      const nx=dz/d,nz=-dx/d;mx=nx*c.strafe*.8;mz=nz*c.strafe*.8;
      if(d<7){mx-=dx/d;mz-=dz/d}else if(d>11){mx+=dx/d*.6;mz+=dz/d*.6}
      if(Math.abs(ang(want-c.aim))<.1&&c.cd<=0&&d<19){fire(c,1);c.errT=(Math.random()-.5)*2*c.err}
    }else if(dist){
      const [i,j]=cellOf(c.x,c.z);let bi=dist[j*GX+i],bx=0,bz=0;
      if(bi<0)bi=1e9;
      for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=GX||nj>=GZ)continue;const v=dist[nj*GX+ni];if(v>=0&&v<bi){bi=v;bx=di;bz=dj}}
      const l=Math.hypot(bx,bz)||1;mx=bx/l;mz=bz/l;
    }
    const l=Math.hypot(mx,mz);if(l>0){mx/=Math.max(1,l);mz/=Math.max(1,l);c.head+=cl(ang(Math.atan2(mx,mz)-c.head),-dt*5,dt*5);moveTank(c,mx*c.sp,mz*c.sp,dt)}
  };
  const hit=(t,own)=>{
    t.hp--;t.flash=.25;G.beep(t===player?150:600,.1);
    if(t===player){shake=.4;G.vibe(60);info()}
    if(t.hp<=0){killTank(t);if(t!==player){score+=100;info();if(cpus.every(c=>c.hp<=0)){phase='clear';wait=1.8;score+=50*round;banner.textContent=G.t('Round clear!\n+{0}',50*round);G.beep(880,.2);G.later(()=>G.beep(1175,.3),200);info()}}else{endGame();return true}}
    else if(t!==player){t.bodyM.color.setHex(0x374151).lerp(new THREE.Color(t.col),t.hp/t.maxhp)}
  };
  const stepBullets=dt=>{
    for(let i=bullets.length-1;i>=0;i--){const b=bullets[i];b.age+=dt;let gone=false;
      const n=Math.ceil(Math.hypot(b.vx,b.vz)*dt/.3),h=dt/n;
      for(let s=0;s<n&&!gone;s++){
        b.x+=b.vx*h;b.z+=b.vz*h;
        for(const bx of boxes){const r=rectHit(b.x,b.z,.24,bx);if(r.d<.24){
          if(++b.bn>2){gone=true;boom(b.x,b.z,3);break}
          let nx=r.dx,nz=r.dz;const l=Math.hypot(nx,nz);
          if(l>1e-5){nx/=l;nz/=l;b.x=r.nx+nx*.26;b.z=r.nz+nz*.26}else{const c=[(bx.x0+bx.x1)/2,(bx.z0+bx.z1)/2];nx=b.x-c[0];nz=b.z-c[1];if(Math.abs(nx)>Math.abs(nz)){nx=Math.sign(nx);nz=0}else{nz=Math.sign(nz);nx=0}}
          const dp=b.vx*nx+b.vz*nz;b.vx-=2*dp*nx;b.vz-=2*dp*nz;G.beep(700,.03);break}}
        if(gone)break;
        for(const t of[player,...cpus]){if(!t||t.hp<=0)continue;if(t===b.t&&b.age<.2)continue;if(b.own===1&&t!==player||b.own===0&&t!==player&&false)continue;
          if(Math.hypot(t.x-b.x,t.z-b.z)<TR*.95+.1){const stop=hit(t,b.own);gone=true;boom(b.x,b.z,6);if(stop)return;break}}
      }
      b.m.position.set(b.x,1.1,b.z);
      if(gone||b.age>6){b.m.visible=false;bullets.splice(i,1)}
    }
  };
  reset();
  G.loop(dt=>{
    if(dead)return;
    st.update();
    if(phase==='intro'){wait-=dt;if(wait<=0){phase='play';banner.textContent=''}}
    else if(phase==='clear'){wait-=dt;if(wait<=0)startRound()}
    if(phase==='play'||phase==='clear'||phase==='over'){
      if(phase!=='over'&&player.hp>0){
        let ix=mv.v.x,iz=mv.v.y;
        if(tiltMove&&st.mode==='tilt'){ix=Math.abs(st.x)>.15?st.x:0;iz=Math.abs(st.y)>.15?-st.y:0}
        else if(!mv.v.on&&st.mode==='touch'){ix=st.x;iz=-st.y}
        const l=Math.hypot(ix,iz);if(l>.12){const k=Math.min(1,l);if(l>1){ix/=l;iz/=l}
          player.head+=cl(ang(Math.atan2(ix,iz)-player.head),-dt*7,dt*7);moveTank(player,ix*6*k,iz*6*k,dt)}
        player.cd-=dt;
        const a=aim.v;
        if(a.on){const m=Math.hypot(a.x,a.y),w=Math.atan2(a.x,a.y);if(m>.3)player.aim+=cl(ang(w-player.aim),-dt*14,dt*14);
          if(phase==='play'&&(m<=.3||Math.abs(ang(w-player.aim))<.35))fire(player,0)}
        else if(l>.12)player.aim+=cl(ang(player.head-player.aim),-dt*2.5,dt*2.5);
      }
      if(phase==='play'){
        distT-=dt;if(distT<=0&&player.hp>0){dist=flood(player.x,player.z);distT=.25}
        cpus.forEach(c=>{if(c.hp>0)aiTank(c,dt)});
        stepBullets(dt)
      }
    }
    [player,...cpus].forEach(t=>{if(!t||t.hp<=0)return;
      t.g.position.set(t.x,0,t.z);t.body.rotation.y=t.head;t.tur.rotation.y=t.aim;
      t.kick=Math.max(0,t.kick-dt*2);t.tur.position.z=-t.kick*.6;
      if(t.flash>0){t.flash-=dt;t.bodyM.emissive.setHex(((t.flash*20)|0)%2?0xffffff:0)}else t.bodyM.emissive.setHex(0)});
    for(const p of parts){if(p.life<=0)continue;p.life-=dt;p.vy-=14*dt;p.m.position.x+=p.vx*dt;p.m.position.z+=p.vz*dt;p.m.position.y=Math.max(.1,p.m.position.y+p.vy*dt);p.m.scale.setScalar(Math.max(.01,p.life*2));if(p.life<=0)p.m.visible=false}
    shake=Math.max(0,shake-dt);const sk=shake*shake*2;
    camera.position.set((Math.random()-.5)*sk,40,27+(Math.random()-.5)*sk);camera.lookAt(0,0,2);
    renderer.render(scene,camera);
  });
});
}});
