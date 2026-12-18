G.tr({'Word Search':'Szókereső','Find the hidden words':'Találd meg a rejtett szavakat','⏱ {0} • Best {1}':'⏱ {0} • Rekord {1}','Found {0} of {1}':'Megtalálva: {0}/{1}','All found in {0}! 🎉':'Mind meglett: {0}! 🎉',' New best!':' Új rekord!'});
G.register({id:'wordsearch',name:'Word Search',icon:'🔍',mp:false,desc:'Find hidden words in the grid',start(root){
  const WORDS='APPLE BEACH BREAD BRIDGE CABIN CAMERA CANDLE CARPET CASTLE CHEESE CIRCLE CLOUD COFFEE COOKIE DESERT DINNER DOCTOR DRAGON EAGLE ENGINE FAMILY FARMER FEATHER FOREST GARDEN GUITAR HAMMER HELMET HONEY ISLAND JACKET JUNGLE KETTLE KITTEN LADDER LEMON LIBRARY MARKET MIRROR MONKEY MOUNTAIN NAPKIN OCEAN ORANGE PENCIL PIANO PILLOW PLANET POCKET PUZZLE RABBIT RIVER ROCKET SAILOR SALAD SHADOW SILVER SPIDER SUMMER TEAPOT TICKET TIGER TUNNEL TURTLE UMBRELLA VALLEY VIOLIN WINDOW WINTER WIZARD ZEBRA ANCHOR ARROW BANANA BASKET BUTTER CACTUS CARROT CHERRY CLOWN COPPER CRAYON DOLPHIN DONKEY FALCON FIDDLE FLOWER GALAXY GINGER GLOVES HOCKEY INSECT JELLY KENNEL LANTERN LOBSTER MAGNET MEADOW MUFFIN NEEDLE OYSTER PARROT PEPPER PICNIC PIRATE PLANT POTATO PUDDING QUILT RAINBOW RIBBON SADDLE SCHOOL SPOON STREAM SUNSET TEACUP THUNDER TOMATO TRAVEL TROPHY VELVET VOLCANO WAFFLE WALNUT WHISTLE YOGURT ZIPPER BADGE BENCH BLOOM BRUSH CLOCK CRANE DAISY FLAME GRAPE HORSE LLAMA MANGO NIGHT PEACH ROBOT SNAKE STONE TOAST WHALE'.split(' ');
  const HUW='ABLAK ALMA ASZTAL BANÁN BARACK BARÁT BOLT BÁRÁNY CIPŐ CSIGA CSILLAG CSÓNAK CUKOR DALLAM DINNYE DOBOZ ERDŐ ESŐ FECSKE FELHŐ FOGOLY FOLYÓ FÜZET GOMBA GYERTYA GYÜMÖLCS GÓLYA HAJÓ HALÁSZ HATTYÚ HEGY HOLD HÍD ISKOLA JÁTÉK KAKAS KALAP KANÁL KAPU KENDŐ KENYÉR KERT KERÉK KUTYA KÁVÉ KÖNYV KÖRTE LEPKE LEVÉL LIGET LOVAG LÁMPA MACSKA MADÁR MALOM MEZŐ MÉHECSKE MÉZ MÓKUS NAP NYUSZI NYÁR OLAJ ORVOS PATAK PILLANGÓ PINCE PIZZA POHÁR PÁLMA RAKÉTA ROBOT RUHA RÓZSA SZIGET SZOBA SZÉL SZÍV SÁTOR TAVASZ TENGER TIGRIS TOJÁS TORONY TORTA TÁNYÉR TÉGLA TÜKÖR TÜNDÉR UDVAR VIHAR VIRÁG VONAT VÁR VÖRÖS ZENE ZSIRÁF ZÖLD ÚTVONAL ŐSZ'.split(' ');
  const N=10,say=G.status(root),DIRS=[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]];
  let grid,words,found,t0,done=false,elapsed=0;
  const info=G.h('div',{class:'info'});
  const cs=Math.min(36,Math.floor((innerWidth-32)/N));
  const board=G.h('div',{style:`display:grid;grid-template-columns:repeat(${N},${cs}px);gap:2px;touch-action:none;position:relative;margin:4px 0 8px`});
  const cells=[];
  for(let i=0;i<N*N;i++){const c=G.h('div',{style:`width:${cs}px;height:${cs}px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:${cs*.55}px;border-radius:${cs/2}px;background:#fff;box-shadow:0 1px 2px #0002`});cells.push(c);board.append(c)}
  const list=G.h('div',{class:'row',style:'max-width:380px;gap:4px'});
  root.append(info,board,list);
  const foundCells=new Map();
  const COLS=['#bae6fd','#fbcfe8','#bbf7d0','#fde68a','#ddd6fe','#fed7aa','#a5f3fc','#fecaca'];
  function gen(){
    for(;;){
      grid=Array(N*N).fill('');words=[];
      const pool=G.shuffle((G.lang==='hu'?HUW:WORDS).slice());
      for(const w of pool){
        if(words.length>=8)break;
        for(let a=0;a<60;a++){
          const [dy,dx]=DIRS[G.rand(8)],y=G.rand(N),x=G.rand(N),ey=y+dy*(w.length-1),ex=x+dx*(w.length-1);
          if(ey<0||ey>=N||ex<0||ex>=N)continue;
          let ok=true;for(let k=0;k<w.length;k++){const v=grid[(y+dy*k)*N+x+dx*k];if(v&&v!==w[k]){ok=false;break}}
          if(!ok)continue;
          for(let k=0;k<w.length;k++)grid[(y+dy*k)*N+x+dx*k]=w[k];
          words.push(w);break;
        }
      }
      if(words.length===8)break;
    }
    const L=G.lang==='hu'?'AÁBCDEÉFGHIÍJKLMNOÓÖŐPRSTUÚÜŰVZ':'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for(let i=0;i<N*N;i++)if(!grid[i])grid[i]=L[G.rand(L.length)];
  }
  gen();found=new Set();
  cells.forEach((c,i)=>c.textContent=grid[i]);
  const chips={};
  for(const w of words.slice().sort())chips[w]=list.appendChild(G.h('span',{style:'padding:4px 8px;border-radius:8px;background:#fff;font-weight:700;font-size:.85rem;box-shadow:0 1px 2px #0002'},w));
  const best=()=>G.best('wordsearch');
  t0=Date.now();
  const fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  const tick=()=>{if(done)return;elapsed=Math.floor((Date.now()-t0)/1000);info.textContent=G.t('⏱ {0} • Best {1}',fmt(elapsed),best()!=null?fmt(best()):'–');};
  tick();G.every(tick,500);
  say(G.t('Found {0} of {1}',0,words.length));
  let start=null,sel=[];
  const at=e=>{const b=board.getBoundingClientRect(),x=Math.floor((e.clientX-b.left)/(b.width/N)),y=Math.floor((e.clientY-b.top)/(b.height/N));return [Math.max(0,Math.min(N-1,y)),Math.max(0,Math.min(N-1,x))]};
  const line=(a,b)=>{
    const dy=b[0]-a[0],dx=b[1]-a[1];if(!dy&&!dx)return [a];
    const ang=Math.round(Math.atan2(dy,dx)/(Math.PI/4)),sy=Math.round(Math.sin(ang*Math.PI/4)),sx=Math.round(Math.cos(ang*Math.PI/4));
    const len=Math.max(Math.abs(dy),Math.abs(dx)),out=[];
    for(let k=0;k<=len;k++){const y=a[0]+sy*k,x=a[1]+sx*k;if(y<0||y>=N||x<0||x>=N)break;out.push([y,x])}
    return out;
  };
  const paint=()=>{
    cells.forEach((c,i)=>{const f=foundCells.get(i);c.style.background=f!=null?COLS[f%8]:'#fff';c.style.color='#0f172a';c.style.transform=''});
    for(const [y,x] of sel){const c=cells[y*N+x];c.style.background='#0ea5e9';c.style.color='#fff'}
  };
  board.addEventListener('pointerdown',e=>{if(done)return;e.preventDefault();board.setPointerCapture(e.pointerId);start=at(e);sel=[start];paint()});
  board.addEventListener('pointermove',e=>{if(!start)return;sel=line(start,at(e));paint()});
  const end=e=>{
    if(!start)return;start=null;
    const s=sel.map(([y,x])=>grid[y*N+x]).join(''),r=[...s].reverse().join('');
    const w=words.find(w=>!found.has(w)&&(w===s||w===r));
    if(w){
      found.add(w);const idx=words.indexOf(w);
      sel.forEach(([y,x])=>foundCells.set(y*N+x,idx));
      chips[w].style.textDecoration='line-through';chips[w].style.opacity='.45';chips[w].style.background=COLS[idx%8];
      G.vibe(15);G.beep(600,.1);
      if(found.size===words.length){done=true;const nb=G.best('wordsearch',elapsed,true);say(G.t('All found in {0}! 🎉',fmt(elapsed))+(nb===elapsed?G.t(' New best!'):''));G.beep(880,.3)}
      else say(G.t('Found {0} of {1}',found.size,words.length));
    }
    sel=[];paint();
  };
  board.addEventListener('pointerup',end);
  board.addEventListener('pointercancel',end);
  board.addEventListener('contextmenu',e=>e.preventDefault());
}});
