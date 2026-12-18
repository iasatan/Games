G.tr({'Loading…':'Betöltés…','3D not available':'A 3D nem elérhető','Wipeout!':'Kidőltél!','Distance {0} m • best {1} m':'Távolság: {0} m • rekord: {1} m','Play again':'Új játék','{0} m • speed {1} km/h • best {2} m':'{0} m • sebesség: {1} km/h • rekord: {2} m','Slope Rush':'Lejtőláz','Steer down an endless slope':'Irányíts egy végtelen lejtőn'});
G.register({id:'slope',name:'Slope Rush',icon:'⛷️',mp:false,d3:true,desc:'3D ball rolling - avoid obstacles',start(root){
  let dead=false;G.onExit(()=>dead=true);
  const say=G.status(root);say(G.t('Loading…'));
  G.gl(root,{bg:0xbfdbfe,fog:[18,50],fov:62,reserve:215}).then(S=>{if(!dead)init(S)});
  function init(S){
    const T=S.THREE,{scene,camera,renderer}=S,st=G.tilt(root,S.canvas,{range:20});
    const COLS=7,CS=1.6,W=COLS*CS,R=.4,AHEAD=30,BEHIND=5,OB=.64;
    scene.add(new T.AmbientLight(0xffffff,1.1));const sun=new T.DirectionalLight(0xffffff,.35);sun.position.set(-4,10,6);scene.add(sun);
    const grp=new T.Group();grp.rotation.x=-.3;scene.add(grp);
    const own=[];const mk=o=>(own.push(o),o);
    const floorM=new T.InstancedMesh(mk(new T.BoxGeometry(CS*.98,.4,CS*.98)),mk(new T.MeshLambertMaterial({color:0xffffff})),COLS*(AHEAD+BEHIND+2));
    const obM=new T.InstancedMesh(mk(new T.BoxGeometry(OB*2,1.1,OB*2)),mk(new T.MeshLambertMaterial({color:0xf87171})),COLS*(AHEAD+BEHIND+2));
    const trM=new T.InstancedMesh(mk(new T.ConeGeometry(.9,2.6,6)),mk(new T.MeshLambertMaterial({color:0x4ade80})),(AHEAD+BEHIND+2)*2);
    [floorM,obM,trM].forEach(m=>{m.frustumCulled=false;grp.add(m)});
    const ball=new T.Mesh(mk(new T.IcosahedronGeometry(R,1)),mk(new T.MeshStandardMaterial({color:0xf59e0b,flatShading:true,roughness:.4})));grp.add(ball);
    G.onExit(()=>own.forEach(o=>o.dispose()));
    let rows=new Map(),lane,dist,spd,x,vx,py,vy,state,sT,r0=-99,lastTxt='',lastMeters=-1;
    const d=new T.Object3D(),col=new T.Color(),q=new T.Quaternion(),ax=new T.Vector3(),cp=new T.Vector3(),look=new T.Vector3();
    function genRow(i){
      if(rows.has(i))return rows.get(i);
      let c=new Array(COLS).fill(0);
      if(i<8)lane=3;else{
        const old=lane;if(Math.random()<.4)lane=Math.max(0,Math.min(COLS-1,lane+(Math.random()<.5?-1:1)));
        const p=Math.min(.5,.1+i*.0012);
        for(let k=0;k<COLS;k++)if(k!==lane&&k!==old&&Math.random()<p)c[k]=Math.random()<.55?1:2;
      }
      const tr=[(Math.random()<.5?-1:1)*(W/2+1.4+Math.random()*2.5),Math.random()<.5?(W/2+1.4+Math.random()*2.5):-(W/2+1.4+Math.random()*2.5)];
      const row={c,tr:Math.random()<.5?tr:[null,null]};rows.set(i,row);return row;
    }
    function rebuild(a){
      for(const k of rows.keys())if(k<a-2)rows.delete(k);
      let nf=0,no=0,nt=0;
      for(let i=a;i<a+AHEAD+BEHIND;i++){
        const row=genRow(i),z=-(i+.5)*CS;
        for(let k=0;k<COLS;k++){const cx=(k-(COLS-1)/2)*CS,t=row.c[k];if(t===1)continue;
          d.position.set(cx,-.2,z);d.updateMatrix();floorM.setMatrixAt(nf,d.matrix);floorM.setColorAt(nf,col.set((i+k)&1?0xffffff:0xdbeafe));nf++;
          if(t===2){d.position.set(cx,.55,z);d.updateMatrix();obM.setMatrixAt(no++,d.matrix)}}
        for(const tx of row.tr)if(tx!=null){d.position.set(tx,1.1,z);d.updateMatrix();trM.setMatrixAt(nt++,d.matrix)}
      }
      floorM.count=nf;obM.count=no;trM.count=nt;
      floorM.instanceMatrix.needsUpdate=obM.instanceMatrix.needsUpdate=trM.instanceMatrix.needsUpdate=true;floorM.instanceColor.needsUpdate=true;r0=a;
    }
    function reset(){rows.clear();lane=3;dist=CS*2.5;spd=13;x=0;vx=0;py=R;vy=0;state='run';r0=-99;ball.quaternion.identity();ball.visible=true;lastMeters=-1}
    function end(why){
      if(state!=='run')return;state=why;sT=0;G.beep(why==='crash'?120:170,.4);G.vibe(80);
    }
    function showOver(){
      const m=Math.floor(dist-CS*2.5),b=G.best('slope',m);
      G.overlay(G.t('Wipeout!'),G.t('Distance {0} m • best {1} m',m,b),[[G.t('Play again'),reset]]);
    }
    function update(dt){
      const kF=state==='run';
      if(kF){
        spd=13+Math.min(23,(dist-4)/40);
        vx+=st.x*70*dt;vx*=Math.exp(-5*dt);x+=vx*dt;dist+=spd*dt;
        const row=genRow(Math.floor(dist/CS)),cx=Math.floor((x+W/2)/CS),lx=(x+W/2)-cx*CS;
        if(Math.abs(x)>W/2+.05)end('fall');
        else{
          const t=row.c[cx];
          if(t===1&&lx>.25&&lx<CS-.25&&(dist%CS)>.25&&(dist%CS)<CS-.25)end('fall');
          for(let di=Math.floor(dist/CS)-1;di<=Math.floor(dist/CS)+1;di++){const rw=genRow(di);for(let k=0;k<COLS;k++)if(rw.c[k]===2){
            const bx=(k-(COLS-1)/2)*CS,bz=(di+.5)*CS,qx=Math.max(bx-OB,Math.min(bx+OB,x)),qz=Math.max(bz-OB,Math.min(bz+OB,dist));
            if((x-qx)**2+(dist-qz)**2<(R*.9)**2)end('crash')}}
        }
        const ang=spd*dt/R;ax.set(-1,0,-vx/spd*0).normalize();q.setFromAxisAngle(ax,ang);ball.quaternion.premultiply(q);
        q.setFromAxisAngle(ax.set(0,0,1),-vx*dt/R);ball.quaternion.premultiply(q);
      }else{
        sT+=dt;if(state==='fall'){vy-=28*dt;py+=vy*dt;dist+=spd*.4*dt;spd=Math.max(0,spd-8*dt)}
        else if(sT>.15)ball.visible=false;
        if(sT>.9&&state!=='over'){const was=state;state='over';ball.scale.setScalar(1);showOver()}
      }
      const a=Math.floor(dist/CS)-BEHIND;if(a!==r0)rebuild(a);
      ball.position.set(x,py+.0,-dist);if(state==='over'&&ball.visible)ball.visible=false;
      const sp=state==='run'?spd:0;
      camera.fov=62+(sp-13)*.9;camera.updateProjectionMatrix();
      grp.updateMatrixWorld(true);
      cp.set(x*.65,3.9+Math.max(py-R,-3),-dist+6.2);grp.localToWorld(cp);camera.position.copy(cp);
      look.set(x*.4,.4,-dist-9);grp.localToWorld(look);camera.lookAt(look);
      const m=Math.max(0,Math.floor(dist-CS*2.5));if(m!==lastMeters){lastMeters=m;say(G.t('{0} m • speed {1} km/h • best {2} m',m,Math.round(spd*3.6),G.best('slope')||0))}
    }
    reset();
    G.loop(dt=>{if(dead)return;st.update();update(dt);renderer.render(scene,camera)});
  }
}});
