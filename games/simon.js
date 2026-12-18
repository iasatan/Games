G.tr({'Repeat the pattern':'Ismételd meg a sorrendet','Watch…':'Figyelj…','Your turn':'Te jössz','Wrong! Score {0} (best {1})':'Hibás! Pont: {0} (rekord: {1})','Nice!':'Szép!'});
G.register({id:'simon',name:'Simon',icon:'🎵',mp:false,desc:'Repeat the pattern correctly',start(root,savedState){
  const say=G.status(root),CL=['#ef4444','#facc15','#22c55e','#3b82f6'],F=[330,415,262,520];let gameState=savedState||{seq:[],pos:0,busy:true,over:false};let seq=gameState.seq,pos=gameState.pos,busy=gameState.busy,over=gameState.over;
  const s=Math.min(140,(innerWidth-40)/2),{cells}=G.grid(root,2,2,s,(c,i)=>{c.style.background=CL[i];c.style.opacity='.45';c.style.borderRadius='20px';c.onpointerdown=e=>{e.preventDefault();tap(i)}});
  const flash=async i=>{cells[i].style.opacity='1';G.beep(F[i],.25);await G.sleep(300);cells[i].style.opacity='.45';await G.sleep(120)};
  async function round(){busy=true;pos=0;seq.push(G.rand(4));say(G.t('Watch…'));await G.sleep(600);for(const i of seq)await flash(i);busy=false;say(G.t('Your turn'))}
  async function tap(i){if(busy||over)return;flash(i);if(seq[pos]!==i){over=true;say(G.t('Wrong! Score {0} (best {1})',seq.length-1,G.best('simon',seq.length-1)));G.vibe(80);return}
    if(++pos===seq.length){busy=true;say(G.t('Nice!'));await G.sleep(700);round()}}
  round();
G.autoSave('simon',()=>({seq:gameState.seq,pos:gameState.pos,busy:gameState.busy,over:gameState.over}));
}});
