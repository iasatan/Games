G.tr({'Ludo':'Ki nevet a végén','Race your tokens home':'Told haza a bábuidat','Red':'Piros','Green':'Zöld','Yellow':'Sárga','Blue':'Kék','🎲 Roll':'🎲 Dobás','{0} rolled three 6s — turn lost':'{0} háromszor dobott 6-ost — kimarad','{0} rolled {1} — no move':'{0} {1}-et dobott — nem léphet','Moving…':'Lépés…','You rolled {0} — tap a token':'{0}-et dobtál — koppints egy bábura','{0} rolled {1}':'{0} {1}-et dobott','{0} captured {1} token!':'{0} leütött {1} bábut!','{0} captured {1} tokens!':'{0} leütött {1} bábut!','You win! 🎉':'Nyertél! 🎉','{0} wins':'{0} nyert','All four tokens are home.':'Mind a négy bábu hazaért.','Close':'Bezár','6! Roll again':'6-os! Dobj újra','Your turn — roll the dice':'Te jössz — dobj a kockával','{0} rolls again':'{0} újra dob',"{0}'s turn":'{0} köre','You are Blue 🔵 — roll a 6 to leave base':'Te vagy a Kék 🔵 — dobj 6-ost a kijutáshoz'});
G.register({id:'ludo',name:'Ludo',icon:'🎯',mp:true,desc:'Race your tokens home',start(root){
  const say=G.status(root);
  // build the 52-cell clockwise track
  const track=[];
  [[1,6,1,0,5],[6,5,0,-1,6],[7,0,1,0,2],[8,1,0,1,5],[9,6,1,0,6],[14,7,0,1,2],[13,8,-1,0,5],[8,9,0,1,6],[7,14,-1,0,2],[6,13,0,-1,5],[5,8,-1,0,6],[0,7,0,-1,2]]
    .forEach(([x,y,dx,dy,n])=>{for(let k=0;k<n;k++)track.push([x+dx*k,y+dy*k])});
  const COL=['#ef4444','#22c55e','#eab308','#3b82f6'],NAME=['Red','Green','Yellow','Blue'];
  const START=[0,13,26,39],ORG=[[0,0],[9,0],[9,9],[0,9]];
  const HOME=[[1,7,1,0],[7,1,0,1],[13,7,-1,0],[7,13,0,-1]]; // home column start + direction
  const SAFE=new Set([0,8,13,21,26,34,39,47]);
  const HUMAN=3;
  // pr: -1 base, 0..50 track, 51..55 home column, 56 finished
  let tok=[0,1,2,3].map(()=>[-1,-1,-1,-1]),turn=HUMAN,roll=0,busy=false,over=false,legal=[],sixes=0,move=null;
  const abs=(p,pr)=>(START[p]+pr)%52;
  function legalMoves(p,r){
    const out=[];
    for(let t=0;t<4;t++){const pr=tok[p][t];
      if(pr===-1){if(r===6)out.push(t)}
      else if(pr<56&&pr+r<=56)out.push(t)}
    return out;
  }
  const sz=Math.min(innerWidth-16,420),cs=sz/15;
  const [cv,cx]=G.canvas(root,sz,sz);cv.style.background='#fff';
  const dieEl=G.h('div',{style:'font-size:3rem;min-width:60px;text-align:center'},'🎲'),F='⚀⚁⚂⚃⚄⚅';
  const rollBtn=G.h('button',{class:'btn',onclick:()=>humanRoll()},G.t('🎲 Roll'));
  root.append(G.h('div',{class:'row',style:'gap:8px;margin-top:6px'},rollBtn,dieEl));
  function cellPos(p,pr,t){
    if(pr<0){const o=ORG[p],k=t;return [(o[0]+1.5+(k%2)*2+.0)*cs,(o[1]+1.5+((k/2)|0)*2)*cs]}
    if(pr<=50){const c=track[abs(p,pr)];return [(c[0]+.5)*cs,(c[1]+.5)*cs]}
    const h=HOME[p];if(pr===56)return [7.5*cs,7.5*cs];
    const k=pr-51;return [(h[0]+h[2]*k+.5)*cs,(h[1]+h[3]*k+.5)*cs];
  }
  function draw(){
    cx.fillStyle='#fff';cx.fillRect(0,0,sz,sz);
    for(let p=0;p<4;p++){const o=ORG[p];cx.fillStyle=COL[p]+'55';cx.fillRect(o[0]*cs,o[1]*cs,6*cs,6*cs);
      cx.fillStyle='#fff';cx.fillRect((o[0]+1)*cs,(o[1]+1)*cs,4*cs,4*cs);
      for(let k=0;k<4;k++){cx.beginPath();cx.arc((o[0]+1.5+(k%2)*2+0)*cs,(o[1]+1.5+((k/2)|0)*2)*cs,cs*.7,0,7);cx.fillStyle=COL[p]+'33';cx.fill()}}
    cx.lineWidth=1;cx.strokeStyle='#94a3b8';
    track.forEach((c,i)=>{cx.fillStyle='#f8fafc';const si=START.indexOf(i);if(si>=0)cx.fillStyle=COL[si]+'99';cx.fillRect(c[0]*cs,c[1]*cs,cs,cs);cx.strokeRect(c[0]*cs,c[1]*cs,cs,cs);
      if(SAFE.has(i)&&si<0){cx.fillStyle='#94a3b8';cx.font=`${cs*.7}px sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText('★',(c[0]+.5)*cs,(c[1]+.55)*cs)}});
    for(let p=0;p<4;p++){const h=HOME[p];for(let k=0;k<5;k++){const x=h[0]+h[2]*k,y=h[1]+h[3]*k;cx.fillStyle=COL[p]+'aa';cx.fillRect(x*cs,y*cs,cs,cs);cx.strokeRect(x*cs,y*cs,cs,cs)}}
    // centre
    const m=7.5*cs;
    const tri=[[[6,6],[6,9]],[[6,6],[9,6]],[[9,6],[9,9]],[[6,9],[9,9]]];
    tri.forEach((e,i)=>{cx.beginPath();cx.moveTo(e[0][0]*cs,e[0][1]*cs);cx.lineTo(e[1][0]*cs,e[1][1]*cs);cx.lineTo(m,m);cx.closePath();cx.fillStyle=COL[i]+'cc';cx.fill()});
    // tokens
    const pos={};
    for(let p=0;p<4;p++)for(let t=0;t<4;t++){const pr=tok[p][t],[x,y]=cellPos(p,pr,t),k=pr===-1?'b'+p+t:Math.round(x)+','+Math.round(y);(pos[k]=pos[k]||[]).push({p,t,x,y})}
    for(const k in pos){const L=pos[k];L.forEach((o,i)=>{
      const off=L.length>1?(i-(L.length-1)/2)*cs*.28:0,r=cs*(L.length>1?.32:.4),x=o.x+off,y=o.y;
      cx.beginPath();cx.arc(x,y,r,0,7);cx.fillStyle=COL[o.p];cx.fill();cx.strokeStyle='#0f172a';cx.lineWidth=1.5;cx.stroke();
      if(turn===HUMAN&&legal.includes(o.t)&&o.p===HUMAN){cx.beginPath();cx.arc(x,y,r+4,0,7);cx.strokeStyle='#0f172a';cx.lineWidth=3;cx.setLineDash([4,3]);cx.stroke();cx.setLineDash([])}
      o.dx=x;o.dy=y})}
    cv._pos=pos;
  }
  function tokenAt(x,y){let best=null,bd=(cs*1.3)**2;
    for(const k in cv._pos)for(const o of cv._pos[k])if(o.p===HUMAN&&legal.includes(o.t)){const d=(o.dx-x)**2+(o.dy-y)**2;if(d<bd){bd=d;best=o.t}}
    return best}
  cv.addEventListener('click',e=>{if(busy||over||turn!==HUMAN||!roll)return;const [x,y]=cv.pos(e),t=tokenAt(x,y);if(t!=null)doMove(HUMAN,t)});
  function humanRoll(){if(busy||over||turn!==HUMAN||roll)return;rollBtn.disabled=true;doRoll(HUMAN)}
  async function doRoll(p){
    busy=true;
    for(let i=0;i<6;i++){dieEl.textContent=F[G.rand(6)];await G.sleep(60)}
    roll=1+G.rand(6);dieEl.textContent=F[roll-1];dieEl.style.color=COL[p];G.beep(500,.05);
    if(roll===6)sixes++;else sixes=0;
    if(sixes===3){say(G.t('{0} rolled three 6s — turn lost',G.t(NAME[p])));await G.sleep(1000);sixes=0;busy=false;return endTurn(p,false)}
    legal=legalMoves(p,roll);
    if(!legal.length){say(G.t('{0} rolled {1} — no move',G.t(NAME[p]),roll));await G.sleep(900);busy=false;return endTurn(p,false)}
    if(p===HUMAN){
      if(legal.length===1||new Set(legal.map(t=>tok[p][t])).size===1){say(G.t('Moving…'));await G.sleep(350);busy=false;return doMove(p,legal[0])}
      say(G.t('You rolled {0} — tap a token',roll));busy=false;draw();return;
    }
    say(G.t('{0} rolled {1}',G.t(NAME[p]),roll));await G.sleep(500);
    busy=false;doMove(p,cpuChoose(p));
  }
  function cpuChoose(p){
    let best=legal[0],bv=-1e9;
    for(const t of legal){const pr=tok[p][t],np=pr===-1?0:pr+roll;let v=Math.random()*3+np*.2;
      if(pr===-1)v+=35;
      if(np===56)v+=60;else if(np>50)v+=15;
      if(np<=50){const a=abs(p,np);
        for(let q=0;q<4;q++)if(q!==p)for(let u=0;u<4;u++){const o=tok[q][u];if(o>=0&&o<=50&&abs(q,o)===a&&!SAFE.has(a))v+=50+o;}
        if(SAFE.has(a))v+=10;
        if(threat(p,a))v-=18}
      if(pr>=0&&pr<=50&&threat(p,abs(p,pr)))v+=15;
      if(v>bv){bv=v;best=t}}
    return best;
  }
  function threat(p,a){ // opponent token 1-6 behind this cell, on a non-safe cell
    if(SAFE.has(a))return false;
    for(let q=0;q<4;q++)if(q!==p)for(let u=0;u<4;u++){const o=tok[q][u];if(o>=0&&o<=50){const d=(a-abs(q,o)+52)%52;if(d>=1&&d<=6)return true}}
    return false;
  }
  async function doMove(p,t){
    busy=true;legal=[];draw();
    const from=tok[p][t];
    if(from===-1){tok[p][t]=0;draw();await G.sleep(250)}
    else for(let i=0;i<roll;i++){tok[p][t]++;draw();G.beep(260+tok[p][t]*3,.03);await G.sleep(130)}
    const pr=tok[p][t];let capt=0;
    if(pr<=50){const a=abs(p,pr);
      if(!SAFE.has(a))for(let q=0;q<4;q++)if(q!==p)for(let u=0;u<4;u++){const o=tok[q][u];if(o>=0&&o<=50&&abs(q,o)===a){tok[q][u]=-1;capt++}}}
    draw();
    if(capt){G.vibe(30);G.beep(120,.2);say(capt>1?G.t('{0} captured {1} tokens!',G.t(NAME[p]),capt):G.t('{0} captured {1} token!',G.t(NAME[p]),capt));await G.sleep(700)}
    if(tok[p].every(x=>x===56)){over=true;busy=false;say(p===HUMAN?G.t('You win! 🎉'):G.t('{0} wins',G.t(NAME[p])));G.overlay(p===HUMAN?G.t('You win! 🎉'):G.t('{0} wins',G.t(NAME[p])),G.t('All four tokens are home.'),[[G.t('Close'),()=>{}]]);return}
    busy=false;endTurn(p,roll===6);
  }
  function endTurn(p,again){
    roll=0;legal=[];
    if(!again){turn=(p+1)%4;sixes=0}
    else turn=p;
    draw();
    if(turn===HUMAN){rollBtn.disabled=false;say(again?G.t('6! Roll again'):G.t('Your turn — roll the dice'))}
    else{rollBtn.disabled=true;say(again?G.t('{0} rolls again',G.t(NAME[turn])):G.t("{0}'s turn",G.t(NAME[turn])));G.later(()=>doRoll(turn),600)}
  }
  draw();say(G.t('You are Blue 🔵 — roll a 6 to leave base'));
}});
