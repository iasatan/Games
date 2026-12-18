G.tr({'Pig Dice':'Disznó kocka','Push your luck to 100':'Kísértsd a szerencsét 100-ig','Roll':'Dobás','Hold':'Megtartom','You {0}  •  CPU {1}  •  Turn total {2}':'Te {0}  •  Gép {1}  •  Körpont {2}','CPU rolled a 1!':'A gép 1-est dobott!','Rolled a 1 — turn lost':'1-est dobtál — elveszett a kör','CPU wins':'A gép nyert','You win! 🎉':'Nyertél! 🎉','CPU turn':'A gép köre','Your turn':'Te jössz'});
G.register({id:'pig',name:'Pig Dice',icon:'🎲',mp:true,desc:'Roll dice and bank points before busting',start(root){
  const say=G.status(root);let s=[0,0],turn=0,acc=0,busy=false,over=false;
  const sc=G.h('div',{class:'info',style:'font-size:1.1rem'}),die=G.h('div',{style:'font-size:5rem;margin:10px'},'🎲'),F='⚀⚁⚂⚃⚄⚅';
  const roll=G.h('button',{class:'btn',onclick:()=>{if(!busy&&!over&&turn===0)doRoll()}},G.t('Roll')),hold=G.h('button',{class:'btn alt',onclick:()=>{if(!busy&&!over&&turn===0)doHold()}},G.t('Hold'));
  root.append(sc,die,G.h('div',{class:'row'},roll,hold));
  const upd=()=>sc.textContent=G.t('You {0}  •  CPU {1}  •  Turn total {2}',s[0],s[1],acc);
  function doRoll(){const d=1+G.rand(6);die.textContent=F[d-1];if(d===1){acc=0;say(turn?G.t('CPU rolled a 1!'):G.t('Rolled a 1 — turn lost'));endTurn()}else{acc+=d;upd()}return d}
  function doHold(){s[turn]+=acc;acc=0;if(s[turn]>=100){over=true;upd();say(turn?G.t('CPU wins'):G.t('You win! 🎉'));return}endTurn()}
  async function endTurn(){acc=0;upd();turn=1-turn;if(turn===1){busy=true;say(G.t('CPU turn'));await G.sleep(700);
    while(!over){const goal=Math.min(20,100-s[1]);if(acc>=goal){doHold();break}await G.sleep(600);const d=doRoll();if(d===1)break}busy=false;if(!over){turn=0;say(G.t('Your turn'))}}else say(G.t('Your turn'))}
  upd();say(G.t('Your turn'));
}});
