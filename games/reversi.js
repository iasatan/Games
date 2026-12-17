G.register({id:'rev',name:'Reversi',icon:'⚫',mp:true,desc:'Flip the opponent\'s discs',start(root){
  const N=8,say=G.status(root);let b=Array.from({length:N},()=>Array(N).fill(0));b[3][3]=b[4][4]=2;b[3][4]=b[4][3]=1;
  const D=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];let busy=false,over=false;
  const flips=(b,r,c,p)=>{if(b[r][c])return[];const out=[];for(const [dr,dc] of D){const t=[];let y=r+dr,x=c+dc;while(y>=0&&y<N&&x>=0&&x<N&&b[y][x]===3-p){t.push([y,x]);y+=dr;x+=dc}if(t.length&&y>=0&&y<N&&x>=0&&x<N&&b[y][x]===p)out.push(...t)}return out};
  const moves=(b,p)=>{const m=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++){const f=flips(b,r,c,p);if(f.length)m.push([r,c,f])}return m};
  const s=Math.min(44,(innerWidth-40)/N),{cells}=G.grid(root,N,N,s,(c,i)=>{c.style.background='#166534';c.onclick=()=>click((i/N)|0,i%N)});
  function draw(){const mv=busy?[]:moves(b,1);cells.forEach((c,i)=>{const r=(i/N)|0,x=i%N,v=b[r][x];c.textContent=v?'●':(mv.some(m=>m[0]===r&&m[1]===x)?'·':'');c.style.color=v===1?'#0f172a':v===2?'#f8fafc':'#bbf7d0';c.style.textShadow=v?'0 0 0 #000':''})
    const n1=b.flat().filter(v=>v===1).length,n2=b.flat().filter(v=>v===2).length;return[n1,n2]}
  const W=[[100,-20,10,5,5,10,-20,100],[-20,-50,-2,-2,-2,-2,-50,-20],[10,-2,-1,-1,-1,-1,-2,10],[5,-2,-1,-1,-1,-1,-2,5]];
  const wt=(r,c)=>{r=r>3?7-r:r;return W[r][c]};
  function apply(r,c,p,f){b[r][c]=p;f.forEach(([y,x])=>b[y][x]=p)}
  function click(r,c){if(busy||over)return;const f=flips(b,r,c,1);if(!f.length)return;apply(r,c,1,f);next(2)}
  async function next(p){busy=p===2;const[n1,n2]=draw();let m=moves(b,p);
    if(!m.length){if(!moves(b,3-p).length){over=true;busy=false;draw();say(n1>n2?`You win ${n1}–${n2} 🎉`:n1<n2?`CPU wins ${n2}–${n1}`:'Draw');return}
      say(p===1?'No moves — CPU plays':'CPU passes');busy=p===1?true:false;if(p===1){await G.sleep(600);return next(2)}return next(1)}
    if(p===1){say(`Your turn  ●${n1}  ○${n2}`);return}
    say('CPU thinking…');await G.sleep(500);
    let best=null,bv=-1e9;for(const [r,c,f] of m){const v=wt(r,c)*3+f.length+Math.random()-moves((()=>{const t=b.map(x=>x.slice());apply(r,c,2,f);const tt=t;tt[r][c]=2;f.forEach(([y,x])=>tt[y][x]=2);return tt})(),1).length*2;if(v>bv){bv=v;best=[r,c,f]}}
    apply(best[0],best[1],2,best[2]);next(1)}
  next(1);
}});
