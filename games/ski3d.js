G.tr({'Loading…':'Betöltés…','3D not available':'A 3D nem elérhető','🌀 HOLD IN AIR TO FLIP':'🌀 TARTSD A FORGÁSHOZ','Wipeout!':'Kidőltél!','Score {0} • {1} m • best {2}':'Pont: {0} • {1} m • rekord: {2}','Ski again':'Újra síelek','Bad landing!':'Rossz landolás!','{0}FLIP +{1}':'{0}FORGÁS +{1}','Air +{0}':'Levegő +{0}','Gate +{0}':'Kapu +{0}','Missed gate':'Kihagyott kapu','Alpine Ski':'Alpesi síelés','Carve, tuck, jump & pass the gates':'Kanyarodj, guggolj, ugorj és hajts át a kapukon'});
G.register({id:'ski',name:'Alpine Ski',icon:'🎿',mp:false,d3:true,desc:'3D skiing - carve down the mountain',start(root){
  const say=G.status(root);say(G.t('Loading…'));
  let dead=false;G.onExit(()=>dead=true);
  G.gl(root,{bg:0xdbe9f7,fog:[60,190],fov:62,reserve:300}).then(ctx=>{if(!dead)init(ctx)}).catch(()=>say(G.t('3D not available')));
  function init({THREE,renderer,scene,camera,canvas}){
    G.onExit(()=>scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()}));
    const S=.2,gy=z=>z*S,tilt=-Math.atan(S),RL=7,RH=1.8,FAR=185;
    const L=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c,flatShading:true},o)),dummy=new THREE.Object3D(),col=new THREE.Color(),ZERO=new THREE.Matrix4().makeScale(0,0,0);
    scene.add(new THREE.HemisphereLight(0xffffff,0x9db4d6,.95));const sun=new THREE.DirectionalLight(0xfff4e0,.7);sun.position.set(20,40,10);scene.add(sun);
    const add=(g,m,p,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,z||0);(p||scene).add(o);return o};
    const ground=add(new THREE.PlaneGeometry(700,700).rotateX(-Math.PI/2),L(0xf5f9ff,{emissive:0x8a93a0}),null);ground.rotation.x=tilt;
    const peaks=[[-90,70,50],[-30,90,70],[40,80,60],[100,65,45],[0,50,40]].map(([x,h,r],i)=>add(new THREE.ConeGeometry(r,h,6),new THREE.MeshBasicMaterial({color:[0x9fb6d3,0x8ea8c8,0xa9bfd9,0x98b0cf,0xb5c8de][i],fog:false}),null,x,h/2-20,0));
    // pooled instanced scenery
    let pz=0;
    const mkPool=(parts,n)=>{const ims=parts.map(([g,m])=>{const im=new THREE.InstancedMesh(g,m,n);im.frustumCulled=false;for(let i=0;i<n;i++)im.setMatrixAt(i,ZERO);scene.add(im);return im}),d=[];for(let i=0;i<n;i++)d.push({x:0,z:1e5,r:0,h:0,alive:false});
      return{ims,d,add(x,z,s,r,h,c){const i=d.findIndex(o=>o.z>pz+20);if(i<0)return;const o=d[i];o.x=x;o.z=z;o.r=r*s;o.h=h*s;o.alive=true;dummy.rotation.set(0,Math.random()*6,0);dummy.position.set(x,gy(z),z);dummy.scale.setScalar(s);dummy.updateMatrix();
        ims.forEach(im=>{im.setMatrixAt(i,dummy.matrix);im.instanceMatrix.needsUpdate=true});if(c!=null){col.setHex(c);ims[0].setColorAt(i,col);ims[0].instanceColor.needsUpdate=true}},
        kill(o){o.z=1e5;o.alive=false;const i=d.indexOf(o);ims.forEach(im=>{im.setMatrixAt(i,ZERO);im.instanceMatrix.needsUpdate=true})},clear(){d.forEach(o=>{if(o.alive)this.kill(o)})}}};
    const trees=mkPool([[new THREE.ConeGeometry(1.4,3.4,6).translate(0,3.4,0),L(0xffffff)],[new THREE.CylinderGeometry(.25,.3,1.6,5).translate(0,.8,0),L(0x6b4a2f)]],130);
    const rocks=mkPool([[new THREE.DodecahedronGeometry(.9,0).translate(0,.4,0),L(0xffffff)]],40);
    const mounds=mkPool([[new THREE.SphereGeometry(1,6,4).scale(1,.3,1),L(0xffffff)]],40);
    const green=[0x2f7d4f,0x3a8f5a,0x246b45,0x4aa06a];
    // ramps
    const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(RL,0);sh.lineTo(RL,RH);sh.lineTo(0,0);
    const rampG=new THREE.ExtrudeGeometry(sh,{depth:4.4,bevelEnabled:false}).translate(0,0,-2.2).rotateY(Math.PI/2),rampM=L(0x7dd3fc);
    const ramps=[0,1,2].map(()=>{const m=add(rampG,rampM);m.rotation.x=tilt;m.visible=false;m.userData={x:0,z:1e5};return m});
    // gates
    const poleG=new THREE.CylinderGeometry(.08,.08,2.6,5).translate(0,1.3,0),flagG=new THREE.BoxGeometry(.05,.7,.9).translate(0,2.2,.45);
    const gates=[0,1,2,3].map(()=>{const g=new THREE.Group();[[-3.5,0xef4444],[3.5,0x2563eb]].forEach(([x,c])=>{const m=L(c);add(poleG,L(0x334155),g,x);add(flagG,m,g,x)});g.visible=false;g.userData={x:0,z:1e5,done:true};scene.add(g);return g});
    // snow particles around the camera
    const NP=160,pp=new Float32Array(NP*3);for(let i=0;i<NP;i++){pp[i*3]=(Math.random()-.5)*30;pp[i*3+1]=Math.random()*14;pp[i*3+2]=-Math.random()*30}
    const pgeo=new THREE.BufferGeometry();pgeo.setAttribute('position',new THREE.BufferAttribute(pp,3));const snow=new THREE.Points(pgeo,new THREE.PointsMaterial({color:0xffffff,size:.16}));snow.frustumCulled=false;scene.add(snow);
    // skier
    const sk=new THREE.Group(),body=new THREE.Group();sk.add(body);scene.add(sk);
    add(new THREE.BoxGeometry(.55,.8,.35),L(0xf43f5e),body,0,1.0,0);add(new THREE.SphereGeometry(.24,8,6),L(0xf4c9a0),body,0,1.65,0);add(new THREE.SphereGeometry(.27,8,6,0,6.3,0,1.6),L(0x1e293b),body,0,1.7,0);
    add(new THREE.BoxGeometry(.5,.5,.3),L(0x1e293b),body,0,.45,0);
    [-.22,.22].forEach(x=>add(new THREE.BoxGeometry(.1,.06,1.7),L(0xfacc15),sk,x,.05,0));
    const st=G.tilt(root,canvas,{range:22});
    const trick=G.h('button',{class:'btn',style:'width:min(360px,92vw);height:56px;font-size:1.2rem;touch-action:none;background:#8b5cf6'},G.t('🌀 HOLD IN AIR TO FLIP'));root.append(trick);
    let flip=false;const fl=v=>e=>{e.preventDefault();flip=v};trick.addEventListener('pointerdown',fl(true));['pointerup','pointercancel','pointerleave'].forEach(n=>trick.addEventListener(n,fl(false)));trick.addEventListener('contextmenu',e=>e.preventDefault());
    G.keys((k,e)=>{if(k===' '){flip=true;e.preventDefault()}});const ku=e=>{if(e.key===' ')flip=false};addEventListener('keyup',ku);G.onExit(()=>removeEventListener('keyup',ku));
    let px,vx,speed,hy,vy,air,flipA,dist,gatesN,streak,lives,inv,score,over,t=0,nextRow,nextGate,nextRamp,gx,rx,shown='',jumpPts,msg='',msgT=0,shake=0;
    const rampH=(x,z)=>{for(const r of ramps)if(r.visible){const u=r.userData;if(Math.abs(x-u.x)<2.2&&z<=u.z&&z>u.z-RL)return RH*(u.z-z)/RL}return 0};
    const inRamp=(x,z)=>ramps.some(r=>r.visible&&Math.abs(x-r.userData.x)<5&&z<r.userData.z+5&&z>r.userData.z-RL-8);
    const popup=s=>{msg=s;msgT=1.6};
    const row=z=>{const k=Math.min(1,dist/1800),n=1+G.rand(2)+(Math.random()<k?1:0);
      for(let i=0;i<n;i++){const x=(Math.random()-.5)*34;if(inRamp(x,z))continue;if(Math.random()<.6)trees.add(x,z+G.rand(4),.8+Math.random()*.6,.7,5,green[G.rand(4)]);else rocks.add(x,z+G.rand(4),.8+Math.random()*.7,.9,1.1,[0xaab4c2,0x8b95a5][G.rand(2)])}
      for(const s of[-1,1])if(Math.random()<.8)trees.add(s*(17+Math.random()*14),z+G.rand(5),.9+Math.random()*.7,.8,5,green[G.rand(4)]);
      if(Math.random()<.4)mounds.add((Math.random()-.5)*50,z,.8+Math.random()*1.4,0,0,0xffffff)};
    const reset=()=>{trees.clear();rocks.clear();mounds.clear();gates.forEach(g=>{g.visible=false;g.userData.z=1e5});ramps.forEach(r=>{r.visible=false;r.userData.z=1e5});
      px=vx=0;speed=16;hy=vy=0;air=0;flipA=0;dist=0;gatesN=0;streak=0;lives=3;inv=0;score=0;jumpPts=0;over=false;nextRow=-12;nextGate=-50;nextRamp=-85;gx=0;rx=0;shown='';pz=0};
    const crash=()=>{inv=1.5;lives--;speed*=.35;shake=.5;G.vibe(60);G.beep(120,.25);streak=0;
      if(lives<=0){over=true;const f=Math.floor(score),b=G.best('ski',f);G.later(()=>{if(!dead)G.overlay(G.t('Wipeout!'),G.t('Score {0} • {1} m • best {2}',f,Math.floor(dist),b),[[G.t('Ski again'),reset]])},600)}};
    reset();
    G.loop(dt=>{
      t+=dt;st.update();
      if(!over){
        const tuck=st.y,k=Math.min(1,dist/2500);
        let target=(21+k*13)*(tuck>0?1+tuck*.5:1+tuck*.55)*(1-.1*Math.abs(st.x));if(air>0)target=speed;
        speed+=(target-speed)*Math.min(1,(target>speed?.7:2)*dt);speed=Math.max(5,speed);
        if(air<=0){vx+=(st.x*17-vx)*Math.min(1,5*dt)}else vx*=1-dt*.6;
        px+=vx*dt;px=Math.max(-24,Math.min(24,px));pz-=speed*dt;dist+=speed*dt;score+=speed*dt*.15;
        if(inv>0)inv-=dt;
        // vertical / jump
        const surf=rampH(px,pz);
        if(air<=0){if(surf<hy-.06){vy=speed*RH/RL*.9+1;air=.001;flipA=0}else hy=surf}
        if(air>0){air+=dt;vy-=19*dt;hy+=vy*dt;if(flip)flipA+=dt*9;
          if(hy<=surf){hy=surf;const pts=Math.floor(air*60);
            if(air>.35){const n=Math.round(flipA/6.283),miss=Math.abs(flipA-n*6.283);
              if(flipA>1&&miss>1.2){speed*=.5;shake=.3;popup(G.t('Bad landing!'));G.beep(140,.2)}else{const b=pts+n*200;score+=b;popup(n?G.t('{0}FLIP +{1}',n>1?n+'x ':'',b):G.t('Air +{0}',b));G.beep(880,.1)}}
            air=0;vy=0;flipA=0}}
        // spawn
        const fz=pz-FAR;
        while(nextRow>fz){row(nextRow);nextRow-=Math.max(5,9-k*4)}
        if(nextGate>fz){const g=gates.find(g=>g.userData.z>pz+20);if(g){gx=Math.max(-15,Math.min(15,gx+(Math.random()-.5)*22));g.position.set(gx,gy(nextGate),nextGate);g.rotation.x=tilt;g.userData={x:gx,z:nextGate,done:false};g.visible=true;
            trees.d.concat(rocks.d).forEach(o=>{if(o.alive&&Math.abs(o.z-nextGate)<3&&Math.abs(o.x-gx)<6){(o.h>3?trees:rocks).kill(o)}});nextGate-=55+G.rand(20)}}
        if(nextRamp>fz){const r=ramps.find(r=>r.userData.z>pz+20);if(r){rx=(Math.random()-.5)*20;r.position.set(rx,gy(nextRamp),nextRamp);r.userData={x:rx,z:nextRamp};r.visible=true;
            for(const p of[trees,rocks])p.d.forEach(o=>{if(o.alive&&Math.abs(o.x-rx)<5.5&&o.z<nextRamp+5&&o.z>nextRamp-RL-8)p.kill(o)});nextRamp-=85+G.rand(50)}}
        // gates
        for(const g of gates){const u=g.userData;if(!g.visible)continue;if(!u.done&&pz<=u.z){u.done=true;
            if(Math.abs(px-u.x)<3.6){gatesN++;streak++;const b=100+Math.min(streak,8)*25;score+=b;popup(G.t('Gate +{0}',b));G.beep(700+streak*50,.1)}else{streak=0;popup(G.t('Missed gate'));G.beep(200,.1)}}
          if(u.z>pz+20){g.visible=false;u.z=1e5}}
        for(const r of ramps)if(r.visible&&r.userData.z>pz+20){r.visible=false;r.userData.z=1e5}
        // collisions
        if(inv<=0)for(const p of[trees,rocks])for(const o of p.d){if(!o.alive)continue;const dz=o.z-pz;if(dz>3||dz<-3)continue;
          if(Math.abs(dz)<o.r+.3+speed*dt*.5&&Math.abs(o.x-px)<o.r+.3&&hy<o.h*.8){o.alive&&crash();break}}
        const s=`⛷ ${Math.floor(dist)}m  🚩 ${gatesN}  ${'❤️'.repeat(lives)}  ★ ${Math.floor(score)}${msgT>0?'  '+msg:''}`;if(s!==shown){shown=s;say(s)}
      }
      if(msgT>0)msgT-=dt
      // visuals
      const yy=gy(pz)+hy;
      sk.position.set(px,yy,pz);sk.rotation.set(0,-vx*.03,0);sk.visible=!(inv>0&&Math.floor(t*12)%2);
      body.rotation.set(air>0?flipA:-.15-Math.max(0,st.y)*.5,0,-vx*.02);body.position.y=air>0?.6:0;
      ground.position.set(px,gy(pz),pz);peaks.forEach(m=>m.position.z=pz-320);
      const p=pgeo.attributes.position;for(let i=0;i<NP;i++){let y=pp[i*3+1]-3*dt,z=pp[i*3+2]+speed*dt*.8;if(y<0||z>6){y=Math.random()*14;z=-30-Math.random()*5;pp[i*3]=(Math.random()-.5)*30}pp[i*3+1]=y;pp[i*3+2]=z}p.needsUpdate=true;
      snow.position.set(px,yy,pz);
      shake=Math.max(0,shake-dt);
      camera.fov=60+Math.min(14,(speed-16)*.5);camera.updateProjectionMatrix();
      camera.position.set(px*.75+(Math.random()-.5)*shake,gy(pz+8)+3.6+hy*.5+(Math.random()-.5)*shake,pz+8);camera.lookAt(px*.6,gy(pz-14)+.8,pz-14);
      renderer.render(scene,camera);
    });
  }
}});
