G.tr({'Tic-Tac-Toe':'Amőba','Beat the unbeatable CPU':'Győzd le a legyőzhetetlen gépet','Your move (X)':'Te jössz (X)','You win! 🎉':'Nyertél! 🎉','CPU wins':'A gép nyert','Draw':'Döntetlen','Level: {0}':'Szint: {0}','easy':'könnyű','normal':'normál','hard':'nehéz'});
G.register({id:'ttt',name:'Tic-Tac-Toe',icon:'❌',mp:true,desc:'Classic logic puzzle - beat the AI',start(root){
  const say=G.status(root);let b,over,lvl='hard';
  const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const win=b=>{for(const [a,c,d] of L)if(b[a]&&b[a]===b[c]&&b[a]===b[d])return b[a];return b.includes(0)?null:'D'};
  const mm=(b,p)=>{const w=win(b);if(w)return w==='D'?0:(w==='O'?1:-1);let best=p==='O'?-2:2;
    for(let i=0;i<9;i++)if(!b[i]){b[i]=p;const s=mm(b,p==='O'?'X':'O');b[i]=0;best=p==='O'?Math.max(best,s):Math.min(best,s)}return best};
  const {cells}=G.grid(root,3,3,Math.min(100,G.size(330)/3-4),(c,i)=>c.onclick=()=>{if(over||b[i])return;b[i]='X';end()||cpu()});
  const draw=()=>cells.forEach((c,i)=>{c.textContent=b[i]||'';c.style.color=b[i]==='X'?'#38bdf8':'#f472b6'});
  function end(){draw();const w=win(b);if(!w){say(G.t('Your move (X)'));return false}over=true;say(w==='X'?G.t('You win! 🎉'):w==='O'?G.t('CPU wins'):G.t('Draw'));return true}
  function cpu(){const e=[];for(let i=0;i<9;i++)if(!b[i])e.push(i);let m;
    if(lvl==='easy'&&Math.random()<.5)m=e[G.rand(e.length)];else{let bs=-2;G.shuffle(e);for(const i of e){b[i]='O';const s=mm(b,'X');b[i]=0;if(s>bs){bs=s;m=i}}}
    b[m]='O';end()}
  b=Array(9).fill(0);over=false;say(G.t('Your move (X)'));
  root.append(G.h('div',{class:'row'},G.h('button',{class:'btn alt',onclick:e=>{lvl=lvl==='hard'?'easy':'hard';e.target.textContent=G.t('Level: {0}',G.t(lvl))}},G.t('Level: {0}',G.t('hard')))));
}});
