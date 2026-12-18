G.tr({'Breakout':'Téglatörő','Drag the paddle':'Húzd az ütőt','Drag to move, tap to launch':'Húzással mozgass, koppintással indíts','Cleared! Score {0} 🎉':'Kész! Pont: {0} 🎉','Game over — {0} (best {1})':'Vége — {0} (rekord: {1})','Score {0}  Lives {1}':'Pont: {0}  Élet: {1}'});
G.register({id:'break',name:'Breakout',icon:'🧩',mp:false,desc:'Destroy bricks with a bouncing ball',start(root,savedState){
  const W=Math.min(340,innerWidth-24),H=Math.min(460,innerHeight-190),say=G.status(root),[cv,x]=G.canvas(root,W,H);
  const BC=8,BR=5,BW=W/BC,BH=18,PW=64;let gameState=savedState||{px:W/2,b:{x:0,y:0,vx:0,vy:0},bricks:[],lives:3,score:0,over:false,launched:false};let px=gameState.px,b=gameState.b,bricks=gameState.bricks,lives=gameState.lives,score=gameState.score,over=gameState.over,launched=gameState.launched;
  const reset=()=>{b={x:px,y:H-30,vx:0,vy:0};launched=false};
  bricks=[];for(let r=0;r<BR;r++)for(let c=0;c<BC;c++)bricks.push({x:c*BW,y:40+r*BH,r});reset();
  const mv=e=>{e.preventDefault();px=Math.max(PW/2,Math.min(W-PW/2,cv.pos(e)[0]))};
  cv.addEventListener('pointermove',mv);cv.addEventListener('touchmove',mv,{passive:false});cv.addEventListener('touchstart',mv,{passive:false});
  cv.addEventListener('pointerdown',()=>{if(!launched&&!over){launched=true;b.vx=120;b.vy=-280}});
  say(G.t('Drag to move, tap to launch'));const CL=['#ef4444','#f97316','#facc15','#4ade80','#38bdf8'];
  G.autoSave('break',()=>({px:gameState.px,b:gameState.b,bricks:gameState.bricks,lives:gameState.lives,score:gameState.score,over:gameState.over,launched:gameState.launched}));
  G.loop(dt=>{
    if(!over){if(!launched){b.x=px;b.y=H-30}else{b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.x<5||b.x>W-5){b.vx*=-1;b.x=Math.max(5,Math.min(W-5,b.x))}if(b.y<5){b.vy=Math.abs(b.vy)}
      if(b.vy>0&&b.y>H-24&&b.y<H-12&&Math.abs(b.x-px)<PW/2+5){b.vy=-Math.abs(b.vy);b.vx=(b.x-px)*6;G.beep(440,.04)}
      const i=bricks.findIndex(k=>b.x>k.x&&b.x<k.x+BW&&b.y>k.y&&b.y<k.y+BH);
      if(i>=0){bricks.splice(i,1);b.vy*=-1.02;score+=10;G.beep(700,.04);say(G.t('Score {0}  Lives {1}',score,lives));if(!bricks.length){over=true;say(G.t('Cleared! Score {0} 🎉',score))}}
      if(b.y>H){lives--;if(lives<=0){over=true;say(G.t('Game over — {0} (best {1})',score,G.best('break',score)))}else{reset();say(G.t('Score {0}  Lives {1}',score,lives))}}}}
    x.fillStyle='#020617';x.fillRect(0,0,W,H);bricks.forEach(k=>{x.fillStyle=CL[k.r];x.fillRect(k.x+1,k.y+1,BW-2,BH-2)});
    x.fillStyle='#e2e8f0';x.fillRect(px-PW/2,H-20,PW,8);x.beginPath();x.arc(b.x,b.y,5,0,7);x.fill()});
}});
