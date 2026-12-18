G.tr({'Hangman':'Akasztófa','Guess the word':'Találd ki a szót','You got it! 🎉':'Kitaláltad! 🎉','It was {0}':'A szó: {0}','Mistakes left: {0}':'Hátralévő hibák: {0}'});
G.register({id:'hang',name:'Hangman',icon:'🔤',mp:false,desc:'Guess the word before running out of guesses',start(root,savedState){
  const HUW='REPÜLŐGÉP PILÓTA KIFUTÓ VIHARFELHŐ POGGYÁSZ ÚTLEVÉL KABIN ABLAK UTAZÁS HORIZONT FELHŐ MAGASSÁG JEGY GALAXIS REJTVÉNY KLAVIATÚRA HEGYVIDÉK ELEFÁNT CSOKOLÁDÉ KALAND BICIKLI DELFIN FÉNYTORONY PIRAMIS KINCS VULKÁN SZIVÁRVÁNY TÜNDÉR KIRÁLYLÁNY CSILLAGÁSZ NAPRAFORGÓ PILLANGÓ SZÉLMALOM MEDVEBOCS KÖNYVTÁR TÖRTÉNET KAPITÁNY ZÁPOR VARÁZSLAT FAGYLALT'.split(' ');
  const W0='AIRPLANE PILOT RUNWAY TURBULENCE LUGGAGE PASSPORT CABIN WINDOW JOURNEY HORIZON CLOUD ALTITUDE TICKET GALAXY PUZZLE KEYBOARD MOUNTAIN ELEPHANT CHOCOLATE ADVENTURE BICYCLE DOLPHIN LIGHTHOUSE PYRAMID TREASURE VOLCANO RAINBOW'.split(' '),W=G.lang==='hu'?HUW:W0;
  const w=W.includes(savedState?.w)?savedState.w:W[G.rand(W.length)],g=new Set(w===savedState?.w?savedState.g:[]),say=G.status(root);let wrong=w===savedState?.w?savedState.wrong:0;const ART=['😀','😐','😟','😨','😰','😵','💀'];
  const face=G.h('div',{style:'font-size:4rem'}),word=G.h('div',{style:'font-size:2rem;letter-spacing:.2em;margin:10px;font-family:monospace'}),kb=G.h('div',{class:'row',style:'max-width:380px'});root.append(face,word,kb);
  const paint=()=>{face.textContent=ART[wrong];word.textContent=[...w].map(c=>g.has(c)?c:'_').join(' ');
    if([...w].every(c=>g.has(c))){say(G.t('You got it! 🎉'));lock()}else if(wrong>=6){say(G.t('It was {0}',w));word.textContent=[...w].join(' ');lock()}else say(G.t('Mistakes left: {0}',6-wrong))};
  const lock=()=>kb.querySelectorAll('button').forEach(b=>b.disabled=true);
  for(const c of G.lang==='hu'?'AÁBCDEÉFGHIÍJKLMNOÓÖŐPQRSTUÚÜŰVWXYZ':'ABCDEFGHIJKLMNOPQRSTUVWXYZ'){
    const b=G.h('button',{class:'btn alt',style:'width:44px;padding:10px 0',onclick:e=>{e.target.disabled=true;g.add(c);if(!w.includes(c))wrong++;paint()}},c);
    b.disabled=g.has(c);kb.append(b);
  }
  paint();
  G.autoSave('hang',()=>({w,g,wrong}));
}});
