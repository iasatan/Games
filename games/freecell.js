G.tr({'FreeCell':'FreeCell','4 free cells, almost always winnable':'4 szabad hely, szinte mindig megnyerhető','Auto':'Auto','You won in {0} moves 🎉 (best {1})':'Nyertél {0} lépésben 🎉 (legjobb: {1})','You won! 🎉':'Nyertél! 🎉','{0} moves':'{0} lépés','New game':'Új játék','Illegal move':'Érvénytelen lépés','New':'Új','Undo':'Vissza','Moves: {0}  •  Free cells: {1}':'Lépések: {0}  •  Szabad hely: {1}','Moves: {0}  •  Free cells: {1}  •  pick destination':'Lépések: {0}  •  Szabad hely: {1}  •  válaszd a célt'});
G.register({id:'freecell',name:'FreeCell',icon:'🃏',mp:false,desc:'4 free cells, almost always winnable',start(root){
  const say=G.status(root);
  const BW=Math.min(innerWidth-24,520),GAP=3,W=Math.floor((BW-7*GAP)/8),H=Math.round(W*1.4),OFF=Math.round(H*.33);
  let st,hist=[],moves=0,sel=null,won=false,lastTap=null,busy=false;
  const SU='♠♥♦♣',RK=',A,2,3,4,5,6,7,8,9,10,J,Q,K'.split(',');
  const red=c=>c.s===1||c.s===2;
  const bar=G.h('div',{class:'row'}),board=G.h('div',{style:`position:relative;width:${8*W+7*GAP}px;touch-action:none;margin-top:4px`});
  const btn=(t,f)=>G.h('button',{class:'btn alt',style:'padding:9px 10px;margin:3px',onclick:f},t);
  root.append(bar,board);
  bar.append(btn(G.t('New'),()=>newGame()),btn(G.t('Undo'),undo),btn(G.t('Auto'),auto));
  function newGame(){
    const d=[];for(let s=0;s<4;s++)for(let r=1;r<=13;r++)d.push({r,s});G.shuffle(d);
    st={cells:[null,null,null,null],found:[[],[],[],[]],cas:[[],[],[],[],[],[],[],[]]};
    d.forEach((c,i)=>st.cas[i%8].push(c));
    hist=[];moves=0;sel=null;won=false;lastTap=null;busy=false;render();
  }
  const snap=()=>{hist.push(JSON.stringify([st,moves]));if(hist.length>400)hist.shift()};
  function undo(){if(busy||!hist.length)return;[st,moves]=JSON.parse(hist.pop());sel=null;won=false;render()}
  function stackOf(t,i,k){return t==='cas'?st.cas[i].slice(k):t==='cell'?(st.cells[i]?[st.cells[i]]:[]):st.found[i].slice(-1)}
  const seqOk=cs=>cs.every((c,j)=>!j||(red(cs[j-1])!==red(c)&&cs[j-1].r===c.r+1));
  function maxSeq(destEmptyCol){
    const free=st.cells.filter(c=>!c).length,empt=st.cas.filter(p=>!p.length).length-(destEmptyCol?1:0);
    return (free+1)*Math.pow(2,Math.max(0,empt))}
  function can(src,dt,di){
    const cs=stackOf(src.t,src.i,src.k);if(!cs.length||!seqOk(cs))return false;
    if(src.t===dt&&src.i===di)return false;
    if(dt==='cell')return cs.length===1&&!st.cells[di];
    if(dt==='found'){if(cs.length!==1||src.t==='found')return false;const c=cs[0],p=st.found[di];
      if(!p.length)return c.r===1&&st.found.every(f=>!f.length||f[0].s!==c.s);const t=p[p.length-1];return t.s===c.s&&t.r===c.r-1}
    const p=st.cas[di];
    if(p.length){const t=p[p.length-1];if(!(red(t)!==red(cs[0])&&t.r===cs[0].r+1))return false}
    return cs.length<=maxSeq(!p.length)}
  function take(src){if(src.t==='cas')return st.cas[src.i].splice(src.k);if(src.t==='cell'){const c=st.cells[src.i];st.cells[src.i]=null;return[c]}return[st.found[src.i].pop()]}
  function doMove(src,dt,di){
    if(!can(src,dt,di))return false;
    snap();const cs=take(src);
    if(dt==='cell')st.cells[di]=cs[0];else (dt==='found'?st.found:st.cas)[di].push(...cs);
    moves++;sel=null;G.vibe(5);render();return true}
  function autoOne(src){for(let f=0;f<4;f++)if(can(src,'found',f))return doMove(src,'found',f);return false}
  function srcs(){const a=[];st.cells.forEach((c,i)=>c&&a.push({t:'cell',i,k:0}));st.cas.forEach((p,i)=>p.length&&a.push({t:'cas',i,k:p.length-1}));return a}
  async function auto(){
    if(busy||won)return;busy=true;
    for(;;){let m=false;for(const s of srcs())if(autoOne(s)){m=true;break}if(!m||won)break;await G.sleep(70)}
    busy=false;render()}
  function el(c,x,y,src,drop,extra){
    const d=G.h('div',{style:`position:absolute;left:${x}px;top:${y}px;width:${W}px;height:${H}px;border-radius:4px;border:1px solid #94a3b8;box-shadow:0 1px 2px #0003;font-weight:700;overflow:hidden;background:#fff;color:${red(c)?'#dc2626':'#0f172a'};`+(extra||'')},
      G.h('div',{style:`font-size:${Math.round(W*.31)}px;line-height:1;padding:2px 0 0 2px;white-space:nowrap`},RK[c.r]+SU[c.s]),
      G.h('div',{style:`position:absolute;right:0;bottom:0;left:0;text-align:center;font-size:${Math.round(W*.55)}px;line-height:1;padding-bottom:3px`},SU[c.s]));
    if(src)d.dataset.src=src;if(drop)d.dataset.drop=drop;return d}
  function slot(x,y,label,drop,h){
    const d=G.h('div',{style:`position:absolute;left:${x}px;top:${y}px;width:${W}px;height:${h||H}px;border-radius:4px;border:2px dashed #cbd5e1;color:#94a3b8;display:flex;align-items:center;justify-content:center;font-size:${Math.round(W*.5)}px`},label);
    d.dataset.drop=drop;return d}
  const X=i=>i*(W+GAP),SELS='outline:3px solid #f59e0b;outline-offset:-2px;';
  const isSel=(t,i,k)=>sel&&sel.t===t&&sel.i===i&&(t==='cas'?k>=sel.k:true);
  function render(){
    board.innerHTML='';
    for(let i=0;i<4;i++){
      board.append(slot(X(i),0,'','cell:'+i));
      const c=st.cells[i];if(c)board.append(el(c,X(i),0,'cell:'+i+':0','cell:'+i,isSel('cell',i,0)?SELS:''));
      const fs=slot(X(4+i),0,'A','found:'+i);fs.style.borderColor='#86efac';fs.style.background='#f0fdf4';board.append(fs);
      const p=st.found[i];if(p.length)board.append(el(p[p.length-1],X(4+i),0,'found:'+i+':0','found:'+i,'border-color:#16a34a;'));
    }
    const top0=H+GAP*4;let maxY=top0+H*3.5;
    st.cas.forEach((p,i)=>{
      const end=top0+Math.max(0,p.length-1)*OFF+H;maxY=Math.max(maxY,end+OFF);
      board.append(slot(X(i),top0,'','cas:'+i,Math.max(H,end-top0)));
      p.forEach((c,k)=>board.append(el(c,X(i),top0+k*OFF,seqOk(p.slice(k))?'cas:'+i+':'+k:null,'cas:'+i,isSel('cas',i,k)?SELS:'')));
    });
    board.style.height=maxY+'px';
    if(!won&&st.found.every(f=>f.length===13)){won=true;const b=G.best('freecell',moves,true);say(G.t('You won in {0} moves 🎉 (best {1})',moves,b));
      G.overlay(G.t('You won! 🎉'),G.t('{0} moves',moves),[[G.t('New game'),newGame]])}
    else if(!won){const fc=st.cells.filter(c=>!c).length;say(sel?G.t('Moves: {0}  •  Free cells: {1}  •  pick destination',moves,fc):G.t('Moves: {0}  •  Free cells: {1}',moves,fc))};
  }
  let down=null,ghost=null;
  board.addEventListener('pointerdown',e=>{
    if(won||busy||down)return;
    const s=e.target.closest('[data-src]'),dr=e.target.closest('[data-drop]');
    const src=s?(([t,i,k])=>({t,i:+i,k:+k}))(s.dataset.src.split(':')):null;
    down={src,drop:dr&&dr.dataset.drop,x:e.clientX,y:e.clientY,el:s,drag:false};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',cancel);
  });
  function mv(e){
    if(!down)return;
    if(!down.drag&&down.src&&down.src.t!=='found'&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>8){
      down.drag=true;const r=down.el.getBoundingClientRect(),cs=stackOf(down.src.t,down.src.i,down.src.k);
      down.ox=down.x-r.left;down.oy=down.y-r.top;
      ghost=G.h('div',{style:`position:fixed;left:0;top:0;width:${W}px;pointer-events:none;z-index:20;opacity:.92`});
      cs.forEach((c,j)=>ghost.append(el(c,0,j*OFF,null,null)));
      document.body.append(ghost);
      board.querySelectorAll('[data-src]').forEach(n=>{const [t,i,k]=n.dataset.src.split(':');if(t===down.src.t&&+i===down.src.i&&(t!=='cas'||+k>=down.src.k))n.style.opacity='.35'});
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
      say(G.t('Illegal move'));render();return}
    cleanup();
    const key=d.src?d.src.t+d.src.i+':'+d.src.k:null,now=Date.now();
    if(d.src&&lastTap&&lastTap.key===key&&now-lastTap.t<400){lastTap=null;sel=null;if(!autoOne(d.src))render();return}
    lastTap=d.src?{key,t:now}:null;
    if(sel&&d.drop){
      const [dt,di]=d.drop.split(':');
      if(doMove(sel,dt,+di))return}
    if(d.src&&d.src.t!=='found'){
      const same=sel&&sel.t===d.src.t&&sel.i===d.src.i&&sel.k===d.src.k;
      sel=same?null:d.src}
    else sel=null;
    render();
  }
  newGame();
}});
