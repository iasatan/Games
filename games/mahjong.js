G.tr({'Mahjong':'Mahjong','Match free tiles, turtle layout':'Párosítsd a szabad lapokat, teknős elrendezés','New':'Új','Undo':'Vissza','Hint':'Súgó','Shuffle':'Keverés','Could not shuffle – try Undo or New':'Nem lehet keverni – próbáld a Vissza vagy Új gombot','No moves left – shuffle!':'Nincs több lépés – keverj!','That tile is blocked':'Ez a lap le van zárva','Tiles: {0}  •  Matches: {1}':'Lapok: {0}  •  Párok: {1}','Cleared in {0}s 🎉 (best {1}s)':'Kész {0} mp alatt 🎉 (rekord: {1} mp)','Board cleared! 🎉':'Pálya kész! 🎉','Time {0}s':'Idő: {0} mp','New game':'Új játék','No moves left!':'Nincs több lépés!','No more moves':'Nincs több lépés','Shuffle the remaining tiles?':'Megkeverjük a megmaradt lapokat?'});
G.register({id:'mahjong',name:'Mahjong',icon:'🀄',mp:false,desc:'Match free tiles, turtle layout',start(root){
  const say=G.status(root);
  // positions in half-tile units: [x,y,z]
  const P=[];
  const rows=[[0,11],[2,9],[1,10],[0,11],[0,11],[1,10],[2,9],[0,11]];
  rows.forEach(([a,b],r)=>{for(let c=a;c<=b;c++)P.push([c*2,r*2,0])});
  P.push([-2,7,0],[24,7,0],[26,7,0]);
  const block=(x0,x1,y0,y1,z)=>{for(let r=y0;r<=y1;r++)for(let c=x0;c<=x1;c++)P.push([c*2,r*2,z])};
  block(3,8,1,6,1);block(4,7,2,5,2);block(5,6,3,4,3);P.push([11,7,4]);
  const N=P.length;
  const over=[],lft=[],rgt=[];
  for(let i=0;i<N;i++){over.push([]);lft.push([]);rgt.push([])}
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){
    if(i===j)continue;const dx=P[j][0]-P[i][0],dy=P[j][1]-P[i][1],dz=P[j][2]-P[i][2];
    if(Math.abs(dy)>=2)continue;
    if(dz===1&&Math.abs(dx)<2)over[i].push(j);
    if(dz===0&&dx===-2)lft[i].push(j);
    if(dz===0&&dx===2)rgt[i].push(j)}
  const freeIn=(i,pr)=>pr[i]&&!over[i].some(j=>pr[j])&&(!lft[i].some(j=>pr[j])||!rgt[i].some(j=>pr[j]));
  const grp=k=>k<34?k:k<38?34:35;
  const FACE=(k)=>{
    if(k<9)return[k+1,'●','#2563eb'];if(k<18)return[k-8,'竹','#15803d'];if(k<27)return[k-17,'萬','#dc2626'];
    if(k<31)return['東南西北'[k-27],'','#0f172a'];if(k<34)return[['中','發','白'][k-31],'',['#dc2626','#15803d','#2563eb'][k-31]];
    if(k<38)return['梅蘭菊竹'[k-34],'花','#db2777'];return['春夏秋冬'[k-38],'季','#d97706']};

  const hu=Math.min(innerWidth-24,540)/30,vu=hu*1.45,BWpx=hu*30,BHpx=vu*16+10;
  let face,present,plan,hist,sel=-1,hinted=null,left,over_=false,t0;
  const tiles=[];
  const board=G.h('div',{style:`position:relative;width:${BWpx}px;height:${BHpx}px;margin-top:6px;touch-action:manipulation`});
  const bar=G.h('div',{class:'row'});
  const btn=(t,f)=>G.h('button',{class:'btn alt',style:'padding:9px 10px;margin:3px',onclick:f},t);
  root.append(bar,board);
  bar.append(btn(G.t('New'),newGame),btn(G.t('Undo'),undo),btn(G.t('Hint'),hint),btn(G.t('Shuffle'),()=>shuffle(false)));

  // Assign faces by playing the empty layout forward with random matching pairs, so the deal is always solvable
  function build(idx,pairs){
    for(let tr=0;tr<500;tr++){
      const pr=Array(N).fill(false);idx.forEach(i=>pr[i]=true);
      const f={},pl=[];let ok=true;
      for(const [a,b] of G.shuffle(pairs.slice())){
        const fr=idx.filter(i=>freeIn(i,pr));
        if(fr.length<2){ok=false;break}
        const i=fr.splice(G.rand(fr.length),1)[0],j=fr[G.rand(fr.length)];
        f[i]=a;f[j]=b;pr[i]=pr[j]=false;pl.push([i,j])}
      if(ok)return{f,pl}}
    return null}
  function newGame(){
    const ks=[];for(let k=0;k<34;k++)for(let n=0;n<4;n++)ks.push(k);for(let k=34;k<42;k++)ks.push(k);
    const pairs=pairUp(ks),r=build([...Array(N).keys()],pairs);
    face=[];for(const i in r.f)face[i]=r.f[i];plan=r.pl;
    present=Array(N).fill(true);left=N;hist=[];sel=-1;hinted=null;over_=false;t0=Date.now();
    paint();check()}
  function pairUp(ks){
    const by={};ks.forEach(k=>(by[grp(k)]??=[]).push(k));
    const ps=[];for(const g in by){G.shuffle(by[g]);for(let i=0;i<by[g].length;i+=2)ps.push([by[g][i],by[g][i+1]])}
    return ps}
  function shuffle(auto){
    if(over_)return;
    const idx=[];present.forEach((p,i)=>p&&idx.push(i));
    if(idx.length<2)return;
    const r=build(idx,pairUp(idx.map(i=>face[i])));
    if(!r){say(G.t('Could not shuffle – try Undo or New'));return}
    for(const i in r.f)face[i]=r.f[i];plan=r.pl;sel=-1;hinted=null;hist=[];paint();check();G.vibe(15)}
  function pairs(){
    const fr=[];present.forEach((p,i)=>freeIn(i,present)&&fr.push(i));const out=[];
    for(let a=0;a<fr.length;a++)for(let b=a+1;b<fr.length;b++)if(grp(face[fr[a]])===grp(face[fr[b]]))out.push([fr[a],fr[b]]);
    return out}
  function solve(){
    const pr=present.slice(),seen=new Set(),path=[];let nodes=0,n=left;
    const rec=()=>{
      if(n===0)return true;
      if(++nodes>40000)return false;
      const key=pr.map(x=>x?1:0).join('');if(seen.has(key))return false;seen.add(key);
      const fr=[];pr.forEach((p,i)=>p&&freeIn(i,pr)&&fr.push(i));
      const mv=[];
      for(let a=0;a<fr.length;a++)for(let b=a+1;b<fr.length;b++)if(grp(face[fr[a]])===grp(face[fr[b]]))mv.push([fr[a],fr[b],P[fr[a]][2]+P[fr[b]][2]+Math.random()]);
      mv.sort((x,y)=>y[2]-x[2]);
      for(const [i,j] of mv){pr[i]=pr[j]=false;n-=2;path.push([i,j]);if(rec())return true;path.pop();n+=2;pr[i]=pr[j]=true}
      return false};
    return rec()?path:null}
  function hint(){
    if(over_)return;
    if(!plan)plan=solve();
    let m=plan&&plan[0];
    if(!m){const ps=pairs();m=ps.length?ps[G.rand(ps.length)]:null}
    if(!m){say(G.t('No moves left – shuffle!'));return}
    hinted=m;sel=-1;paint();
    G.later(()=>{if(hinted===m){hinted=null;paint()}},1800)}
  function remove(i,j){
    hist.push({i,j,plan:plan&&plan.map(p=>p.slice())});
    if(plan){const k=plan.findIndex(p=>(p[0]===i&&p[1]===j)||(p[0]===j&&p[1]===i));k>=0?plan.splice(k,1):plan=null}
    present[i]=present[j]=false;left-=2;sel=-1;hinted=null;G.vibe(8);G.beep(520,.06);paint();check()}
  function undo(){
    if(!hist.length||over_)return;
    const h=hist.pop();present[h.i]=present[h.j]=true;left+=2;plan=h.plan;sel=-1;hinted=null;paint();check()}
  function tap(i){
    if(over_||!present[i])return;
    if(!freeIn(i,present)){say(G.t('That tile is blocked'));G.vibe(20);return}
    hinted=null;
    if(sel===i)sel=-1;
    else if(sel>=0&&grp(face[sel])===grp(face[i])){remove(sel,i);return}
    else sel=i;
    paint()}
  function paint(){
    board.innerHTML='';
    const order=[...Array(N).keys()].filter(i=>present[i]);
    for(const i of order){
      const [x,y,z]=P[i],[a,b,col]=FACE(face[i]),fr=freeIn(i,present),isH=hinted&&(hinted[0]===i||hinted[1]===i);
      const w=2*hu,h=2*vu;
      const d=G.h('div',{style:`position:absolute;left:${(x+2)*hu-z*2.5}px;top:${y*vu-z*2.5+4}px;width:${w}px;height:${h}px;z-index:${z+1};border-radius:3px;border:1px solid #a8a29e;border-right:3px solid #a8a29e;border-bottom:3px solid #8b8680;box-shadow:1px 1px 3px #0004;background:${i===sel?'#bae6fd':isH?'#fde68a':fr?'#fffbeb':'#d9d6d0'};${isH||i===sel?'outline:2px solid '+(isH?'#f59e0b':'#0284c7')+';':''}display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:700;line-height:1;overflow:hidden;color:${col};`,'data-i':i,'data-k':face[i],'data-f':fr?1:0},
        G.h('div',{style:`font-size:${Math.round(hu*(b?1.05:1.5))}px;opacity:${fr?1:.7}`},a),b?G.h('div',{style:`font-size:${Math.round(hu*.85)}px;margin-top:1px;opacity:${fr?1:.7}`},b):null);
      d.addEventListener('click',()=>tap(i));board.append(d)}
    const pc=pairs().length;
    if(!over_)say(G.t('Tiles: {0}  •  Matches: {1}',left,pc));
  }
  function check(){
    if(over_)return;
    if(left===0){over_=true;const s=Math.round((Date.now()-t0)/1000),b=G.best('mahjong',s,true);say(G.t('Cleared in {0}s 🎉 (best {1}s)',s,b));G.overlay(G.t('Board cleared! 🎉'),G.t('Time {0}s',s),[[G.t('New game'),newGame]]);return}
    if(!pairs().length){say(G.t('No moves left!'));G.overlay(G.t('No more moves'),G.t('Shuffle the remaining tiles?'),[[G.t('Shuffle'),()=>shuffle(true)],[G.t('Undo'),undo],[G.t('New game'),newGame]])}}
  newGame();
}});
