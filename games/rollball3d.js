G.tr({'Ball Course':'Labdapálya','Tilt the platform, reach the goal':'Döntsd a platformot, érj a célba','Loading…':'Betöltés…','Game over':'Vége a játéknak',
'{0} • Score {1} (best {2})':'{0} • Pont: {1} (rekord: {2})','Play again':'Újra','Course cleared! 🏆':'Pálya teljesítve! 🏆','Level {0} clear!':'{0}. szint kész!',
'+{0} (time {1}, gems {2}) • Score {3}':'+{0} (idő {1}, drágakő {2}) • Pont: {3}','Next level ▶':'Következő szint ▶','You fell!':'Leestél!','Time up!':'Lejárt az idő!',
'L{0}/{1} ❤️{2} 💎{3}/{4} ⏱{5} ★{6}':'Sz{0}/{1} ❤️{2} 💎{3}/{4} ⏱{5} ★{6}'});
G.register({id:'rollball',name:'Ball Course',icon:'🏀',mp:false,d3:true,desc:'3D ball rolling - navigate obstacles',start(root){
  let dead=false;G.onExit(()=>dead=true);
  const say=G.status(root);say(G.t('Loading…'));
  // S start, G goal, # floor, o gem, B bumper, . empty. Moving platforms: c,r tile centre, ax axis, rg range (tiles), sp speed, ph phase
  const LV=[
    {m:['S#o#o#o#G']},
    {m:['S#o##...','...o#...','...###o.','.....#..','.....##G']},
    {m:['S#o#....#o#G'],pl:[{c:5.5,r:0,ax:'x',rg:1.5,sp:.9,ph:0}]},
    {m:['S###......','####......','##B#oo###.','####..####','.....#B###','.....#####','........#G']},
    {m:['S##o#...#o#...#G'],pl:[{c:6,r:0,ax:'x',rg:1,sp:1.1,ph:0},{c:12,r:0,ax:'x',rg:1,sp:1.3,ph:2}]},
    {m:['S#o#....','...o....','...#....','........','........','........','...#o###','......#G'],pl:[{c:3,r:4,ax:'z',rg:1,sp:1,ph:0}]},
    {m:['S######...','#o###o#...','###B###...','#o###o####','......#..#','......#oo#','......###G']},
    {m:['S#o#...######','........#oB##','............#','.............','.............','.............','.........o###','..........#G'],pl:[{c:5,r:0,ax:'x',rg:1,sp:1.2,ph:0},{c:12,r:4,ax:'z',rg:1,sp:1,ph:1}]},
    {m:['S#o#...#o#...#o#...#G'],pl:[{c:5,r:0,ax:'x',rg:1,sp:1.5,ph:0},{c:11,r:0,ax:'x',rg:1,sp:1.8,ph:1.5},{c:17,r:0,ax:'x',rg:1,sp:2.1,ph:3}]}
  ];
  const TS=2,R=.4;
  G.gl(root,{bg:0xbae6fd,fog:[18,55],fov:55,reserve:215}).then(S=>{if(!dead)init(S)});
  function init(S){
    const T=S.THREE,{scene,camera,renderer}=S,st=G.tilt(root,S.canvas,{range:22});
    scene.add(new T.AmbientLight(0xffffff,.75));const sun=new T.DirectionalLight(0xffffff,.6);sun.position.set(5,12,7);scene.add(sun);
    const ball=new T.Mesh(new T.IcosahedronGeometry(R,1),new T.MeshStandardMaterial({color:0xfb923c,flatShading:true,roughness:.4}));
    const gemG=new T.OctahedronGeometry(.3),gemM=new T.MeshLambertMaterial({color:0xf0abfc,emissive:0x701a75});
    let lvl=0,lives=3,score=0,grp,owned=[],tiles,plats,bump,gems,goalP,px,py,pz,vx,vy,vz,tm,limit,state,sT,gemN,tot,lastTxt='',t=0,fx,fz,over=false;
    const tl={x:0,y:0},axis=new T.Vector3(),pv=new T.Vector3(),tmp=new T.Vector3(),sp={x:0,z:0};
    const disposeLevel=()=>{if(grp){grp.remove(ball);scene.remove(grp)}owned.forEach(o=>o.dispose());owned=[]};
    G.onExit(()=>{disposeLevel();ball.geometry.dispose();ball.material.dispose();gemG.dispose();gemM.dispose()});
    const platPos=(p,tt)=>{const o=Math.sin(tt*p.sp+p.ph)*p.rg;return p.ax==='x'?[(p.c+o)*TS,p.r*TS]:[p.c*TS,(p.r+o)*TS]};
    function load(n){
      disposeLevel();lvl=n;const L=LV[n],rows=L.m,own=o=>(owned.push(o),o);grp=new T.Group();scene.add(grp);
      tiles=[];bump=[];gems=[];plats=[];let st0;
      rows.forEach((row,z)=>[...row].forEach((c,x)=>{if(c==='.')return;tiles.push([x,z]);
        if(c==='S')st0=[x,z];if(c==='G')goalP=[x*TS,z*TS];if(c==='B')bump.push({x:x*TS,z:z*TS,s:0});if(c==='o')gems.push({x:x*TS,z:z*TS,got:false})}));
      const tm_=own(new T.MeshLambertMaterial({color:0xffffff})),im=new T.InstancedMesh(own(new T.BoxGeometry(TS,.6,TS)),tm_,tiles.length),d=new T.Object3D(),col=new T.Color();
      tiles.forEach(([x,z],i)=>{d.position.set(x*TS,-.3,z*TS);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,col.set((x+z)&1?0x34d399:0x6ee7b7))});
      im.frustumCulled=false;own(im);grp.add(im);
      const pg=own(new T.BoxGeometry(TS-.1,.6,TS-.1)),pm=own(new T.MeshLambertMaterial({color:0xfbbf24}));
      (L.pl||[]).forEach(p=>{const m=new T.Mesh(pg,pm);grp.add(m);const q=platPos(p,t);plats.push({...p,m,x:q[0],z:q[1],dx:0,dz:0});});
      const gm=new T.Mesh(own(new T.CylinderGeometry(.8,.8,.04,24)),own(new T.MeshBasicMaterial({color:0x22c55e})));gm.position.set(goalP[0],.02,goalP[1]);grp.add(gm);
      const post=new T.Mesh(own(new T.CylinderGeometry(.04,.04,2.2,6)),own(new T.MeshLambertMaterial({color:0xf1f5f9})));post.position.set(goalP[0],1.1,goalP[1]);grp.add(post);
      const flag=new T.Mesh(own(new T.PlaneGeometry(.8,.5)),own(new T.MeshBasicMaterial({color:0xef4444,side:T.DoubleSide})));flag.position.set(goalP[0]+.4,1.95,goalP[1]);grp.add(flag);
      if(bump.length){const bg=own(new T.CylinderGeometry(.6,.7,.7,14)),bm=own(new T.MeshLambertMaterial({color:0xf43f5e,emissive:0x7f1d1d}));bump.forEach(b=>{b.m=new T.Mesh(bg,bm);b.m.position.set(b.x,.35,b.z);grp.add(b.m)})}
      gems.forEach(g=>{g.m=new T.Mesh(gemG,gemM);g.m.position.set(g.x,.9,g.z);grp.add(g.m)});
      gemN=0;tot=gems.length;
      // time limit from rough path length
      limit=Math.round(22+tiles.length*1.6+(L.pl?L.pl.length*8:0));
      grp.add(ball);spawnPos=[st0[0]*TS,st0[1]*TS];respawn();tm=0;state='play';
    }
    let spawnPos;
    function respawn(){px=spawnPos[0];pz=spawnPos[1];py=R+.1;vx=vy=vz=0;state='play';ball.scale.setScalar(1)}
    const onTile=(x,z,m)=>tiles.some(([a,b])=>Math.abs(x-a*TS)<=TS/2+m&&Math.abs(z-b*TS)<=TS/2+m);
    function lose(why){
      if(state!=='play')return;state='lost';sT=0;G.beep(160,.35);G.vibe(60);lives--;
      if(lives<=0){over=true;const b=G.best('rollball',score);G.overlay(G.t('Game over'),G.t('{0} • Score {1} (best {2})',why,score,b),[[G.t('Play again'),()=>{lives=3;score=0;over=false;load(0)}]])}
    }
    function win(){
      state='won';sT=0;const bonus=Math.max(0,Math.round((limit-tm)*5)),gb=gemN*50;score+=100+bonus+gb;G.beep(880,.2);G.vibe(40);
      const last=lvl===LV.length-1;G.best('rollball',score);
      G.overlay(last?G.t('Course cleared! 🏆'):G.t('Level {0} clear!',lvl+1),G.t('+{0} (time {1}, gems {2}) • Score {3}',100+bonus+gb,bonus,gb,score),last?[[G.t('Play again'),()=>{lives=3;score=0;load(0)}]]:[[G.t('Next level ▶'),()=>load(lvl+1)]]);
    }
    function physics(h){
      let sup=false;
      vx+=tl.x*16*h;vz+=-tl.y*16*h;
      const ground=py<=R+.06&&vy<=.1&&(onTile(px,pz,.12)||plats.some(p=>Math.abs(px-p.x)<=TS/2+.12&&Math.abs(pz-p.z)<=TS/2+.12));
      if(ground){const f=Math.exp(-.5*h);vx*=f;vz*=f}else vy-=22*h;
      const s=Math.hypot(vx,vz);if(s>11){vx*=11/s;vz*=11/s}
      px+=vx*h;pz+=vz*h;py+=vy*h;
      if(py<=R&&(onTile(px,pz,.12)||plats.some(p=>Math.abs(px-p.x)<=TS/2+.12&&Math.abs(pz-p.z)<=TS/2+.12))){py=R;if(vy<0)vy=0}
      for(const b of bump){const dx=px-b.x,dz=pz-b.z,d=Math.hypot(dx,dz);if(d<R+.65&&py<1){const nx=dx/(d||1),nz=dz/(d||1);px=b.x+nx*(R+.65);pz=b.z+nz*(R+.65);const vn=vx*nx+vz*nz;if(vn<4){vx+=nx*(7-vn);vz+=nz*(7-vn)}b.s=.25;G.beep(520,.05)}}
    }
    function update(dt){
      t+=dt;const k=1-Math.exp(-9*dt);tl.x+=(st.x-tl.x)*k;tl.y+=(st.y-tl.y)*k;
      plats.forEach(p=>{const q=platPos(p,t),ox=p.x,oz=p.z;p.x=q[0];p.z=q[1];p.dx=p.x-ox;p.dz=p.z-oz;p.m.position.set(p.x,-.3,p.z)});
      if(state==='play'){
        tm+=dt;
        for(const p of plats)if(py<=R+.06&&Math.abs(px-(p.x-p.dx))<=TS/2+.05&&Math.abs(pz-(p.z-p.dz))<=TS/2+.05){px+=p.dx;pz+=p.dz}
        const n=3;for(let i=0;i<n;i++)physics(dt/n);
        for(const g of gems)if(!g.got&&Math.hypot(px-g.x,pz-g.z)<.8&&py<1.2){g.got=true;g.m.visible=false;gemN++;score+=10;G.beep(980,.06)}
        if(Math.hypot(px-goalP[0],pz-goalP[1])<.7&&py<R+.2)win();
        else if(py<-9)lose(G.t('You fell!'));
        else if(tm>limit)lose(G.t('Time up!'));
      }else if(state==='lost'||state==='won'){sT+=dt;if(state==='lost'){vy-=22*dt;py+=vy*dt;px+=vx*dt;pz+=vz*dt;if(sT>1&&!over){respawn();tm=0}}}
      gems.forEach(g=>g.m.rotation.y+=dt*2.5);bump.forEach(b=>{b.s=Math.max(0,b.s-dt);b.m.scale.setScalar(1+b.s*1.5)});
      grp.rotation.set(-tl.y*.3,0,-tl.x*.3);
      pv.set(px,py,pz);tmp.copy(pv).applyEuler(grp.rotation);grp.position.copy(pv).sub(tmp);
      ball.position.set(px,py,pz);
      const s=Math.hypot(vx,vz);if(s>.01&&state==='play'&&py<=R+.06){axis.set(vz,0,-vx).normalize();ball.rotateOnWorldAxis(axis,s*dt/R)}
      const cy=Math.max(py,-1);camera.position.set(px,cy+9,pz+7);camera.lookAt(px,cy,pz-2);
      const txt=G.t('L{0}/{1} ❤️{2} 💎{3}/{4} ⏱{5} ★{6}',lvl+1,LV.length,lives,gemN,tot,Math.max(0,Math.ceil(limit-tm)),score);
      if(txt!==lastTxt){lastTxt=txt;say(txt)}
    }
    load(0);
    G.loop(dt=>{if(dead)return;st.update();update(dt);renderer.render(scene,camera)});
  }
}});
