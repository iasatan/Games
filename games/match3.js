G.tr({'Match 3':'Háromegy','Swap gems, 30 moves':'Cserélj drágaköveket, 30 lépés','Score {0} • Moves {1} • Best {2}':'Pont: {0} • Lépés: {1} • Rekord: {2}','Swap two neighbouring gems':'Cserélj fel két szomszédos követ','No moves — reshuffling!':'Nincs lépés — keverés!','No match there':'Itt nincs találat','Combo x{0}! +{1}':'Kombó x{0}! +{1}','Combo x{0}! +{1} — {2} moves left':'Kombó x{0}! +{1} — {2} lépés van hátra','+{0} — {1} moves left':'+{0} — {1} lépés van hátra','Game over — score {0}':'Vége — pont: {0}','Game over':'Vége a játéknak','Score {0} — new best! 🎉':'Pont: {0} — új rekord! 🎉','Score {0} (best {1})':'Pont: {0} (rekord: {1})','Play again':'Új játék'});
G.register({id:'match3',name:'Match 3',icon:'🍬',mp:false,desc:'Match three to clear the board',start(root){
  const N=8,MOVES=30,GEMS=['🍒','🍋','🍇','🍊','🍏','🍓'],say=G.status(root);
  const cs=Math.floor(Math.min(46,(Math.min(innerWidth,440)-24)/N)),S=cs*N;
  const info=G.h('div',{class:'info',style:'font-size:1rem;font-weight:700'});
  const board=G.h('div',{style:`position:relative;width:${S}px;height:${S}px;background:#e2e8f0;border-radius:12px;touch-action:none;overflow:hidden;margin:6px 0`});
  root.append(info,board);
  let g,score=0,moves=MOVES,busy=false,sel=null,over=false;
  const ps=(r,c)=>`translate(${c*cs}px,${r*cs}px)`;
  const mk=(t,r,c)=>{
    const el=G.h('div',{style:`position:absolute;left:0;top:0;width:${cs}px;height:${cs}px;display:flex;align-items:center;justify-content:center;font-size:${cs*.68}px;border-radius:10px;transition:transform .2s,opacity .2s;transform:${ps(r,c)};will-change:transform`},GEMS[t]);
    el.dataset.t=t;board.append(el);return {t,el,r,c};
  };
  const place=(o,r,c)=>{o.r=r;o.c=c;o.el.dataset.r=r;o.el.dataset.c=c;o.el.style.transform=ps(r,c)};
  const findMatches=()=>{
    const m=new Set();
    for(let r=0;r<N;r++)for(let c=0;c<N;c++){
      const t=g[r][c].t;
      if(c+2<N&&g[r][c+1].t===t&&g[r][c+2].t===t){let k=c;while(k<N&&g[r][k].t===t)m.add(r*N+k++)}
      if(r+2<N&&g[r+1][c].t===t&&g[r+2][c].t===t){let k=r;while(k<N&&g[k][c].t===t)m.add(k++*N+c)}
    }
    return m;
  };
  const hasMove=()=>{
    const ty=g.map(r=>r.map(o=>o.t));
    const tm=()=>{for(let r=0;r<N;r++)for(let c=0;c<N;c++){const t=ty[r][c];if((c+2<N&&ty[r][c+1]===t&&ty[r][c+2]===t)||(r+2<N&&ty[r+1][c]===t&&ty[r+2][c]===t))return true}return false};
    for(let r=0;r<N;r++)for(let c=0;c<N;c++)for(const [dr,dc] of [[0,1],[1,0]]){
      const r2=r+dr,c2=c+dc;if(r2>=N||c2>=N)continue;
      [ty[r][c],ty[r2][c2]]=[ty[r2][c2],ty[r][c]];
      const ok=tm();
      [ty[r][c],ty[r2][c2]]=[ty[r2][c2],ty[r][c]];
      if(ok)return true;
    }
    return false;
  };
  // Random match-free layout that still has at least one legal swap
  const randomTypes=()=>{
    for(;;){
      const t=Array.from({length:N},()=>Array.from({length:N},()=>G.rand(GEMS.length)));
      let bad=false;
      for(let r=0;r<N&&!bad;r++)for(let c=0;c<N;c++)if((c>1&&t[r][c]===t[r][c-1]&&t[r][c]===t[r][c-2])||(r>1&&t[r][c]===t[r-1][c]&&t[r][c]===t[r-2][c])){bad=true;break}
      if(bad)continue;
      const keep=g;g=t.map(r=>r.map(v=>({t:v})));
      const ok=hasMove();g=keep;
      if(ok)return t;
    }
  };
  const retype=(o,t)=>{o.t=t;o.el.dataset.t=t;o.el.textContent=GEMS[t]};
  const hud=()=>{info.textContent=G.t('Score {0} • Moves {1} • Best {2}',score,moves,G.best('match3')||0)};
  const init=()=>{
    const t=randomTypes();
    g=t.map((row,r)=>row.map((v,c)=>{const o=mk(v,r,c);place(o,r,c);return o}));
    hud();say(G.t('Swap two neighbouring gems'));
  };
  async function reshuffle(){
    say(G.t('No moves — reshuffling!'));await G.sleep(500);
    const t=randomTypes(),old=g.flat();
    g=t.map((row,r)=>row.map((v,c)=>{const o=old[r*N+c];retype(o,v);return o}));
    g.forEach((row,r)=>row.forEach((o,c)=>{o.el.style.transform=ps(r,c)+' scale(.4)';o.el.style.opacity='.3'}));
    await G.sleep(60);
    g.forEach((row,r)=>row.forEach((o,c)=>{o.el.style.transform=ps(r,c);o.el.style.opacity='1'}));
    await G.sleep(260);
  }
  async function swap(a,b){
    busy=true;clearSel();
    const swapData=()=>{const ra=a.r,ca=a.c,rb=b.r,cb=b.c;g[ra][ca]=b;g[rb][cb]=a;place(a,rb,cb);place(b,ra,ca)};
    swapData();await G.sleep(220);
    if(!findMatches().size){swapData();await G.sleep(220);G.vibe(20);say(G.t('No match there'));busy=false;return}
    moves--;let combo=0,gained=0;
    for(;;){
      const m=findMatches();if(!m.size)break;
      combo++;const pts=m.size*10*combo;score+=pts;gained+=pts;
      G.beep(400+combo*100,.1);G.vibe(8);
      for(const k of m){const o=g[(k/N)|0][k%N];o.el.style.transform+=' scale(0)';o.el.style.opacity='0'}
      say(combo>1?G.t('Combo x{0}! +{1}',combo,pts):`+${pts}`);hud();
      await G.sleep(260);
      for(const k of m){g[(k/N)|0][k%N].el.remove();g[(k/N)|0][k%N]=null}
      for(let c=0;c<N;c++){
        let w=N-1;
        for(let r=N-1;r>=0;r--)if(g[r][c]){const o=g[r][c];g[r][c]=null;g[w][c]=o;if(o.r!==w)place(o,w,c);w--}
        for(let r=w;r>=0;r--){
          const o=mk(G.rand(GEMS.length),r-w-1-1,c);
          o.el.style.transition='none';o.el.getBoundingClientRect();o.el.style.transition='';
          g[r][c]=o;place(o,r,c);
        }
      }
      await G.sleep(280);
    }
    hud();
    if(moves<=0){finish();return}
    say(combo>1?G.t('Combo x{0}! +{1} — {2} moves left',combo,gained,moves):G.t('+{0} — {1} moves left',gained,moves));
    if(!hasMove())await reshuffle();
    busy=false;
  }
  function finish(){
    over=true;const prev=G.best('match3')||0;G.best('match3',score);
    say(G.t('Game over — score {0}',score));hud();
    G.later(()=>G.overlay(G.t('Game over'),score>prev?G.t('Score {0} — new best! 🎉',score):G.t('Score {0} (best {1})',score,prev),[[G.t('Play again'),()=>{board.innerHTML='';score=0;moves=MOVES;over=false;busy=false;sel=null;init()}]]),300);
  }
  const clearSel=()=>{if(sel){sel.el.style.background='';sel=null}};
  const setSel=o=>{sel=o;o.el.style.background='#7dd3fc'};
  const adj=(a,b)=>Math.abs(a.r-b.r)+Math.abs(a.c-b.c)===1;
  const cellObj=e=>{const b=board.getBoundingClientRect(),c=Math.floor((e.clientX-b.left)/cs),r=Math.floor((e.clientY-b.top)/cs);return r>=0&&r<N&&c>=0&&c<N?g[r][c]:null};
  let down=null;
  board.addEventListener('pointerdown',e=>{if(busy||over)return;e.preventDefault();const o=cellObj(e);if(o)down={o,x:e.clientX,y:e.clientY,done:false}});
  board.addEventListener('pointermove',e=>{
    if(!down||down.done||busy)return;
    const dx=e.clientX-down.x,dy=e.clientY-down.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))<cs*.35)return;
    down.done=true;
    const a=down.o,vert=Math.abs(dy)>Math.abs(dx),r=a.r+(vert?Math.sign(dy):0),c=a.c+(vert?0:Math.sign(dx));
    if(r<0||r>=N||c<0||c>=N)return;
    swap(a,g[r][c]);
  });
  board.addEventListener('pointerup',()=>{
    if(!down)return;const d=down;down=null;
    if(d.done||busy||over)return;
    if(!sel)setSel(d.o);
    else if(sel===d.o)clearSel();
    else if(adj(sel,d.o))swap(sel,d.o);
    else{clearSel();setSel(d.o)}
  });
  board.addEventListener('pointercancel',()=>down=null);
  init();
}});
