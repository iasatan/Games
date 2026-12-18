G.tr({'Flappy Plane':'Repülő','Tap to fly':'Koppints a repüléshez','Tap to start':'Koppints az induláshoz','Score {0}':'Pont: {0}','Crashed! Score {0} (best {1})':'Lezuhantál! Pont: {0} (rekord: {1})'});
G.register({id:'flappy',name:'Flappy Plane',icon:'🛩️',mp:false,desc:'Tap to fly through obstacles',start(root,savedState){
  const W=Math.min(340,innerWidth-24),H=Math.min(500,innerHeight-130),say=G.status(root),[cv,x]=G.canvas(root,W,H);
  let gameState=savedState||{y:H/2,vy:0,pipes:[],t:0,score:0,over:false,go:false};let y=gameState.y,vy=gameState.vy,pipes=gameState.pipes,t=gameState.t,score=gameState.score,over=gameState.over,go=gameState.go;
  const flap=e=>{e&&e.preventDefault();if(over)return;go=true;vy=-300;G.beep(520,.05)};
  cv.addEventListener('pointerdown',flap);G.keys(k=>k===' '&&flap());
  say(G.t('Tap to start'));
  G.autoSave('flappy',()=>({y:gameState.y,vy:gameState.vy,pipes:gameState.pipes,t:gameState.t,score:gameState.score,over:gameState.over,go:gameState.go}));
  G.loop(dt=>{
    if(go&&!over){vy+=900*dt;y+=vy*dt;t+=dt;if(t>1.4){t=0;pipes.push({x:W,g:90+Math.random()*(H-260),p:0})}
      pipes.forEach(p=>{p.x-=120*dt;if(!p.p&&p.x<60){p.p=1;score++;say(G.t('Score {0}',score))}});pipes=pipes.filter(p=>p.x>-50);
      if(y<10||y>H-10||pipes.some(p=>p.x<80&&p.x+44>40&&(y-10<p.g||y+10>p.g+110))){over=true;say(G.t('Crashed! Score {0} (best {1})',score,G.best('flappy',score)));G.vibe(80);G.later(()=>{},0)}}
    x.fillStyle='#0c4a6e';x.fillRect(0,0,W,H);x.fillStyle='#16a34a';pipes.forEach(p=>{x.fillRect(p.x,0,44,p.g);x.fillRect(p.x,p.g+110,44,H)});
    x.font='28px serif';x.textBaseline='middle';x.fillText('🛩️',44,y)});
}});
