G.register({id:'pig',name:'Pig Dice',icon:'🎲',mp:true,desc:'Push your luck to 100',start(root){
  const say=G.status(root);let s=[0,0],turn=0,acc=0,busy=false,over=false;
  const sc=G.h('div',{class:'info',style:'font-size:1.1rem'}),die=G.h('div',{style:'font-size:5rem;margin:10px'},'🎲'),F='⚀⚁⚂⚃⚄⚅';
  const roll=G.h('button',{class:'btn',onclick:()=>{if(!busy&&!over&&turn===0)doRoll()}},'Roll'),hold=G.h('button',{class:'btn alt',onclick:()=>{if(!busy&&!over&&turn===0)doHold()}},'Hold');
  root.append(sc,die,G.h('div',{class:'row'},roll,hold));
  const upd=()=>sc.textContent=`You ${s[0]}  •  CPU ${s[1]}  •  Turn total ${acc}`;
  function doRoll(){const d=1+G.rand(6);die.textContent=F[d-1];if(d===1){acc=0;say(turn?'CPU rolled a 1!':'Rolled a 1 — turn lost');endTurn()}else{acc+=d;upd()}return d}
  function doHold(){s[turn]+=acc;acc=0;if(s[turn]>=100){over=true;upd();say(turn?'CPU wins':'You win! 🎉');return}endTurn()}
  async function endTurn(){acc=0;upd();turn=1-turn;if(turn===1){busy=true;say('CPU turn');await G.sleep(700);
    while(!over){const goal=Math.min(20,100-s[1]);if(acc>=goal){doHold();break}await G.sleep(600);const d=doRoll();if(d===1)break}busy=false;if(!over){turn=0;say('Your turn')}}else say('Your turn')}
  upd();say('Your turn');
}});
