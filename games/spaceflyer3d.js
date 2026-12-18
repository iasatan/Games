G.tr({'Loading…':'Betöltés…','3D not available':'A 3D nem elérhető','🔥 HOLD TO BOOST':'🔥 TARTSD A GYORSÍTÁSHOZ','Ship destroyed':'Az űrhajó megsemmisült','Score {0} • wave {1} • best {2}':'Pont: {0} • {1}. hullám • rekord: {2}','Fly again':'Újra repülök','🚀 {0}  🌊 Wave {1}':'🚀 {0}  🌊 {1}. hullám',' BOSS':' FŐELLENSÉG','Star Fighter':'Csillagharcos','Tilt to fly, shoot, survive waves':'Döntéssel repülj, lőj, élj túl hullámokat'});
G.register({id:'spacefly',name:'Star Fighter',icon:'🚀',mp:false,d3:true,desc:'3D space shooter - destroy enemies',start(root){
  const say=G.status(root);say(G.t('Loading…'));
  const hpBar=G.h('div',{style:'width:min(360px,92vw);height:10px;border-radius:5px;background:#cbd5e1;overflow:hidden;margin-bottom:6px'}),hpFill=G.h('div',{style:'height:100%;width:100%;background:#4ade80'});
  hpBar.append(hpFill);root.append(hpBar);
  let dead=false;G.onExit(()=>dead=true);
  G.gl(root,{bg:0x070b24,fog:[60,150],fov:65,reserve:300}).then(ctx=>{if(!dead)init(ctx)}).catch(()=>say(G.t('3D not available')));
  function init({THREE,renderer,scene,camera,canvas}){
    G.onExit(()=>scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()}));
    const XR=5.5,YR=3.2,M=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c,flatShading:true},o));
    scene.add(new THREE.AmbientLight(0x8090c0,.8));const sun=new THREE.DirectionalLight(0xffffff,.9);sun.position.set(3,6,5);scene.add(sun);
    const add=(g,m,p,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,z||0);(p||scene).add(o);return o};
    // stars + planet
    const N=450,sp=new Float32Array(N*3);for(let i=0;i<N;i++){sp[i*3]=(Math.random()-.5)*90;sp[i*3+1]=(Math.random()-.5)*60;sp[i*3+2]=-Math.random()*150}
    const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
    scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:.45,fog:false})));
    add(new THREE.SphereGeometry(18,14,10),new THREE.MeshBasicMaterial({color:0x5b3fa0,fog:false}),null,-45,14,-170);
    add(new THREE.TorusGeometry(26,.8,4,24).rotateX(1.2),new THREE.MeshBasicMaterial({color:0xf0a0d0,fog:false}),null,-45,14,-170);
    // player
    const ship=new THREE.Group();scene.add(ship);
    add(new THREE.ConeGeometry(.5,2.2,6).rotateX(-Math.PI/2),M(0xe8eef7),ship);
    add(new THREE.BoxGeometry(2.4,.08,.9),M(0x38bdf8),ship,0,0,.5);
    add(new THREE.BoxGeometry(.08,.5,.6),M(0xf472b6),ship,0,.3,.7);
    const glow=add(new THREE.SphereGeometry(.22,6,4),new THREE.MeshBasicMaterial({color:0xfbbf24}),ship,0,0,1.1);
    const shield=add(new THREE.SphereGeometry(1.7,10,8),new THREE.MeshBasicMaterial({color:0x67e8f9,transparent:true,opacity:.3}),ship);
    // pools
    const mk=(n,f)=>Array.from({length:n},()=>{const o=f();o.visible=false;scene.add(o);return o});
    const bulG=new THREE.BoxGeometry(.14,.14,1.2),bulM=new THREE.MeshBasicMaterial({color:0x7dd3fc}),ebM=new THREE.MeshBasicMaterial({color:0xff5d5d});
    const pb=mk(40,()=>new THREE.Mesh(bulG,bulM)),eb=mk(30,()=>new THREE.Mesh(new THREE.SphereGeometry(.28,5,4),ebM));
    const astG=new THREE.IcosahedronGeometry(1,0),astM=M(0x9a8b7a);
    const ast=mk(14,()=>new THREE.Mesh(astG,astM));
    const enG=new THREE.ConeGeometry(.6,2,5).rotateX(Math.PI/2),wnG=new THREE.BoxGeometry(2.4,.1,.7);
    const mkEn=(s,c)=>{const g=new THREE.Group();add(enG,M(c),g);add(wnG,M(0x7f1d1d),g,0,0,-.3);g.scale.setScalar(s);return g};
    const en=mk(8,()=>mkEn(1,0xef4444)),boss=mkEn(3.5,0xa855f7);boss.visible=false;scene.add(boss);
    const pwG=new THREE.OctahedronGeometry(.7),pwC=[0x22d3ee,0xfacc15,0x4ade80];
    const pw=mk(4,()=>new THREE.Mesh(pwG,new THREE.MeshBasicMaterial({color:0xffffff})));
    const exG=new THREE.IcosahedronGeometry(1,0),exM=new THREE.MeshBasicMaterial({color:0xffa94d}),ex=mk(16,()=>new THREE.Mesh(exG,exM));
    const st=G.tilt(root,canvas,{range:20});
    const btn=G.h('button',{class:'btn',style:'width:min(360px,92vw);height:64px;font-size:1.3rem;touch-action:none;background:#f97316'},G.t('🔥 HOLD TO BOOST'));
    root.append(btn);
    let boost=false;const bo=v=>e=>{e.preventDefault();boost=v};
    btn.addEventListener('pointerdown',bo(true));['pointerup','pointercancel','pointerleave'].forEach(n=>btn.addEventListener(n,bo(false)));
    btn.addEventListener('contextmenu',e=>e.preventDefault());
    G.keys((k,e)=>{if(k===' '){boost=true;e.preventDefault()}});
    const ku=e=>{if(e.key===' ')boost=false};addEventListener('keyup',ku);G.onExit(()=>removeEventListener('keyup',ku));
    let hp,score,wave,spawnLeft,spawnT,shieldT,spreadT,fireT,over,t=0,sx,sy,banner,bossAlive,shown='',stage=0;
    const ents=[];const free=a=>a.find(o=>!o.visible);
    const reset=()=>{[pb,eb,ast,en,pw,ex].forEach(a=>a.forEach(o=>o.visible=false));boss.visible=false;ents.length=0;
      hp=100;score=0;wave=0;spawnLeft=0;spawnT=0;shieldT=0;spreadT=0;fireT=0;over=false;sx=sy=0;banner=0;bossAlive=false;ship.position.set(0,0,0);nextWave()};
    const nextWave=()=>{wave++;banner=2;if(wave%5===0){spawnLeft=4;boss.visible=true;boss.position.set(0,0,-110);boss.hp=boss.max=30+wave*5;boss.fireT=1.5;bossAlive=true;ents.push({m:boss,k:'boss',r:3.2,vx:0,x0:0})}else spawnLeft=7+wave*3;G.beep(660,.15)};
    const boom=(p,s)=>{const o=free(ex);if(!o)return;o.visible=true;o.position.copy(p);o.userData={t:0,s};o.scale.setScalar(.1);G.beep(100+G.rand(80),.1)};
    const spawn=()=>{
      const x=(Math.random()-.5)*2*XR,y=(Math.random()-.5)*2*YR;
      if(wave>1&&Math.random()<.4){const m=free(en);if(!m)return;m.visible=true;m.position.set(x,y,-110);ents.push({m,k:'enemy',r:1.2,hp:1+(wave>6?1:0),x0:x,ph:Math.random()*6,fireT:1+Math.random()})}
      else{const m=free(ast);if(!m)return;const s=.8+Math.random()*1.1;m.visible=true;m.position.set(x,y,-110);m.scale.setScalar(s);ents.push({m,k:'ast',r:s*1.05,hp:s>1.5?2:1,rx:Math.random()*2,ry:Math.random()*2})}
    };
    const shoot=(from,tx,ty,tz)=>{const o=free(eb);if(!o)return;o.visible=true;o.position.copy(from);const d=Math.hypot(tx-from.x,ty-from.y,tz-from.z)||1,sp=26+wave;o.userData={vx:(tx-from.x)/d*sp,vy:(ty-from.y)/d*sp,vz:(tz-from.z)/d*sp}};
    const kill=(e)=>{e.m.visible=false;if(e.k==='boss'){bossAlive=false;score+=500}else score+=e.k==='enemy'?50:10;
      boom(e.m.position,e.k==='boss'?5:e.r*1.4);const i=ents.indexOf(e);if(i>=0)ents.splice(i,1);
      if(e.k==='boss'||(e.k==='enemy'&&Math.random()<.25)||(e.k==='ast'&&Math.random()<.05)){const p=free(pw);if(p){const ty=e.k==='boss'?G.rand(3):G.rand(3);p.visible=true;p.userData={ty};p.material.color.setHex(pwC[ty]);p.position.copy(e.m.position);p.position.z=Math.min(p.position.z,-5);ents.push({m:p,k:'pw',r:1,ty})}}};
    const hurt=d=>{if(shieldT>0){shieldT=Math.max(0,shieldT-1.5);G.beep(300,.05);return}hp-=d;G.vibe(30);G.beep(150,.12);
      if(hp<=0&&!over){hp=0;over=true;boom(ship.position,3);ship.visible=false;const b=G.best('spacefly',score);
        G.later(()=>{if(!dead)G.overlay(G.t('Ship destroyed'),G.t('Score {0} • wave {1} • best {2}',score,wave,b),[[G.t('Fly again'),()=>{ship.visible=true;reset()}]])},700)}};
    const stars=sg.attributes.position;
    reset();
    G.loop(dt=>{
      t+=dt;st.update();
      const bz=boost&&!over?1.8:1,sv=40*bz;
      for(let i=0;i<N;i++){let z=sp[i*3+2]+sv*dt;if(z>5){z-=150;sp[i*3]=(Math.random()-.5)*90;sp[i*3+1]=(Math.random()-.5)*60}sp[i*3+2]=z}stars.needsUpdate=true;
      if(!over){
        sx+=(st.x*XR-sx)*Math.min(1,6*dt);sy+=(st.y*YR-sy)*Math.min(1,6*dt);
        ship.position.set(sx,sy,0);ship.rotation.z=-(st.x*XR-sx)*.35;ship.rotation.x=(st.y*YR-sy)*.2;
        glow.scale.setScalar(boost?1.8+Math.sin(t*40)*.3:1);
        score+=dt*(boost?20:8);
        if(shieldT>0)shieldT-=dt;if(spreadT>0)spreadT-=dt;shield.visible=shieldT>0;
        fireT-=dt;if(fireT<=0){fireT=boost?.12:.2;
          for(const vx of(spreadT>0?[-9,0,9]:[0])){const o=free(pb);if(o){o.visible=true;o.position.set(sx,sy,-1.4);o.userData={vx,pz:-1.4}}}G.beep(880,.03)}
        if(banner>0){banner-=dt}
        if(spawnLeft>0){spawnT-=dt;if(spawnT<=0){spawnT=Math.max(.35,1.4-wave*.07);spawn();spawnLeft--}}
        else if(spawnLeft<=0&&!ents.some(e=>e.k!=='pw'))nextWave();
      }
      // player bullets
      for(const b of pb)if(b.visible){const pz=b.position.z;b.position.z-=95*dt;b.position.x+=b.userData.vx*dt;const z1=b.position.z;
        if(z1<-130){b.visible=false;continue}
        for(const e of ents){if(e.k==='pw')continue;const p=e.m.position;if(Math.abs(p.x-b.position.x)<e.r+.2&&Math.abs(p.y-b.position.y)<e.r+.2&&p.z>z1-e.r&&p.z<pz+e.r){
          b.visible=false;if(e.k==='boss'){e.m.hp--;e.m.scale.setScalar(3.5+Math.sin(t*50)*.15);if(e.m.hp<=0)kill(e)}else{e.hp--;if(e.hp<=0){kill(e)}else G.beep(300,.04)}break}}}
      // entities
      for(let i=ents.length-1;i>=0;i--){const e=ents[i],m=e.m,p=m.position;
        if(e.k==='ast'){p.z+=(24+wave*1.5)*bz*dt;m.rotation.x+=e.rx*dt;m.rotation.y+=e.ry*dt}
        else if(e.k==='enemy'){p.z+=(20+wave)*bz*dt;p.x=e.x0+Math.sin(t*1.5+e.ph)*2.5;m.rotation.z=Math.cos(t*1.5+e.ph)*.5;e.fireT-=dt;if(e.fireT<=0&&p.z<-25&&p.z>-90&&!over){e.fireT=Math.max(.9,2.2-wave*.1);shoot(p,sx,sy,0)}}
        else if(e.k==='boss'){if(p.z<-34)p.z+=25*dt;p.x=Math.sin(t*.9)*4;p.y=Math.sin(t*.6)*1.8;e.m.scale.setScalar(3.5);e.m.fireT-=dt;
          if(e.m.fireT<=0&&p.z>-50&&!over){e.m.fireT=Math.max(.8,1.6-wave*.04);for(const o of[-6,0,6])shoot(p,sx+o,sy,0)}}
        else{p.z+=25*dt;m.rotation.y+=3*dt}
        if(!over&&Math.abs(p.z)<e.r+.9&&Math.abs(p.x-sx)<e.r+.8&&Math.abs(p.y-sy)<e.r+.5){
          if(e.k==='pw'){m.visible=false;ents.splice(i,1);G.beep(1100,.12);if(e.ty===0)shieldT=8;else if(e.ty===1)spreadT=10;else hp=Math.min(100,hp+30);continue}
          if(e.k!=='boss'){hurt(e.k==='ast'?15:20);kill(e);continue}else hurt(1)}
        if(p.z>8){m.visible=false;ents.splice(i,1)}}
      for(const b of eb)if(b.visible){const u=b.userData,p=b.position;p.x+=u.vx*dt;p.y+=u.vy*dt;p.z+=u.vz*dt;
        if(p.z>4){b.visible=false;continue}
        if(!over&&Math.abs(p.z)<1.1&&Math.abs(p.x-sx)<1.2&&Math.abs(p.y-sy)<.9){b.visible=false;hurt(10)}}
      for(const o of ex)if(o.visible){const u=o.userData;u.t+=dt*2.5;if(u.t>=1){o.visible=false;continue}o.scale.setScalar(u.s*Math.sin(u.t*Math.PI)+.05)}
      hpFill.style.width=hp+'%';hpFill.style.background=hp>50?'#4ade80':hp>25?'#facc15':'#f87171';
      const s=G.t('🚀 {0}  🌊 Wave {1}',Math.floor(score),wave)+(wave%5===0&&bossAlive?G.t(' BOSS'):'')+(shieldT>0?' 🛡':'')+(spreadT>0?' ✦':'');if(s!==shown){shown=s;say(s)}
      camera.position.set(sx*.55,sy*.5+1.8,7.5);camera.lookAt(sx*.3,sy*.3,-20);
      renderer.render(scene,camera);
    });
  }
}});
