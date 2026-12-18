G.tr({'Reversi':'Reversi',"Flip the opponent's discs":'Fordítsd át az ellenfél korongjait','You win {0}–{1} 🎉':'Nyertél {0}–{1} 🎉','CPU wins {0}–{1}':'A gép nyert {0}–{1}','Draw':'Döntetlen','No moves — CPU plays':'Nincs lépésed — a gép lép','CPU passes':'A gép kihagy','Your turn  ●{0}  ○{1}':'Te jössz  ●{0}  ○{1}','CPU thinking…':'A gép gondolkodik…','Level: {0}':'Szint: {0}','easy':'könnyű','normal':'normál','hard':'nehéz'});
G.register({id:'rev',name:'Reversi',icon:'⚫',mp:true,desc:'Flip discs and control the board',start(root){
  const N=8,say=G.status(root);let b=Array.from({length:N},()=>Array(N).fill(0));b[3][3]=b[4][4]=2;b[3][4]=b[4][3]=1;
  const D=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];let busy=false,over=false,lvl='normal';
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
    if(!m.length){if(!moves(b,3-p).length){over=true;busy=false;draw();say(n1>n2?G.t('You win {0}–{1} 🎉',n1,n2):n1<n2?G.t('CPU wins {0}–{1}',n2,n1):G.t('Draw'));return}
      say(p===1?G.t('No moves — CPU plays'):G.t('CPU passes'));busy=p===1?true:false;if(p===1){await G.sleep(600);return next(2)}return next(1)}
    if(p===1){say(G.t('Your turn  ●{0}  ○{1}',n1,n2));return}
    say(G.t('CPU thinking…'));await G.sleep(500);
    const cl=b=>b.map(x=>x.slice()),sim=(bd,r,c,p,f)=>{const t=cl(bd);t[r][c]=p;f.forEach(([y,x])=>t[y][x]=p);return t};
    const ev=bd=>{let s=0;for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(bd[r][c])s+=(bd[r][c]===2?1:-1)*wt(r,c);return s+(moves(bd,2).length-moves(bd,1).length)*3};
    const ab=(bd,d,al,be,p)=>{const mv=moves(bd,p);if(!d)return ev(bd);if(!mv.length){const o=moves(bd,3-p);if(!o.length){const d2=bd.flat().reduce((a,v)=>a+(v===2?1:v===1?-1:0),0);return d2*1000}return ab(bd,d-1,al,be,3-p)}
      let best=p===2?-1e9:1e9;for(const [r,c,f] of mv){const v=ab(sim(bd,r,c,p,f),d-1,al,be,3-p);if(p===2){best=Math.max(best,v);al=Math.max(al,v)}else{best=Math.min(best,v);be=Math.min(be,v)}if(al>=be)break}return best};
    let best=null,bv=-1e9;
    if(lvl==='easy')best=m[G.rand(m.length)];
    else for(const [r,c,f] of m){const v=lvl==='hard'?ab(sim(b,r,c,2,f),4,-1e9,1e9,1)+Math.random():wt(r,c)*3+f.length+Math.random()-moves(sim(b,r,c,2,f),1).length*2;if(v>bv){bv=v;best=[r,c,f]}}
    apply(best[0],best[1],2,best[2]);next(1)}
  root.append(G.h('div',{class:'row'},G.h('button',{class:'btn alt',onclick:e=>{lvl={easy:'normal',normal:'hard',hard:'easy'}[lvl];e.target.textContent=G.t('Level: {0}',G.t(lvl))}},G.t('Level: {0}',G.t('normal')))));
  next(1);
}});
