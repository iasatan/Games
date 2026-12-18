G.tr({'Tap rotate, drag to move':'Koppintás: forgatás, húzás: mozgatás','Game over — {0} (best {1})':'Vége — {0} (rekord: {1})','Score {0}  Lines {1}':'Pont: {0}  Sorok: {1}'});
G.register({id:'tetris',name:'Tetris',icon:'🧱',mp:false,desc:'Stack falling blocks efficiently',start(root,savedState){
  const C=10,R=20,S=Math.max(12,Math.floor(Math.min((innerWidth-24)/C,(innerHeight-230)/R,30))),say=G.status(root),[cv,x]=G.canvas(root,C*S,R*S);
  const SH=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]],[[0,1,1],[1,1,0]],[[1,1,0],[0,1,1]]],CL=['#22d3ee','#facc15','#a78bfa','#3b82f6','#fb923c','#4ade80','#f87171'];
  let gameState=savedState||{g:Array.from({length:20},()=>Array(10).fill(0)),score:0,lines:0,over:false,t:0};let g=gameState.g,score=gameState.score,lines=gameState.lines,over=gameState.over,t=gameState.t;let p;
  const rot=m=>m[0].map((_,i)=>m.map(r=>r[i]).reverse());
  const hit=(m,px,py)=>m.some((r,y)=>r.some((v,xx)=>v&&(px+xx<0||px+xx>=C||py+y>=R||(py+y>=0&&g[py+y][px+xx]))));
  const spawn=()=>{const i=G.rand(7);p={m:SH[i],c:i+1,x:3,y:0};if(hit(p.m,p.x,p.y)){over=true;say(G.t('Game over — {0} (best {1})',score,G.best('tetris',score)))}};
  const move=dx=>{if(!over&&!hit(p.m,p.x+dx,p.y))p.x+=dx;paint()};
  const rotate=()=>{if(over)return;const m=rot(p.m);for(const k of[0,-1,1,-2,2])if(!hit(m,p.x+k,p.y)){p.m=m;p.x+=k;break}paint()};
  const drop=()=>{if(over)return;if(!hit(p.m,p.x,p.y+1)){p.y++;return true}
    p.m.forEach((r,y)=>r.forEach((v,xx)=>v&&p.y+y>=0&&(g[p.y+y][p.x+xx]=p.c)));let n=0;g=g.filter(r=>r.some(v=>!v)||(n++,false));while(g.length<R)g.unshift(Array(C).fill(0));
    lines+=n;score+=[0,100,300,500,800][n];G.vibe(n?20:5);spawn();return false};
  function paint(){x.fillStyle='#020617';x.fillRect(0,0,C*S,R*S);const cell=(xx,y,c)=>{x.fillStyle=CL[c-1];x.fillRect(xx*S+1,y*S+1,S-2,S-2)};
    g.forEach((r,y)=>r.forEach((v,xx)=>v&&cell(xx,y,v)));if(!over)p.m.forEach((r,y)=>r.forEach((v,xx)=>v&&cell(p.x+xx,p.y+y,p.c)));if(!over)say(G.t('Score {0}  Lines {1}',score,lines))}
  let sx,sy,lx,moved;
  cv.addEventListener('touchstart',e=>{const t=e.touches[0];sx=lx=t.clientX;sy=t.clientY;moved=false},{passive:true});
  cv.addEventListener('touchmove',e=>{e.preventDefault();const t=e.touches[0];while(t.clientX-lx>S*1.2){move(1);lx+=S*1.2;moved=true}while(lx-t.clientX>S*1.2){move(-1);lx-=S*1.2;moved=true}
    if(t.clientY-sy>S*1.5){drop();sy=t.clientY;moved=true}},{passive:false});
  cv.addEventListener('touchend',()=>{if(!moved)rotate()});
  cv.addEventListener('click',e=>{if(!('ontouchstart' in window))rotate()});
  G.keys(k=>{if(k==='ArrowLeft')move(-1);else if(k==='ArrowRight')move(1);else if(k==='ArrowUp')rotate();else if(k==='ArrowDown'){drop();paint()}});
  const bt=(t,f)=>G.h('button',{class:'btn alt',style:'width:64px;font-size:1.3rem',onpointerdown:e=>{e.preventDefault();f()}},t);
  root.append(G.h('div',{class:'row'},bt('◀',()=>move(-1)),bt('⟳',rotate),bt('▼',()=>{drop();paint()}),bt('▶',()=>move(1)),bt('⤓',()=>{while(drop());paint()})));
  G.autoSave('tetris',()=>({g:gameState.g,score:gameState.score,lines:gameState.lines,over:gameState.over,t:gameState.t}));
  spawn();paint();
  G.loop(dt=>{if(over)return;t+=dt;if(t>Math.max(.1,.7-lines*.02)){t=0;drop();paint()}});
}});
