G.tr({'Klondike':'Klondike','Classic solitaire, draw 1 or 3':'Klasszikus pasziánsz, 1 vagy 3 lap húzása','New':'Új','Undo':'Vissza','Auto':'Auto','Draw 3':'3 lap','Draw 1':'1 lap','You won in {0} moves 🎉 (best {1})':'Nyertél {0} lépésben 🎉 (legjobb: {1})','You won! 🎉':'Nyertél! 🎉','{0} moves':'{0} lépés','New game':'Új játék','Moves: {0}  •  Stock {1}':'Lépések: {0}  •  Pakli {1}','Moves: {0}  •  Stock {1}  •  tap a destination':'Lépések: {0}  •  Pakli {1}  •  koppints a célra'});
G.register({id:'klondike',name:'Klondike',icon:'🂡',mp:false,desc:'Classic solitaire - build four piles',start(root){
  const say=G.status(root);
  const BW=Math.min(innerWidth-24,520),GAP=4,W=Math.floor((BW-6*GAP)/7),H=Math.round(W*1.4),UP=Math.round(H*.32),DN=Math.round(H*.13);
  let draw3=localStorage.getItem('klondike:d3')==='1',st,hist=[],moves=0,sel=null,won=false,lastTap=null,busy=false;
  const SU='♠♥♦♣',RK=',A,2,3,4,5,6,7,8,9,10,J,Q,K'.split(',');
  const red=c=>c.s===1||c.s===2;
  const bar=G.h('div',{class:'row'}),board=G.h('div',{style:`position:relative;width:${7*W+6*GAP}px;touch-action:none;margin-top:4px`});
  const btn=(t,f,alt)=>G.h('button',{class:'btn'+(alt?' alt':''),style:'padding:9px 10px;margin:3px',onclick:f},t);
  const modeBtn=btn('',()=>{draw3=!draw3;localStorage.setItem('klondike:d3',draw3?'1':'0');newGame()},1);
  root.append(bar,board);
  bar.append(btn(G.t('New'),()=>newGame(),1),btn(G.t('Undo'),undo,1),btn(G.t('Auto'),auto,1),modeBtn);
  function newGame(){
    const d=[];for(let s=0;s<4;s++)for(let r=1;r<=13;r++)d.push({r,s,u:false});G.shuffle(d);
    st={stock:[],waste:[],found:[[],[],[],[]],tab:[[],[],[],[],[],[],[]]};
    for(let i=0;i<7;i++){for(let j=0;j<=i;j++)st.tab[i].push(d.pop());st.tab[i][i].u=true}
    st.stock=d;hist=[];moves=0;sel=null;won=false;lastTap=null;busy=false;
    modeBtn.textContent=draw3?G.t('Draw 3'):G.t('Draw 1');render();
  }
  const snap=()=>{hist.push(JSON.stringify([st,moves]));if(hist.length>300)hist.shift()};
  function undo(){if(busy||!hist.length)return;[st,moves]=JSON.parse(hist.pop());sel=null;won=false;render()}
  const pile=(t,i)=>t==='tab'?st.tab[i]:t==='waste'?st.waste:st.found[i];
  function stackOf(t,i,k){const p=pile(t,i);return t==='tab'?p.slice(k):p.slice(-1)}
  function canTab(c,i){const p=st.tab[i];if(!p.length)return c.r===13;const t=p[p.length-1];return t.u&&red(t)!==red(c)&&t.r===c.r+1}
  function canFound(cs,i){if(cs.length!==1)return false;const c=cs[0],p=st.found[i];if(!p.length)return c.r===1&&st.found.every(f=>!f.length||f[0].s!==c.s);const t=p[p.length-1];return t.s===c.s&&t.r===c.r-1}
  function can(src,dt,di){const cs=stackOf(src.t,src.i,src.k);if(!cs.length||!cs[0].u)return false;
    if(dt==='tab')return !(src.t==='tab'&&src.i===di)&&canTab(cs[0],di);
    return src.t!=='found'&&canFound(cs,di)}
  function doMove(src,dt,di){
    if(!can(src,dt,di))return false;
    snap();const p=pile(src.t,src.i),cs=src.t==='tab'?p.splice(src.k):[p.pop()];
    pile(dt,di).push(...cs);
    if(src.t==='tab'&&p.length)p[p.length-1].u=true;
    moves++;sel=null;G.vibe(5);render();return true}
  function autoOne(src){for(let f=0;f<4;f++)if(can(src,'found',f))return doMove(src,'found',f);return false}
  function srcs(){const a=[];if(st.waste.length)a.push({t:'waste',i:0,k:0});st.tab.forEach((p,i)=>{if(p.length)a.push({t:'tab',i,k:p.length-1})});return a}
  async function auto(){
    if(busy||won)return;busy=true;
    for(;;){let m=false;for(const s of srcs())if(autoOne(s)){m=true;break}if(!m||won)break;await G.sleep(70)}
    busy=false;render()}
  function stockTap(){
    snap();
    if(st.stock.length){for(let n=draw3?3:1;n>0&&st.stock.length;n--){const c=st.stock.pop();c.u=true;st.waste.push(c)}}
    else if(st.waste.length){st.stock=st.waste.reverse();st.waste=[];st.stock.forEach(c=>c.u=false)}
    else{hist.pop();return}
    moves++;sel=null;render()}
  function el(c,x,y,src,drop,extra){
    const d=G.h('div',{class:'kc',style:`position:absolute;left:${x}px;top:${y}px;width:${W}px;height:${H}px;border-radius:5px;border:1px solid #94a3b8;box-shadow:0 1px 2px #0003;font-weight:700;overflow:hidden;`+
      (c.u?`background:#fff;color:${red(c)?'#dc2626':'#0f172a'};`:'background:repeating-linear-gradient(45deg,#0284c7,#0284c7 4px,#38bdf8 4px,#38bdf8 8px);')+(extra||'')});
    if(c.u){d.append(G.h('div',{style:`font-size:${Math.round(W*.3)}px;line-height:1;padding:2px 0 0 3px;white-space:nowrap`},RK[c.r]+SU[c.s]),
      G.h('div',{style:`position:absolute;right:0;bottom:0;left:0;text-align:center;font-size:${Math.round(W*.55)}px;line-height:1;padding-bottom:3px`},SU[c.s]))}
    if(src)d.dataset.src=src;if(drop)d.dataset.drop=drop;return d}
  function slot(x,y,label,drop,stock){
    const d=G.h('div',{style:`position:absolute;left:${x}px;top:${y}px;width:${W}px;height:${H}px;border-radius:5px;border:2px dashed #cbd5e1;color:#94a3b8;display:flex;align-items:center;justify-content:center;font-size:${Math.round(W*.5)}px`},label);
    if(drop)d.dataset.drop=drop;if(stock)d.dataset.stock=1;return d}
  const X=i=>i*(W+GAP);
  const isSel=(t,i,k)=>sel&&sel.t===t&&sel.i===i&&k>=sel.k&&(t==='tab'||k===sel.k);
  const SELS='outline:3px solid #f59e0b;outline-offset:-2px;';
  function render(){
    board.innerHTML='';let maxY=H+GAP*3;
    board.append(slot(0,0,st.stock.length||!st.waste.length?'':'↻',null,1));
    if(st.stock.length){const sc=el({u:false},0,0);sc.dataset.stock=1;board.append(sc)}
    const wv=draw3?st.waste.slice(-3):st.waste.slice(-1),wo=draw3?Math.round(W*.28):0;
    wv.forEach((c,j)=>{const top=j===wv.length-1,k=st.waste.length-wv.length+j;
      board.append(el(c,X(1)+j*wo,0,top?'waste:0:0':null,null,top&&isSel('waste',0,0)?SELS:''))});
    for(let f=0;f<4;f++){
      board.append(slot(X(3+f),0,'A','found:'+f));
      const p=st.found[f];if(p.length)board.append(el(p[p.length-1],X(3+f),0,'found:'+f+':0','found:'+f,isSel('found',f,0)?SELS:''))}
    const top0=H+GAP*3;
    st.tab.forEach((p,i)=>{
      let y=top0;
      const zone=slot(X(i),top0,'', 'tab:'+i);zone.style.border=p.length?'0':'2px dashed #cbd5e1';zone.style.height='0';board.append(zone);
      p.forEach((c,k)=>{board.append(el(c,X(i),y,c.u?'tab:'+i+':'+k:null,'tab:'+i,isSel('tab',i,k)?SELS:''));y+=c.u?UP:DN});
      const end=y-(p.length?(p[p.length-1].u?UP:DN):0)+H;zone.style.height=Math.max(H,end-top0)+'px';maxY=Math.max(maxY,end+UP);
    });
    board.style.height=Math.max(maxY,top0+H*3.2)+'px';
    if(!won&&st.found.every(f=>f.length===13)){won=true;const b=G.best('klondike',moves,true);say(G.t('You won in {0} moves 🎉 (best {1})',moves,b));
      G.overlay(G.t('You won! 🎉'),G.t('{0} moves',moves),[[G.t('New game'),newGame]])}
    else if(!won)say(sel?G.t('Moves: {0}  •  Stock {1}  •  tap a destination',moves,st.stock.length):G.t('Moves: {0}  •  Stock {1}',moves,st.stock.length));
  }
  // pointer handling: tap, double-tap and drag share one path
  let down=null,ghost=null;
  board.addEventListener('pointerdown',e=>{
    if(won||busy||down)return;
    const s=e.target.closest('[data-src]'),dr=e.target.closest('[data-drop]'),sk=e.target.closest('[data-stock]');
    const src=s?(([t,i,k])=>({t,i:+i,k:+k}))(s.dataset.src.split(':')):null;
    down={src,drop:dr&&dr.dataset.drop,stock:!!sk&&!s,x:e.clientX,y:e.clientY,el:s,drag:false};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',cancel);
  });
  function mv(e){
    if(!down)return;
    if(!down.drag&&down.src&&down.src.t!=='found'&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>8){
      down.drag=true;const r=down.el.getBoundingClientRect(),cs=stackOf(down.src.t,down.src.i,down.src.k);
      down.ox=down.x-r.left;down.oy=down.y-r.top;
      ghost=G.h('div',{style:`position:fixed;left:0;top:0;width:${W}px;pointer-events:none;z-index:20;opacity:.92`});
      cs.forEach((c,j)=>ghost.append(el(c,0,j*UP,null,null)));
      document.body.append(ghost);
      board.querySelectorAll('[data-src]').forEach(n=>{const [t,i,k]=n.dataset.src.split(':');if(t===down.src.t&&+i===down.src.i&&(t!=='tab'||+k>=down.src.k))n.style.opacity='.35'});
    }
    if(down.drag)ghost.style.transform=`translate(${e.clientX-down.ox}px,${e.clientY-down.oy}px)`;
  }
  function cleanup(){removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',cancel);ghost&&ghost.remove();ghost=null;down=null}
  function cancel(){cleanup();render()}
  G.onExit(cleanup);
  function up(e){
    const d=down;if(!d)return;
    if(d.drag){
      ghost.style.display='none';
      const t=document.elementFromPoint(e.clientX,e.clientY),dr=t&&t.closest('[data-drop]');
      cleanup();
      if(dr){const [dt,di]=dr.dataset.drop.split(':');if(doMove(d.src,dt,+di))return}
      render();return}
    cleanup();
    if(d.stock){stockTap();return}
    const key=d.src?d.src.t+d.src.i+':'+d.src.k:null,now=Date.now();
    if(d.src&&lastTap&&lastTap.key===key&&now-lastTap.t<400){lastTap=null;sel=null;if(!autoOne(d.src))render();return}
    lastTap=d.src?{key,t:now}:null;
    if(sel&&d.drop){
      const [dt,di]=d.drop.split(':');
      if(doMove(sel,dt,+di))return}
    if(d.src&&d.src.t!=='found'||(d.src&&d.src.t==='found'&&!sel)){
      const same=sel&&sel.t===d.src.t&&sel.i===d.src.i&&sel.k===d.src.k;
      sel=same?null:d.src}
    else sel=null;
    render();
  }
  newGame();
}});
