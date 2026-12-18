G.tr({'Spider':'Pók','Build K–A runs, 1 or 2 suits':'Építs K–A sorokat, 1 vagy 2 színnel','You won in {0} moves 🎉 (best {1})':'Nyertél {0} lépésben 🎉 (legjobb: {1})','You won! 🎉':'Nyertél! 🎉','{0} moves':'{0} lépés','New game':'Új játék','Illegal move':'Érvénytelen lépés','Runs':'Sorok','New':'Új','Undo':'Vissza','{0} suit':'{0} szín','{0} suits':'{0} szín','Stock is empty':'A pakli üres','Fill every empty column before dealing':'Osztás előtt töltsd fel az üres oszlopokat','Moves: {0}  •  Deals left: {1}':'Lépések: {0}  •  Osztás: {1}','Moves: {0}  •  Deals left: {1}  •  pick destination':'Lépések: {0}  •  Osztás: {1}  •  válaszd a célt'});
G.register({id:'spider',name:'Spider',icon:'🕷️',mp:false,desc:'Solitaire card game - build descending sequences',start(root){
  const say=G.status(root);
  const BW=Math.min(innerWidth-24,540),GAP=2,W=Math.floor((BW-9*GAP)/10),H=Math.round(W*1.45),UP=Math.round(H*.31),DN=Math.round(H*.1);
  let suits=+(localStorage.getItem('spider:suits')||1),st,hist=[],moves=0,sel=null,won=false;
  const SU='♠♥♦♣',RK=',A,2,3,4,5,6,7,8,9,10,J,Q,K'.split(',');
  const red=c=>c.s===1;
  const bar=G.h('div',{class:'row'}),board=G.h('div',{style:`position:relative;width:${10*W+9*GAP}px;touch-action:none;margin-top:4px`});
  const btn=(t,f)=>G.h('button',{class:'btn alt',style:'padding:9px 10px;margin:3px',onclick:f},t);
  const suitBtn=btn('',()=>{suits=suits===1?2:1;localStorage.setItem('spider:suits',suits);newGame()});
  root.append(bar,board);
  bar.append(btn(G.t('New'),()=>newGame()),btn(G.t('Undo'),undo),suitBtn);
  function newGame(){
    const d=[];for(let n=0;n<8;n++)for(let r=1;r<=13;r++)d.push({r,s:suits===1?0:n%2,u:false});G.shuffle(d);
    st={cols:[],stock:[],done:0};
    for(let i=0;i<10;i++){const n=i<4?6:5;st.cols.push(d.splice(0,n));st.cols[i][n-1].u=true}
    st.stock=d;hist=[];moves=0;sel=null;won=false;suitBtn.textContent=G.t(suits===1?'{0} suit':'{0} suits',suits);render();
  }
  const snap=()=>{hist.push(JSON.stringify([st,moves]));if(hist.length>400)hist.shift()};
  function undo(){if(!hist.length)return;[st,moves]=JSON.parse(hist.pop());sel=null;won=false;render()}
  function seqOk(p,k){if(k<0||k>=p.length)return false;for(let j=k;j<p.length;j++){const c=p[j];if(!c.u)return false;if(j>k&&(p[j-1].s!==c.s||p[j-1].r!==c.r+1))return false}return true}
  function can(i,k,di){
    if(i===di||!seqOk(st.cols[i],k))return false;
    const d=st.cols[di];return !d.length||d[d.length-1].r===st.cols[i][k].r+1}
  function sweep(){
    let got=false;
    st.cols.forEach(p=>{
      if(p.length>=13){const k=p.length-13;
        if(p[k].r===13&&seqOk(p,k)){p.splice(k);st.done++;got=true}}
      if(p.length&&!p[p.length-1].u)p[p.length-1].u=true});
    return got}
  function doMove(i,k,di){
    if(!can(i,k,di))return false;
    snap();const cs=st.cols[i].splice(k);st.cols[di].push(...cs);moves++;sel=null;
    const g=sweep();G.vibe(g?30:5);g&&G.beep(660,.12);render();return true}
  function deal(){
    if(!st.stock.length){say(G.t('Stock is empty'));return}
    if(st.cols.some(p=>!p.length)){say(G.t('Fill every empty column before dealing'));return}
    snap();const row=st.stock.splice(0,10);
    row.forEach((c,i)=>{c.u=true;st.cols[i].push(c)});moves++;sel=null;sweep();render()}
  function el(c,x,y,src,drop,extra){
    const d=G.h('div',{style:`position:absolute;left:${x}px;top:${y}px;width:${W}px;height:${H}px;border-radius:3px;border:1px solid #94a3b8;box-shadow:0 1px 2px #0003;font-weight:700;overflow:hidden;`+
      (c.u?`background:#fff;color:${red(c)?'#dc2626':'#0f172a'};`:'background:repeating-linear-gradient(45deg,#0284c7,#0284c7 3px,#38bdf8 3px,#38bdf8 6px);')+(extra||'')});
    if(c.u){d.append(G.h('div',{style:`font-size:${Math.round(W*.34)}px;line-height:1;padding:2px 0 0 1px;white-space:nowrap;letter-spacing:-.5px`},RK[c.r]+SU[c.s]),
      G.h('div',{style:`position:absolute;right:0;bottom:0;left:0;text-align:center;font-size:${Math.round(W*.5)}px;line-height:1;padding-bottom:2px`},SU[c.s]))}
    if(src)d.dataset.src=src;if(drop)d.dataset.drop=drop;return d}
  const X=i=>i*(W+GAP),SELS='outline:3px solid #f59e0b;outline-offset:-2px;';
  function render(){
    board.innerHTML='';
    const top0=H+10;let maxY=top0+H*3.5;
    const left=Math.ceil(st.stock.length/10);
    for(let n=0;n<left;n++){const c=el({u:false},n*7,0);c.dataset.stock=1;board.append(c)}
    if(!left){const s=G.h('div',{style:`position:absolute;left:0;top:0;width:${W}px;height:${H}px;border:2px dashed #cbd5e1;border-radius:3px`});s.dataset.stock=1;board.append(s)}
    board.append(G.h('div',{style:`position:absolute;left:${X(3)}px;top:0;width:${W*7+GAP*6}px;height:${H}px;display:flex;align-items:center;justify-content:flex-end;gap:4px;font-size:.9rem;color:#475569;font-weight:600`},
      G.t('Runs'), G.h('span',{style:'font-size:1.3rem;color:#0f172a'},st.done+'/8')));
    st.cols.forEach((p,i)=>{
      let y=top0;const ys=[];
      p.forEach(c=>{ys.push(y);y+=c.u?UP:DN});
      const end=p.length?ys[p.length-1]+H:top0+H;maxY=Math.max(maxY,end+UP);
      const z=G.h('div',{style:`position:absolute;left:${X(i)}px;top:${top0}px;width:${W}px;height:${Math.max(H,end-top0)}px;border-radius:3px;`+(p.length?'':'border:2px dashed #cbd5e1')});
      z.dataset.drop='col:'+i;board.append(z);
      p.forEach((c,k)=>board.append(el(c,X(i),ys[k],c.u&&seqOk(p,k)?'col:'+i+':'+k:null,'col:'+i,sel&&sel.i===i&&k>=sel.k?SELS:'')));
    });
    board.style.height=maxY+'px';
    if(!won&&st.done===8){won=true;const b=G.best('spider'+suits,moves,true);say(G.t('You won in {0} moves 🎉 (best {1})',moves,b));G.overlay(G.t('You won! 🎉'),G.t('{0} moves',moves),[[G.t('New game'),newGame]])}
    else if(!won)say(sel?G.t('Moves: {0}  •  Deals left: {1}  •  pick destination',moves,left):G.t('Moves: {0}  •  Deals left: {1}',moves,left));
  }
  let down=null,ghost=null;
  board.addEventListener('pointerdown',e=>{
    if(won||down)return;
    const s=e.target.closest('[data-src]'),dr=e.target.closest('[data-drop]'),sk=e.target.closest('[data-stock]');
    const src=s?(([t,i,k])=>({i:+i,k:+k}))(s.dataset.src.split(':')):null;
    down={src,drop:dr&&dr.dataset.drop,stock:!!sk&&!s,x:e.clientX,y:e.clientY,el:s,drag:false};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',cancel);
  });
  function mv(e){
    if(!down)return;
    if(!down.drag&&down.src&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>8){
      down.drag=true;const r=down.el.getBoundingClientRect(),cs=st.cols[down.src.i].slice(down.src.k);
      down.ox=down.x-r.left;down.oy=down.y-r.top;
      ghost=G.h('div',{style:`position:fixed;left:0;top:0;width:${W}px;pointer-events:none;z-index:20;opacity:.92`});
      cs.forEach((c,j)=>ghost.append(el(c,0,j*UP,null,null)));
      document.body.append(ghost);
      board.querySelectorAll('[data-src]').forEach(n=>{const [t,i,k]=n.dataset.src.split(':');if(+i===down.src.i&&+k>=down.src.k)n.style.opacity='.35'});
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
      if(dr&&doMove(d.src.i,d.src.k,+dr.dataset.drop.split(':')[1]))return;
      render();say(G.t('Illegal move'));return}
    cleanup();
    if(d.stock){deal();return}
    if(sel&&d.drop&&doMove(sel.i,sel.k,+d.drop.split(':')[1]))return;
    if(d.src){const same=sel&&sel.i===d.src.i&&sel.k===d.src.k;sel=same?null:d.src}else sel=null;
    render();
  }
  newGame();
}});
