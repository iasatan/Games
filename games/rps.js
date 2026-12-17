G.tr({'Rock Paper Scissors':'Kő, papír, olló','First to 5 wins':'Aki előbb ér el 5-öt, nyer','You {0} — CPU {1}':'Te {0} — Gép {1}','Pick one':'Válassz egyet','Tie':'Döntetlen','CPU scores':'A gép pontot szerez','You score!':'Pontot szerzel!','You win the match! 🎉':'Megnyerted a meccset! 🎉','CPU wins the match':'A gép nyerte a meccset'});
G.register({id:'rps',name:'Rock Paper Scissors',icon:'✂️',mp:true,desc:'First to 5 wins',start(root){
  const say=G.status(root),E=['🪨','📄','✂️'];let me=0,cp=0,hist=[],out=G.h('div',{style:'font-size:4rem;min-height:5rem'},'❔'),sc=G.h('div',{class:'info'});
  root.append(out,sc);const upd=()=>sc.textContent=G.t('You {0} — CPU {1}',me,cp);upd();say(G.t('Pick one'));
  const pick=()=>{ // counter the player's most frequent recent move 40% of time
    if(hist.length>3&&Math.random()<.4){const c=[0,0,0];hist.slice(-8).forEach(h=>c[h]++);return (c.indexOf(Math.max(...c))+1)%3}return G.rand(3)};
  const row=G.h('div',{class:'row'});E.forEach((e,i)=>row.append(G.h('button',{class:'btn alt',style:'font-size:2.5rem;width:90px',onclick:()=>{
    if(me>=5||cp>=5)return;const c=pick();hist.push(i);out.textContent=E[i]+' vs '+E[c];
    if(i===c)say(G.t('Tie'));else if((i+1)%3===c){cp++;say(G.t('CPU scores'))}else{me++;say(G.t('You score!'))}upd();
    if(me>=5||cp>=5)say(me>=5?G.t('You win the match! 🎉'):G.t('CPU wins the match'))}},e)));root.append(row);
}});
