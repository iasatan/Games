G.register({id:'hang',name:'Hangman',icon:'🔤',mp:false,desc:'Guess the word',start(root){
  const W='AIRPLANE PILOT RUNWAY TURBULENCE LUGGAGE PASSPORT CABIN WINDOW JOURNEY HORIZON CLOUD ALTITUDE TICKET GALAXY PUZZLE KEYBOARD MOUNTAIN ELEPHANT CHOCOLATE ADVENTURE BICYCLE DOLPHIN LIGHTHOUSE PYRAMID TREASURE VOLCANO RAINBOW'.split(' ');
  const w=W[G.rand(W.length)],say=G.status(root),g=new Set();let wrong=0;const ART=['😀','😐','😟','😨','😰','😵','💀'];
  const face=G.h('div',{style:'font-size:4rem'}),word=G.h('div',{style:'font-size:2rem;letter-spacing:.2em;margin:10px;font-family:monospace'}),kb=G.h('div',{class:'row',style:'max-width:380px'});root.append(face,word,kb);
  const paint=()=>{face.textContent=ART[wrong];word.textContent=[...w].map(c=>g.has(c)?c:'_').join(' ');
    if([...w].every(c=>g.has(c))){say('You got it! 🎉');lock()}else if(wrong>=6){say('It was '+w);word.textContent=[...w].join(' ');lock()}else say(`Mistakes left: ${6-wrong}`)};
  const lock=()=>kb.querySelectorAll('button').forEach(b=>b.disabled=true);
  for(const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')kb.append(G.h('button',{class:'btn alt',style:'width:44px;padding:10px 0',onclick:e=>{e.target.disabled=true;g.add(c);if(!w.includes(c))wrong++;paint()}},c));
  paint();
}});
