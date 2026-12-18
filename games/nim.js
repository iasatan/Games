G.tr({'Nim':'Nim','Take the last stick to win':'Told el az utolsó pálcikát a győzelemhez','Tap sticks in one row, then press Take. Whoever takes the last stick wins.':'Koppints pálcikákra egy sorban, majd nyomd meg a Vedd el gombot. Az nyer, aki az utolsó pálcikát elveszi.','You win! 🎉':'Nyertél! 🎉','Take':'Vedd el','CPU thinking…':'A gép gondolkodik…','CPU takes the last stick. CPU wins':'A gép elvette az utolsó pálcikát. A gép nyert','Your turn':'Te jössz'});
G.register({id:'nim',name:'Nim',icon:'🪵',mp:true,desc:'Take objects from piles - mind bending logic',start(root){
  const say=G.status(root);let heaps=[3,5,7],busy=false,over=false,sel=null;
  const box=G.h('div',{style:'display:flex;flex-direction:column;gap:12px;margin:10px'});root.append(box,G.h('p',{class:'info'},G.t('Tap sticks in one row, then press Take. Whoever takes the last stick wins.')));
  const take=G.h('button',{class:'btn',onclick:()=>{if(!sel||busy||over)return;heaps[sel.h]-=sel.n;sel=null;draw();if(!heaps.some(x=>x)){over=true;say(G.t('You win! 🎉'));return}cpu()}},G.t('Take'));root.append(take);
  function draw(){box.innerHTML='';heaps.forEach((n,h)=>{const r=G.h('div',{class:'row'});for(let i=0;i<n;i++){const on=sel&&sel.h===h&&i>=n-sel.n;r.append(G.h('button',{style:`width:26px;height:54px;margin:3px;border:0;border-radius:6px;background:${on?'#f472b6':'#a16207'}`,onclick:()=>{if(busy||over)return;sel={h,n:n-i}; draw()}}))}box.append(r)})}
  async function cpu(){busy=true;say(G.t('CPU thinking…'));await G.sleep(700);const x=heaps.reduce((a,b)=>a^b,0);let h,n;
    if(x){for(let i=0;i<heaps.length;i++){const t=heaps[i]^x;if(t<heaps[i]){h=i;n=heaps[i]-t;break}}}else{h=heaps.findIndex(v=>v>0);n=1}
    heaps[h]-=n;draw();busy=false;if(!heaps.some(v=>v)){over=true;say(G.t('CPU takes the last stick. CPU wins'));return}say(G.t('Your turn'))}
  draw();say(G.t('Your turn'));
}});
