G.tr({'Air Hockey 3D':'Légihoki 3D','Drag or tilt your mallet, first to 7':'Húzd vagy döntsd az ütőd, az nyer, aki előbb ér el 7-et',
'Loading…':'Betöltés…','You {0} : {1} CPU · {2}':'Te {0} : {1} Gép · {2}','Easy':'Könnyű','Medium':'Közepes','Hard':'Nehéz','easy':'könnyű','medium':'közepes','hard':'nehéz',
'CPU scores':'Gép pontot szerez','GOAL!':'GÓL!','🏆 You win!':'🏆 Nyertél!','CPU wins':'A gép nyert',
'{0} : {1} on {2}':'{0} : {1} – {2} szinten','{0} : {1} on {2} – new best margin!':'{0} : {1} – {2} szinten – új rekordkülönbség!',
'Best margin on {0}: +{1}':'Legjobb különbség ({0}): +{1}','Rematch':'Visszavágó','Easier':'Könnyebb','Harder':'Nehezebb',
'✋ Drag control':'✋ Húzás','📱 Tilt control':'📱 Döntés','Ready':'Kész'});
G.register({id:'airhockey',name:'Air Hockey 3D',icon:'🏒',mp:true,d3:true,desc:'Drag or tilt your mallet, first to 7',start(root){
const W=30,L=50,GW=11,MR=2.6,PR=1.7,WIN=7,DIFF={easy:{sp:34,err:4.5,pred:0,att:.6},medium:{sp:54,err:2,pred:.6,att:.85},hard:{sp:82,err:.6,pred:1,att:1}};
let dead=false;G.onExit(()=>{dead=true});
const say=G.status(root),box=G.h('div',{style:'position:relative'});root.append(box);
const banner=G.h('div',{style:'position:absolute;left:0;right:0;top:36%;text-align:center;font-size:3.2rem;font-weight:900;color:#fff;text-shadow:0 3px 8px #0008;pointer-events:none'});
let diff=localStorage.getItem('airhockey:diff')||'medium',mode='touch';if(!DIFF[diff])diff='medium';
say(G.t('Loading…'));
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
G.gl(root,{bg:0xdbeafe,fov:46,reserve:300}).then(gl=>{
  if(dead)return;
  const {THREE,scene,camera,renderer,canvas}=gl;box.append(canvas,banner);
  const st=G.tilt(root,canvas,{range:20});
  const geos=[],mats=[];const track=(g,m)=>{geos.push(g);mats.push(m)};
  const mesh=(g,m,x,y,z)=>{track(g,m);const o=new THREE.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o};
  G.onExit(()=>{geos.forEach(g=>g.dispose());mats.forEach(m=>{if(m.map)m.map.dispose();m.dispose()})});
  scene.fog=new THREE.Fog(0xdbeafe,80,200);
  scene.add(new THREE.HemisphereLight(0xffffff,0x8899bb,.9));const dl=new THREE.DirectionalLight(0xffffff,.55);dl.position.set(-20,50,20);scene.add(dl);
  // table surface texture
  const tc=document.createElement('canvas');tc.width=300;tc.height=500;const x=tc.getContext('2d');
  x.fillStyle='#e0f2fe';x.fillRect(0,0,300,500);x.strokeStyle='#38bdf8';x.lineWidth=5;x.strokeRect(2,2,296,496);
  x.strokeStyle='#f472b6';x.beginPath();x.moveTo(0,250);x.lineTo(300,250);x.stroke();x.beginPath();x.arc(150,250,42,0,7);x.stroke();
  x.strokeStyle='#38bdf8';for(const y of[0,500]){x.beginPath();x.arc(150,y,GW*10,0,7);x.stroke()}
  x.fillStyle='#f472b6';x.beginPath();x.arc(150,250,6,0,7);x.fill();
  const tex=new THREE.CanvasTexture(tc);tex.colorSpace=THREE.SRGBColorSpace;
  mesh(new THREE.PlaneGeometry(W,L),new THREE.MeshBasicMaterial({map:tex}),0,0,0).rotation.x=-Math.PI/2;
  mesh(new THREE.BoxGeometry(W+14,3,L+14),new THREE.MeshLambertMaterial({color:0x334155}),0,-1.6,0);
  const rail=new THREE.MeshLambertMaterial({color:0x6366f1}),rh=2.2;
  const side=new THREE.BoxGeometry(1.6,rh,L+3.2);mesh(side,rail,-W/2-.8,rh/2,0);mesh(side,rail,W/2+.8,rh/2,0);
  const endSeg=new THREE.BoxGeometry((W-GW)/2,rh,1.6);
  for(const z of[-1,1])for(const s of[-1,1])mesh(endSeg,rail,s*(W+GW)/4,rh/2,z*(L/2+.8));
  const goalMat=[0,1].map(()=>new THREE.MeshBasicMaterial({color:0x111827}));goalMat.forEach(m=>mats.push(m));
  const gg=new THREE.BoxGeometry(GW,rh,1.6);track(gg,goalMat[0]);
  const goals=[-1,1].map((z,i)=>{const o=new THREE.Mesh(gg,goalMat[i]);o.position.set(0,rh/2,z*(L/2+2.2));scene.add(o);return o});
  const mk=(col,r)=>{const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:col}),mm=new THREE.MeshLambertMaterial({color:0xffffff});
    const a=new THREE.CylinderGeometry(r,r*1.05,1.1,20),b=new THREE.CylinderGeometry(r*.45,r*.55,1.2,14);track(a,m);track(b,mm);
    const c=new THREE.Mesh(a,m);c.position.y=.55;const d=new THREE.Mesh(b,mm);d.position.y=1.3;g.add(c,d);
    const sh=new THREE.Mesh(new THREE.CircleGeometry(r*1.15,16),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.18}));track(sh.geometry,sh.material);sh.rotation.x=-Math.PI/2;sh.position.y=.03;g.add(sh);scene.add(g);mats.push(m,mm);return g};
  const pm=mk(0x38bdf8,MR),cm=mk(0xf43f5e,MR);
  const pg=new THREE.CylinderGeometry(PR,PR,.8,18),pmat=new THREE.MeshLambertMaterial({color:0x111827,emissive:0x222a44}),puckM=mesh(pg,pmat,0,.4,0);
  const psh=new THREE.Mesh(new THREE.CircleGeometry(PR*1.2,16),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.2}));track(psh.geometry,psh.material);psh.rotation.x=-Math.PI/2;psh.position.y=.03;scene.add(psh);
  camera.position.set(0,42,53);camera.lookAt(0,0,-3);
  // state
  const P={x:0,z:0,vx:0,vz:0},me={x:0,z:L/2-8,vx:0,vz:0,tx:0,tz:L/2-8},cpu={x:0,z:-L/2+8,vx:0,vz:0};
  const sc=[0,0];let phase='serve',wait=1,over=false,flash=0,tNow=0,lastGoal=-1;
  const ray=new THREE.Raycaster();let ptr=false;
  const setT=e=>{const b=canvas.getBoundingClientRect(),nx=(e.clientX-b.left)/b.width*2-1;let ny=-((e.clientY-b.top)/b.height*2-1);if(e.pointerType==='touch')ny+=.14;
    ray.setFromCamera({x:nx,y:ny},camera);const o=ray.ray.origin,d=ray.ray.direction;if(d.y>=0)return;const t=-o.y/d.y;me.tx=o.x+d.x*t;me.tz=o.z+d.z*t};
  canvas.addEventListener('pointerdown',e=>{if(mode!=='touch')return;ptr=true;try{canvas.setPointerCapture(e.pointerId)}catch(_){}setT(e)});
  canvas.addEventListener('pointermove',e=>{if(ptr&&mode==='touch')setT(e)});
  for(const ev of['pointerup','pointercancel'])canvas.addEventListener(ev,()=>{ptr=false});
  const serve=to=>{P.x=0;P.z=to*L*.22;P.vx=P.vz=0;phase='serve';wait=.9;me.x=me.tx=0;me.z=me.tz=L/2-8;cpu.x=0;cpu.z=-L/2+8;me.vx=me.vz=cpu.vx=cpu.vz=0};
  const hud=()=>say(G.t('You {0} : {1} CPU · {2}',sc[0],sc[1],G.t(diff[0].toUpperCase()+diff.slice(1))));
  hud();serve(1);
  const hit=(m,mv)=>{
    const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz),R=MR+PR;
    if(d>=R||d<1e-4)return false;
    const nx=dx/d,nz=dz/d;P.x=m.x+nx*R;P.z=m.z+nz*R;
    const rx=P.vx-m.vx,rz=P.vz-m.vz,vn=rx*nx+rz*nz;
    if(vn<0){const e=.92;P.vx-=(1+e)*vn*nx;P.vz-=(1+e)*vn*nz;
      const tx=-nz,tz=nx,vt=m.vx*tx+m.vz*tz;P.vx+=tx*vt*.12;P.vz+=tz*vt*.12; // sideways spin kick
      const sp=Math.hypot(P.vx,P.vz);if(sp>95){P.vx*=95/sp;P.vz*=95/sp}
      return sp>8}
    return false};
  const moveM=(m,tx,tz,max,h,zmin,zmax)=>{
    tx=cl(tx,-W/2+MR,W/2-MR);tz=cl(tz,zmin,zmax);let dx=tx-m.x,dz=tz-m.z;const d=Math.hypot(dx,dz),mv=max*h;
    if(d>mv){dx*=mv/d;dz*=mv/d}
    m.x+=dx;m.z+=dz;m.vx=dx/h;m.vz=dz/h};
  const cpuTarget=()=>{
    const D=DIFF[diff];let tx,tz;const hz=-L/2+6;
    const toward=P.vz<-3;
    let px=P.x;
    if(toward&&D.pred>0){ // predict puck x at defence line with wall bounces
      const t=(P.z-hz)/-P.vz;let xx=P.x+P.vx*t*D.pred;const span=W-2*PR;xx=((xx+W/2-PR)%(2*span)+2*span)%(2*span);if(xx>span)xx=2*span-xx;px=xx-W/2+PR}
    if(P.z<2&&Math.hypot(P.vx,P.vz)<(diff==='easy'?18:30)){
      // attack: line up behind puck relative to player's goal and drive through
      const gx=0,gz=L/2,ax=gx-P.x,az=gz-P.z,al=Math.hypot(ax,az);
      if(cpu.z<P.z-1){tx=P.x-ax/al*(MR+PR-.4);tz=P.z-az/al*(MR+PR-.4);
        if(Math.hypot(P.x-cpu.x,P.z-cpu.z)>MR+PR+3){tx-=ax/al*2;tz-=az/al*2}else{tx=P.x+ax/al*3;tz=P.z+az/al*3}
      }else{tx=P.x+(cpu.x>P.x?1:-1)*(MR+PR+3);tz=P.z-(MR+PR+3)}
    }else{tx=px;tz=hz+(P.z<-5?0:2)}
    tx+=Math.sin(tNow*1.7)*D.err;
    return [tx,tz]};
  let tc2=0,tgt=[0,-L/2+6];
  const goal=who=>{sc[who]++;phase='goal';wait=1.5;flash=1;banner.textContent=who?G.t('CPU scores'):G.t('GOAL!');G.beep(who?200:880,.4);G.vibe(who?30:60);hud();
    if(sc[0]>=WIN||sc[1]>=WIN){over=true;finish()}};
  const finish=()=>{
    const win=sc[0]>WIN-1,key='airhockey-'+diff,d=sc[0]-sc[1],old=G.best(key,null),nb=win&&G.best(key,d)===d&&old!==d;
    G.later(()=>{if(dead)return;banner.textContent='';G.overlay(win?G.t('🏆 You win!'):G.t('CPU wins'),(win&&nb?G.t('{0} : {1} on {2} – new best margin!',sc[0],sc[1],G.t(diff)):G.t('{0} : {1} on {2}',sc[0],sc[1],G.t(diff)))+(G.best(key,null)!=null?'\n'+G.t('Best margin on {0}: +{1}',G.t(diff),G.best(key,null)):''),
      [[G.t('Rematch'),()=>reset()],[G.t('Easier'),()=>{setDiff(diff==='hard'?'medium':'easy');reset()}],[G.t('Harder'),()=>{setDiff(diff==='easy'?'medium':'hard');reset()}]]).querySelector('p').style.whiteSpace='pre-line'},1400)};
  const reset=()=>{sc[0]=sc[1]=0;over=false;banner.textContent='';hud();serve(1)};
  const setDiff=d=>{diff=d;localStorage.setItem('airhockey:diff',d);hud();upd()};
  const dbs=['easy','medium','hard'].map(d=>G.h('button',{class:'btn alt',onclick:()=>setDiff(d)},G.t(d[0].toUpperCase()+d.slice(1))));
  const mb=G.h('button',{class:'btn alt',onclick:()=>{mode=mode==='touch'?'tilt':'touch';upd()}},'');
  const upd=()=>{dbs.forEach((b,i)=>{const on=['easy','medium','hard'][i]===diff;b.style.background=on?'#0ea5e9':'';b.style.color=on?'#fff':''});mb.textContent=mode==='touch'?G.t('✋ Drag control'):G.t('📱 Tilt control')};upd();
  root.append(G.h('div',{class:'row'},...dbs,mb));
  G.loop(dt=>{
    if(dead)return;
    dt=Math.max(dt,.001);tNow+=dt;st.update();
    if(flash>0){flash-=dt*.8;goals[lastGoal].material.color.setHex(flash>0&&((tNow*10)|0)%2?0xfacc15:0x111827)}
    const steps=Math.max(1,Math.ceil(dt/.008)),h=dt/steps;
    for(let s=0;s<steps;s++){
      // player mallet
      if(mode==='tilt'){me.tx=me.x+st.x*70*h*3;me.tz=me.z-st.y*70*h*3}
      moveM(me,me.tx,me.tz,mode==='tilt'?75:120,h,2,L/2-MR);
      if(phase==='goal'||over){wait-=h;if(phase==='goal'&&wait<=0&&!over){banner.textContent='';serve(lastGoal===1?1:-1)}continue}
      if(phase==='serve'){wait-=h;if(wait<=0)phase='play'}
      // cpu
      if(!over){tc2-=h;if(tc2<=0){tc2=diff==='easy'?.18:diff==='medium'?.08:.03;tgt=cpuTarget()}
        const D=DIFF[diff];moveM(cpu,tgt[0],tgt[1],D.sp,h,-L/2+MR,-MR)}
      P.x+=P.vx*h;P.z+=P.vz*h;const dr=Math.exp(-.12*h);P.vx*=dr;P.vz*=dr;
      if(P.x<-W/2+PR){P.x=-W/2+PR;P.vx=Math.abs(P.vx)*.94;if(Math.abs(P.vx)>5)G.beep(300,.03)}
      if(P.x>W/2-PR){P.x=W/2-PR;P.vx=-Math.abs(P.vx)*.94;if(Math.abs(P.vx)>5)G.beep(300,.03)}
      const inGoal=Math.abs(P.x)<GW/2-PR*.3;
      for(const z of[-1,1]){if(z*P.z>L/2-PR){
        if(inGoal){if(z*P.z>L/2+PR){lastGoal=z>0?1:0;goal(z>0?1:0);break}}
        else{P.z=z*(L/2-PR);P.vz=-z*Math.abs(P.vz)*.94;if(Math.abs(P.vz)>5)G.beep(300,.03)}}}
      if(phase==='goal')continue;
      if(hit(me,me)){G.beep(520,.05);G.vibe(8)}
      if(hit(cpu,cpu))G.beep(380,.05);
      // keep puck on table if pinned
      if(Math.abs(P.x)>W/2-PR+.01)P.x=cl(P.x,-W/2+PR,W/2-PR);
    }
    pm.position.set(me.x,0,me.z);cm.position.set(cpu.x,0,cpu.z);
    puckM.position.set(P.x,.4,P.z);puckM.rotation.y+=dt*6;psh.position.set(P.x,.03,P.z);
    if(phase==='serve'&&!over&&wait>0)banner.textContent=wait>.3?G.t('Ready'):'';else if(phase==='play'&&banner.textContent===G.t('Ready'))banner.textContent='';
    renderer.render(scene,camera);
  });
});
}});
