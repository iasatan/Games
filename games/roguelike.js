G.tr({
  'Dungeon Crawl':'Kazamata','10 floors, permadeath':'10 szint, végleges halál',
  'Rat':'Patkány','Bat':'Denevér','Snake':'Kígyó','Goblin':'Goblin','Skeleton':'Csontváz','Orc':'Ork','Ghost':'Szellem','Gorilla':'Gorilla','Demon':'Démon','Dragon':'Sárkány',
  'Dagger':'Tőr','Short sword':'Rövid kard','Mace':'Buzogány','Sword':'Kard','Axe':'Balta','War hammer':'Csatakalapács','Greatsword':'Hosszú kard','Blade of Dawn':'Hajnal pengéje',
  'Leather':'Bőrpáncél','Studded':'Szegecselt','Chain mail':'Láncing','Scale mail':'Pikkelypáncél','Plate':'Lemezpáncél','Mithril':'Mithril',
  'Find the stairs ▼. Swipe or use the pad to move.':'Keresd a lépcsőt ▼. Húzással vagy a gombokkal mozogj.','Floor {0}.':'{0}. szint.',
  'F{0} ❤️{1}/{2} ⚔️{3} 🛡️{4} 🧪{5} Lv{6} 💰{7}':'E{0} ❤️{1}/{2} ⚔️{3} 🛡️{4} 🧪{5} Sz{6} 💰{7}',
  'You died ☠️':'Meghaltál ☠️','{0}. Floor {1}, score {2} (best {3})':'{0}. {1}. szint, pontszám: {2} (rekord: {3})','New run':'Új játék',
  'Escaped the dungeon! 🏆':'Kijutottál a kazamatából! 🏆','You conquered all {0} floors. Score {1} (best {2})':'Mind a(z) {0} szintet meghódítottad. Pontszám: {1} (rekord: {2})',
  'Level up! You are level {0}.':'Szintet léptél! Most a(z) {0}. szinten vagy.','LEVEL UP':'SZINTLÉPÉS',
  '+{0} gold':'+{0} arany','You found a health potion 🧪':'Találtál egy gyógyitalt 🧪',
  'Equipped {0} (+{1} ⚔️)':'Felszerelted: {0} (+{1} ⚔️)','{0} is worse than yours; left it.':'{0} rosszabb a tiédnél, ott hagytad.','Wearing {0} (+{1} 🛡️)':'Viseled: {0} (+{1} 🛡️)',
  'The {0} hits you for {1}.':'{0} {1} sebzést okozott neked.','Slain by a {0}':'Megölt: {0}',
  'You slay the {0}! (+{1})':'Legyőzted: {0}! (+{1})','You hit the {0} for {1}.':'Eltaláltad: {0}, {1} sebzés.',
  'You wait.':'Vársz.','No potions.':'Nincs több italod.','Already at full health.':'Az életerőd már tele van.','You drink a potion.':'Megittál egy gyógyitalt.',
  '🧪 Drink':'🧪 Ivás','⏳ Wait':'⏳ Várás'
});
G.register({id:'roguelike',name:'Dungeon Crawl',icon:'🗡️',mp:false,desc:'Dungeon adventure - defeat monsters',start(root,savedState){
  const MW=40,MH=30,MAXD=10,VW=13,T=Math.floor(Math.min(360,innerWidth-24)/VW),VH=Math.max(9,Math.min(13,Math.floor((innerHeight-330)/T)));
  const say=G.status(root),log=G.h('div',{class:'info',style:'min-height:2.6em;max-width:'+(VW*T)+'px'}),[cv,x]=G.canvas(root,VW*T,VH*T);
  root.insertBefore(log,cv);
  const MON=[['Rat','🐀',3,2,3,1],['Bat','🦇',4,2,4,1],['Snake','🐍',7,3,6,2],['Goblin','👺',9,4,9,3],['Skeleton','💀',12,5,12,4],['Orc','👹',18,6,16,5],['Ghost','👻',16,7,20,6],['Gorilla','🦍',28,8,28,7],['Demon','😈',34,10,40,8],['Dragon','🐉',70,13,150,10]];
  const WEAP=[['Dagger',1],['Short sword',2],['Mace',3],['Sword',4],['Axe',5],['War hammer',6],['Greatsword',8],['Blade of Dawn',10]];
  const ARM=[['Leather',1],['Studded',2],['Chain mail',3],['Scale mail',4],['Plate',5],['Mithril',7]];
  let gameState=savedState||{depth:1,score:0,over:false};let map,seen,vis,rooms,mons,items,pl=gameState.pl,depth=gameState.depth,turn=0,score=gameState.score,over=gameState.over,floats=[],stairs,flash=0,dist;
  const inb=(a,b)=>a>=0&&b>=0&&a<MW&&b<MH,floor=(a,b)=>inb(a,b)&&map[b][a]===0;
  const msg=t=>log.textContent=t;
  const gen=d=>{
    for(;;){
      const m=Array.from({length:MH},()=>new Array(MW).fill(1)),rs=[];
      for(let k=0;k<80&&rs.length<7+Math.min(4,d>>1);k++){
        const w=4+G.rand(6),h=4+G.rand(5),rx=1+G.rand(MW-w-2),ry=1+G.rand(MH-h-2);
        if(rs.some(r=>rx<r.x+r.w+2&&rx+w+2>r.x&&ry<r.y+r.h+2&&ry+h+2>r.y))continue;
        rs.push({x:rx,y:ry,w,h,cx:rx+(w>>1),cy:ry+(h>>1)});for(let j=ry;j<ry+h;j++)for(let i=rx;i<rx+w;i++)m[j][i]=0}
      if(rs.length<5)continue;
      const cor=(a,b)=>{let cx=a.cx,cy=a.cy;const hf=Math.random()<.5;
        const H=()=>{while(cx!==b.cx){cx+=Math.sign(b.cx-cx);m[cy][cx]=0}},V=()=>{while(cy!==b.cy){cy+=Math.sign(b.cy-cy);m[cy][cx]=0}};hf?(H(),V()):(V(),H())};
      for(let i=1;i<rs.length;i++)cor(rs[i-1],rs[i]);
      if(rs.length>5)cor(rs[0],rs[rs.length-1]);
      return {m,rs}}};
  const bfs=(sx,sy,block)=>{const D=Array.from({length:MH},()=>new Array(MW).fill(-1));D[sy][sx]=0;const q=[[sx,sy]];
    for(let h=0;h<q.length;h++){const [a,b]=q[h];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=a+dx,ny=b+dy;if(inb(nx,ny)&&map[ny][nx]===0&&D[ny][nx]<0){D[ny][nx]=D[b][a]+1;q.push([nx,ny])}}}return D};
  const freeCell=r=>{for(let k=0;k<50;k++){const a=r.x+G.rand(r.w),b=r.y+G.rand(r.h);if(!mons.some(m=>m.x===a&&m.y===b)&&!items.some(i=>i.x===a&&i.y===b)&&!(pl&&pl.x===a&&pl.y===b)&&!(stairs.x===a&&stairs.y===b))return [a,b]}return null};
  const mkMon=(t,a,b)=>{const hp=Math.round(t[2]*(1+depth*.06));return{n:t[0],e:t[1],hp,mhp:hp,atk:t[3]+(depth>>2),xp:t[4],x:a,y:b,awake:0,bat:t[0]==='Bat',boss:t[0]==='Dragon'}};
  const newFloor=d=>{
    depth=d;const g=gen(d);map=g.m;rooms=g.rs;seen=Array.from({length:MH},()=>new Array(MW).fill(0));
    const s=rooms[0];if(!pl)pl={hp:30,mhp:30,lvl:1,xp:0,pots:1,weap:null,arm:null,x:0,y:0};
    pl.x=s.cx;pl.y=s.cy;
    const D0=bfs(pl.x,pl.y);let far=rooms[1];for(const r of rooms)if(D0[r.cy][r.cx]>D0[far.cy][far.cx])far=r;
    stairs={x:far.cx,y:far.cy};mons=[];items=[];
    const pool=MON.filter(t=>t[5]<=d&&t[5]>d-5&&t[0]!=='Dragon');
    for(const r of rooms){if(r===s)continue;const n=1+G.rand(2)+(d>5?1:0)+(r===far?1:0);
      for(let k=0;k<n;k++){const c=freeCell(r);if(c)mons.push(mkMon(pool[G.rand(pool.length)],...c))}
      if(Math.random()<.4){const c=freeCell(r);if(c)items.push({x:c[0],y:c[1],k:'gold',v:5+G.rand(10)*d})}
      if(Math.random()<.35){const c=freeCell(r);if(c)items.push({x:c[0],y:c[1],k:'pot'})}
      if(Math.random()<.18){const c=freeCell(r),t=Math.min(WEAP.length-1,G.rand(2+Math.ceil(d*.7)));if(c)items.push({x:c[0],y:c[1],k:'weap',v:t})}
      if(Math.random()<.18){const c=freeCell(r),t=Math.min(ARM.length-1,G.rand(1+Math.ceil(d*.55)));if(c)items.push({x:c[0],y:c[1],k:'arm',v:t})}}
    if(d===MAXD){const c=freeCell(far);if(c)mons.push(mkMon(MON[9],...c))}
    if(!items.some(i=>i.k==='pot')){const c=freeCell(rooms[1]);if(c)items.push({x:c[0],y:c[1],k:'pot'})}
    fov();msg(d===1?G.t('Find the stairs ▼. Swipe or use the pad to move.'):G.t('Floor {0}.',d));hud()};
  const fov=()=>{vis=Array.from({length:MH},()=>new Array(MW).fill(0));const R=7;
    for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){if(i*i+j*j>R*R+2)continue;const tx=pl.x+i,ty=pl.y+j;if(!inb(tx,ty))continue;
      const n=Math.max(Math.abs(i),Math.abs(j));let ok=true;
      for(let s=1;s<n;s++){const px=Math.round(pl.x+i*s/n),py=Math.round(pl.y+j*s/n);if(map[py][px]===1){ok=false;break}}
      if(ok){vis[ty][tx]=1;seen[ty][tx]=1}}};
  const wAtk=()=>2+(pl.weap?pl.weap.v:0)+pl.lvl-1+(pl.weap?0:0),aDef=()=>pl.arm?pl.arm.v:0;
  const hud=()=>say(G.t('F{0} ❤️{1}/{2} ⚔️{3} 🛡️{4} 🧪{5} Lv{6} 💰{7}',depth,pl.hp,pl.mhp,wAtk(),aDef(),pl.pots,pl.lvl,score));
  const fl=(a,b,t,c)=>floats.push({x:a,y:b,t,c,l:.8});
  const die=why=>{over=true;const b=G.best('roguelike',score);hud();
    G.overlay(G.t('You died ☠️'),G.t('{0}. Floor {1}, score {2} (best {3})',why,depth,score,b),[[G.t('New run'),()=>start()]])};
  const win=()=>{over=true;score+=500+pl.hp*5+pl.lvl*20;const b=G.best('roguelike',score);
    G.overlay(G.t('Escaped the dungeon! 🏆'),G.t('You conquered all {0} floors. Score {1} (best {2})',MAXD,score,b),[[G.t('New run'),()=>start()]])};
  const gain=xp=>{pl.xp+=xp;while(pl.xp>=pl.lvl*12){pl.xp-=pl.lvl*12;pl.lvl++;pl.mhp+=5;pl.hp=Math.min(pl.mhp,pl.hp+8);msg(G.t('Level up! You are level {0}.',pl.lvl));fl(pl.x,pl.y,G.t('LEVEL UP'),'#fde047');G.beep(900,.2)}};
  const pickup=()=>{const i=items.findIndex(t=>t.x===pl.x&&t.y===pl.y);if(i<0)return;const t=items.splice(i,1)[0];
    if(t.k==='gold'){score+=t.v;msg(G.t('+{0} gold',t.v));G.beep(1000,.05)}
    else if(t.k==='pot'){pl.pots++;msg(G.t('You found a health potion 🧪'))}
    else if(t.k==='weap'){const w=WEAP[t.v];if(!pl.weap||w[1]>pl.weap.v){pl.weap={n:w[0],v:w[1]};msg(G.t('Equipped {0} (+{1} ⚔️)',G.t(w[0]),w[1]))}else msg(G.t('{0} is worse than yours; left it.',G.t(w[0])))}
    else if(t.k==='arm'){const a=ARM[t.v];if(!pl.arm||a[1]>pl.arm.v){pl.arm={n:a[0],v:a[1]};msg(G.t('Wearing {0} (+{1} 🛡️)',G.t(a[0]),a[1]))}else msg(G.t('{0} is worse than yours; left it.',G.t(a[0])))}};
  const monsAct=()=>{dist=bfs(pl.x,pl.y);
    for(const m of mons){if(over)return;const d=dist[m.y][m.x];
      if(!m.awake){if(vis[m.y][m.x]||(d>=0&&d<=5))m.awake=1;else continue}
      if(d<0)continue;
      if(d===1){const dmg=Math.max(1,m.atk+G.rand(3)-1-aDef());pl.hp-=dmg;fl(pl.x,pl.y,'-'+dmg,'#f87171');flash=.15;G.vibe(25);G.beep(150,.08);msg(G.t('The {0} hits you for {1}.',G.t(m.n),dmg));
        if(pl.hp<=0){hud();die(G.t('Slain by a {0}',G.t(m.n)));return}continue}
      if(m.bat&&Math.random()<.5){const [dx,dy]=[[1,0],[-1,0],[0,1],[0,-1]][G.rand(4)];if(floor(m.x+dx,m.y+dy)&&!occ(m.x+dx,m.y+dy)){m.x+=dx;m.y+=dy}continue}
      if(d>14)continue;
      let best=null;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=m.x+dx,ny=m.y+dy;if(!inb(nx,ny)||dist[ny][nx]<0||dist[ny][nx]>=d||occ(nx,ny))continue;if(!best||Math.random()<.5)best=[nx,ny]}
      if(best){m.x=best[0];m.y=best[1]}}};
  const occ=(a,b)=>mons.some(m=>m.x===a&&m.y===b)||(pl.x===a&&pl.y===b);
  const endTurn=()=>{turn++;if(turn%10===0&&pl.hp<pl.mhp)pl.hp++;monsAct();fov();hud()};
  const act=(dx,dy)=>{if(over)return;
    const nx=pl.x+dx,ny=pl.y+dy,m=mons.find(q=>q.x===nx&&q.y===ny);
    if(m){const dmg=wAtk()+G.rand(3)-(m.boss?0:0);m.hp-=dmg;m.awake=1;fl(m.x,m.y,'-'+dmg,'#fff');G.beep(300,.05);
      if(m.hp<=0){mons.splice(mons.indexOf(m),1);score+=m.xp;msg(G.t('You slay the {0}! (+{1})',G.t(m.n),m.xp));gain(m.xp);if(Math.random()<.2)items.push({x:m.x,y:m.y,k:'pot'})}
      else msg(G.t('You hit the {0} for {1}.',G.t(m.n),dmg))}
    else if(floor(nx,ny)){pl.x=nx;pl.y=ny;pickup();
      if(nx===stairs.x&&ny===stairs.y){score+=depth*50;if(depth>=MAXD){hud();win();return}G.beep(500,.15);newFloor(depth+1);return}}
    else return;
    endTurn()};
  const wait=()=>{if(!over){msg(G.t('You wait.'));endTurn()}};
  const potion=()=>{if(over)return;if(pl.pots<1){msg(G.t('No potions.'));return}if(pl.hp>=pl.mhp){msg(G.t('Already at full health.'));return}
    pl.pots--;const h=15+depth*2;pl.hp=Math.min(pl.mhp,pl.hp+h);fl(pl.x,pl.y,'+'+h,'#4ade80');msg(G.t('You drink a potion.'));G.beep(700,.1);endTurn()};
  const D={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  const start=()=>{pl=null;over=false;turn=0;score=0;floats=[];newFloor(1)};
  G.swipe(cv,d=>act(...D[d]));
  cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){const [a,b]=cv.pos(e),px=(pl.x-camX())*T+T/2,py=(pl.y-camY())*T+T/2,dx=a-px,dy=b-py;if(Math.hypot(dx,dy)>T/2)act(...D[Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')])}});
  const pad=G.h('div',{class:'row',style:'gap:10px;margin-top:6px'});
  const sb=(t,fn)=>G.h('button',{class:'btn alt',style:'touch-action:none;width:72px;height:56px;font-size:1.1rem;margin:0',onpointerdown:e=>{e.preventDefault();fn()}},t);
  const left=G.h('div');G.dpad(left,d=>act(...D[d]));
  pad.append(sb(G.t('🧪 Drink'),potion),left,sb(G.t('⏳ Wait'),wait));root.append(pad);
  const km={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
  G.keys((k,e)=>{if(km[k]){e.preventDefault();act(...D[km[k]])}else if(k===' '||k==='.'){e.preventDefault();wait()}else if(k==='q'||k==='p')potion()});
  const camX=()=>Math.max(0,Math.min(MW-VW,pl.x-(VW>>1))),camY=()=>Math.max(0,Math.min(MH-VH,pl.y-(VH>>1)));
  start();
  if(window.__DBG)__DBG.rogue={gen,bfs:(m,sx,sy)=>{map=m;return bfs(sx,sy)},get:()=>({map,stairs,pl,rooms,mons,items,depth,over}),act,newFloor,MW,MH};
  G.autoSave('roguelike',()=>({pl,depth,score,over}));
  G.loop(dt=>{
    flash-=dt;floats.forEach(f=>f.l-=dt);floats=floats.filter(f=>f.l>0);
    const cx=camX(),cy=camY();
    x.fillStyle='#020617';x.fillRect(0,0,VW*T,VH*T);
    x.textAlign='center';x.textBaseline='middle';x.font=(T*.72)+'px serif';
    for(let j=0;j<VH;j++)for(let i=0;i<VW;i++){const a=cx+i,b=cy+j;if(!inb(a,b)||!seen[b][a])continue;const v=vis[b][a],w=map[b][a]===1;
      x.fillStyle=w?(v?'#475569':'#1e293b'):(v?'#334155':'#111c2e');x.fillRect(i*T,j*T,T,T);
      if(!w){x.fillStyle=v?'#3d4d63':'#16233a';x.fillRect(i*T+T/2-1,j*T+T/2-1,2,2)}
      else{x.strokeStyle=v?'#64748b':'#273449';x.strokeRect(i*T+.5,j*T+.5,T-1,T-1)}
      if(a===stairs.x&&b===stairs.y){x.fillStyle=v?'#fde047':'#a16207';x.fillText('▼',i*T+T/2,j*T+T/2)}}
    for(const t of items){if(!vis[t.y][t.x])continue;x.fillText({gold:'🪙',pot:'🧪',weap:'🗡️',arm:'🛡️'}[t.k],(t.x-cx)*T+T/2,(t.y-cy)*T+T/2+1)}
    for(const m of mons){if(!vis[m.y][m.x])continue;const mx=(m.x-cx)*T,my=(m.y-cy)*T;x.fillText(m.e,mx+T/2,my+T/2+1);
      if(m.hp<m.mhp){x.fillStyle='#7f1d1d';x.fillRect(mx+2,my+T-4,T-4,3);x.fillStyle='#ef4444';x.fillRect(mx+2,my+T-4,(T-4)*m.hp/m.mhp,3)}}
    x.fillText('🧙',(pl.x-cx)*T+T/2,(pl.y-cy)*T+T/2+1);
    x.font='bold 13px sans-serif';floats.forEach(f=>{x.globalAlpha=Math.min(1,f.l*2);x.fillStyle=f.c;x.fillText(f.t,(f.x-cx)*T+T/2,(f.y-cy)*T-(.8-f.l)*20)});x.globalAlpha=1;
    if(flash>0){x.fillStyle='#ef444455';x.fillRect(0,0,VW*T,VH*T)}
  });
}});
