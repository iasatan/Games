G.tr({'Connect Four':'Négy egy sorban','Drop discs, get four':'Ejts korongokat, rakj ki négyet','CPU thinking…':'A gép gondolkodik…','You win! 🎉':'Nyertél! 🎉','CPU wins':'A gép nyert','Draw':'Döntetlen','Your turn (red)':'Te jössz (piros)'});
G.register({id:'c4',name:'Connect Four',icon:'🔴',mp:true,desc:'Drop pieces to get four in a row',start(root){
  const R=6,C=7,say=G.status(root);let b=Array.from({length:R},()=>Array(C).fill(0)),over=false,busy=false;
  const s=Math.min(52,(innerWidth-40)/C),{cells}=G.grid(root,R,C,s,(c,i)=>{c.style.borderRadius='50%';c.onclick=()=>play(i%C)});
  const draw=()=>cells.forEach((c,i)=>{const v=b[(i/C)|0][i%C];c.style.background=v===1?'#ef4444':v===2?'#facc15':'#e2e8f0'});
  const drop=(b,c,p)=>{for(let r=R-1;r>=0;r--)if(!b[r][c]){b[r][c]=p;return r}return -1};
  const four=(b,p)=>{for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){let k=0;for(;k<4;k++){const y=r+dr*k,x=c+dc*k;if(y<0||y>=R||x<0||x>=C||b[y][x]!==p)break}if(k===4)return true}return false};
  const full=b=>b[0].every(v=>v);
  const score=(b)=>{let s=0;const w=(a)=>{const m=a.filter(v=>v===2).length,o=a.filter(v=>v===1).length;if(m&&o)return 0;return m?[0,1,5,50][m]:-(o?[0,1,5,50][o]*1.2:0)};
    for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){const a=[];for(let k=0;k<4;k++){const y=r+dr*k,x=c+dc*k;if(y<0||y>=R||x<0||x>=C)break;a.push(b[y][x])}if(a.length===4)s+=w(a)}
    for(let r=0;r<R;r++)if(b[r][3]===2)s+=3;return s};
  const ab=(b,d,al,be,max)=>{if(four(b,2))return 1e6+d;if(four(b,1))return -1e6-d;if(full(b))return 0;if(!d)return score(b);
    const order=[3,2,4,1,5,0,6];let best=max?-Infinity:Infinity;
    for(const c of order){const r=drop(b,c,max?2:1);if(r<0)continue;const v=ab(b,d-1,al,be,!max);b[r][c]=0;
      if(max){best=Math.max(best,v);al=Math.max(al,v)}else{best=Math.min(best,v);be=Math.min(be,v)}if(al>=be)break}return best};
  async function play(c){if(over||busy)return;let r=drop(b,c,1);if(r<0)return;draw();if(fin(1))return;busy=true;say(G.t('CPU thinking…'));await G.sleep(250);
    let bc=-1,bv=-Infinity;for(const k of G.shuffle([3,2,4,1,5,0,6])){const rr=drop(b,k,2);if(rr<0)continue;const v=ab(b,4,-Infinity,Infinity,false)+Math.random();b[rr][k]=0;if(v>bv){bv=v;bc=k}}
    drop(b,bc,2);draw();busy=false;fin(2)}
  function fin(p){if(four(b,p)){over=true;say(p===1?G.t('You win! 🎉'):G.t('CPU wins'));return true}if(full(b)){over=true;say(G.t('Draw'));return true}say(G.t('Your turn (red)'));return false}
  say(G.t('Your turn (red)'));
}});
