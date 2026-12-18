G.tr({'Snake':'Kígyó','Swipe to steer':'Húzással irányíts','Game over — {0} (best {1})':'Vége — {0} (rekord: {1})','Score {0}':'Pont: {0}'});
G.register({id:'snake',name:'Snake',icon:'🐍',mp:false,desc:'Eat food without hitting your tail',start(root,savedState){
  const N=18,S=Math.floor(Math.min(360,innerWidth-24,innerHeight-260)/N),W=N*S,say=G.status(root),[cv,x]=G.canvas(root,W,W);
  let gameState=savedState||{sn:[[9,9],[8,9],[7,9]],dir:[1,0],food:null,score:0,over:false};let sn=gameState.sn,dir=gameState.dir,nd=dir,food=gameState.food,score=gameState.score,over=gameState.over,t=0;
  const place=()=>{do{food=[G.rand(N),G.rand(N)]}while(sn.some(p=>p[0]===food[0]&&p[1]===food[1]))};place();
  const turn=d=>{const m={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[d];if(m&&(m[0]!==-dir[0]||m[1]!==-dir[1]))nd=m};
  G.swipe(cv,turn);G.dpad(root,turn);G.keys(k=>turn({ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[k]));
  const paint=()=>{x.fillStyle='#020617';x.fillRect(0,0,W,W);x.font=S*.85+'px serif';x.textBaseline='top';x.fillText('🍎',food[0]*S,food[1]*S);
    sn.forEach((p,i)=>{x.fillStyle=i?'#4ade80':'#bef264';x.fillRect(p[0]*S+1,p[1]*S+1,S-2,S-2)})};
  G.loop(dt=>{if(over)return;t+=dt;const spd=Math.max(.06,.16-score*.002);if(t<spd){return}t=0;dir=nd;
    const h=[sn[0][0]+dir[0],sn[0][1]+dir[1]];
    if(h[0]<0||h[1]<0||h[0]>=N||h[1]>=N||sn.some(p=>p[0]===h[0]&&p[1]===h[1])){over=true;const b=G.best('snake',score);say(G.t('Game over — {0} (best {1})',score,b));G.vibe(80);return}
    sn.unshift(h);if(h[0]===food[0]&&h[1]===food[1]){score++;place();G.beep(660,.08)}else sn.pop();
    say(G.t('Score {0}',score));paint()});
  say(G.t('Score {0}',0));paint();
G.autoSave('snake',()=>gameState);
}});
