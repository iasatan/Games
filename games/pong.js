G.tr({'Pong':'Pong','Drag to move, first to 7':'Húzd a mozgatáshoz, az nyer, aki előbb ér 7-et','Drag to move your paddle':'Húzással mozgasd az ütődet','You win! 🎉':'Nyertél! 🎉','CPU wins':'A gép nyert','You {0} : {1} CPU':'Te {0} : {1} Gép'});
G.register({id:'pong',name:'Pong',icon:'🏓',mp:true,desc:'Classic arcade - keep the ball in play',start(root){
  const W=Math.min(340,innerWidth-24),H=Math.min(480,innerHeight-190),say=G.status(root),[cv,x]=G.canvas(root,W,H);
  const PW=60,PH=10;let me=W/2,cp=W/2,b,s=[0,0],over=false,wait=0;
  const serve=d=>{b={x:W/2,y:H/2,vx:(Math.random()-.5)*160,vy:d*230}};serve(1);say(G.t('Drag to move your paddle'));
  const mv=e=>{e.preventDefault();me=Math.max(PW/2,Math.min(W-PW/2,cv.pos(e)[0]))};
  cv.addEventListener('pointerdown',mv);cv.addEventListener('pointermove',mv);cv.addEventListener('touchmove',mv,{passive:false});
  G.loop(dt=>{
    if(!over&&wait<=0){b.x+=b.vx*dt;b.y+=b.vy*dt;
      cp+=Math.max(-170*dt,Math.min(170*dt,(b.x-cp)));
      if(b.x<5||b.x>W-5){b.vx*=-1;b.x=Math.max(5,Math.min(W-5,b.x))}
      if(b.vy>0&&b.y>H-24&&b.y<H-14&&Math.abs(b.x-me)<PW/2+5){b.vy=-Math.abs(b.vy)*1.05;b.vx+=(b.x-me)*5;G.beep(440,.05)}
      if(b.vy<0&&b.y<24&&b.y>14&&Math.abs(b.x-cp)<PW/2+5){b.vy=Math.abs(b.vy)*1.05;b.vx+=(b.x-cp)*4;G.beep(330,.05)}
      if(b.y<0){s[0]++;wait=1;serve(1)}else if(b.y>H){s[1]++;wait=1;serve(-1)}
      if(s[0]>=7||s[1]>=7){over=true;say(s[0]>=7?G.t('You win! 🎉'):G.t('CPU wins'))}else say(G.t('You {0} : {1} CPU',s[0],s[1]))}
    else wait-=dt;
    x.fillStyle='#020617';x.fillRect(0,0,W,H);x.fillStyle='#f472b6';x.fillRect(cp-PW/2,10,PW,PH);x.fillStyle='#38bdf8';x.fillRect(me-PW/2,H-20,PW,PH);
    x.fillStyle='#fff';x.beginPath();x.arc(b.x,b.y,6,0,7);x.fill();x.fillStyle='#334155';for(let i=0;i<W;i+=20)x.fillRect(i,H/2-1,10,2)});
}});
