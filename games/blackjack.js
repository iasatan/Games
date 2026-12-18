G.tr({'Blackjack':'Blackjack','Beat the dealer to 21':'Verd meg az osztót 21-ig','Dealer':'Osztó','You':'Te','Chips: {0}':'Zseton: {0}','Chips: {0}  Bet: {1}':'Zseton: {0}  Tét: {1}','Bet {0}':'Tét {0}','Hit':'Lap','Stand':'Megállok','Double':'Dupla','Next hand':'Következő kéz','Place your bet':'Tedd meg a tétet','Your move':'Te jössz','Bust! You lose':'Besokalltál! Vesztettél','Blackjack! 🎉':'Blackjack! 🎉','You win! 🎉':'Nyertél! 🎉','Dealer wins':'Az osztó nyer','Push':'Döntetlen'});
G.register({id:'bj',name:'Blackjack',icon:'🃏',mp:true,desc:'Beat the dealer - classic card game',start(root){
  const say=G.status(root);let chips=+(localStorage.getItem('bj:chips')||100),deck,pl,dl,state='bet',bet=10;
  const info=G.h('div',{class:'info',style:'font-size:1.1rem'}),dh=G.h('div',{style:'font-size:2rem;min-height:3rem'}),ph=G.h('div',{style:'font-size:2rem;min-height:3rem'}),ctl=G.h('div',{class:'row'});
  root.append(info,G.h('div',{class:'info'},G.t('Dealer')),dh,G.h('div',{class:'info'},G.t('You')),ph,ctl);
  const val=h=>{let t=0,a=0;for(const c of h){t+=c.r>10?10:c.r===1?(a++,11):c.r}while(t>21&&a--)t-=10;return t};
  const nm=c=>('A,2,3,4,5,6,7,8,9,10,J,Q,K'.split(',')[c.r-1])+c.s;
  const show=(h,hide)=>h.map((c,i)=>hide&&i?'🂠':nm(c)).join(' ');
  const draw=()=>{const hide=state==='play';dh.textContent=show(dl,hide)+(hide?'':'  ('+val(dl)+')');ph.textContent=show(pl)+'  ('+val(pl)+')';info.textContent=state==='bet'?G.t('Chips: {0}',chips):G.t('Chips: {0}  Bet: {1}',chips,bet);
    ctl.innerHTML='';if(state==='bet'){if(chips<=0){chips=100;localStorage.setItem('bj:chips',100)}
      [10,25,50].forEach(v=>ctl.append(G.h('button',{class:'btn',onclick:()=>deal(Math.min(v,chips))},G.t('Bet {0}',v))))}
    else if(state==='play'){ctl.append(G.h('button',{class:'btn',onclick:hit},G.t('Hit')),G.h('button',{class:'btn alt',onclick:stand},G.t('Stand')));if(pl.length===2&&chips>=bet*2)ctl.append(G.h('button',{class:'btn alt',onclick:()=>{bet*=2;hit();if(state==='play')stand()}},G.t('Double')))}
    else ctl.append(G.h('button',{class:'btn',onclick:()=>{state='bet';dl=[];pl=[];say(G.t('Place your bet'));draw()}},G.t('Next hand')))};
  function deal(b){bet=b;deck=[];for(const s of '♠♥♦♣')for(let r=1;r<=13;r++)deck.push({r,s});G.shuffle(deck);pl=[deck.pop(),deck.pop()];dl=[deck.pop(),deck.pop()];state='play';say(G.t('Your move'));
    if(val(pl)===21){stand()}draw()}
  function hit(){pl.push(deck.pop());if(val(pl)>21){end(G.t('Bust! You lose'),-bet)}else draw()}
  function stand(){while(val(dl)<17)dl.push(deck.pop());const p=val(pl),d=val(dl);
    if(p===21&&pl.length===2&&d!==21)end(G.t('Blackjack! 🎉'),Math.floor(bet*1.5));else if(d>21||p>d)end(G.t('You win! 🎉'),bet);else if(p<d)end(G.t('Dealer wins'),-bet);else end(G.t('Push'),0)}
  function end(m,d){state='end';chips+=d;localStorage.setItem('bj:chips',chips);say(m);draw()}
  dl=[];pl=[];say(G.t('Place your bet'));draw();
}});
