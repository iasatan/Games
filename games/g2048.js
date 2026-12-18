G.tr({'Swipe to merge tiles':'Húzással egyesítsd a csempéket','Score {0}  Best {1}':'Pont: {0}  Rekord: {1}','Game over — score {0}':'Vége a játéknak — pont: {0}'});
G.register({id:'2048',name:'2048',icon:'🔢',mp:false,desc:'Merge tiles to reach 2048',start(root,savedState){
  const N=4,say=G.status(root);let gameState=savedState||{b:Array(16).fill(0),score:0,over:false};let b=gameState.b,score=gameState.score,over=gameState.over;
  const s=Math.min(80,(innerWidth-40)/N),{cells,el}=G.grid(root,N,N,s);G.swipe(el,mv);G.dpad(root,mv);G.keys(k=>{const m={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[k];m&&mv(m)});
  const col={0:'#cbd5e1',2:'#475569',4:'#64748b',8:'#f97316',16:'#ea580c',32:'#ef4444',64:'#dc2626',128:'#eab308',256:'#facc15',512:'#a3e635',1024:'#4ade80',2048:'#38bdf8'};
  const add=()=>{const e=[];b.forEach((v,i)=>v||e.push(i));if(e.length)b[e[G.rand(e.length)]]=Math.random()<.9?2:4};
  const draw=()=>{cells.forEach((c,i)=>{c.textContent=b[i]||'';c.style.color='#fff';c.style.background=col[b[i]]||'#7c3aed';c.style.fontSize=(b[i]>=1024?s*.3:s*.4)+'px'});const bs=G.best('2048',score);say(G.t('Score {0}  Best {1}',score,bs||0))};
  const line=a=>{const t=a.filter(v=>v);for(let i=0;i<t.length-1;i++)if(t[i]===t[i+1]){t[i]*=2;score+=t[i];t.splice(i+1,1)}while(t.length<N)t.push(0);return t};
  function mv(d){if(over)return;const o=b.join();
    for(let k=0;k<N;k++){const idx=[...Array(N)].map((_,j)=>d==='left'||d==='right'?k*N+j:j*N+k);if(d==='right'||d==='down')idx.reverse();const r=line(idx.map(i=>b[i]));idx.forEach((i,j)=>b[i]=r[j])}
    if(b.join()!==o){add();G.vibe(5)}draw();
    const dead=!b.includes(0)&&b.every((v,i)=>(i%N>=N-1||b[i+1]!==v)&&(i+N>=N*N||b[i+N]!==v));
    if(dead){over=true;say(G.t('Game over — score {0}',score))}}
  G.autoSave('2048',()=>({b:gameState.b,score:gameState.score,over:gameState.over}));
  b=Array(N*N).fill(0);add();add();draw();
}});
