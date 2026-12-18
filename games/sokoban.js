G.tr({'Push boxes onto goals':'Told a dobozokat a célmezőkre','↶ Undo':'↶ Vissza','⟲ Restart':'⟲ Újra','☰ Levels':'☰ Szintek','Level {0} of {1}':'{0}. szint / {1}','Moves: {0}':'Lépések: {0}','Solved in {0} moves! 🎉':'Megoldva {0} lépésben! 🎉','Level cleared! 🎉':'Szint teljesítve! 🎉','{0} moves (best {1})':'{0} lépés (rekord: {1})','Next level':'Következő szint','Levels':'Szintek','{0} of {1} solved':'{0} / {1} megoldva','Close':'Bezárás'});
G.register({id:'sokoban',name:'Sokoban',icon:'📦',mp:false,desc:'Push boxes to their destinations',start(root){
  const LV=[
'######|#@ $.#|######',
'#####|#   #|# $ #|# .@#|#####',
'######|#    #|# $$ #|# .. #|#  @ #|######',
'#######|#.    #|#.$ $ #|#  @  #|#######',
' ####|##  ##|#. $ #|#  #@#|## $.#| #####',
'#######|#     #|# #$# #|#  .  #|#  @  #|#######',
'########|#      #|# .$@  #|# .$   #|#      #|########',
'  ####|###  ###|#  $.  #|# $.$. #|#   @  #|########',
'#######|#.  # #|#.$$  #|#  @  #|#   # #|#######',
'########|#  .   #|# #$## #|# . $ @#|#  $.  #|########',
'#######|#. .  #|#  $  #|# $@$ #|#  .  #|#######',
'########|#   .  #|# $ #$ #|#  .@  #|#  $ . #|########',
'#######|#.  # #|#   $ #|# #$@ #|#  $  #|# ..  #|#######',
'########|#      #|# $$$  #|# ...  #|#  @   #|#  ##  #|########',
'#########|#       #|# $ $ $ #|#   @   #|# . . . #|#       #|#########',
'########|#  #   #|# .$ $ #|#  @.# #|# $ .  #|########',
'#######|#     #|# $$  #|# $.. #|#  @. #|#######',
' ######|##    #|#  .# #|# $$  #|#  @ .#|## $  #| #. ###| ####',
'#########|#  #    #|# .$  $ #|#  . @  #|# #$ .# #|#       #|#########',
' ####|##  ###|# $   #|# .#$ #|# .$@ #|#. ####|####',
'#######|#. .  #|# $$  #|#.$@  #|#  #  #|#######',
'########|# . .  #|#  $$  #|# #@ # #|#  $ . #|########',
'#########|#.      #|#.$ $ # #|#  @    #|#. $    #|#########'
  ].map(s=>s.split('|'));
  const KEY='sokoban:done';
  const done=new Set(JSON.parse(localStorage.getItem(KEY)||'[]'));
  const say=G.status(root);
  const top=G.h('div',{class:'row'}),wrap=G.h('div',{style:'display:flex;justify-content:center'});
  const info=G.h('div',{class:'info'}),pad=G.h('div',{style:'display:flex;justify-content:center'});
  root.append(top,wrap,info,pad);
  let lvl=0,W,H,wall,goal,boxes,pos,hist,moves,floor,cv,cx,cs,over;
  G.dpad(pad,d=>move(d));
  const btn=(t,f)=>G.h('button',{class:'btn alt',style:'margin:2px;padding:8px 12px',onclick:f},t);
  top.append(btn(G.t('↶ Undo'),()=>undo()),btn(G.t('⟲ Restart'),()=>load(lvl)),btn(G.t('☰ Levels'),()=>select()));
  function load(i){
    lvl=i;over=false;const rows=LV[i];
    H=rows.length;W=Math.max(...rows.map(r=>r.length));wall=[];goal=new Set();boxes=[];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=rows[y][x]||' ',k=y*W+x;wall[k]=c==='#';if('.*+'.includes(c))goal.add(k);if('$*'.includes(c))boxes.push(k);if('@+'.includes(c))pos=k}
    floor=new Set([pos]);const st=[pos];
    while(st.length){const c=st.pop(),x=c%W,y=(c/W)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const k=ny*W+nx;if(!wall[k]&&!floor.has(k)){floor.add(k);st.push(k)}}}
    hist=[];moves=0;
    cs=Math.floor(Math.min(46,(Math.min(innerWidth,440)-24)/W,(innerHeight-330)/H));cs=Math.max(cs,22);
    wrap.innerHTML='';[cv,cx]=G.canvas(wrap,W*cs,H*cs);
    G.swipe(cv,d=>move(d));
    draw();
  }
  function neighbourFloor(x,y){for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<W&&ny<H&&floor.has(ny*W+nx))return true}return false}
  function draw(){
    cx.fillStyle='#f1f5f9';cx.fillRect(0,0,W*cs,H*cs);
    cx.textAlign='center';cx.textBaseline='middle';
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const k=y*W+x,px=x*cs,py=y*cs;
      if(wall[k]){if(!neighbourFloor(x,y))continue;cx.fillStyle='#64748b';cx.fillRect(px,py,cs,cs);cx.fillStyle='#94a3b8';cx.fillRect(px+2,py+2,cs-4,cs/2-3)}
      else if(floor.has(k)){cx.fillStyle='#fff';cx.fillRect(px+1,py+1,cs-2,cs-2);
        if(goal.has(k)){cx.fillStyle='#f472b6';cx.beginPath();cx.arc(px+cs/2,py+cs/2,cs*.18,0,7);cx.fill()}}
    }
    cx.font=`${cs*.7}px sans-serif`;
    for(const b of boxes){const x=b%W,y=(b/W)|0;
      cx.fillStyle=goal.has(b)?'#4ade80':'#f59e0b';cx.fillRect(x*cs+3,y*cs+3,cs-6,cs-6);cx.fillText('📦',x*cs+cs/2,y*cs+cs/2+1)}
    cx.fillText('🧑',(pos%W)*cs+cs/2,((pos/W)|0)*cs+cs/2+1);
    info.textContent=G.t('Level {0} of {1}',lvl+1,LV.length)+(done.has(lvl)?' ✓':'');
    if(!over)say(G.t('Moves: {0}',moves));
  }
  function move(d){
    if(over||!cv)return;
    const dd={up:-W,down:W,left:-1,right:1}[d],dx={left:-1,right:1}[d]||0;
    if(pos%W+dx<0||pos%W+dx>=W)return;
    const np=pos+dd;if(np<0||np>=W*H||wall[np])return;
    const bi=boxes.indexOf(np);let nb=boxes;
    if(bi>=0){const t=np+dd,tx=np%W+dx;if(tx<0||tx>=W||t<0||t>=W*H||wall[t]||boxes.includes(t))return;nb=boxes.slice();nb[bi]=t;G.beep(300,.04)}
    hist.push([pos,boxes]);pos=np;boxes=nb;moves++;G.vibe(5);
    if(boxes.every(b=>goal.has(b)))win();
    draw();
  }
  function undo(){if(over||!hist.length)return;[pos,boxes]=hist.pop();moves--;draw()}
  function win(){
    over=true;done.add(lvl);localStorage.setItem(KEY,JSON.stringify([...done]));
    const best=G.best('sokoban:'+lvl,moves,true);
    say(G.t('Solved in {0} moves! 🎉',moves));G.beep(880,.3);
    const next=lvl+1<LV.length;
    G.later(()=>G.overlay(G.t('Level cleared! 🎉'),G.t('{0} moves (best {1})',moves,best),[...(next?[[G.t('Next level'),()=>load(lvl+1)]]:[]),[G.t('Levels'),select]]),350);
  }
  function select(){
    const o=G.h('div',{class:'overlay'});
    const g=G.h('div',{style:'display:grid;grid-template-columns:repeat(5,52px);gap:6px;margin:10px 0'});
    LV.forEach((_,i)=>g.append(G.h('button',{class:'btn'+(i===lvl?'':' alt'),style:'margin:0;padding:10px 0;position:relative',onclick:()=>{o.remove();load(i)}},i+1,done.has(i)?G.h('small',{style:'position:absolute;right:3px;top:0;color:#16a34a'},'✓'):null)));
    o.append(G.h('div',{style:'max-height:90vh;overflow:auto'},G.h('h2',{},G.t('Levels')),G.h('p',{},G.t('{0} of {1} solved',done.size,LV.length)),g,G.h('button',{class:'btn alt',onclick:()=>o.remove()},G.t('Close'))));
    document.body.append(o);G.onExit(()=>o.remove());
  }
  G.keys((k,e)=>{const d={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[k];if(d){e.preventDefault();move(d)}else if(k==='z')undo()});
  let first=0;while(first<LV.length&&done.has(first))first++;
  load(first<LV.length?first:0);
}});
