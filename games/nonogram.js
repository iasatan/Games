G.tr({'Picross number pictures':'Számokból kirakott képek','Solved in {0} taps! 🎉':'Megoldva {0} koppintással! 🎉','Tap or drag to paint • dimmed clues are done':'Koppints vagy húzz a festéshez • a halvány számok készen vannak','■ Fill':'■ Festés','✕ Cross':'✕ Kereszt'});
G.register({id:'nonogram',name:'Nonogram',icon:'🖼️',mp:false,desc:'Logic puzzle - reveal the picture',start(root){
  const say=G.status(root);
  const n=+(localStorage.getItem('nonogram:size')||5);
  let sol,st,rc,cc,mode=1,over=false,moves=0;
  const runs=a=>{const r=[];let c=0;for(const v of a){if(v===1)c++;else if(c){r.push(c);c=0}}if(c)r.push(c);return r.length?r:[0]};
  const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  // All arrangements of a clue consistent with the known cells of a line (-1 unknown)
  function fits(clue,line){
    const L=line.length,res=[];
    const rec=(ci,pos,cur)=>{
      if(ci===clue.length){for(let i=pos;i<L;i++)if(line[i]===1)return;res.push(cur.concat(Array(L-cur.length).fill(0)));return}
      const k=clue[ci];
      for(let s=pos;s+k<=L;s++){
        let ok=true;for(let i=pos;i<s;i++)if(line[i]===1){ok=false;break}
        if(!ok)break;
        for(let i=s;i<s+k;i++)if(line[i]===0){ok=false;break}
        if(!ok)continue;
        if(s+k<L&&line[s+k]===1)continue;
        const nx=cur.concat(Array(s-cur.length).fill(0),Array(k).fill(1));
        if(s+k<L)nx.push(0);
        rec(ci+1,s+k+1,nx);
      }
    };
    rec(0,0,[]);return res;
  }
  // Can the puzzle be solved by line logic alone?
  function solvable(R,C){
    const g=Array.from({length:n},()=>Array(n).fill(-1));
    const pass=(clue,line)=>{
      const opts=fits(clue[0]===0?[]:clue,line);
      if(!opts.length)return null;
      return line.map((v,i)=>opts.every(o=>o[i]===1)?1:opts.every(o=>o[i]===0)?0:-1);
    };
    for(let ch=true;ch;){ch=false;
      for(let y=0;y<n;y++){const nl=pass(R[y],g[y]);if(!nl)return false;nl.forEach((v,x)=>{if(v!==g[y][x]){g[y][x]=v;ch=true}})}
      for(let x=0;x<n;x++){const nl=pass(C[x],g.map(r=>r[x]));if(!nl)return false;nl.forEach((v,y)=>{if(v!==g[y][x]){g[y][x]=v;ch=true}})}
    }
    return g.every(r=>r.every(v=>v!==-1));
  }
  for(let t=0;t<300;t++){
    const d=n===5?.6:.55;
    sol=Array.from({length:n},()=>Array.from({length:n},()=>Math.random()<d?1:0));
    if(sol.some(r=>!r.some(v=>v))||sol[0].some((_,x)=>!sol.some(r=>r[x])))continue;
    rc=sol.map(runs);cc=sol[0].map((_,x)=>runs(sol.map(r=>r[x])));
    if(solvable(rc,cc))break;
  }
  st=Array.from({length:n},()=>Array(n).fill(0));
  const rcw=n===5?18:12,maxR=Math.max(...rc.map(r=>r.length));
  const cs=Math.min(n===5?52:34,Math.floor((Math.min(innerWidth,420)-24-maxR*rcw-8)/n));
  const clueFs=n===5?15:12;
  const bar=G.h('div',{class:'row'});
  const sizeBtn=s=>G.h('button',{class:'btn'+(s===n?'':' alt'),onclick:()=>{localStorage.setItem('nonogram:size',s);G.runExit();root.innerHTML='';G.games.find(g=>g.id==='nonogram').start(root)}},s+'×'+s);
  const fillBtn=G.h('button',{class:'btn',onclick:()=>setMode(1)},G.t('■ Fill')),xBtn=G.h('button',{class:'btn alt',onclick:()=>setMode(2)},G.t('✕ Cross'));
  const setMode=m=>{mode=m;fillBtn.className='btn'+(m===1?'':' alt');xBtn.className='btn'+(m===2?'':' alt')};
  bar.append(sizeBtn(5),sizeBtn(10),fillBtn,xBtn);
  const wrap=G.h('div',{style:`display:grid;grid-template-columns:${maxR*rcw}px ${n*cs+(n-1)*2}px;gap:4px;margin:6px 0;touch-action:none`});
  const colClues=G.h('div',{style:`grid-column:2;display:grid;grid-template-columns:repeat(${n},${cs}px);gap:2px`});
  const rowClues=G.h('div',{style:`grid-column:1;grid-row:2;display:grid;grid-template-rows:repeat(${n},${cs}px);gap:2px`});
  const board=G.h('div',{style:`grid-column:2;grid-row:2;display:grid;grid-template-columns:repeat(${n},${cs}px);gap:2px`});
  wrap.append(G.h('div'),colClues,rowClues,board);
  const cEls=[],rEls=[],cells=[];
  const clueEl=(arr,col)=>G.h('div',{style:`display:flex;flex-direction:${col?'column':'row'};justify-content:flex-end;align-items:center;gap:${col?0:5}px;font-size:${clueFs}px;font-weight:700;padding:1px 2px`},...arr.map(v=>G.h('span',{style:'line-height:1.15'},v)));
  for(let x=0;x<n;x++){const e=clueEl(cc[x],true);cEls.push(e);colClues.append(e)}
  for(let y=0;y<n;y++){const e=clueEl(rc[y],false);rEls.push(e);rowClues.append(e)}
  for(let i=0;i<n*n;i++){const c=G.h('div',{style:`width:${cs}px;height:${cs}px;border-radius:4px;background:#fff;box-shadow:0 1px 2px #0002;display:flex;align-items:center;justify-content:center;font-size:${cs*.6}px;color:#64748b`});cells.push(c);board.append(c)}
  root.append(bar,wrap);
  const paint=()=>{
    cells.forEach((c,i)=>{const v=st[(i/n)|0][i%n];c.style.background=v===1?'#0f172a':'#fff';c.textContent=v===2?'✕':''});
    let all=true;
    for(let y=0;y<n;y++){const ok=same(runs(st[y]),rc[y]);all=all&&ok;rEls[y].style.opacity=ok?.3:1}
    for(let x=0;x<n;x++){const ok=same(runs(st.map(r=>r[x])),cc[x]);all=all&&ok;cEls[x].style.opacity=ok?.3:1}
    if(all&&!over){over=true;say(G.t('Solved in {0} taps! 🎉',moves));G.beep(880,.3);G.vibe(40)}
    else if(!over)say(G.t('Tap or drag to paint • dimmed clues are done'));
  };
  let paintVal=null;
  const cellAt=e=>cells.indexOf(document.elementFromPoint(e.clientX,e.clientY));
  const apply=i=>{if(i<0||over)return;const y=(i/n)|0,x=i%n;if(st[y][x]===paintVal)return;st[y][x]=paintVal;moves++;paint()};
  board.addEventListener('pointerdown',e=>{const i=cellAt(e);if(i<0||over)return;e.preventDefault();const cur=st[(i/n)|0][i%n];paintVal=cur===mode?0:mode;apply(i)});
  board.addEventListener('pointermove',e=>{if(paintVal!=null)apply(cellAt(e))});
  const stop=()=>paintVal=null;
  addEventListener('pointerup',stop);G.onExit(()=>removeEventListener('pointerup',stop));
  board.addEventListener('pointercancel',stop);
  paint();
}});
