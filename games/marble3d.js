G.tr({'Tilt Maze':'Döntős labirintus','Tilt the board, roll to the goal':'Döntsd a táblát, gurulj a célba','Loading…':'Betöltés…',
'Time {0}s — new best! 🎉':'Idő: {0} mp — új rekord! 🎉','Time {0}s (best {1}s)':'Idő: {0} mp (rekord: {1} mp)','All mazes solved! 🏆':'Minden labirintus kész! 🏆','Level {0} done!':'{0}. szint kész!',
'Play again':'Újra','Next level ▶':'Következő szint ▶','Replay':'Újrajátszás','Level {0}/{1} • ⏱ {2}s':'Szint: {0}/{1} • ⏱ {2} mp','Level {0}/{1} • ⏱ {2}s • best {3}s':'Szint: {0}/{1} • ⏱ {2} mp • rekord: {3} mp'});
G.register({id:'marble3d',name:'Tilt Maze',icon:'🔮',mp:false,d3:true,desc:'Tilt the board, roll to the goal',start(root){
  let dead=false;G.onExit(()=>dead=true);
  const say=G.status(root);say(G.t('Loading…'));
  G.gl(root,{bg:0xdbeafe,fog:[30,70],fov:45,reserve:215}).then(S=>{if(!dead)init(S)});
  function init(S){
    const T=S.THREE,{scene,camera,renderer}=S,TOT=12,SZ=[5,5,6,6,7,7,8,8,9,9,10,11],R=.2,WT=.12;
    const st=G.tilt(root,S.canvas,{range:22});
    scene.add(new T.AmbientLight(0xffffff,.7));
    const sun=new T.DirectionalLight(0xffffff,.65);sun.position.set(4,12,6);scene.add(sun);
    const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
    const ball=new T.Mesh(new T.IcosahedronGeometry(R,1),new T.MeshStandardMaterial({color:0xf43f5e,flatShading:true,roughness:.35,metalness:.3}));
    let lvl=0,N,walls,holes,cps,goal,grp,owned,lm,px,pz,vx,vz,tm,state,stT,spawn,cpFlags,done=false,lastTxt='';
    const tl={x:0,y:0};
    const cen=(c,n)=>c-n/2+.5;
    function gen(n){
      const N=SZ[n],r=rng(n*977+13),Rw=[...Array(N)].map(()=>Array(N).fill(1)),Dw=[...Array(N)].map(()=>Array(N).fill(1)),seen=[...Array(N)].map(()=>Array(N).fill(0));
      const st=[[0,0]];seen[0][0]=1;
      while(st.length){const[x,y]=st[st.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>x+a>=0&&y+b>=0&&x+a<N&&y+b<N&&!seen[y+b][x+a]);
        if(!nb.length){st.pop();continue}const[a,b]=nb[Math.floor(r()*nb.length)];
        if(a===1)Rw[y][x]=0;else if(a===-1)Rw[y][x-1]=0;else if(b===1)Dw[y][x]=0;else Dw[y-1][x]=0;
        seen[y+b][x+a]=1;st.push([x+a,y+b])}
      for(let k=0;k<N*N*.09;k++){const x=Math.floor(r()*(N-1)),y=Math.floor(r()*(N-1));if(r()<.5)Rw[y][x]=0;else Dw[y][x]=0}
      const open=(x,y)=>[[1,0,Rw[y][x]===0&&x<N-1],[-1,0,x>0&&Rw[y][x-1]===0],[0,1,Dw[y][x]===0&&y<N-1],[0,-1,y>0&&Dw[y-1][x]===0]].filter(o=>o[2]);
      const prev={},q=[[0,0]];prev['0,0']=null;
      for(let i=0;i<q.length;i++){const[x,y]=q[i];for(const[a,b]of open(x,y)){const k=(x+a)+','+(y+b);if(!(k in prev)){prev[k]=[x,y];q.push([x+a,y+b])}}}
      const path=[];let c=[N-1,N-1];while(c){path.push(c);c=prev[c[0]+','+c[1]]}path.reverse();
      const onP=new Set(path.map(p=>p[0]+','+p[1])),cand=G.shuffle([...Array(N*N).keys()].map(i=>[i%N,Math.floor(i/N)]).filter(p=>!onP.has(p[0]+','+p[1])&&p[0]+p[1]>1));
      const hs=cand.slice(0,Math.min(cand.length,Math.floor(N*N*.05)+(n>>1)));
      const cp=N>=6?[path[Math.floor(path.length/2)]]:[];if(N>=9)cp.unshift(path[Math.floor(path.length/3)]),cp[1]=path[Math.floor(path.length*2/3)];
      return{N,Rw,Dw,hs,cp,len:path.length};
    }
    function disposeLevel(){if(grp){scene.remove(grp);grp.remove(ball)}(owned||[]).forEach(o=>o.dispose());owned=[]}
    G.onExit(()=>{disposeLevel();ball.geometry.dispose();ball.material.dispose()});
    function load(n){
      disposeLevel();lvl=n;const m=gen(n);N=m.N;lm=m;grp=new T.Group();scene.add(grp);
      const own=o=>(owned.push(o),o);
      const mat=(c)=>own(new T.MeshLambertMaterial({color:c}));
      const base=new T.Mesh(own(new T.BoxGeometry(N+.5,.4,N+.5)),mat(0x64748b));base.position.y=-.2;grp.add(base);
      const floor=new T.Mesh(own(new T.PlaneGeometry(N,N)),mat(0xf1f5f9));floor.rotation.x=-Math.PI/2;floor.position.y=.001;grp.add(floor);
      walls=[];const add=(cx,cz,hx,hz)=>walls.push([cx-hx,cz-hz,cx+hx,cz+hz]);
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){
        if(m.Rw[y][x])add(x+1-N/2,cen(y,N),WT/2,.5+WT/2);
        if(m.Dw[y][x])add(cen(x,N),y+1-N/2,.5+WT/2,WT/2);
        if(x===0)add(-N/2,cen(y,N),WT/2,.5+WT/2);
        if(y===0)add(cen(x,N),-N/2,.5+WT/2,WT/2)}
      const wm=new T.InstancedMesh(own(new T.BoxGeometry(1,.5,1)),mat(0x6366f1),walls.length),d=new T.Object3D();
      walls.forEach((w,i)=>{d.position.set((w[0]+w[2])/2,.25,(w[1]+w[3])/2);d.scale.set(w[2]-w[0],1,w[3]-w[1]);d.updateMatrix();wm.setMatrixAt(i,d.matrix)});
      wm.frustumCulled=false;own(wm);grp.add(wm);
      holes=m.hs.map(p=>[cen(p[0],N),cen(p[1],N)]);
      if(holes.length){const hm=new T.InstancedMesh(own(new T.CircleGeometry(.3,20)),own(new T.MeshBasicMaterial({color:0x0f172a})),holes.length);
        holes.forEach((h,i)=>{d.position.set(h[0],.01,h[1]);d.rotation.set(-Math.PI/2,0,0);d.scale.set(1,1,1);d.updateMatrix();hm.setMatrixAt(i,d.matrix)});hm.frustumCulled=false;own(hm);grp.add(hm);d.rotation.set(0,0,0)}
      cps=m.cp.map(p=>({x:cen(p[0],N),z:cen(p[1],N),on:false}));cpFlags=[];
      const flagG=own(new T.ConeGeometry(.16,.5,6));
      cps.forEach(c=>{const f=new T.Mesh(flagG,mat(0xfbbf24));f.position.set(c.x,.25,c.z);grp.add(f);cpFlags.push(f);const r=new T.Mesh(own(new T.RingGeometry(.28,.38,20)),own(new T.MeshBasicMaterial({color:0xfbbf24,side:T.DoubleSide})));r.rotation.x=-Math.PI/2;r.position.set(c.x,.012,c.z);grp.add(r)});
      goal={x:cen(N-1,N),z:cen(N-1,N)};
      const gm=new T.Mesh(own(new T.CylinderGeometry(.34,.34,.02,24)),own(new T.MeshBasicMaterial({color:0x22c55e})));gm.position.set(goal.x,.012,goal.z);grp.add(gm);
      const gp=new T.Mesh(own(new T.CylinderGeometry(.02,.02,.9,6)),mat(0x16a34a));gp.position.set(goal.x,.45,goal.z);grp.add(gp);
      const sm=new T.Mesh(own(new T.CircleGeometry(.25,16)),own(new T.MeshBasicMaterial({color:0x38bdf8})));sm.rotation.x=-Math.PI/2;sm.position.set(cen(0,N),.011,cen(0,N));grp.add(sm);
      grp.add(ball);ball.scale.setScalar(1);
      spawn={x:cen(0,N),z:cen(0,N)};respawn();tm=0;done=false;state='play';
      const D=(N/2+.8)/.26,k=Math.hypot(.82,.5);camera.position.set(0,D*.82/k,D*.5/k+N*.05);camera.lookAt(0,0,0);
    }
    function respawn(){px=spawn.x;pz=spawn.z;vx=vz=0;ball.scale.setScalar(1);state='play'}
    function finish(){
      state='done';G.beep(880,.2);G.vibe(40);const t=Math.round(tm*10)/10,old=G.best('marble3d:'+lvl),nb=old==null||t<old;G.best('marble3d:'+lvl,t,true);
      const last=lvl===TOT-1,txt=nb?G.t('Time {0}s — new best! 🎉',t.toFixed(1)):G.t('Time {0}s (best {1}s)',t.toFixed(1),old.toFixed(1));
      G.overlay(last?G.t('All mazes solved! 🏆'):G.t('Level {0} done!',lvl+1),txt,last?[[G.t('Play again'),()=>load(0)]]:[[G.t('Next level ▶'),()=>load(lvl+1)],[G.t('Replay'),()=>load(lvl)]]);
    }
    function step(h){
      const ax=tl.x*17,az=-tl.y*17;vx+=ax*h;vz+=az*h;const dmp=Math.exp(-.7*h);vx*=dmp;vz*=dmp;
      px+=vx*h;pz+=vz*h;
      for(const w of walls){
        const qx=Math.max(w[0],Math.min(w[2],px)),qz=Math.max(w[1],Math.min(w[3],pz)),dx=px-qx,dz=pz-qz,dd=dx*dx+dz*dz;
        if(dd<R*R){const d=Math.sqrt(dd)||1e-4,nx=dx/d,nz=dz/d;let ex=nx,ez=nz;if(dd===0){ex=0;ez=1}
          px+=ex*(R-d);pz+=ez*(R-d);const vn=vx*ex+vz*ez;if(vn<0){vx-=1.45*vn*ex;vz-=1.45*vn*ez;if(-vn>2)G.beep(200+Math.min(-vn,6)*30,.03)}}}
    }
    function update(dt){
      const k=1-Math.exp(-9*dt);tl.x+=(st.x-tl.x)*k;tl.y+=(st.y-tl.y)*k;
      grp.rotation.x=-tl.y*.3;grp.rotation.z=-tl.x*.3;
      if(state==='play'){
        tm+=dt;const n=4;for(let i=0;i<n;i++)step(dt/n);
        for(const hl of holes)if(Math.hypot(px-hl[0],pz-hl[1])<.24){state='fall';stT=0;fx=hl[0];fz=hl[1];G.beep(150,.25);G.vibe(30);break}
        cps.forEach((c,i)=>{if(!c.on&&Math.hypot(px-c.x,pz-c.z)<.35){c.on=true;spawn={x:c.x,z:c.z};cpFlags[i].material.color.set(0x22c55e);G.beep(740,.1)}});
        if(Math.hypot(px-goal.x,pz-goal.z)<.3)finish();
      }else if(state==='fall'){
        stT+=dt;px+=(fx-px)*Math.min(1,dt*10);pz+=(fz-pz)*Math.min(1,dt*10);ball.scale.setScalar(Math.max(.01,1-stT*2.2));
        if(stT>.45)respawn();
      }
      ball.position.set(px,state==='fall'?R*ball.scale.x-.0:R,pz);
      const sp=Math.hypot(vx,vz);if(sp>.01&&state==='play'){axis.set(vz,0,-vx).normalize();ball.rotateOnWorldAxis(axis,sp*dt/R)}
      const txt=G.best('marble3d:'+lvl)!=null?G.t('Level {0}/{1} • ⏱ {2}s • best {3}s',lvl+1,TOT,tm.toFixed(1),G.best('marble3d:'+lvl).toFixed(1)):G.t('Level {0}/{1} • ⏱ {2}s',lvl+1,TOT,tm.toFixed(1));
      if(txt!==lastTxt){lastTxt=txt;say(txt)}
    }
    let fx=0,fz=0;const axis=new T.Vector3();
    load(0);
    G.loop(dt=>{if(dead)return;st.update();update(dt);renderer.render(scene,camera)});
  }
}});
