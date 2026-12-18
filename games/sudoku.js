G.tr({'Classic number puzzle':'Klasszikus számrejtvény','Solved! 🎉':'Megoldva! 🎉','Some numbers are wrong (red)':'Néhány szám hibás (piros)','Pick a cell, then a number':'Válassz egy cellát, majd egy számot','Hint':'Súgó'});
G.register({id:'sudoku',name:'Sudoku',icon:'🔟',mp:false,desc:'Classic number puzzle',start(root,savedState){
  const say=G.status(root);let gameState=savedState||{sol:Array(81).fill(0),puz:Array(81).fill(0),cur:Array(81).fill(0),sel:-1};let sol=gameState.sol,puz=gameState.puz,cur=gameState.cur,sel=gameState.sel,notes=false;
  const ok=(g,i,v)=>{const r=(i/9)|0,c=i%9;for(let k=0;k<9;k++){if(g[r*9+k]===v||g[k*9+c]===v)return false}const br=r-r%3,bc=c-c%3;for(let y=0;y<3;y++)for(let x=0;x<3;x++)if(g[(br+y)*9+bc+x]===v)return false;return true};
  const fill=g=>{const i=g.indexOf(0);if(i<0)return true;for(const v of G.shuffle([1,2,3,4,5,6,7,8,9]))if(ok(g,i,v)){g[i]=v;if(fill(g))return true;g[i]=0}return false};
  function gen(){sol=Array(81).fill(0);fill(sol);puz=sol.slice();G.shuffle([...Array(81).keys()]).slice(0,45).forEach(i=>puz[i]=0);cur=puz.slice()}
  gen();
  const s=Math.min(38,(innerWidth-30)/9),{cells}=G.grid(root,9,9,s,(c,i)=>{c.style.gap=0;c.onclick=()=>{sel=i;paint()}});
  const paint=()=>{cells.forEach((c,i)=>{const r=(i/9)|0,k=i%9;c.textContent=cur[i]||'';c.style.color=puz[i]?'#0f172a':(cur[i]&&cur[i]!==sol[i]?'#dc2626':'#0369a1');
    c.style.background=i===sel?'#7dd3fc':(sel>=0&&(((sel/9)|0)===r||sel%9===k||(((sel/9)|0)/3|0)===(r/3|0)&&(sel%9/3|0)===(k/3|0))?'#e0f2fe':'#fff');
    c.style.margin='0';c.style.borderRadius='3px';c.style.marginRight=k%3===2&&k<8?'4px':'0';c.style.marginBottom=r%3===2&&r<8?'4px':'0'});
    if(cur.every((v,i)=>v===sol[i]))say(G.t('Solved! 🎉'));else say(cur.filter((v,i)=>v&&v!==sol[i]).length?G.t('Some numbers are wrong (red)'):G.t('Pick a cell, then a number'))};
  const pad=G.h('div',{class:'row',style:'max-width:360px'});
  for(let n=1;n<=9;n++)pad.append(G.h('button',{class:'btn alt',style:'width:52px',onclick:()=>{if(sel>=0&&!puz[sel]){cur[sel]=n;paint()}}},n));
  pad.append(G.h('button',{class:'btn alt',onclick:()=>{if(sel>=0&&!puz[sel]){cur[sel]=0;paint()}}},'⌫'),
    G.h('button',{class:'btn',onclick:()=>{if(sel>=0&&!puz[sel]){cur[sel]=sol[sel];paint()}}},G.t('Hint')));
  root.append(pad);paint();
G.autoSave('sudoku',()=>({sol:gameState.sol,puz:gameState.puz,cur:gameState.cur,sel:gameState.sel}));
}});
