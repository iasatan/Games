G.tr({'Lights Out':'Lámpaoltó','Turn every light off':'Oltsd le az összes lámpát','Solved in {0} moves 🎉 (best {1})':'Megoldva {0} lépésben 🎉 (rekord: {1})','Moves: {0}':'Lépések: {0}'});
G.register({id:'lights',name:'Lights Out',icon:'💡',mp:false,desc:'Toggle lights to turn them all off',start(root){
  const N=5,say=G.status(root);let b=Array(N*N).fill(0),moves=0,over=false;
  const tog=i=>{const r=(i/N)|0,c=i%N;[[r,c],[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(([y,x])=>{if(y>=0&&x>=0&&y<N&&x<N)b[y*N+x]^=1})};
  for(let k=0;k<30;k++)tog(G.rand(N*N));if(!b.some(v=>v))tog(12);
  const s=Math.min(62,(innerWidth-40)/N),{cells}=G.grid(root,N,N,s,(c,i)=>c.onclick=()=>{if(over)return;tog(i);moves++;paint();if(!b.some(v=>v)){over=true;say(G.t('Solved in {0} moves 🎉 (best {1})',moves,G.best('lights',moves,true)))}});
  const paint=()=>{cells.forEach((c,i)=>{c.style.background=b[i]?'#facc15':'#cbd5e1';c.style.boxShadow=b[i]?'0 0 14px #facc15':''});if(!over)say(G.t('Moves: {0}',moves))};paint();
}});
