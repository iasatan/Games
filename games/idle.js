G.tr({
  'Idle Bakery':'Tétlen pék','Tap, build, prestige':'Koppints, építs, emelkedj',
  'Cursor':'Kurzor','Grandma':'Nagyi','Farm':'Farm','Mine':'Bánya','Factory':'Gyár','Bank':'Bank','Temple':'Templom','Wizard Tower':'Varázstorony','Spaceship':'Űrhajó','Portal':'Portál',
  'Better {0}':'Jobb {0}','Mega {0}':'Mega {0}','{0} ×2':'{0} ×2','{0} ×3':'{0} ×3',
  'Reinforced Finger':'Megerősített ujj','Iron Finger':'Vasujj','Diamond Finger':'Gyémántujj','Cosmic Finger':'Kozmikus ujj','Tap ×2':'Koppintás ×2',
  'Sugar Rush':'Cukorroham','Golden Oven':'Aranykemence','Cookie Alchemy':'Keksz-alkímia','Time Dilation':'Időtágulás',
  'All production +25%':'Teljes termelés +25%','All production +50%':'Teljes termelés +50%','All production +100%':'Teljes termelés +100%',
  'First bite':'Első falat','Bake 1 cookie':'Süss 1 kekszet','Baker':'Pék','Bake 1,000 cookies':'Süss 1000 kekszet','Bakery':'Pékség','Bake 1 million':'Süss 1 milliót',
  'Cookie empire':'Keksz-birodalom','Bake 1 billion':'Süss 1 milliárdot','Cookie universe':'Keksz-univerzum','Bake 1 trillion':'Süss 1 billiót',
  'Tapper':'Koppintó','Tap 100 times':'Koppints 100-szor','Finger of fury':'A düh ujja','Tap 1,000 times':'Koppints 1000-szer','Carpal tunnel':'Kéztőalagút','Tap 10,000 times':'Koppints 10 000-szer',
  'Hired help':'Segédkezés','Own 10 buildings':'Birtokolj 10 épületet','Franchise':'Franchise','Own 100 buildings':'Birtokolj 100 épületet',
  'Diversified':'Sokszínű','Own every building type':'Birtokolj minden épülettípust','Mass production':'Tömegtermelés','Own 50 of one building':'Birtokolj 50-et egy épületből',
  'Shopper':'Vásárló','Buy 5 upgrades':'Végy 5 fejlesztést','Collector':'Gyűjtő','Buy 15 upgrades':'Végy 15 fejlesztést',
  'Speedy':'Sebes','Reach 100 cookies/s':'Érj el 100 keksz/mp-et','Factory floor':'Gyárcsarnok','Reach 10K cookies/s':'Érj el 10K keksz/mp-et',
  'Ascension':'Felemelkedés','Prestige once':'Emelkedj fel egyszer','Heavenly':'Mennyei','Earn 25 heavenly chips':'Szerezz 25 mennyei zsetont',
  '+{0}/s each':'+{0}/mp darabonként','Keep growing to unlock upgrades!':'Fejlődj tovább a fejlesztések feloldásához!',
  '🏆 {0}/{1}  (+{2}% production)':'🏆 {0}/{1}  (+{2}% termelés)',
  'Ascend?':'Felemelkedsz?',
  'Reset cookies, buildings and upgrades for {0} heavenly chip? Chips give +2% production each, forever.':'Kekszek, épületek és fejlesztések nullázása {0} mennyei zsetonért? Minden zseton örökre +2% termelést ad.',
  'Reset cookies, buildings and upgrades for {0} heavenly chips? Chips give +2% production each, forever.':'Kekszek, épületek és fejlesztések nullázása {0} mennyei zsetonért? Minden zseton örökre +2% termelést ad.',
  'Ascend':'Felemelkedés','Cancel':'Mégse',
  '👼 <b>{0}</b> heavenly chips → <b>+{1}%</b> production and taps<br><small>Baked this run: {2}<br>Chips are earned from √(run total ÷ 1M).</small>':'👼 <b>{0}</b> mennyei zseton → <b>+{1}%</b> termelés és koppintás<br><small>Ebben a körben sütve: {2}<br>A zsetonok a √(kör összege ÷ 1M) alapján járnak.</small>',
  'Ascend for +{0} chip':'Emelkedj +{0} zsetonért','Ascend for +{0} chips':'Emelkedj +{0} zsetonért','Bake 1M cookies this run to ascend':'Süss 1M kekszet a felemelkedéshez',
  '🏭 Build':'🏭 Építés','⬆️ Upgrades':'⬆️ Fejleszt.','🏆 Awards':'🏆 Díjak','👼 Ascend':'👼 Felemel.',
  '{0} per second · {1} per tap':'{0} / mp · {1} / koppintás',
  'Welcome back! 🍪':'Üdv újra! 🍪','Yummy':'Nyami',
  'You were away {0} and your bakers made {1} cookies (50% rate).':'{0} ideig távol voltál, a pékeid {1} kekszet sütöttek (50%-os ütem).',
  '{0} h':'{0} óra','{0} min':'{0} perc'
});
G.register({id:'idle',name:'Idle Bakery',icon:'🍪',mp:false,desc:'Incremental clicker - watch it grow',start(root){
  const KEY='idle:save';
  const GEN=[['🖱️','Cursor',15,.1],['👵','Grandma',100,1],['🌾','Farm',1100,8],['⛏️','Mine',12e3,47],['🏭','Factory',130e3,260],
    ['🏦','Bank',1.4e6,1400],['🛕','Temple',20e6,7800],['🧙','Wizard Tower',330e6,44e3],['🚀','Spaceship',5.1e9,260e3],['🌀','Portal',75e9,1.6e6]];
  const SUF=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
  const fmt=n=>{if(!isFinite(n))return '∞';if(n<1000)return n<10&&n%1?n.toFixed(1):String(Math.floor(n));
    let i=Math.min(Math.floor(Math.log10(n)/3),SUF.length-1);if(i<SUF.length-1&&(n/Math.pow(1000,i)).toFixed(2)==='1000.00')i++;return (n/Math.pow(1000,i)).toFixed(2).replace(/\.?0+$/,m=>m==='.00'?'':m)+SUF[i]};
  const UP=[];
  [[100,2,'Reinforced Finger','Tap ×2'],[5e3,2,'Iron Finger','Tap ×2'],[250e3,2,'Diamond Finger','Tap ×2'],[25e6,2,'Cosmic Finger','Tap ×2']]
    .forEach(([c,m,n,d],i)=>UP.push({id:'t'+i,ic:'👆',n,d,c,show:s=>s.tapN>=i*60,fx:'tap',m}));
  GEN.forEach((g,i)=>UP.push({id:'g'+i,ic:g[0],n:'Better '+g[1],d:g[1]+' ×2',tn:()=>G.t('Better {0}',G.t(g[1])),td:()=>G.t('{0} ×2',G.t(g[1])),c:g[2]*100,show:s=>s.g[i]>=5,fx:'gen',i}));
  GEN.forEach((g,i)=>UP.push({id:'h'+i,ic:g[0],n:'Mega '+g[1],d:g[1]+' ×3',tn:()=>G.t('Mega {0}',G.t(g[1])),td:()=>G.t('{0} ×3',G.t(g[1])),c:g[2]*5000,show:s=>s.g[i]>=25,fx:'gen',i,m:3}));
  [[5e4,'Sugar Rush','All production +25%'],[5e6,'Golden Oven','All production +25%'],[5e8,'Cookie Alchemy','All production +50%'],[5e10,'Time Dilation','All production +100%']]
    .forEach(([c,n,d],i)=>UP.push({id:'a'+i,ic:'✨',n,d,c,show:s=>s.tot>=c/10,fx:'all',m:[1.25,1.25,1.5,2][i]}));
  const ACH=[
    ['First bite','Bake 1 cookie',s=>s.all>=1],['Baker','Bake 1,000 cookies',s=>s.all>=1e3],['Bakery','Bake 1 million',s=>s.all>=1e6],
    ['Cookie empire','Bake 1 billion',s=>s.all>=1e9],['Cookie universe','Bake 1 trillion',s=>s.all>=1e12],
    ['Tapper','Tap 100 times',s=>s.taps>=100],['Finger of fury','Tap 1,000 times',s=>s.taps>=1e3],['Carpal tunnel','Tap 10,000 times',s=>s.taps>=1e4],
    ['Hired help','Own 10 buildings',s=>s.g.reduce((a,b)=>a+b,0)>=10],['Franchise','Own 100 buildings',s=>s.g.reduce((a,b)=>a+b,0)>=100],
    ['Diversified','Own every building type',s=>s.g.every(x=>x>0)],['Mass production','Own 50 of one building',s=>s.g.some(x=>x>=50)],
    ['Shopper','Buy 5 upgrades',s=>s.up.length>=5],['Collector','Buy 15 upgrades',s=>s.up.length>=15],
    ['Speedy','Reach 100 cookies/s',s=>s.cps>=100],['Factory floor','Reach 10K cookies/s',s=>s.cps>=1e4],
    ['Ascension','Prestige once',s=>s.p>0],['Heavenly','Earn 25 heavenly chips',s=>s.p>=25]];
  const sv=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
  const def=()=>({c:0,tot:0,all:0,taps:0,g:GEN.map(()=>0),up:[],ach:[],p:0,ts:Date.now()});
  const S=Object.assign(def(),sv()||{});S.g=GEN.map((_,i)=>S.g[i]||0);
  const mult={tap:1,all:1,gen:GEN.map(()=>1)};
  const chipMul=()=>(1+.02*S.p)*(1+.02*S.ach.length);
  const recalc=()=>{mult.tap=1;mult.all=1;mult.gen=GEN.map(()=>1);
    S.up.forEach(id=>{const u=UP.find(x=>x.id===id);if(!u)return;if(u.fx==='tap')mult.tap*=u.m;else if(u.fx==='all')mult.all*=u.m;else mult.gen[u.i]*=u.m||2});
    let c=0;GEN.forEach((g,i)=>c+=g[3]*S.g[i]*mult.gen[i]);S.cps=c*mult.all*chipMul();
    S.tapv=(1+S.cps*.01)*mult.tap*chipMul()};
  const cost=i=>Math.ceil(GEN[i][2]*Math.pow(1.15,S.g[i]));
  const gain=()=>Math.floor(Math.sqrt(S.run/1e6));
  S.run=S.run||0;
  const save=()=>{S.ts=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
  recalc();

  const say=G.status(root);
  const wrap=G.h('div',{style:'width:100%;max-width:420px;display:flex;flex-direction:column;align-items:center;gap:6px'});
  const bank=G.h('div',{style:'font-size:1.9rem;font-weight:800'});
  const rate=G.h('div',{style:'color:var(--mut,#64748b);font-size:.9rem'});
  const cookie=G.h('div',{style:'font-size:5.5rem;line-height:1;user-select:none;-webkit-user-select:none;touch-action:none;cursor:pointer;padding:4px;position:relative;transition:transform .06s'},'🍪');
  const fx=G.h('div',{style:'position:relative;height:0;width:100%;pointer-events:none'});
  const tabs=G.h('div',{style:'display:flex;gap:4px;width:100%'});
  const list=G.h('div',{style:'width:100%;overflow-y:auto;-webkit-overflow-scrolling:touch;max-height:44vh;display:flex;flex-direction:column;gap:6px;padding-bottom:6px'});
  wrap.append(bank,rate,cookie,fx,tabs,list);root.append(wrap);

  let tab=0,upd=[],lastKey='';
  const un=u=>u.tn?u.tn():G.t(u.n),ud=u=>u.td?u.td():G.t(u.d);
  const afford=(el,ok)=>{el.disabled=!ok;el.style.opacity=ok?1:.5};
  const row=(ic,title,desc,priceFn,okFn,act,extra)=>{
    const b=G.h('button',{class:'btn alt',style:'display:flex;align-items:center;gap:10px;text-align:left;margin:0;padding:10px 12px;width:100%;touch-action:manipulation',onclick:act});
    const t=G.h('div',{style:'flex:1;min-width:0'},G.h('div',{style:'font-weight:800'},title),G.h('div',{style:'font-size:.78rem;font-weight:500;opacity:.75'},desc));
    const pr=G.h('div',{style:'font-weight:800;white-space:nowrap;text-align:right'});
    b.append(G.h('span',{style:'font-size:1.8rem'},ic),t,pr);
    upd.push(()=>{pr.textContent=priceFn();afford(b,okFn());if(extra)extra(t)});return b};
  const buyGen=i=>{const c=cost(i);if(S.c<c)return;S.c-=c;S.g[i]++;recalc();G.beep(520+i*30,.05);refresh()};
  const buyUp=u=>{if(S.c<u.c||S.up.includes(u.id))return;S.c-=u.c;S.up.push(u.id);recalc();G.beep(700,.08);G.vibe(10);build()};
  const avail=()=>UP.filter(u=>!S.up.includes(u.id)&&u.show(S)).sort((a,b)=>a.c-b.c);
  const build=()=>{
    upd=[];list.innerHTML='';
    tabs.querySelectorAll('button').forEach((b,i)=>b.style.outline=i===tab?'3px solid var(--acc)':'none');
    if(tab===0)GEN.forEach((g,i)=>list.append(row(g[0],G.t(g[1]),G.t('+{0}/s each',fmt(g[3]*mult.gen[i]*mult.all*chipMul())),()=>fmt(cost(i)),()=>S.c>=cost(i),()=>buyGen(i),
      t=>{t.firstChild.textContent=G.t(g[1])+' ×'+S.g[i]})));
    else if(tab===1){const a=avail();lastKey=a.map(u=>u.id).join();
      if(!a.length)list.append(G.h('p',{style:'opacity:.7;text-align:center'},G.t('Keep growing to unlock upgrades!')));
      a.forEach(u=>list.append(row(u.ic,un(u),ud(u),()=>fmt(u.c),()=>S.c>=u.c,()=>buyUp(u))))}
    else if(tab===2){list.append(G.h('div',{style:'text-align:center;font-weight:700'},G.t('🏆 {0}/{1}  (+{2}% production)',S.ach.length,ACH.length,S.ach.length*2)));
      ACH.forEach((a,i)=>{const d=S.ach.includes(i);list.append(G.h('div',{class:'btn alt',style:'margin:0;display:flex;gap:10px;align-items:center;text-align:left;padding:8px 12px;opacity:'+(d?1:.45)},
        G.h('span',{style:'font-size:1.5rem'},d?'🏆':'🔒'),G.h('div',{},G.h('div',{style:'font-weight:800'},G.t(a[0])),G.h('div',{style:'font-size:.78rem;font-weight:500'},G.t(a[1])))))})}
    else{const info=G.h('div',{style:'text-align:center;padding:8px'});
      const btn=G.h('button',{class:'btn',style:'margin:0;width:100%;padding:14px',onclick:()=>{if(gain()>=1)G.overlay(G.t('Ascend?'),G.t(gain()>1?'Reset cookies, buildings and upgrades for {0} heavenly chips? Chips give +2% production each, forever.':'Reset cookies, buildings and upgrades for {0} heavenly chip? Chips give +2% production each, forever.',gain()),[[G.t('Ascend'),prestige],[G.t('Cancel'),()=>{}]])}});
      list.append(info,btn);
      upd.push(()=>{info.innerHTML=G.t('👼 <b>{0}</b> heavenly chips → <b>+{1}%</b> production and taps<br><small>Baked this run: {2}<br>Chips are earned from √(run total ÷ 1M).</small>',S.p,S.p*2,fmt(S.run));
        btn.textContent=gain()>=1?G.t(gain()>1?'Ascend for +{0} chips':'Ascend for +{0} chip',gain()):G.t('Bake 1M cookies this run to ascend');afford(btn,gain()>=1)})}
    refresh()};
  const prestige=()=>{const g=gain();const keep={p:S.p+g,ach:S.ach,all:S.all,taps:S.taps};Object.assign(S,def(),keep,{run:0});recalc();G.vibe(40);G.beep(880,.3);tab=0;build();save()};
  ['🏭 Build','⬆️ Upgrades','🏆 Awards','👼 Ascend'].forEach((t,i)=>tabs.append(G.h('button',{class:'btn alt',style:'flex:1;margin:0;padding:10px 2px;font-size:.78rem',onclick:()=>{tab=i;build()}},G.t(t))));

  const refresh=()=>{
    bank.textContent='🍪 '+fmt(S.c);rate.textContent=G.t('{0} per second · {1} per tap',fmt(S.cps),fmt(S.tapv));
    say(`🍪 ${fmt(S.c)} · ${fmt(S.cps)}/s${S.p?' · 👼'+S.p:''}`);upd.forEach(f=>f())};
  const checkAch=()=>{let n=false;ACH.forEach((a,i)=>{if(!S.ach.includes(i)&&a[2](S)){S.ach.push(i);n=true;say('🏆 '+G.t(a[0])+'!');G.beep(990,.2)}});
    if(n){recalc();if(tab===2)build()}};
  const add=n=>{S.c+=n;S.tot+=n;S.all+=n;S.run+=n;G.best('idle',Math.floor(S.all))};

  const pop=(x,y,txt)=>{const r=fx.getBoundingClientRect();
    const p=G.h('div',{style:`position:absolute;left:${x-r.left}px;top:-40px;font-weight:800;color:var(--acc);transition:transform .7s,opacity .7s;pointer-events:none`},txt);
    fx.append(p);requestAnimationFrame(()=>{p.style.transform='translateY(-50px)';p.style.opacity=0});G.later(()=>p.remove(),750)};
  const tap=(x,y)=>{S.taps++;add(S.tapv);cookie.style.transform='scale(.9)';G.later(()=>cookie.style.transform='',70);
    const r=cookie.getBoundingClientRect();pop(x==null?r.left+r.width/2:x,y,'+'+fmt(S.tapv));G.vibe(5);refresh()};
  cookie.addEventListener('pointerdown',e=>{e.preventDefault();tap(e.clientX,e.clientY)});
  cookie.addEventListener('contextmenu',e=>e.preventDefault());
  G.keys(k=>{if(k===' '||k==='Enter')tap();else if(k>='1'&&k<='9'&&tab===0)buyGen(+k-1)});

  // offline earnings
  const away=Math.min((Date.now()-S.ts)/1000,8*3600);
  if(away>60&&S.cps>0){const e=S.cps*away*.5;add(e);G.later(()=>G.overlay(G.t('Welcome back! 🍪'),G.t('You were away {0} and your bakers made {1} cookies (50% rate).',away>=3600?G.t('{0} h',(away/3600).toFixed(1)):G.t('{0} min',Math.floor(away/60)),fmt(e)),[[G.t('Yummy'),()=>refresh()]]),50)}

  let last=performance.now(),lastU=0;
  G.loop(dt=>{add(S.cps*dt);
    lastU+=dt;if(lastU>.25){lastU=0;checkAch();refresh();
      if(tab===1){const k=avail().map(u=>u.id).join();if(k!==lastKey)build()}}});
  G.every(save,5000);
  const vis=()=>save();document.addEventListener('visibilitychange',vis);addEventListener('pagehide',save);
  G.onExit(()=>{save();document.removeEventListener('visibilitychange',vis);removeEventListener('pagehide',save)});
  checkAch();build();
  window.__DBG&&(window.__DBG.idle={S,UP,GEN,gain,prestige,buyGen,save,build,tap,fmt});
}});
