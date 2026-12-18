G.tr({'Loading…':'Betöltés…','3D not available':'A 3D nem elérhető','Score {0} • {1} rings • best {2}':'Pont: {0} • {1} gyűrű • rekord: {2}','Fly again':'Újra repülök','Crashed into an island!':'Szigetnek ütköztél!','Out of time!':'Lejárt az idő!','Splash! 🌊':'Placcs! 🌊','Paper Plane':'Papírrepülő','Tilt to glide through rings':'Döntéssel repülj át a gyűrűkön'});
G.register({id:'plane',name:'Paper Plane',icon:'✈️',mp:false,d3:true,desc:'3D paper plane - fly through rings',start(root){
  const say=G.status(root);say(G.t('Loading…'));
  let dead=false;G.onExit(()=>dead=true);
  G.gl(root,{bg:0xa6dcff,fog:[60,260],fov:65,reserve:230}).then(ctx=>{if(!dead)init(ctx)}).catch(()=>say(G.t('3D not available')));
  function init({THREE,renderer,scene,camera,canvas}){
    G.onExit(()=>scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()}));
    const dummy=new THREE.Object3D(),col=new THREE.Color(),L=c=>new THREE.MeshLambertMaterial({color:c,flatShading:true});
    scene.add(new THREE.HemisphereLight(0xffffff,0x6aa0c0,.9));const sun=new THREE.DirectionalLight(0xfff0d0,.8);sun.position.set(30,60,20);scene.add(sun);
    const sea=new THREE.Mesh(new THREE.PlaneGeometry(1500,1500).rotateX(-Math.PI/2),L(0x2b8fc9));scene.add(sea);
    // paper plane
    const V=[[0,0,-1.6],[-1.1,.15,.8],[0,0,.8],[0,0,-1.6],[0,0,.8],[1.1,.15,.8],[0,0,-1.6],[0,-.4,.8],[0,0,.8]],C=[1,1,1,.93,.93,.93,.75,.85,1];
    const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(V.flat(),3));
    pg.setAttribute('color',new THREE.Float32BufferAttribute([1,1,1,1,1,1,1,1,1,.92,.92,.92,.92,.92,.92,.92,.92,.92,.55,.7,1,.55,.7,1,.55,.7,1],3));pg.computeVertexNormals();
    const plane=new THREE.Group(),model=new THREE.Mesh(pg,new THREE.MeshLambertMaterial({emissive:0x777777,vertexColors:true,side:THREE.DoubleSide,flatShading:true}));plane.add(model);plane.scale.setScalar(1.5);scene.add(plane);
    // islands
    const NI=14,hillI=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,6).translate(0,.5,0),L(0xffffff),NI),sandI=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1.2,1.2,9),L(0xf0d89a),NI);
    scene.add(hillI,sandI);const isl=[];for(let i=0;i<NI;i++)isl.push({x:0,z:1e5,r:1,h:1});
    // clouds
    const NC=36,cloudI=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85}),NC);scene.add(cloudI);
    const clouds=[];for(let i=0;i<NC;i++)clouds.push({x:0,y:0,z:1e5});
    // rings + thermals
    const rg=new THREE.TorusGeometry(1,.09,6,20),rings=[0xff5d8f,0xffc233,0x4ade80,0x38bdf8].flatMap(c=>[0,1].map(()=>{const m=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({color:c,fog:false}));scene.add(m);return m}));
    const thG=new THREE.CylinderGeometry(5,5,60,12,1,true).translate(0,30,0),thM=new THREE.MeshBasicMaterial({color:0xfff3a0,transparent:true,opacity:.1,side:THREE.DoubleSide,depthWrite:false});
    const therm=Array.from({length:4},()=>{const m=new THREE.Mesh(thG,thM);scene.add(m);return m});
    const sea0=sea;
    const st=G.tilt(root,canvas,{range:22});
    let px,py,pz,speed,bank,time,passed,score,streak,over,t=0,lastRing,tmi=0,shown='',cx,cy,fall;
    const hillAt=(x,z,ex)=>{let m=0;for(const o of isl){const d=Math.hypot(x-o.x,z-o.z);if(d<o.r+(ex||0))m=Math.max(m,o.h*Math.max(0,1-d/o.r))}return m};
    const setIsl=(i,x,z,r,h)=>{const o=isl[i];o.x=x;o.z=z;o.r=r;o.h=h;dummy.rotation.set(0,Math.random()*3,0);dummy.position.set(x,0,z);dummy.scale.set(r,h,r);dummy.updateMatrix();hillI.setMatrixAt(i,dummy.matrix);
      col.setHSL(.3+Math.random()*.08,.5,.38+Math.random()*.1);hillI.setColorAt(i,col);dummy.position.y=.1;dummy.scale.set(r*1.35,1,r*1.35);dummy.updateMatrix();sandI.setMatrixAt(i,dummy.matrix);hillI.instanceMatrix.needsUpdate=sandI.instanceMatrix.needsUpdate=hillI.instanceColor.needsUpdate=true};
    const placeIsl=(i,z)=>{const r=8+Math.random()*14;let x=px+(Math.random()-.5)*190,h=5+Math.random()*(8+Math.min(passed,20)*.9);
      for(const rg of rings)if(rg.visible&&Math.abs(rg.position.z-z)<r+4&&Math.abs(rg.position.x-x)<r+4)h=Math.max(3,Math.min(h,rg.position.y-5));setIsl(i,x,z,r,h)};
    const placeCloud=(i,z)=>{const c=clouds[i];c.x=px+(Math.random()-.5)*260;c.y=32+Math.random()*34;c.z=z;const s=6+Math.random()*9;dummy.rotation.set(0,0,0);dummy.position.set(c.x,c.y,c.z);dummy.scale.set(s,s*.35,s*.7);dummy.updateMatrix();cloudI.setMatrixAt(i,dummy.matrix);cloudI.instanceMatrix.needsUpdate=true};
    const makeRing=m=>{const lv=Math.floor(passed/4),sp=Math.min(100,52+lv*4);lastRing.z-=sp;
      lastRing.x=Math.max(-30,Math.min(30,lastRing.x+(Math.random()-.5)*2*Math.min(26,10+lv*3)));lastRing.y=Math.max(8,Math.min(38,lastRing.y+(Math.random()-.5)*2*Math.min(14,6+lv)));
      let y=Math.max(lastRing.y,hillAt(lastRing.x,lastRing.z,4)+6);m.position.set(lastRing.x,y,lastRing.z);lastRing.y=y;m.userData.r=Math.max(2.4,5-lv*.3);m.scale.setScalar(m.userData.r);m.visible=true;m.userData.done=false;
      if(Math.random()<.5){const th=therm.find(q=>q.position.z>pz+40);if(th){th.position.set(lastRing.x+(Math.random()-.5)*14,0,lastRing.z+sp*.5);th.visible=true}}};
    const reset=()=>{px=0;py=24;pz=0;speed=22;bank=0;time=30;passed=0;score=0;streak=0;over=false;fall=0;cx=0;cy=30;lastRing={x:0,y:24,z:-20};
      rings.forEach(r=>r.visible=false);therm.forEach(q=>{q.visible=false;q.position.set(0,0,1e5)});
      for(let i=0;i<NI;i++)placeIsl(i,-40-i*28-Math.random()*20);
      for(let i=0;i<NC;i++)placeCloud(i,40-Math.random()*320);
      rings.forEach(makeRing);shown=''};
    const crash=why=>{if(over)return;over=true;G.vibe(80);G.beep(110,.4);const f=Math.floor(score),b=G.best('plane',f);
      G.later(()=>{if(!dead)G.overlay(G.t(why),G.t('Score {0} • {1} rings • best {2}',f,passed,b),[[G.t('Fly again'),reset]])},600)};
    px=0;pz=0;reset();
    G.loop(dt=>{
      t+=dt;st.update();
      if(!over){
        const dive=st.y,climb=-st.y;
        speed=Math.min(42,22+passed*.45)*(1+dive*.25);
        px+=st.x*(14+speed*.15)*dt;px=Math.max(-45,Math.min(45,px));bank+=(-st.x*.9-bank)*Math.min(1,6*dt);
        let vy=climb>0?-1+climb*6:-1.8-dive*9;
        for(const q of therm)if(q.visible){if(Math.hypot(px-q.position.x,pz-q.position.z)<5.5){vy+=9;if(Math.random()<.02)G.beep(700,.05)}}
        py+=vy*dt;if(py>55)py=55;pz-=speed*dt;fall=vy;
        time-=dt;score+=speed*dt*.1;
        // rings
        for(const r of rings){if(!r.visible)continue;const z=r.position.z;
          if(!r.userData.done&&pz<=z){
            r.userData.done=true;const d=Math.hypot(px-r.position.x,py-r.position.y);
            if(d<r.userData.r+.4){passed++;streak++;const b=Math.max(2,5-Math.floor(passed/6));time+=b;score+=100+Math.min(streak,10)*20+(d<r.userData.r*.35?100:0);G.beep(700+Math.min(streak,12)*60,.12);G.vibe(15)}
            else{streak=0;G.beep(200,.12)}}
          if(z>pz+25)makeRing(r)}
        for(const q of therm)if(q.visible&&q.position.z>pz+40)q.visible=false;
        // islands, sea, clouds
        for(let i=0;i<NI;i++)if(isl[i].z>pz+60)placeIsl(i,pz-250-Math.random()*60);
        for(let i=0;i<NC;i++)if(clouds[i].z>pz+50)placeCloud(i,pz-260-Math.random()*40);
        if(py<.8)crash('Splash! 🌊');
        else{const h=hillAt(px,pz,0);if(py<h+.4)crash('Crashed into an island!')}
        if(time<=0){time=0;crash('Out of time!')}
        const s=`⏱ ${Math.ceil(time)}s  ⭕ ${passed}  ★ ${Math.floor(score)}${streak>2?' 🔥'+streak:''}`;if(s!==shown){shown=s;say(s)}
      }
      for(const q of therm)if(q.visible)q.rotation.y+=dt;
      for(const r of rings)if(r.visible)r.rotation.z+=dt;
      plane.position.set(px,py,pz);plane.rotation.set((over?.6:-fall*.03),0,over?1.5:bank);
      sea0.position.set(px,0,pz);
      cx+=(px*.9-cx)*Math.min(1,5*dt);cy+=(py+2.6-cy)*Math.min(1,5*dt);
      camera.position.set(cx,cy,pz+9);camera.lookAt(px,py+(over?0:.5),pz-14);camera.rotation.z=bank*.25;
      renderer.render(scene,camera);
    });
  }
}});
