G.tr({'Dots & Boxes':'Pontok és dobozok','Close the most boxes':'Zárd be a legtöbb dobozt','Y':'T','C':'G','You win {0}–{1} 🎉':'Nyertél {0}–{1} 🎉','CPU wins {0}–{1}':'A gép nyert {0}–{1}','Draw {0}–{1}':'Döntetlen {0}–{1}','Your turn — You {0} : CPU {1}':'Te jössz — Te {0} : Gép {1}','CPU…':'Gép…'});
G.register({id:'dots',name:'Dots & Boxes',icon:'🔲',mp:true,desc:'Draw boxes to claim territory',start(root){
  const N=5,say=G.status(root),W=Math.min(360,innerWidth-24),P=W/(N+1),[cv,x]=G.canvas(root,W,W);
  const H=Array.from({length:N},()=>Array(N-1).fill(0)),V=Array.from({length:N-1},()=>Array(N).fill(0)),B=Array.from({length:N-1},()=>Array(N-1).fill(0));
  let over=false,busy=false;const pt=(r,c)=>[P*(c+1),P*(r+1)];
  const owned=(r,c)=>H[r][c]&&H[r+1][c]&&V[r][c]&&V[r][c+1];
  const edges=()=>{const e=[];for(let r=0;r<N;r++)for(let c=0;c<N-1;c++)if(!H[r][c])e.push(['H',r,c]);for(let r=0;r<N-1;r++)for(let c=0;c<N;c++)if(!V[r][c])e.push(['V',r,c]);return e};
  const adj=([t,r,c])=>t==='H'?[[r-1,c],[r,c]]:[[r,c-1],[r,c]];
  const cnt=(r,c)=>r<0||c<0||r>=N-1||c>=N-1?-1:(H[r][c]?1:0)+(H[r+1][c]?1:0)+(V[r][c]?1:0)+(V[r][c+1]?1:0);
  function mark(e,p){const [t,r,c]=e;(t==='H'?H:V)[r][c]=p;let got=0;for(const [y,xx] of adj(e)){if(y>=0&&xx>=0&&y<N-1&&xx<N-1&&!B[y][xx]&&owned(y,xx)){B[y][xx]=p;got++}}return got}
  function draw(){x.clearRect(0,0,W,W);x.fillStyle='#020617';
    for(let r=0;r<N-1;r++)for(let c=0;c<N-1;c++)if(B[r][c]){x.fillStyle=B[r][c]===1?'#0369a1':'#9d174d';x.fillRect(...pt(r,c),P,P);x.fillStyle='#fff';x.font='bold 22px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(B[r][c]===1?G.t('Y'):G.t('C'),pt(r,c)[0]+P/2,pt(r,c)[1]+P/2)}
    x.lineWidth=6;x.lineCap='round';for(let r=0;r<N;r++)for(let c=0;c<N-1;c++){x.strokeStyle=H[r][c]?(H[r][c]===1?'#38bdf8':'#f472b6'):'#1e293b';x.beginPath();x.moveTo(...pt(r,c));x.lineTo(...pt(r,c+1));x.stroke()}
    for(let r=0;r<N-1;r++)for(let c=0;c<N;c++){x.strokeStyle=V[r][c]?(V[r][c]===1?'#38bdf8':'#f472b6'):'#1e293b';x.beginPath();x.moveTo(...pt(r,c));x.lineTo(...pt(r+1,c));x.stroke()}
    x.fillStyle='#f1f5f9';for(let r=0;r<N;r++)for(let c=0;c<N;c++){x.beginPath();x.arc(...pt(r,c),5,0,7);x.fill()}}
  const score=()=>{let a=0,b=0;B.flat().forEach(v=>v===1?a++:v===2&&b++);return[a,b]};
  function done(){const[a,b]=score();if(a+b===(N-1)**2){over=true;say(a>b?G.t('You win {0}–{1} 🎉',a,b):a<b?G.t('CPU wins {0}–{1}',b,a):G.t('Draw {0}–{1}',a,b));return true}return false}
  cv.addEventListener('pointerdown',async ev=>{if(over||busy)return;const[mx,my]=cv.pos(ev);let best=null,bd=P*.45;
    for(const e of edges()){const[t,r,c]=e,[x1,y1]=pt(r,c),[x2,y2]=t==='H'?pt(r,c+1):pt(r+1,c),d=Math.hypot(mx-(x1+x2)/2,my-(y1+y2)/2);if(d<bd){bd=d;best=e}}
    if(!best)return;const g=mark(best,1);draw();if(done())return;if(g){upd();return}busy=true;await cpu();busy=false});
  const upd=()=>{const[a,b]=score();say(G.t('Your turn — You {0} : CPU {1}',a,b))};
  async function cpu(){say(G.t('CPU…'));for(;;){await G.sleep(450);const es=edges();let pick=es.find(e=>adj(e).some(([y,xx])=>cnt(y,xx)===3));
      if(!pick){const safe=es.filter(e=>adj(e).every(([y,xx])=>cnt(y,xx)<2));pick=safe.length?safe[G.rand(safe.length)]:es.reduce((a,b)=>{const f=e=>adj(e).reduce((s,[y,xx])=>s+(cnt(y,xx)===2?1:0),0);return f(b)<f(a)?b:a})}
      const g=mark(pick,2);draw();if(done())return;if(!g)break}upd()}
  draw();upd();
}});
