G.register({id:'mem',name:'Memory Match',icon:'🧠',mp:false,desc:'Find all the pairs',start(root){
  const say=G.status(root),E='🐶🐱🦊🐼🐸🦄🐙🦋🍎🍕🚀⭐'.match(/./gu).slice(0,12);let moves=0,first=null,lock=false,left=12;
  const d=G.shuffle([...E,...E]),s=Math.min(70,(innerWidth-40)/4),{cells}=G.grid(root,6,4,s,(c,i)=>c.onclick=()=>flip(i));
  const best=G.best('mem');say('Moves: 0'+(best?`  Best: ${best}`:''));
  async function flip(i){const c=cells[i];if(lock||c.textContent||c.dataset.done)return;c.textContent=d[i];c.style.background='#bae6fd';
    if(first==null){first=i;return}moves++;const f=first;first=null;
    if(d[f]===d[i]){cells[f].dataset.done=c.dataset.done=1;cells[f].style.background=c.style.background='#166534';if(!--left){const b=G.best('mem',moves,true);say(`Done in ${moves} moves! Best: ${b} 🎉`);return}}
    else{lock=true;await G.sleep(700);cells[f].textContent=c.textContent='';cells[f].style.background=c.style.background='';lock=false}
    say('Moves: '+moves)}
}});
