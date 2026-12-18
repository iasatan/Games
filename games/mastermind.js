G.tr({'Mastermind':'Mastermind','Crack the colour code':'Törd fel a színkódot','Guess':'Tipp','Cracked in {0}! 🎉':'Feltörted {0} tippből! 🎉','Out of guesses. Code: ':'Elfogytak a tippek. A kód: ','Guess {0}/{1}  ⚫ right place  ⚪ right colour':'Tipp {0}/{1}  ⚫ jó helyen  ⚪ jó szín'});
G.register({id:'master',name:'Mastermind',icon:'🎯',mp:false,desc:'Guess the secret code',start(root,savedState){
  const say=G.status(root),CL=['#ef4444','#f97316','#facc15','#22c55e','#3b82f6','#a855f7'],L=4,MAX=10;let gameState=savedState||{code:Array.from({length:L},()=>G.rand(6)),cur:[],rows:0,over:false};const code=gameState.code;let cur=gameState.cur,rows=gameState.rows,over=gameState.over;
  const board=G.h('div',{style:'display:flex;flex-direction:column;gap:5px;margin:6px'}),dot=(c,s)=>G.h('span',{style:`display:inline-block;width:${s||30}px;height:${s||30}px;border-radius:50%;background:${c||'#e2e8f0'};margin:0 3px`});
  root.append(board);
  G.autoSave('master',()=>({code:gameState.code,cur:gameState.cur,rows:gameState.rows,over:gameState.over}));const cur_=G.h('div',{style:'min-height:36px'}),pal=G.h('div',{class:'row'});root.append(cur_,pal);
  CL.forEach((c,i)=>pal.append(G.h('button',{class:'btn',style:`background:${c};width:46px;height:46px;border-radius:50%`,onclick:()=>{if(!over&&cur.length<L){cur.push(i);paintCur()}}})));
  root.append(G.h('div',{class:'row'},G.h('button',{class:'btn alt',onclick:()=>{cur.pop();paintCur()}},'⌫'),G.h('button',{class:'btn',onclick:submit},G.t('Guess'))));
  const paintCur=()=>{cur_.innerHTML='';for(let i=0;i<L;i++)cur_.append(dot(CL[cur[i]]))};
  function submit(){if(over||cur.length<L)return;let b=0,w=0;const cc=[...code],g=[...cur];for(let i=0;i<L;i++)if(g[i]===cc[i]){b++;g[i]=cc[i]=-1}
    for(let i=0;i<L;i++)if(g[i]>=0){const j=cc.indexOf(g[i]);if(j>=0){w++;cc[j]=-1}}
    board.append(G.h('div',{},...cur.map(c=>dot(CL[c])),G.h('span',{style:'margin-left:10px;font-size:1.1rem'},'⚫'.repeat(b)+'⚪'.repeat(w)||'–')));rows++;cur=[];paintCur();
    if(b===L){over=true;say(G.t('Cracked in {0}! 🎉',rows))}else if(rows>=MAX){over=true;say(G.t('Out of guesses. Code: '));cur_.innerHTML='';code.forEach(c=>cur_.append(dot(CL[c])))}else say(G.t('Guess {0}/{1}  ⚫ right place  ⚪ right colour',rows+1,MAX))}
  say(G.t('Guess {0}/{1}  ⚫ right place  ⚪ right colour',1,10));paintCur();
}});
