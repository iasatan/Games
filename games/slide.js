G.tr({'15 Puzzle':'15-ös kirakó','Slide tiles into order':'Told sorrendbe a csempéket','Solved in {0} moves 🎉 (best {1})':'Megoldva {0} lépésben 🎉 (rekord: {1})','Moves: {0}':'Lépések: {0}'});
G.register({id:'slide',name:'15 Puzzle',icon:'🔳',mp:false,desc:'Slide tiles to complete the picture',start(root){
  const N=4,say=G.status(root);let b=[...Array(N*N).keys()],moves=0,over=false;
  for(let k=0,e=0;k<200;k++){const r=(e/N)|0,c=e%N,o=[];if(r>0)o.push(e-N);if(r<N-1)o.push(e+N);if(c>0)o.push(e-1);if(c<N-1)o.push(e+1);const j=o[G.rand(o.length)];[b[e],b[j]]=[b[j],b[e]];e=j}
  const s=Math.min(80,(innerWidth-40)/N),{cells}=G.grid(root,N,N,s,(c,i)=>c.onclick=()=>{if(over)return;const e=b.indexOf(0),d=Math.abs(e-i);if(d===N||(d===1&&((e/N)|0)===((i/N)|0))){[b[e],b[i]]=[b[i],b[e]];moves++;paint();G.vibe(5);if(b.every((v,k)=>v===(k+1)%(N*N))){over=true;say(G.t('Solved in {0} moves 🎉 (best {1})',moves,G.best('slide',moves,true)))}}});
  const paint=()=>{cells.forEach((c,i)=>{c.textContent=b[i]||'';c.style.visibility=b[i]?'visible':'hidden';c.style.background='#0284c7';c.style.color='#fff'});if(!over)say(G.t('Moves: {0}',moves))};paint();
}});
