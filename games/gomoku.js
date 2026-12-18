G.tr({'Gomoku':'Gomoku','Five in a row':'Öt egy sorban','You win! 🎉':'Nyertél! 🎉','CPU thinking…':'A gép gondolkodik…','Draw':'Döntetlen','CPU wins':'A gép nyert','Your move (black)':'Te jössz (fekete)'});
G.register({id:'gomoku',name:'Gomoku',icon:'⭕',mp:true,desc:'Five in a row - ancient strategy game',start(root){
  const N=11,say=G.status(root),W=Math.min(360,innerWidth-16),S=W/N,[cv,x]=G.canvas(root,W,W);
  const b=Array.from({length:N},()=>Array(N).fill(0));let over=false,busy=false,last=null;
  const D=[[0,1],[1,0],[1,1],[1,-1]];
  const run=(r,c,p,dr,dc)=>{let n=0,open=0;let y=r+dr,xx=c+dc;while(y>=0&&y<N&&xx>=0&&xx<N&&b[y][xx]===p){n++;y+=dr;xx+=dc}if(y>=0&&y<N&&xx>=0&&xx<N&&!b[y][xx])open++;return[n,open]};
  const line=(r,c,p)=>D.some(([dr,dc])=>1+run(r,c,p,dr,dc)[0]+run(r,c,p,-dr,-dc)[0]>=5);
  const val=(r,c,p)=>{let s=0;for(const[dr,dc]of D){const[a,ao]=run(r,c,p,dr,dc),[d,dd]=run(r,c,p,-dr,-dc),n=1+a+d,o=ao+dd;s+=n>=5?1e6:n===4?(o?1e4:o===0?0:1e4):n===3?(o===2?1e3:o?100:0):n===2?(o===2?50:o?10:0):1}return s};
  function paint(){x.fillStyle='#b45309';x.fillRect(0,0,W,W);x.strokeStyle='#451a03';x.lineWidth=1;for(let i=0;i<N;i++){x.beginPath();x.moveTo(S/2,S*(i+.5));x.lineTo(W-S/2,S*(i+.5));x.moveTo(S*(i+.5),S/2);x.lineTo(S*(i+.5),W-S/2);x.stroke()}
    for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(b[r][c]){x.fillStyle=b[r][c]===1?'#111':'#f8fafc';x.beginPath();x.arc(S*(c+.5),S*(r+.5),S*.42,0,7);x.fill();if(last&&last[0]===r&&last[1]===c){x.strokeStyle='#ef4444';x.lineWidth=2;x.beginPath();x.arc(S*(c+.5),S*(r+.5),S*.2,0,7);x.stroke();x.lineWidth=1}}}
  cv.addEventListener('pointerdown',async e=>{if(over||busy)return;const[mx,my]=cv.pos(e),c=Math.floor(mx/S),r=Math.floor(my/S);if(r<0||c<0||r>=N||c>=N||b[r][c])return;
    b[r][c]=1;last=[r,c];paint();if(line(r,c,1)){over=true;say(G.t('You win! 🎉'));return}busy=true;say(G.t('CPU thinking…'));await G.sleep(350);
    let best=-1,m=null;for(let y=0;y<N;y++)for(let xx=0;xx<N;xx++)if(!b[y][xx]){const near=Math.abs(y-(N-1)/2)+Math.abs(xx-(N-1)/2);const v=val(y,xx,2)*1.1+val(y,xx,1)+Math.random()-near*.01;if(v>best){best=v;m=[y,xx]}}
    if(!m){over=true;say(G.t('Draw'));return}b[m[0]][m[1]]=2;last=m;paint();busy=false;if(line(m[0],m[1],2)){over=true;say(G.t('CPU wins'))}else say(G.t('Your move (black)'))});
  say(G.t('Your move (black)'));paint();
}});
