G.tr({'Checkers':'Dáma','American draughts vs computer':'Amerikai dáma a gép ellen','New game':'Új játék','No moves — CPU wins':'Nincs lépésed — a gép nyert','You win! 🎉':'Nyertél! 🎉','Draw':'Döntetlen','Your move — you must jump':'Te jössz — ütened kell','Your move (red)':'Te jössz (piros)','CPU thinking…':'A gép gondolkodik…'});
G.register({id:'checkers',name:'Checkers',icon:'🔴',mp:true,desc:'Jump opponent pieces to victory',start(root){
//ENGINE-START
const jumps=(B,s,king,side,path,caps,out)=>{const r=s>>3,c=s&7;let found=false;
  const drs=king?[-1,1]:[side===1?-1:1];
  for(const dr of drs)for(const dc of[-1,1]){const mr=r+dr,mc=c+dc,lr=r+2*dr,lc=c+2*dc;
    if(lr<0||lr>7||lc<0||lc>7)continue;const mid=mr*8+mc,land=lr*8+lc;
    if(B[mid]*side<0&&!caps.includes(mid)&&B[land]===0){found=true;
      const crown=!king&&lr===(side===1?0:7);
      if(crown)out.push({path:[...path,land],caps:[...caps,mid]});
      else jumps(B,land,king,side,[...path,land],[...caps,mid],out)}}
  if(!found&&path.length>1)out.push({path,caps});
  return found};
const gen=(B,side)=>{const J=[],M=[];
  for(let s=0;s<64;s++){const p=B[s];if(p*side<=0)continue;const king=Math.abs(p)===2;
    B[s]=0;jumps(B,s,king,side,[s],[],J);B[s]=p;
    if(!J.length){const r=s>>3,c=s&7;for(const dr of king?[-1,1]:[side===1?-1:1])for(const dc of[-1,1]){const y=r+dr,x=c+dc;if(y<0||y>7||x<0||x>7)continue;if(!B[y*8+x])M.push({path:[s,y*8+x],caps:[]})}}}
  return J.length?J:M};
const doMove=(B,m)=>{const a=m.path[0],z=m.path[m.path.length-1];let p=B[a];B[a]=0;for(const k of m.caps)B[k]=0;
  if(Math.abs(p)===1&&(z>>3)===(p>0?0:7))p*=2;B[z]=p};
const start=()=>{const B=new Int8Array(64);for(let s=0;s<64;s++){const r=s>>3,c=s&7;if((r+c)%2){if(r<3)B[s]=-1;else if(r>4)B[s]=1}}return B};
const evalB=B=>{let v=0;for(let s=0;s<64;s++){const p=B[s];if(!p)continue;const r=s>>3,c=s&7,a=Math.abs(p),w=p>0;
  let x=a===2?160:100;if(a===1)x+=(w?7-r:r)*4+((w?r===7:r===0)?8:0);else x+=(c>1&&c<6&&r>1&&r<6)?6:0;
  v+=w?x:-x}return v};
let nodes,stop,deadline;
const ab=(B,side,d,al,be,ply)=>{if(++nodes%1024===0&&performance.now()>deadline)stop=true;if(stop)return 0;
  const ms=gen(B,side);if(!ms.length)return -1e5+ply;if(d<=0)return side*evalB(B);
  for(const m of ms){const N=B.slice();doMove(N,m);const v=-ab(N,-side,d-1,-be,-al,ply+1);if(stop)return 0;if(v>=be)return v;if(v>al)al=v}
  return al};
const think=(B,side,ms)=>{const all=gen(B,side);if(all.length<2)return all[0];
  nodes=0;stop=false;deadline=performance.now()+(ms||800);let best=all[0],first=all[0];
  for(let d=2;d<=12;d++){let bm=null,bv=-Infinity,al=-Infinity;
    const ord=[first,...all.filter(m=>m!==first)];
    for(const m of ord){const N=B.slice();doMove(N,m);const v=-ab(N,-side,d-1,-Infinity,-al,1)+Math.random()*2;if(stop)break;if(v>bv){bv=v;bm=m}if(v>al)al=v}
    if(stop)break;best=first=bm;if(d>=6&&Math.abs(bv)>5e4)break;if(d>=6&&performance.now()>deadline-250)break}
  return best};
//ENGINE-END
const say=G.status(root);let B,turn,over,busy,token=0,path,cand,quiet;
const s=Math.floor(Math.min(440,innerWidth-24)/8);
const boardEl=G.h('div',{style:`display:grid;grid-template-columns:repeat(8,${s}px);border:2px solid #334155;border-radius:4px;overflow:hidden;touch-action:manipulation`});
const cells=[];for(let i=0;i<64;i++){const c=G.h('button',{style:`width:${s}px;height:${s}px;border:0;padding:0;margin:0;font-size:${s*.55}px;line-height:1;display:flex;align-items:center;justify-content:center`,onclick:()=>tap(i)});cells.push(c);boardEl.append(c)}
const ng=G.h('button',{class:'btn',onclick:()=>newGame()},G.t('New game'));
root.append(boardEl,G.h('div',{class:'row'},ng));
let lastMove=null,legal=[];
function view(){const V=B.slice();if(path.length>1){const p=V[path[0]];V[path[0]]=0;V[path[path.length-1]]=p;
  for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i];V[(((a>>3)+(b>>3))>>1)*8+(((a&7)+(b&7))>>1)]=0}}return V}
function render(){const V=view(),dest=new Set(),movable=new Set();
  if(turn===1&&!over&&!busy){if(path.length)cand.forEach(m=>dest.add(m.path[path.length]));else legal.forEach(m=>movable.add(m.path[0]))}
  cells.forEach((c,i)=>{const r=i>>3,f=i&7,dark=(r+f)%2===1,p=V[i];
    let bg=dark?'#8b5a3c':'#f0d9b5';if(dark&&lastMove&&lastMove.includes(i))bg='#a8743f';if(dark&&path.length&&i===path[path.length-1])bg='#0284c7';
    c.style.backgroundColor=bg;c.style.backgroundImage=dest.has(i)?'radial-gradient(circle,#4ade80 0,#4ade80 24%,transparent 27%)':'';
    c.textContent='';c.style.boxShadow='';
    if(p){const d=G.h('div',{style:`width:${s*.78}px;height:${s*.78}px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:${s*.5}px;color:#facc15;background:${p>0?'#ef4444':'#1e293b'};box-shadow:inset 0 0 0 ${s*.06}px ${p>0?'#b91c1c':'#475569'},0 2px 3px #0006;${movable.has(i)?'outline:3px solid #4ade80;outline-offset:1px;':''}`},Math.abs(p)===2?'♚\uFE0E':'');c.append(d)}})}
function endCheck(){legal=gen(B,turn);
  if(!legal.length){over=true;say(turn===1?G.t('No moves — CPU wins'):G.t('You win! 🎉'));G.vibe(30);return true}
  if(quiet>=80){over=true;say(G.t('Draw'));return true}
  say(turn===1?(legal[0].caps.length?G.t('Your move — you must jump'):G.t('Your move (red)')):'');return false}
function finish(m){const p=B[m.path[0]];quiet=(m.caps.length||Math.abs(p)===1)?0:quiet+1;
  doMove(B,m);lastMove=[m.path[0],m.path[m.path.length-1]];path=[];cand=[];turn=-turn;G.beep(m.caps.length?300:440,.06);render()}
function tap(i){if(over||busy||turn!==1)return;
  if(path.length){const n=cand.filter(m=>m.path[path.length]===i);
    if(n.length){path.push(i);const done=n.find(m=>m.path.length===path.length);
      if(done){const m=done;path=[];finish(m);after()}else{cand=n;render()}return}
    if(path.length===1){path=[];cand=[]}else return}
  if(B[i]>0&&!path.length){const c=legal.filter(m=>m.path[0]===i);if(c.length){path=[i];cand=c}}
  render()}
async function after(){if(endCheck())return;busy=true;const my=token;say(G.t('CPU thinking…'));await G.sleep(40);if(my!==token)return;
  const t0=performance.now(),m=think(B,-1,800),dt=performance.now()-t0;if(dt<400)await G.sleep(400-dt);if(my!==token)return;
  finish(m);busy=false;endCheck();render()}
function newGame(){token++;B=start();turn=1;over=false;busy=false;path=[];cand=[];quiet=0;lastMove=null;legal=gen(B,1);render();say(G.t('Your move (red)'))}
newGame();
}});
