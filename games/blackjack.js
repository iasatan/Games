G.register({id:'bj',name:'Blackjack',icon:'🃏',mp:true,desc:'Beat the dealer to 21',start(root){
  const say=G.status(root);let chips=+(localStorage.getItem('bj:chips')||100),deck,pl,dl,state='bet',bet=10;
  const info=G.h('div',{class:'info',style:'font-size:1.1rem'}),dh=G.h('div',{style:'font-size:2rem;min-height:3rem'}),ph=G.h('div',{style:'font-size:2rem;min-height:3rem'}),ctl=G.h('div',{class:'row'});
  root.append(info,G.h('div',{class:'info'},'Dealer'),dh,G.h('div',{class:'info'},'You'),ph,ctl);
  const val=h=>{let t=0,a=0;for(const c of h){t+=c.r>10?10:c.r===1?(a++,11):c.r}while(t>21&&a--)t-=10;return t};
  const nm=c=>('A,2,3,4,5,6,7,8,9,10,J,Q,K'.split(',')[c.r-1])+c.s;
  const show=(h,hide)=>h.map((c,i)=>hide&&i?'🂠':nm(c)).join(' ');
  const draw=()=>{const hide=state==='play';dh.textContent=show(dl,hide)+(hide?'':'  ('+val(dl)+')');ph.textContent=show(pl)+'  ('+val(pl)+')';info.textContent='Chips: '+chips+(state==='bet'?'':'  Bet: '+bet);
    ctl.innerHTML='';if(state==='bet'){if(chips<=0){chips=100;localStorage.setItem('bj:chips',100)}
      [10,25,50].forEach(v=>ctl.append(G.h('button',{class:'btn',onclick:()=>deal(Math.min(v,chips))},'Bet '+v)))}
    else if(state==='play'){ctl.append(G.h('button',{class:'btn',onclick:hit},'Hit'),G.h('button',{class:'btn alt',onclick:stand},'Stand'));if(pl.length===2&&chips>=bet*2)ctl.append(G.h('button',{class:'btn alt',onclick:()=>{bet*=2;hit();if(state==='play')stand()}},'Double'))}
    else ctl.append(G.h('button',{class:'btn',onclick:()=>{state='bet';dl=[];pl=[];say('Place your bet');draw()}},'Next hand'))};
  function deal(b){bet=b;deck=[];for(const s of '♠♥♦♣')for(let r=1;r<=13;r++)deck.push({r,s});G.shuffle(deck);pl=[deck.pop(),deck.pop()];dl=[deck.pop(),deck.pop()];state='play';say('Your move');
    if(val(pl)===21){stand()}draw()}
  function hit(){pl.push(deck.pop());if(val(pl)>21){end('Bust! You lose',-bet)}else draw()}
  function stand(){while(val(dl)<17)dl.push(deck.pop());const p=val(pl),d=val(dl);
    if(p===21&&pl.length===2&&d!==21)end('Blackjack! 🎉',Math.floor(bet*1.5));else if(d>21||p>d)end('You win! 🎉',bet);else if(p<d)end('Dealer wins',-bet);else end('Push',0)}
  function end(m,d){state='end';chips+=d;localStorage.setItem('bj:chips',chips);say(m);draw()}
  dl=[];pl=[];say('Place your bet');draw();
}});
