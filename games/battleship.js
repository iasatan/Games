G.register({id:'bs',name:'Battleship',icon:'🚢',mp:true,desc:'Sink the CPU fleet',start(root){
  const N=8,say=G.status(root),SH=[4,3,3,2,2];
  const place=()=>{const g=Array(N*N).fill(0),ships=[];for(const L of SH){for(;;){const h=Math.random()<.5,r=G.rand(N),c=G.rand(N),cs=[];let ok=true;for(let k=0;k<L;k++){const y=r+(h?0:k),x=c+(h?k:0);if(y>=N||x>=N||g[y*N+x]){ok=false;break}cs.push(y*N+x)}if(ok){cs.forEach(i=>g[i]=1);ships.push(cs);break}}}return{g,ships}};
  const P=place(),E=place(),sh=[Array(N*N).fill(0),Array(N*N).fill(0)];let over=false,busy=false,targets=[];
  const s=Math.min(38,(innerWidth-40)/N);
  root.append(G.h('div',{class:'info'},'Enemy waters (tap to fire)'));
  const eg=G.grid(root,N,N,s,(c,i)=>c.onclick=()=>fire(i));
  root.append(G.h('div',{class:'info'},'Your fleet'));const pg=G.grid(root,N,N,s);
  const sunk=(F,sh)=>F.ships.filter(sp=>sp.every(i=>sh[i])).length;
  function paint(){eg.cells.forEach((c,i)=>{const v=sh[0][i];c.textContent=v?(E.g[i]?'💥':'•'):'';c.style.background=v?(E.g[i]?'#7f1d1d':'#0c4a6e'):'#1e3a5f'});
    pg.cells.forEach((c,i)=>{const v=sh[1][i];c.textContent=v?(P.g[i]?'💥':'•'):'';c.style.background=P.g[i]?(v?'#7f1d1d':'#475569'):(v?'#0c4a6e':'#1e3a5f')})}
  async function fire(i){if(over||busy||sh[0][i])return;sh[0][i]=1;paint();const hit=E.g[i];
    if(sunk(E,sh[0])===SH.length){over=true;say('You sank the fleet! 🎉');return}
    say(hit?'Hit!':'Miss');busy=true;await G.sleep(700);cpu();}
  function cpu(){let i;while(targets.length){const t=targets.pop();if(!sh[1][t]){i=t;break}}
    if(i==null){do{i=G.rand(N*N)}while(sh[1][i]||((i%N+((i/N)|0))%2&&Math.random()<.7))}
    sh[1][i]=1;if(P.g[i]){const r=(i/N)|0,c=i%N;[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(([y,x])=>{if(y>=0&&y<N&&x>=0&&x<N&&!sh[1][y*N+x])targets.push(y*N+x)})}
    paint();busy=false;if(sunk(P,sh[1])===SH.length){over=true;say('CPU sank your fleet');return}
    say(`${P.g[i]?'CPU hit you! ':'CPU missed. '}Your shot — ships sunk ${sunk(E,sh[0])}/5`)}
  // reveal own ships
  P.g.forEach((v,i)=>{if(v)pg.cells[i].style.background='#0369a1'});say('Fire!');paint();
}});
