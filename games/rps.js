G.register({id:'rps',name:'Rock Paper Scissors',icon:'✂️',mp:true,desc:'First to 5 wins',start(root){
  const say=G.status(root),E=['🪨','📄','✂️'];let me=0,cp=0,hist=[],out=G.h('div',{style:'font-size:4rem;min-height:5rem'},'❔'),sc=G.h('div',{class:'info'});
  root.append(out,sc);const upd=()=>sc.textContent=`You ${me} — CPU ${cp}`;upd();say('Pick one');
  const pick=()=>{ // counter the player's most frequent recent move 40% of time
    if(hist.length>3&&Math.random()<.4){const c=[0,0,0];hist.slice(-8).forEach(h=>c[h]++);return (c.indexOf(Math.max(...c))+1)%3}return G.rand(3)};
  const row=G.h('div',{class:'row'});E.forEach((e,i)=>row.append(G.h('button',{class:'btn alt',style:'font-size:2.5rem;width:90px',onclick:()=>{
    if(me>=5||cp>=5)return;const c=pick();hist.push(i);out.textContent=E[i]+' vs '+E[c];
    if(i===c)say('Tie');else if((i+1)%3===c){cp++;say('CPU scores')}else{me++;say('You score!')}upd();
    if(me>=5||cp>=5)say(me>=5?'You win the match! 🎉':'CPU wins the match')}},e)));root.append(row);
}});
