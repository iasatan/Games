G.tr({'Find all the pairs':'Találd meg az összes párt','Moves: {0}':'Lépések: {0}','Moves: {0}  Best: {1}':'Lépések: {0}  Rekord: {1}','Done in {0} moves! Best: {1} 🎉':'Kész {0} lépésben! Rekord: {1} 🎉','Memory Match':'Memóriajáték'});
G.register({id:'mem',name:'Memory Match',icon:'🧠',mp:false,desc:'Match pairs from memory',start(root,savedState){

  let gameState=savedState||{moves:0,left:12};const say=G.status(root),E='🐶🐱🦊🐼🐸🦄🐙🦋🍎🍕🚀⭐'.match(/./gu).slice(0,12);let moves=gameState.moves,first=null,lock=false,left=gameState.left;
  const d=G.shuffle([...E,...E]),s=Math.min(70,(innerWidth-40)/4),{cells}=G.grid(root,6,4,s,(c,i)=>c.onclick=()=>flip(i));
  const best=G.best('mem');say(best?G.t('Moves: {0}  Best: {1}',0,best):G.t('Moves: {0}',0));
  G.autoSave('mem',()=>({moves:gameState.moves,left:gameState.left}));
  async function flip(i){const c=cells[i];if(lock||c.textContent||c.dataset.done)return;c.textContent=d[i];c.style.background='#bae6fd';
    if(first==null){first=i;return}moves++;const f=first;first=null;
    if(d[f]===d[i]){cells[f].dataset.done=c.dataset.done=1;cells[f].style.background=c.style.background='#166534';if(!--left){const b=G.best('mem',moves,true);say(G.t('Done in {0} moves! Best: {1} 🎉',moves,b));return}}
    else{lock=true;await G.sleep(700);cells[f].textContent=c.textContent='';cells[f].style.background=c.style.background='';lock=false}
    say(G.t('Moves: {0}',moves))}
}});
