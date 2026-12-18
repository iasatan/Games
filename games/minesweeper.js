G.tr({'Minesweeper':'Aknakereső','Tap to dig, hold to flag':'Koppints az ásáshoz, tartsd a megjelöléshez','⛏ Dig':'⛏ Ásás','🚩 Flag':'🚩 Zászló','Boom! 💥':'Bumm! 💥','Cleared in {0}s (best {1}s) 🎉':'Kész {0} mp alatt (rekord: {1} mp) 🎉'});
G.register({id:'mines',name:'Minesweeper',icon:'💣',mp:false,desc:'Find mines without stepping on them',start(root,savedState){
  const R=10,C=8,M=12,say=G.status(root);let gameState=savedState||{mines:new Set(),open:new Set(),flag:new Set(),started:false,over:false,left:80,t0:0};let mines=gameState.mines,open=gameState.open,flag=gameState.flag,started=gameState.started,over=gameState.over,left=gameState.left,t0=gameState.t0;
  const s=Math.min(42,(innerWidth-40)/C);let mode='dig';
  root.append(G.h('div',{class:'row'},G.h('button',{class:'btn alt',onclick:e=>{mode=mode==='dig'?'flag':'dig';e.target.textContent=mode==='dig'?G.t('⛏ Dig'):G.t('🚩 Flag')}},G.t('⛏ Dig'))));
  const {cells}=G.grid(root,R,C,s,(c,i)=>{let tm;c.addEventListener('pointerdown',()=>{tm=setTimeout(()=>{tm=null;tog(i)},400)});c.addEventListener('pointerup',()=>{if(tm){clearTimeout(tm);mode==='dig'?dig(i):tog(i)}});c.addEventListener('pointerleave',()=>clearTimeout(tm));c.addEventListener('contextmenu',e=>e.preventDefault())});
  mines=new Set();open=new Set();flag=new Set();
  const nb=i=>{const r=(i/C)|0,c=i%C,o=[];for(let y=r-1;y<=r+1;y++)for(let x=c-1;x<=c+1;x++)if((y!==r||x!==c)&&y>=0&&x>=0&&y<R&&x<C)o.push(y*C+x);return o};
  const num=i=>nb(i).filter(j=>mines.has(j)).length;
  const paint=()=>{cells.forEach((c,i)=>{if(open.has(i)){const n=num(i);c.textContent=mines.has(i)?'💥':n||'';c.style.background=mines.has(i)?'#7f1d1d':'#f8fafc';c.style.color=['','#38bdf8','#4ade80','#f87171','#a78bfa','#fb923c','#2dd4bf','#fff','#fff'][n]}else{c.textContent=flag.has(i)?'🚩':'';c.style.background=''}});
    if(!over)say(`💣 ${M-flag.size}`)};
  function tog(i){if(over||open.has(i))return;flag.has(i)?flag.delete(i):flag.add(i);G.vibe();paint()}
  function dig(i){if(over||flag.has(i))return;
    if(!started){started=true;t0=Date.now();const safe=new Set([i,...nb(i)]);while(mines.size<M){const m=G.rand(R*C);if(!safe.has(m))mines.add(m)}}
    if(open.has(i)){const f=nb(i).filter(j=>flag.has(j)).length;if(f===num(i))nb(i).forEach(j=>!flag.has(j)&&!open.has(j)&&dig(j));return}
    if(mines.has(i)){over=true;mines.forEach(m=>open.add(m));G.autoSave('mines',()=>({mines:gameState.mines,open:gameState.open,flag:gameState.flag,started:gameState.started,over:gameState.over,left:gameState.left,t0:gameState.t0}));
  paint();say(G.t('Boom! 💥'));G.vibe(100);return}
    const q=[i];while(q.length){const k=q.pop();if(open.has(k)||flag.has(k))continue;open.add(k);left--;if(!num(k))nb(k).forEach(j=>!open.has(j)&&q.push(j))}
    G.autoSave('mines',()=>({mines:gameState.mines,open:gameState.open,flag:gameState.flag,started:gameState.started,over:gameState.over,left:gameState.left,t0:gameState.t0}));
  paint();if(left<=0&&!over){over=true;const t=Math.round((Date.now()-t0)/1000);const b=G.best('mines',t,true);say(G.t('Cleared in {0}s (best {1}s) 🎉',t,b))}}
  G.autoSave('mines',()=>({mines:gameState.mines,open:gameState.open,flag:gameState.flag,started:gameState.started,over:gameState.over,left:gameState.left,t0:gameState.t0}));
  paint();
}});
