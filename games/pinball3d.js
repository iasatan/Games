G.tr({'Loading…':'Betöltés…','3D not available':'A 3D nem elérhető','💥 Nudge':'💥 Lökés','◀ Left':'◀ Bal','⬇ Plunger':'⬇ Kilövő','Right ▶':'Jobb ▶','TILT! −500':'TILT! −500','Careful… ⚠️':'Vigyázz… ⚠️','Multiplier x{0}!':'Szorzó x{0}!','Bonus 2000!':'Bónusz 2000!','Game over':'Játék vége','Score {0} (best {1})':'Pont: {0} (rekord: {1})','Play again':'Új játék','Ball {0}/3 • {1} • x{2}':'Golyó {0}/3 • {1} • x{2}','Pinball 3D':'Flipper 3D','Flippers, bumpers, nudge & multipliers':'Karok, ütközők, lökés és szorzók'});
G.register({id:'pinball',name:'Pinball 3D',icon:'📍',mp:false,d3:true,desc:'Flippers, bumpers, nudge & multipliers',start(root){
  let dead=false;G.onExit(()=>dead=true);
  const say=G.status(root);say(G.t('Loading…'));
  const H=Math.max(300,Math.min(innerHeight-300,560)),box=G.h('div',{style:`display:flex;justify-content:center;width:100%;min-height:${H}px`});root.append(box);
  const held={l:false,r:false,p:false},ptrs=new Map();
  const btn=(label,k,grow)=>{const b=G.h('button',{class:'btn'+(k==='p'?'':' alt'),style:`flex:${grow};height:64px;font-size:1.3rem;touch-action:none;margin:3px`},label);
    b.addEventListener('pointerdown',e=>{e.preventDefault();held[k]=true;try{b.setPointerCapture(e.pointerId)}catch(_){}});
    const up=()=>{held[k]=false};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);
    b.addEventListener('contextmenu',e=>e.preventDefault());return b};
  const nudgeBtn=G.h('button',{class:'btn alt',style:'touch-action:none;margin:3px',onpointerdown:e=>{e.preventDefault();nudge()}},G.t('💥 Nudge'));
  root.append(G.h('div',{style:'display:flex;width:100%;max-width:400px'},btn(G.t('◀ Left'),'l',1),btn(G.t('⬇ Plunger'),'p',1.2),btn(G.t('Right ▶'),'r',1)));
  G.gl(root,{bg:0xe0f2fe,fov:42,h:H}).then(S=>{if(!dead)init(S)});
  let nudge=()=>{};
  function init(S){
    const T=S.THREE,{scene,camera,renderer,canvas}=S;box.append(canvas);
    const cxm=-.4,TH=.55,R=.3,GR=21,SUB=8,m=x=>2*cxm-x,own=[],mk=o=>(own.push(o),o);
    const st=G.tilt(root,null,{range:20});root.append(G.h('div',{class:'row'},nudgeBtn));
    scene.add(new T.AmbientLight(0xffffff,.85));const sun=new T.DirectionalLight(0xffffff,.55);sun.position.set(3,10,8);scene.add(sun);
    const tg=new T.Group();tg.rotation.x=TH;scene.add(tg);
    const mat=(c,e)=>mk(new T.MeshLambertMaterial({color:c,emissive:e||0x000000}));
    const box1=mk(new T.BoxGeometry(1,1,1));
    const place=(o,x,y,h)=>{o.position.set(x,h,-y);tg.add(o);return o};
    // table body
    place(new T.Mesh(box1,mat(0x2563eb)),0,8.5,-.15).scale.set(9,.3,17);
    place(new T.Mesh(box1,mat(0x1e3a8a)),0,8.5,-.5).scale.set(10.2,.5,18.2);
    // segments
    const segs=[],circ=[],wallM=mat(0xf8fafc);
    const addSeg=(x1,y1,x2,y2,e,kick,vis=true,color)=>{const s={x1,y1,x2,y2,e:e||.45,kick:kick||0};segs.push(s);
      if(vis){const l=Math.hypot(x2-x1,y2-y1),mm=new T.Mesh(box1,color?mat(color):wallM);place(mm,(x1+x2)/2,(y1+y2)/2,.3);mm.scale.set(l+.15,.6,.28);mm.rotation.y=Math.atan2(y2-y1,x2-x1)}return s};
    const arc=(cx,cy,r,a0,a1,n)=>{for(let i=0;i<n;i++){const t0=a0+(a1-a0)*i/n,t1=a0+(a1-a0)*(i+1)/n;addSeg(cx+r*Math.cos(t0),cy+r*Math.sin(t0),cx+r*Math.cos(t1),cy+r*Math.sin(t1),.4)}};
    addSeg(-4.5,4.6,-4.5,13);addSeg(4.5,0,4.5,13);addSeg(3.7,0,3.7,12);addSeg(3.7,0,4.5,0,.1,0,false);
    arc(-.5,13,4,Math.PI,Math.PI/2,10);arc(.5,13,4,0,Math.PI/2,10);addSeg(-.5,17,.5,17);
    addSeg(-4.5,4.6,-2.5,2.4);addSeg(m(-4.5),4.6,m(-2.5),2.4);
    const sling=(f)=>{const P=[[-3.2,6.6],[-3.2,5.1],[-2.4,3.8]].map(([x,y])=>[f?m(x):x,y]);
      addSeg(P[0][0],P[0][1],P[2][0],P[2][1],.3,11,false);addSeg(P[0][0],P[0][1],P[1][0],P[1][1],.3,0,false);addSeg(P[1][0],P[1][1],P[2][0],P[2][1],.3,0,false);
      const sh=new T.Shape();sh.moveTo(P[0][0],P[0][1]);sh.lineTo(P[1][0],P[1][1]);sh.lineTo(P[2][0],P[2][1]);sh.closePath();
      const g=mk(new T.ExtrudeGeometry(sh,{depth:.6,bevelEnabled:false}));g.rotateX(-Math.PI/2);const mm=new T.Mesh(g,mat(0x22c55e,0x064e3b));mm.position.set(0,0,0);tg.add(mm);return mm};
    const slM=[sling(0),sling(1)];
    const bumpers=[[cxm-1.5,10.5],[cxm+1.5,10.5],[cxm,8.3]].map(([x,y])=>{const mm=new T.Mesh(mk(new T.CylinderGeometry(.75,.85,.7,16)),mat(0xf43f5e,0x7f1d1d));place(mm,x,y,.35);
      const ring=new T.Mesh(mk(new T.CylinderGeometry(.5,.5,.1,16)),mat(0xfde047,0x854d0e));place(ring,x,y,.72);circ.push({x,y,r:.75,e:1,kick:13,pts:100,m:mm,s:0});return mm});
    [[-3.3,9],[2.5,9]].forEach(([x,y])=>{const mm=new T.Mesh(mk(new T.CylinderGeometry(.25,.25,.7,10)),mat(0xe2e8f0));place(mm,x,y,.35);circ.push({x,y,r:.25,e:.7,kick:0,pts:0,m:mm,s:0})});
    const roll=[cxm-1.6,cxm,cxm+1.6].map(x=>{const mm=new T.Mesh(mk(new T.CylinderGeometry(.35,.35,.05,14)),mat(0x94a3b8));place(mm,x,14.4,.03);return{x,y:14.4,on:false,m:mm}});
    const fl=[0,1].map(i=>{const g=mk(new T.CylinderGeometry(.17,.27,1.7,10));g.rotateZ(-Math.PI/2);g.translate(.85,0,0);const grp=new T.Group(),mm=new T.Mesh(g,mat(0xfb923c,0x7c2d12));grp.add(mm);
      const px=i?m(-2.4):-2.4;place(grp,px,2.1,.3);return{px,py:2.1,i,a:-.48,ang:i?Math.PI+.48:-.48,om:0,grp}});
    const pgeo=mk(new T.CylinderGeometry(.18,.18,2,8));pgeo.rotateX(Math.PI/2);const plunger=new T.Mesh(pgeo,mat(0x94a3b8));place(plunger,4.1,-.9,.15);
    const meter=new T.Mesh(box1,mat(0xfacc15));place(meter,4.1,.9,.2);meter.scale.set(.5,.1,.1);
    const ballM=new T.Mesh(mk(new T.SphereGeometry(R,14,10)),mk(new T.MeshStandardMaterial({color:0xf8fafc,metalness:.4,roughness:.2})));tg.add(ballM);
    G.onExit(()=>own.forEach(o=>o.dispose()));
    camera.position.set(0,14.5,10.5);camera.lookAt(0,3,-6.2);
    // game state
    let bx,by,vx,vy,score,mult,ball,state,sT,charge=0,tilted=false,nudges=[],shake=0,msg='',msgT=0,idle=0,lastUp=false,py_=0,lastTxt='',lastMot=0;
    const fmt=n=>n.toLocaleString('en-US');
    const note=(t,s)=>{msg=t;msgT=s||1.6};
    function newGame(){score=0;mult=1;ball=1;roll.forEach(r=>r.on=false);serve()}
    function serve(){bx=4.1;by=.32;vx=vy=0;state='ready';charge=0;tilted=false;nudges=[];idle=0}
    function add(p){score+=p*mult}
    nudge=()=>{
      if(dead||!state||state==='over'||state==='drain'||tilted)return;
      const now=performance.now()/1000;nudges=nudges.filter(t=>now-t<6);nudges.push(now);shake=.3;G.vibe(25);G.beep(110,.06);
      if(state==='play'){vx+=(Math.random()-.5)*5;vy+=3.5}
      if(nudges.length>=4){tilted=true;mult=1;score=Math.max(0,score-500);note(G.t('TILT! −500'),3);G.beep(90,.5);G.vibe(120)}
      else if(nudges.length===3)note(G.t('Careful… ⚠️'),1.2);
    };
    G.keys(k=>{if(k==='n'||k==='N')nudge();if(k===' '||k==='ArrowDown')held.p=true;if(k==='z'||k==='ArrowLeft')held.l=true;if(k==='/'||k==='ArrowRight')held.r=true});
    const ku=e=>{if(e.key===' '||e.key==='ArrowDown')held.p=false;if(e.key==='z'||e.key==='ArrowLeft')held.l=false;if(e.key==='/'||e.key==='ArrowRight')held.r=false};
    addEventListener('keyup',ku);G.onExit(()=>removeEventListener('keyup',ku));
    const dm=e=>{const a=e.accelerationIncludingGravity;if(!a)return;const mag=Math.hypot(a.x||0,a.y||0,a.z||0),t=performance.now();if(mag>24&&t-lastMot>400){lastMot=t;nudge()}};
    addEventListener('devicemotion',dm);G.onExit(()=>removeEventListener('devicemotion',dm));
    const cd=e=>{e.preventDefault();ptrs.set(e.pointerId,canvas.pos(e)[0]<0?'l':'r');sync();try{canvas.setPointerCapture(e.pointerId)}catch(_){}};
    const cu=e=>{ptrs.delete(e.pointerId);sync()};
    const sync=()=>{held.cl=[...ptrs.values()].includes('l');held.cr=[...ptrs.values()].includes('r')};
    canvas.addEventListener('pointerdown',cd);['pointerup','pointercancel','lostpointercapture'].forEach(n=>canvas.addEventListener(n,cu));
    function hitSeg(s){
      const dx=s.x2-s.x1,dy=s.y2-s.y1,l2=dx*dx+dy*dy;let t=((bx-s.x1)*dx+(by-s.y1)*dy)/l2;t=Math.max(0,Math.min(1,t));
      const qx=s.x1+dx*t,qy=s.y1+dy*t;let nx=bx-qx,ny=by-qy;const d2=nx*nx+ny*ny;if(d2>=R*R)return;
      let d=Math.sqrt(d2);if(d<1e-6){const l=Math.sqrt(l2);nx=-dy/l;ny=dx/l;d=0}else{nx/=d;ny/=d}
      bx+=nx*(R-d);by+=ny*(R-d);let vn=vx*nx+vy*ny;
      if(vn<0){vx-=(1+s.e)*vn*nx;vy-=(1+s.e)*vn*ny;vn=vx*nx+vy*ny;if(-vn>3)G.beep(300,.02)}
      if(s.kick&&vn<s.kick){vx+=nx*(s.kick-vn);vy+=ny*(s.kick-vn);if(!s.cool){add(20);G.beep(500,.04);s.cool=.15}}
    }
    function substep(h){
      for(const f of fl){const act=f.i?held.r||held.cr:held.l||held.cl,tgt=tilted?-.48:act?.5:-.48,old=f.a;f.a+=Math.max(-22*h,Math.min(22*h,tgt-f.a));f.om=(f.a-old)/h*(f.i?-1:1);f.ang=f.i?Math.PI-f.a:f.a}
      vy-=GR*h;bx+=vx*h;by+=vy*h;
      for(const s of segs)hitSeg(s);
      for(const c of circ){const dx=bx-c.x,dy=by-c.y,d=Math.hypot(dx,dy),rr=R+c.r;if(d<rr){const nx=dx/(d||1),ny=d?dy/d:1;bx=c.x+nx*rr;by=c.y+ny*rr;let vn=vx*nx+vy*ny;
        if(vn<0){vx-=(1+c.e)*vn*nx;vy-=(1+c.e)*vn*ny;vn=vx*nx+vy*ny}
        if(c.kick&&vn<c.kick){vx+=nx*(c.kick-vn);vy+=ny*(c.kick-vn)}
        if(c.pts&&!c.cool){c.cool=.12;c.s=.25;add(c.pts);G.beep(600+Math.random()*300,.05)}}}
      for(const f of fl){
        const L=1.7,cx=Math.cos(f.ang),sy=Math.sin(f.ang),dx=bx-f.px,dy=by-f.py;let t=(dx*cx+dy*sy)/L;t=Math.max(0,Math.min(1,t));
        const qx=f.px+cx*L*t,qy=f.py+sy*L*t,rad=.27-.1*t;let nx=bx-qx,ny=by-qy;const d=Math.hypot(nx,ny);
        if(d<R+rad){if(d<1e-6){nx=-sy;ny=cx}else{nx/=d;ny/=d}
          bx=qx+nx*(R+rad);by=qy+ny*(R+rad);const rx=qx-f.px,ry=qy-f.py,fvx=-f.om*ry,fvy=f.om*rx;
          const rvx=vx-fvx,rvy=vy-fvy,vn=rvx*nx+rvy*ny;
          if(vn<0){const e=.3;vx-=(1+e)*vn*nx;vy-=(1+e)*vn*ny}}
      }
      const sp=Math.hypot(vx,vy);if(sp>38){vx*=38/sp;vy*=38/sp}
      for(const r of roll)if(!r.on&&Math.hypot(bx-r.x,by-r.y)<.45){r.on=true;add(50);G.beep(880,.05);
        if(roll.every(q=>q.on)){roll.forEach(q=>q.on=false);if(mult<5){mult++;note(G.t('Multiplier x{0}!',mult),2)}else{score+=2000;note(G.t('Bonus 2000!'),2)}G.beep(1100,.25)}}
    }
    function update(dt){
      if(msgT>0)msgT-=dt;
      const yd=(st.y-py_)/Math.max(dt,.001);py_=st.y;if(yd>4.5&&!lastUp){nudge();lastUp=true}else if(yd<2)lastUp=false;
      if(held.cl||held.cr||held.l||held.r){}
      for(const s of segs)if(s.cool)s.cool=Math.max(0,s.cool-dt);for(const c of circ){if(c.cool)c.cool=Math.max(0,c.cool-dt);c.s=Math.max(0,c.s-dt)}
      if(state==='ready'||state==='play'&&bx>3.75&&by<2.5&&Math.abs(vy)<3){
        if(state==='play')state='ready';
        if(held.p){charge=Math.min(1,charge+dt*1.2)}
        else if(charge>.04){vy=25+charge*14;vx=0;state='play';charge=0;G.beep(220,.1)}
        else charge=0;
      }else charge=Math.max(0,charge-dt*3);
      if(state==='ready'||state==='play'){const n=SUB;for(let i=0;i<n;i++)substep(dt/n);
        if(state==='play'){const sp=Math.hypot(vx,vy);idle=sp<.4?idle+dt:0;if(idle>5){vx+=(Math.random()-.5)*6;vy+=4;idle=0}}
        if(by<-1.2&&bx<3.75||by<-3){state='drain';sT=0;G.beep(140,.3);G.vibe(50)}
      }else if(state==='drain'){
        sT+=dt;if(sT>1.1){if(ball>=3){state='over';G.overlay(G.t('Game over'),G.t('Score {0} (best {1})',fmt(score),fmt(G.best('pinball',score))),[[G.t('Play again'),newGame]])}else{ball++;mult=1;serve()}}}
      shake=Math.max(0,shake-dt);tg.position.set(shake>0?Math.sin(shake*80)*.12:0,0,0);
      ballM.position.set(bx,R,-by);ballM.visible=state!=='drain'||sT<.3&&by>-3;
      fl.forEach(f=>f.grp.rotation.y=f.ang);
      circ.forEach(c=>c.m.scale.setScalar(1+c.s*1.2));slM.forEach(s=>s.visible=true);
      roll.forEach(r=>r.m.material.color.set(r.on?0xfde047:0x94a3b8));
      plunger.position.z=.9+charge*1.2;meter.scale.x=Math.max(.01,charge*.7+.01);
      const txt=(msgT>0?msg+' • ':'')+G.t('Ball {0}/3 • {1} • x{2}',ball,fmt(score),mult);if(txt!==lastTxt){lastTxt=txt;say(txt)}
    }
    newGame();
    G.loop(dt=>{if(dead)return;st.update();update(dt);renderer.render(scene,camera)});
  }
}});
