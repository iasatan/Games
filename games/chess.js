G.tr({'Chess':'Sakk','Full chess vs computer':'Teljes sakk a gép ellen','Level: {0}':'Szint: {0}','Easy':'Könnyű','Normal':'Normál','New game':'Új játék','Checkmate — CPU wins':'Sakk-matt — a gép nyert','Checkmate — you win! 🎉':'Sakk-matt — nyertél! 🎉','Stalemate — draw':'Pat — döntetlen','Draw (50-move rule)':'Döntetlen (50 lépés szabály)','Draw (insufficient material)':'Döntetlen (kevés anyag)','Draw (repetition)':'Döntetlen (háromszori ismétlés)','Check! Your move':'Sakk! Te jössz','Your move (white)':'Te jössz (világos)','Promote to:':'Átváltozás:','CPU thinking…':'A gép gondolkodik…'});
G.register({id:'chess',name:'Chess',icon:'♟️',mp:true,desc:'The ultimate strategy game',start(root){
//ENGINE-START
const VAL=[0,100,320,330,500,900,0];
const PST=[null,
[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]];
const KEND=[-50,-30,-30,-30,-30,-30,-30,-50,-30,-20,-10,-10,-10,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50];
const KN=[],KG=[],RAYS=[];
const DIRS=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
for(let s=0;s<64;s++){const r=s>>3,f=s&7;KN[s]=[];KG[s]=[];RAYS[s]=[];
  for(const[a,b]of[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]){const y=r+a,x=f+b;if(y>=0&&y<8&&x>=0&&x<8)KN[s].push(y*8+x)}
  DIRS.forEach(([a,b],i)=>{const ray=[];let y=r+a,x=f+b;while(y>=0&&y<8&&x>=0&&x<8){ray.push(y*8+x);y+=a;x+=b}RAYS[s].push(ray);if(ray.length)KG[s].push(ray[0])})}
const MASK=new Array(64).fill(15);MASK[60]=12;MASK[63]=14;MASK[56]=13;MASK[4]=3;MASK[7]=11;MASK[0]=7;
function Engine(){
  const E={};let B,side,castle,ep,half,ksq,stack,hist;
  E.reset=()=>{B=new Int8Array(64);const back=[4,2,3,5,6,3,2,4];
    for(let f=0;f<8;f++){B[f]=-back[f];B[8+f]=-1;B[48+f]=1;B[56+f]=back[f]}
    side=1;castle=15;ep=-1;half=0;ksq=[60,4];stack=[];hist=[E.key()]};
  E.key=()=>B.join('')+side+castle+ep;
  E.get=()=>({B,side,castle,ep,half});
  E.setPos=(arr,sd,c,e)=>{B=Int8Array.from(arr);side=sd;castle=c;ep=e;half=0;ksq=[B.indexOf(6),B.indexOf(-6)];stack=[];hist=[E.key()]};
  E.attacked=(sq,by)=>{ // by: 1 white, -1 black
    const r=sq>>3,f=sq&7,pr=r+(by===1?1:-1);
    if(pr>=0&&pr<8){if(f>0&&B[pr*8+f-1]===by)return true;if(f<7&&B[pr*8+f+1]===by)return true}
    for(const t of KN[sq])if(B[t]===2*by)return true;
    for(const t of KG[sq])if(B[t]===6*by)return true;
    for(let d=0;d<8;d++){const ray=RAYS[sq][d],a=d<4?4:3;
      for(let i=0;i<ray.length;i++){const p=B[ray[i]];if(!p)continue;if(p===by*a||p===by*5)return true;break}}
    return false};
  E.inCheck=()=>E.attacked(ksq[side===1?0:1],-side);
  E.gen=caps=>{const m=[];
    for(let s=0;s<64;s++){const v=B[s]*side;if(v<=0)continue;
      if(v===1){const dr=side===1?-8:8,r=s>>3,f=s&7,pr=side===1?0:7,sr=side===1?6:1,t=s+dr;
        const add=(to,fl)=>{if((to>>3)===pr)for(let p=5;p>=2;p--)m.push(s|to<<6|p<<12);else m.push(s|to<<6|fl<<15)};
        if(!B[t]){if(!caps||(t>>3)===pr){add(t,0)}if(!caps&&r===sr&&!B[t+dr])m.push(s|(t+dr)<<6|3<<15)}
        for(const df of[-1,1]){const x=f+df;if(x<0||x>7)continue;const to=t+df;
          if(B[to]*side<0)add(to,0);else if(to===ep)m.push(s|to<<6|1<<15)}
      }else if(v===2||v===6){for(const t of(v===2?KN:KG)[s])if(B[t]*side<=0&&(!caps||B[t]))m.push(s|t<<6)}
      else{for(let d=v===3?4:0;d<(v===4?4:8);d++){for(const t of RAYS[s][d]){const o=B[t];if(o*side>0)break;if(!caps||o)m.push(s|t<<6);if(o)break}}}
    }
    if(!caps){const h=side===1?60:4,en=-side;
      if(B[h]===6*side&&!E.attacked(h,en)){
        if(castle&(side===1?1:4)&&!B[h+1]&&!B[h+2]&&B[h+3]===4*side&&!E.attacked(h+1,en)&&!E.attacked(h+2,en))m.push(h|(h+2)<<6|2<<15);
        if(castle&(side===1?2:8)&&!B[h-1]&&!B[h-2]&&!B[h-3]&&B[h-4]===4*side&&!E.attacked(h-1,en)&&!E.attacked(h-2,en))m.push(h|(h-2)<<6|2<<15)}}
    return m};
  E.make=m=>{const from=m&63,to=m>>6&63,pr=m>>12&7,fl=m>>15,p=B[from];let cap=B[to],csq=to;
    stack.push([from,to,cap,p,castle,ep,half,fl,csq]);
    if(fl===1){csq=to+(side===1?8:-8);cap=B[csq];B[csq]=0;stack[stack.length-1][2]=cap;stack[stack.length-1][8]=csq}
    B[to]=pr?side*pr:p;B[from]=0;
    if(fl===2){if(to===62){B[61]=B[63];B[63]=0}else if(to===58){B[59]=B[56];B[56]=0}else if(to===6){B[5]=B[7];B[7]=0}else{B[3]=B[0];B[0]=0}}
    if(p===6*side)ksq[side===1?0:1]=to;
    ep=fl===3?(from+to)>>1:-1;castle&=MASK[from]&MASK[to];half=(Math.abs(p)===1||cap)?0:half+1;side=-side};
  E.unmake=()=>{const[from,to,cap,p,c,e,h,fl,csq]=stack.pop();side=-side;castle=c;ep=e;half=h;
    B[from]=p;B[to]=0;if(fl===1)B[csq]=cap;else B[to]=cap;
    if(fl===2){if(to===62){B[63]=B[61];B[61]=0}else if(to===58){B[56]=B[59];B[59]=0}else if(to===6){B[7]=B[5];B[5]=0}else{B[0]=B[3];B[3]=0}}
    if(p===6*side)ksq[side===1?0:1]=from};
  E.legal=()=>{const out=[];for(const m of E.gen(false)){E.make(m);const bad=E.attacked(ksq[side===1?1:0],side);E.unmake();if(!bad)out.push(m)}return out};
  E.perft=d=>{if(!d)return 1;let n=0;for(const m of E.gen(false)){E.make(m);if(!E.attacked(ksq[side===1?1:0],side))n+=E.perft(d-1);E.unmake()}return n};
  E.evalPos=()=>{let s=0,mat=0;
    for(let i=0;i<64;i++){const p=B[i];if(!p)continue;const t=Math.abs(p);if(t>1&&t<6)mat+=VAL[t];}
    for(let i=0;i<64;i++){const p=B[i];if(!p)continue;const t=Math.abs(p),w=p>0,idx=w?i:i^56;
      const pst=t===6&&mat<1800?KEND[idx]:PST[t][idx];s+=(w?1:-1)*(VAL[t]+pst)}
    return side===1?s:-s};
  const MATE=100000;let nodes,stop,deadline;
  const order=(ms,first)=>{const sc=ms.map(m=>{if(m===first)return 1e6;const to=m>>6&63,v=Math.abs(B[to]),a=Math.abs(B[m&63]);let s=0;
    if(v)s=10*VAL[v]-VAL[a]+1000;else if(m>>15===1)s=1000;if(m>>12&7)s+=VAL[m>>12&7];return s});
    const idx=ms.map((_,i)=>i).sort((a,b)=>sc[b]-sc[a]);return idx.map(i=>ms[i])};
  const q=(al,be,qd)=>{if(++nodes%2048===0&&performance.now()>deadline)stop=true;if(stop)return 0;
    const st=E.evalPos();if(qd>=6)return st;if(st>=be)return st;if(st>al)al=st;
    for(const m of order(E.gen(true))){E.make(m);if(E.attacked(ksq[side===1?1:0],side)){E.unmake();continue}
      const v=-q(-be,-al,qd+1);E.unmake();if(stop)return 0;if(v>=be)return v;if(v>al)al=v}
    return al};
  const ab=(d,al,be,ply)=>{if(++nodes%2048===0&&performance.now()>deadline)stop=true;if(stop)return 0;
    if(half>=100)return 0;
    const chk=E.inCheck();if(chk)d++;if(d<=0)return q(al,be,0);
    let any=false;
    for(const m of order(E.gen(false))){E.make(m);if(E.attacked(ksq[side===1?1:0],side)){E.unmake();continue}any=true;
      const v=-ab(d-1,-be,-al,ply+1);E.unmake();if(stop)return 0;if(v>=be)return v;if(v>al)al=v}
    if(!any)return chk?-MATE+ply:0;return al};
  // returns best move int; level: 'easy' or 'normal'
  E.search=(level,ms)=>{const legal=E.legal();if(!legal.length)return 0;
    const easy=level==='easy',maxD=easy?1:5;nodes=0;stop=false;deadline=performance.now()+(ms||700);
    let best=legal[0],first=legal[0];
    for(let d=1;d<=maxD;d++){let bm=0,bv=-Infinity,al=-Infinity;
      for(const m of order(legal,first)){E.make(m);let v=-ab(d-1,-Infinity,-al,1);E.unmake();if(stop)break;
        if(easy)v+=Math.random()*120;if(v>bv){bv=v;bm=m}if(v>al)al=v}
      if(stop)break;best=first=bm;if(Math.abs(bv)>MATE/2)break}
    return best};
  E.reset();return E};
//ENGINE-END
const eng=Engine(),SYM=['','\u265F','\u265E','\u265D','\u265C','\u265B','\u265A'];
const say=G.status(root);let level='normal',sel=-1,targets=[],last=null,over=false,busy=false,token=0,pend=null,legal=[];
const s=Math.floor(Math.min(440,innerWidth-24)/8);
const boardEl=G.h('div',{style:`display:grid;grid-template-columns:repeat(8,${s}px);border:2px solid #334155;border-radius:4px;overflow:hidden;touch-action:manipulation`});
const cells=[];for(let i=0;i<64;i++){const c=G.h('button',{style:`width:${s}px;height:${s}px;border:0;padding:0;margin:0;font-size:${s*.78}px;line-height:1;display:flex;align-items:center;justify-content:center`,onclick:()=>tap(i)});cells.push(c);boardEl.append(c)}
const promoEl=G.h('div',{class:'row',style:'min-height:56px'});
const lvl=G.h('button',{class:'btn alt',onclick:()=>{level=level==='easy'?'normal':'easy';lvl.textContent=G.t('Level: {0}',G.t(level==='easy'?'Easy':'Normal'))}},G.t('Level: {0}',G.t('Normal')));
const ng=G.h('button',{class:'btn',onclick:()=>newGame()},G.t('New game'));
root.append(boardEl,promoEl,G.h('div',{class:'row'},lvl,ng));
function render(){const {B}=eng.get(),chk=eng.inCheck(),k=eng.get().side;
  cells.forEach((c,i)=>{const r=i>>3,f=i&7,p=B[i];let bg=(r+f)%2?'#b58863':'#f0d9b5';
    if(last&&(i===last[0]||i===last[1]))bg=(r+f)%2?'#d4b13a':'#f6e266';
    if(i===sel)bg='#7dd3fc';
    if(chk&&p===6*k)bg='#f87171';
    let img='';const t=targets.includes(i);
    if(t)img=p?'radial-gradient(circle,transparent 55%,#0ea5e9aa 58%,#0ea5e9aa 72%,transparent 75%)':'radial-gradient(circle,#0ea5e9bb 0,#0ea5e9bb 22%,transparent 25%)';
    c.style.backgroundColor=bg;c.style.backgroundImage=img;
    c.textContent=p?SYM[Math.abs(p)]+'\uFE0E':'';
    c.style.color=p>0?'#fff':'#111';
    c.style.textShadow=p>0?'0 0 2px #000,0 0 2px #000,0 0 1px #000,0 0 3px #000':'0 0 1px #fff4'})}
function endCheck(){legal=eng.legal();const g=eng.get();let msg=null;
  if(!legal.length)msg=eng.inCheck()?(g.side===1?G.t('Checkmate — CPU wins'):G.t('Checkmate — you win! 🎉')):G.t('Stalemate — draw');
  else if(g.half>=100)msg=G.t('Draw (50-move rule)');
  else if(insufficient())msg=G.t('Draw (insufficient material)');
  else{const k=eng.key();if(hist().filter(x=>x===k).length>=3)msg=G.t('Draw (repetition)')}
  if(msg){over=true;say(msg);G.vibe(30);return true}
  say(g.side===1?(eng.inCheck()?G.t('Check! Your move'):G.t('Your move (white)')):'');return false}
const keys=[];const hist=()=>keys;
function insufficient(){const {B}=eng.get();let n=0,minor=0;for(const p of B){const t=Math.abs(p);if(!t||t===6)continue;if(t===1||t===4||t===5)return false;minor++;n++}return minor<=1}
function apply(m){eng.make(m);last=[m&63,m>>6&63];keys.push(eng.key());sel=-1;targets=[];render();G.beep(420,.06)}
function tap(i){if(over||busy||eng.get().side!==1||pend)return;const {B}=eng.get();
  if(sel>=0){const ms=legal.filter(m=>(m&63)===sel&&(m>>6&63)===i);
    if(ms.length>1){pend=ms;sel=-1;targets=[];render();showPromo(ms);return}
    if(ms.length===1){apply(ms[0]);after();return}}
  if(B[i]>0){const ms=legal.filter(m=>(m&63)===i);if(ms.length&&sel!==i){sel=i;targets=ms.map(m=>m>>6&63)}else{sel=-1;targets=[]}}
  else{sel=-1;targets=[]}
  render()}
function showPromo(ms){say(G.t('Promote to:'));promoEl.textContent='';
  for(const m of ms)promoEl.append(G.h('button',{class:'btn alt',style:'font-size:2rem;width:64px;height:56px;padding:0',onclick:()=>{promoEl.textContent='';pend=null;apply(m);after()}},SYM[m>>12&7]+'\uFE0E'))}
async function after(){if(endCheck())return;busy=true;const my=token;say(G.t('CPU thinking…'));await G.sleep(40);if(my!==token)return;
  const t0=performance.now(),m=eng.search(level,700);const dt=performance.now()-t0;if(dt<350)await G.sleep(350-dt);if(my!==token)return;
  apply(m);busy=false;endCheck()}
function newGame(){token++;eng.reset();keys.length=0;keys.push(eng.key());sel=-1;targets=[];last=null;over=false;busy=false;pend=null;promoEl.textContent='';legal=eng.legal();render();say(G.t('Your move (white)'))}
newGame();
}});
