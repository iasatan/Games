G.tr({'Stack':'Toronyépítő','Tap to drop blocks':'Koppints a blokkok ledobásához','Tap to drop':'Koppints a ledobáshoz','Fell! Height {0} (best {1})':'Leomlott! Magasság: {0} (rekord: {1})','Height {0}':'Magasság: {0}'});
G.register({id:'stack',name:'Stack',icon:'🏗️',mp:false,desc:'Stack blocks without toppling',start(root){
  const W=Math.min(320,innerWidth-24),H=Math.min(460,innerHeight-130),say=G.status(root),[cv,x]=G.canvas(root,W,H),BH=22;
  let tower=[{x:W/2-80,w:160}],cur={x:0,w:160,d:1},sp=140,over=false;
  const tap=e=>{e&&e.preventDefault();if(over)return;const t=tower[tower.length-1],l=Math.max(cur.x,t.x),r=Math.min(cur.x+cur.w,t.x+t.w);
    if(r-l<=2){over=true;say(G.t('Fell! Height {0} (best {1})',tower.length-1,G.best('stack',tower.length-1)));G.vibe(80);return}
    tower.push({x:l,w:r-l});G.beep(300+tower.length*15,.08);cur={x:cur.x,w:r-l,d:cur.d};sp+=5;say(G.t('Height {0}',tower.length-1))};
  cv.addEventListener('pointerdown',tap);G.keys(k=>k===' '&&tap());say(G.t('Tap to drop'));
  G.loop(dt=>{if(!over){cur.x+=cur.d*sp*dt;if(cur.x<0){cur.x=0;cur.d=1}if(cur.x+cur.w>W){cur.x=W-cur.w;cur.d=-1}}
    x.fillStyle='#020617';x.fillRect(0,0,W,H);const base=H-BH,top=Math.max(0,tower.length*BH-H/2);
    tower.forEach((b,i)=>{x.fillStyle=`hsl(${i*18},70%,55%)`;x.fillRect(b.x,base-i*BH+top,b.w,BH-2)});
    if(!over){x.fillStyle=`hsl(${tower.length*18},70%,55%)`;x.fillRect(cur.x,base-tower.length*BH+top,cur.w,BH-2)}});
}});
