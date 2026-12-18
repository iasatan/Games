G.tr({'Temple Dash 3D':'Templomfutás 3D','Tilt or swipe to dash, jump & slide':'Döntéssel vagy swipe-pal fuss, ugorj és csússz','Loading…':'Betöltés…','3D not available':'A 3D nem elérhető',
'Crashed!':'Nekimentél!','Score {0} • best {1}':'Pont: {0} • rekord: {1}','Run again':'Újra','🏃 {0} m   🪙 {1}   ★ {2}':'🏃 {0} m   🪙 {1}   ★ {2}',
'Tilt/swipe ◀ ▶ lanes • swipe ▲ jump ▼ slide':'Döntés/húzás ◀ ▶ sáv • ▲ ugrás • ▼ csúszás'});
G.register({id:'runner3d',name:'Temple Dash 3D',icon:'🏃',mp:false,d3:true,desc:'3D endless runner - dodge obstacles',start(root){
  const say=G.status(root);say(G.t('Loading…'));
  let dead=false;G.onExit(()=>dead=true);
  G.gl(root,{bg:0xbfe3f5,fog:[30,100],fov:62,reserve:240}).then(ctx=>{if(!dead)init(ctx)}).catch(()=>say(G.t('3D not available')));
  function init({THREE,renderer,scene,camera,canvas}){
    G.onExit(()=>scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()}));
    const LW=2.2,FAR=-110,dummy=new THREE.Object3D(),L=(c)=>new THREE.MeshLambertMaterial({color:c});
    scene.add(new THREE.HemisphereLight(0xffffff,0x88aa77,.85));
    const sun=new THREE.DirectionalLight(0xfff2cc,.7);sun.position.set(-4,10,6);scene.add(sun);
    const add=(g,m,x,y,z,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);(p||scene).add(o);return o};
    add(new THREE.BoxGeometry(7.2,.4,260),L(0xd9b27c),0,-.2,-100);
    add(new THREE.PlaneGeometry(400,400).rotateX(-Math.PI/2),L(0x6bbf6b),0,-.6,-100);
    // scrolling lane dashes + side pillars (instanced)
    const dashes=new THREE.InstancedMesh(new THREE.BoxGeometry(.12,.02,2),L(0xf5e3b8),32);scene.add(dashes);
    const pil=new THREE.InstancedMesh(new THREE.BoxGeometry(1,4,1),L(0xc98f5a),32);scene.add(pil);
    const orb=new THREE.InstancedMesh(new THREE.SphereGeometry(.5,6,4),L(0xf7c948),16);scene.add(orb);
    // obstacles
    const kinds=[{g:new THREE.BoxGeometry(2,.8,.8),c:0xd1495b,h:.4},{g:new THREE.BoxGeometry(2.2,.5,.6),c:0x3d5a80,h:1.55},{g:new THREE.BoxGeometry(2,2.6,1),c:0x6d597a,h:1.3},{g:new THREE.BoxGeometry(6.6,.05,3),c:0x241a33,h:.02}];
    const pools=kinds.map(k=>{const a=[];for(let i=0;i<10;i++){const m=add(k.g,L(k.c),0,k.h,0);m.visible=false;a.push(m)}return a});
    // beam posts so the sliding obstacle reads clearly
    const items=[];
    const coinM=new THREE.InstancedMesh(new THREE.CylinderGeometry(.35,.35,.1,10).rotateX(Math.PI/2),L(0xffd23f),80);scene.add(coinM);
    const coins=[];for(let i=0;i<80;i++)coins.push({x:0,y:1,z:0,on:false});
    // player
    const P=new THREE.Group();scene.add(P);
    const body=add(new THREE.BoxGeometry(.7,.9,.4),L(0x2a9d8f),0,1.0,0,P);
    add(new THREE.SphereGeometry(.28,8,6),L(0xf4c9a0),0,1.7,0,P);
    add(new THREE.BoxGeometry(.5,.14,.5),L(0xe76f51),0,1.95,0,P);
    const legs=[-.18,.18].map(x=>{const g=new THREE.Group();g.position.set(x,.6,0);P.add(g);add(new THREE.BoxGeometry(.25,.6,.3),L(0x264653),0,-.3,0,g);return g});
    const st=G.tilt(root,canvas,{range:22});
    let px=0,lane=0,py=0,vy=0,slide=0,dist=0,cn=0,t=0,over=false,v=0,farZ=0,armed=true,shown='';
    const reset=()=>{items.forEach(i=>{i.m.visible=false});items.length=0;coins.forEach(c=>c.on=false);
      px=lane=py=vy=slide=dist=cn=t=0;over=false;v=14;farZ=-30;armed=true;shown='';body.rotation.x=0};
    const spawn=()=>{
      const z=farZ;
      const put=(k,x)=>{const m=pools[k].find(p=>!p.visible);if(!m)return;m.visible=true;m.position.set(x,kinds[k].h,z);items.push({m,k,x,z})};
      const coin=(x,n)=>{for(let j=0;j<n;j++){const c=coins.find(c=>!c.on);if(!c)return;c.on=true;c.x=x;c.z=z-j*2;c.y=1}};
      const r=Math.random();
      if(r<.2){put(3,0);coin(LW*(G.rand(3)-1),4);farZ-=3}
      else{const free=G.rand(3)-1,kind=[0,1,2,2][G.rand(4)];
        for(let l=-1;l<=1;l++){if(l===free)coin(l*LW,3);else put(Math.random()<.35&&kind!==2?(kind+1)%3:kind,l*LW)}}
      farZ-=10+v*.7;
    };
    const jump=()=>{if(over)return;if(py<=.01){vy=11.5;slide=0;G.beep(520,.08)}};
    const doSlide=()=>{if(over)return;if(py>.01)vy=-18;slide=.7};
    const lanes=d=>{lane=Math.max(-1,Math.min(1,lane+d))};
    G.keys(k=>{if(k===' '||k==='w')jump();if(k==='s')doSlide()});
    let sx=0,sy=0,sd=false,fired=false,sid=-1;
    canvas.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;sd=true;fired=false;sid=e.pointerId});
    const pm=e=>{if(!sd||fired||e.pointerId!==sid)return;const dx=e.clientX-sx,dy=e.clientY-sy;
      if(Math.abs(dy)>28&&Math.abs(dy)>Math.abs(dx)){fired=true;dy<0?jump():doSlide()}
      else if(st.mode==='tilt'&&Math.abs(dx)>28){fired=true;lanes(dx>0?1:-1)}};
    const pu=e=>{if(!sd||e.pointerId!==sid)return;sd=false;if(!fired&&Math.hypot(e.clientX-sx,e.clientY-sy)<10&&st.mode==='tilt')jump()};
    addEventListener('pointermove',pm);addEventListener('pointerup',pu);G.onExit(()=>{removeEventListener('pointermove',pm);removeEventListener('pointerup',pu)});
    const end=()=>{over=true;G.vibe(80);G.beep(120,.4);const b=G.best('runner3d',Math.floor(dist+cn*10));
      G.later(()=>{if(!dead)G.overlay(G.t('Crashed!'),G.t('Score {0} • best {1}',Math.floor(dist+cn*10),b),[[G.t('Run again'),reset]])},500)};
    reset();
    G.loop(dt=>{
      t+=dt;st.update();
      if(!over){
        v=Math.min(34,14+dist*.012);const d=v*dt;dist+=d;farZ+=d;
        if(st.mode==='tilt'||Math.abs(st.x)>.01){
          if(armed&&Math.abs(st.x)>.55){lanes(st.x>0?1:-1);armed=false}else if(Math.abs(st.x)<.3)armed=true}
        px+=(lane*LW-px)*Math.min(1,12*dt);
        vy-=32*dt;py+=vy*dt;if(py<0){py=0;vy=0}
        if(slide>0)slide-=dt;
        while(farZ>FAR)spawn();
        for(let i=items.length-1;i>=0;i--){const it=items[i];it.z+=d;it.m.position.z=it.z;
          if(it.z>8){it.m.visible=false;items.splice(i,1);continue}
          if(Math.abs(it.x-px)<(it.k===3?4:1.0)&&Math.abs(it.z)<(it.k===3?1.5:.7)){
            const hit=it.k===0?py<.8:it.k===1?slide<=0&&py<2:it.k===2?py<2.4:py<.12;
            if(hit&&!over)end()}}
        for(const c of coins)if(c.on){c.z+=d;if(c.z>6)c.on=false;else if(Math.abs(c.z)<.9&&Math.abs(c.x-px)<1.0&&Math.abs(c.y+0-py-1)<1.4){c.on=false;cn++;G.beep(900+Math.min(cn,20)*20,.05)}}
        const s=Math.floor(dist+cn*10)+'';if(s!==shown){shown=s;say(G.t('🏃 {0} m   🪙 {1}   ★ {2}',Math.floor(dist),cn,s))}
      }
      const sl=slide>0&&py<.05;
      P.position.set(px,py,0);P.rotation.z=(lane*LW-px)*-.12;P.scale.y=sl?.55:1;
      legs[0].rotation.x=Math.sin(t*14*v/14)*(py>.05?.5:.9);legs[1].rotation.x=-legs[0].rotation.x;
      body.rotation.x=sl?-.9:(over?-.8:.15);
      for(let i=0;i<32;i++){        dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);
        dummy.position.set(i%2?-LW/2:LW/2,.01,(((i>>1)*8+dist)%128)-120);dummy.updateMatrix();dashes.setMatrixAt(i,dummy.matrix);
        const pz=(((i>>1)*8+dist)%128)-120;dummy.position.set(i%2?-5.5:5.5,2,pz);dummy.scale.set(1,1+((i>>1)%3)*.3,1);dummy.updateMatrix();pil.setMatrixAt(i,dummy.matrix)}
      dashes.instanceMatrix.needsUpdate=pil.instanceMatrix.needsUpdate=true;
      for(let i=0;i<16;i++){dummy.scale.set(1,1,1);dummy.position.set(i%2?-9:9,5+(i%4),(((i>>1)*16+dist*.7)%128)-120);dummy.updateMatrix();orb.setMatrixAt(i,dummy.matrix)}orb.instanceMatrix.needsUpdate=true;
      for(let i=0;i<80;i++){const c=coins[i];dummy.rotation.set(0,t*4,0);dummy.scale.setScalar(c.on?1:0);dummy.position.set(c.x,c.y,c.z);dummy.updateMatrix();coinM.setMatrixAt(i,dummy.matrix)}
      coinM.instanceMatrix.needsUpdate=true;
      camera.position.set(px*.6,3.6,6.5);camera.lookAt(px*.3,1.2,-8);
      renderer.render(scene,camera);
    });
    say(G.t('Tilt/swipe ◀ ▶ lanes • swipe ▲ jump ▼ slide'));
  }
}});
