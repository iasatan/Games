G.tr({'Whack-a-Mole':'Üsd a vakondot','30 seconds, hit them all':'30 másodperc, üsd le mindet','Score {0}   ⏱ {1}s':'Pont: {0}   ⏱ {1} mp','Time! Score {0} (best {1})':'Lejárt az idő! Pont: {0} (rekord: {1})'});
G.register({id:'whack',name:'Whack-a-Mole',icon:'🔨',mp:false,desc:'Tap quickly to hit targets',start(root){
  const say=G.status(root);let score=0,time=30,up=-1,over=false;
  const s=Math.min(90,(innerWidth-40)/3),{cells}=G.grid(root,4,3,s,(c,i)=>{c.style.borderRadius='50%';c.onpointerdown=e=>{e.preventDefault();if(i===up&&!over){score++;up=-1;G.vibe();paint()}}});
  const paint=()=>{cells.forEach((c,i)=>c.textContent=i===up?'🐹':'');say(G.t('Score {0}   ⏱ {1}s',score,time))};
  G.every(()=>{if(over)return;time-=.5;if(time<=0){over=true;up=-1;paint();say(G.t('Time! Score {0} (best {1})',score,G.best('whack',score)));return}up=G.rand(12);paint()},500);
  paint();
}});
