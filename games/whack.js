G.register({id:'whack',name:'Whack-a-Mole',icon:'🔨',mp:false,desc:'30 seconds, hit them all',start(root){
  const say=G.status(root);let score=0,time=30,up=-1,over=false;
  const s=Math.min(90,(innerWidth-40)/3),{cells}=G.grid(root,4,3,s,(c,i)=>{c.style.borderRadius='50%';c.onpointerdown=e=>{e.preventDefault();if(i===up&&!over){score++;up=-1;G.vibe();paint()}}});
  const paint=()=>{cells.forEach((c,i)=>c.textContent=i===up?'🐹':'');say(`Score ${score}   ⏱ ${time}s`)};
  G.every(()=>{if(over)return;time-=.5;if(time<=0){over=true;up=-1;paint();say(`Time! Score ${score} (best ${G.best('whack',score)})`);return}up=G.rand(12);paint()},500);
  paint();
}});
