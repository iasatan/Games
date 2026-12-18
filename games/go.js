G.tr({'Go 9×9':'Go 9×9','Surround and capture':'Vedd körbe és fogd el','Pass':'Passz','⚫ You captured {0}   •   ⚪ CPU captured {1}':'⚫ Elfogtál {0}   •   ⚪ Gép {1}','You win by {0} 🎉':'Nyertél {0} ponttal 🎉','CPU wins by {0}':'A gép nyert {0} ponttal','Black {0} – White {1} (komi 6.5). {2}':'Fekete {0} – Fehér {1} (komi 6,5). {2}','Game over':'Vége a játéknak','Black {0}  •  White {1}\n{2}':'Fekete {0}  •  Fehér {1}\n{2}','Close':'Bezár','You passed':'Passzoltál','CPU passed — your move (or pass to end)':'A gép passzolt — te jössz (vagy passzolj a befejezéshez)','Occupied':'Foglalt','Ko — play elsewhere first':'Ko — előbb máshová lépj','Illegal (suicide)':'Érvénytelen (öngyilkos lépés)','CPU thinking…':'A gép gondolkodik…','Your turn':'Te jössz','Your turn (black)':'Te jössz (fekete)','You are Black ⚫ — tap an intersection':'Te vagy a fekete ⚫ — koppints egy metszéspontra'});
G.register({id:'go',name:'Go 9×9',icon:'⚪',mp:true,desc:'Ancient strategy game - control territory',start(root){
  const N=9,NN=81,KOMI=6.5,say=G.status(root);
  const nb=[];for(let i=0;i<NN;i++){const x=i%N,y=(i/N)|0,a=[];if(x>0)a.push(i-1);if(x<N-1)a.push(i+1);if(y>0)a.push(i-N);if(y<N-1)a.push(i+N);nb.push(a)}
  // board: 0 empty, 1 black (you), 2 white (CPU)
  function group(b,i){const c=b[i],st=[i],seen=new Set([i]),libs=new Set();
    for(let k=0;k<st.length;k++)for(const n of nb[st[k]]){if(b[n]===0)libs.add(n);else if(b[n]===c&&!seen.has(n)){seen.add(n);st.push(n)}}
    return {stones:st,libs:libs.size}}
  // returns {b,cap,ko} or null if illegal
  function place(b0,i,c,ko){
    if(b0[i]||i===ko)return null;
    const b=b0.slice();b[i]=c;let cap=0,capPt=-1;const o=3-c;
    for(const n of nb[i])if(b[n]===o){const g=group(b,n);if(g.libs===0){for(const s of g.stones){b[s]=0;cap++;capPt=s}}}
    const mg=group(b,i);if(mg.libs===0)return null;
    return {b,cap,ko:(cap===1&&mg.stones.length===1&&mg.libs===1)?capPt:-1};
  }
  const isEye=(b,i,c)=>nb[i].every(n=>b[n]===c);
  function score(b){let s=[0,0,0];
    const seen=new Uint8Array(NN),terr=new Uint8Array(NN);
    for(let i=0;i<NN;i++){if(b[i]){s[b[i]]++;continue}if(seen[i])continue;
      const st=[i];seen[i]=1;let bord=0;
      for(let k=0;k<st.length;k++)for(const n of nb[st[k]]){if(b[n]===0){if(!seen[n]){seen[n]=1;st.push(n)}}else bord|=b[n]}
      if(bord===1||bord===2){s[bord]+=st.length;for(const q of st)terr[q]=bord}}
    return {black:s[1],white:s[2]+KOMI,terr}}
  let board=new Array(NN).fill(0),turn=1,ko=-1,caps=[0,0,0],passes=0,last=-1,over=false,busy=false,moveNo=0,finalTerr=null;
  const info=G.h('div',{class:'info',style:'font-size:1rem'});
  const sz=Math.min(G.size(420,240),innerWidth-16),cell=sz/(N+1);
  const [cv,cx]=G.canvas(root,sz,sz);cv.style.background='#e8c27a';
  const passBtn=G.h('button',{class:'btn alt',onclick:()=>{if(!busy&&!over&&turn===1)doPass(1)}},G.t('Pass'));
  root.append(info,G.h('div',{class:'row'},passBtn));
  const P=i=>[(i%N+1)*cell,((i/N|0)+1)*cell];
  function draw(){
    cx.fillStyle='#e8c27a';cx.fillRect(0,0,sz,sz);cx.strokeStyle='#5b4220';cx.lineWidth=1;
    for(let k=1;k<=N;k++){cx.beginPath();cx.moveTo(cell,k*cell);cx.lineTo(N*cell,k*cell);cx.moveTo(k*cell,cell);cx.lineTo(k*cell,N*cell);cx.stroke()}
    cx.fillStyle='#5b4220';for(const [x,y] of [[2,2],[6,2],[4,4],[2,6],[6,6]]){cx.beginPath();cx.arc((x+1)*cell,(y+1)*cell,3,0,7);cx.fill()}
    for(let i=0;i<NN;i++){const [x,y]=P(i),c=board[i];
      if(c){cx.beginPath();cx.arc(x,y,cell*.46,0,7);cx.fillStyle=c===1?'#111827':'#f8fafc';cx.fill();cx.strokeStyle='#111827';cx.lineWidth=1;cx.stroke()}
      else if(finalTerr&&finalTerr[i]){cx.fillStyle=finalTerr[i]===1?'#111827':'#f8fafc';cx.strokeStyle='#111827';cx.fillRect(x-cell*.15,y-cell*.15,cell*.3,cell*.3);cx.strokeRect(x-cell*.15,y-cell*.15,cell*.3,cell*.3)}}
    if(last>=0&&board[last]){const [x,y]=P(last);cx.strokeStyle=board[last]===1?'#f8fafc':'#ef4444';cx.lineWidth=2;cx.beginPath();cx.arc(x,y,cell*.2,0,7);cx.stroke()}
    if(ko>=0){const [x,y]=P(ko);cx.strokeStyle='#ef4444';cx.lineWidth=2;cx.strokeRect(x-cell*.2,y-cell*.2,cell*.4,cell*.4)}
    info.textContent=G.t('⚫ You captured {0}   •   ⚪ CPU captured {1}',caps[1],caps[2]);
  }
  function commit(i,c){const r=place(board,i,c,ko);if(!r)return false;board=r.b;caps[c]+=r.cap;ko=r.ko;last=i;passes=0;moveNo++;if(r.cap){G.vibe(15);G.beep(220,.08)}else G.beep(440,.04);return true}
  function finish(){
    over=true;const s=score(board);finalTerr=s.terr;draw();passBtn.disabled=true;
    const d=s.black-s.white;const msg=d>0?G.t('You win by {0} 🎉',d):G.t('CPU wins by {0}',-d);
    say(G.t('Black {0} – White {1} (komi 6.5). {2}',s.black,s.white,msg));
    G.overlay(G.t('Game over'),G.t('Black {0}  •  White {1}\n{2}',s.black,s.white,msg),[[G.t('Close'),()=>{}]]);
  }
  function doPass(c){passes++;ko=-1;last=-1;turn=3-c;draw();
    if(passes>=2){finish();return}
    if(c===1){say(G.t('You passed'));cpuTurn()}else say(G.t('CPU passed — your move (or pass to end)'))}
  async function click(e){
    if(busy||over||turn!==1)return;
    const [px,py]=cv.pos(e),x=Math.round(px/cell)-1,y=Math.round(py/cell)-1;
    if(x<0||y<0||x>=N||y>=N)return;
    if(!commit(y*N+x,1)){say(board[y*N+x]?G.t('Occupied'):y*N+x===ko?G.t('Ko — play elsewhere first'):G.t('Illegal (suicide)'));return}
    turn=2;draw();cpuTurn();
  }
  cv.addEventListener('click',click);
  function playout(b,c,ko0){
    let pass=0,k=ko0,n=0;
    while(pass<2&&n<110){
      const em=[];for(let i=0;i<NN;i++)if(b[i]===0)em.push(i);
      let mv=null;const st=G.rand(em.length||1);
      for(let t=0;t<em.length;t++){const i=em[(st+t)%em.length];if(isEye(b,i,c))continue;const r=place(b,i,c,k);if(r){mv=r;break}}
      if(mv){b=mv.b;k=mv.ko;pass=0}else{pass++;k=-1}
      c=3-c;n++;
    }
    const s=score(b);return s.white>s.black;
  }
  async function cpuTurn(){
    busy=true;say(G.t('CPU thinking…'));await G.sleep(150);
    const cands=[];
    for(let i=0;i<NN;i++){if(board[i]||isEye(board,i,2))continue;const r=place(board,i,2,ko);if(!r)continue;
      const g=group(r.b,i);let bonus=r.cap*0.04;if(g.libs===1&&r.cap===0)bonus-=.25;
      cands.push({i,r,bonus,w:0,n:0})}
    const cur=score(board);
    let choice=null;
    if(cands.length){
      const t0=performance.now();
      while(performance.now()-t0<600){for(const c of cands){c.n++;if(playout(c.r.b,1,c.r.ko))c.w++}}
      for(const c of cands)c.v=c.w/c.n+c.bonus;
      cands.sort((a,b)=>b.v-a.v);choice=cands[0];
      // pass if the best move does not improve the outcome and the position is settled
      const ahead=cur.white>cur.black;
      if(passes>=1&&ahead)choice=null;
      else if(choice.w/choice.n<.08)choice=null;
      else if(moveNo>70&&ahead&&choice.r.cap===0)choice=null;
      else if(moveNo>140)choice=null;
    }
    busy=false;
    if(choice){commit(choice.i,2);turn=1;draw();say(caps[2]?G.t('Your turn'):G.t('Your turn (black)'));}
    else doPass(2);
  }
  draw();say(G.t('You are Black ⚫ — tap an intersection'));
}});
