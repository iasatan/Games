// node tests/bowling-score.test.js
const assert=require('assert'),fs=require('fs'),vm=require('vm');
const G={register(){}};vm.runInNewContext(fs.readFileSync(__dirname+'/../games/bowling3d.js','utf8'),{G,Math,console});
const {score,next}=G.bowling,rep=(n,v)=>Array(n).fill(v);
const eq=(a,b)=>assert.strictEqual(JSON.stringify(a),JSON.stringify(b));
const t=(name,rolls,total,done)=>{const r=score(rolls);assert.strictEqual(r.total,total,name+' total '+r.total);assert.strictEqual(r.done,done,name+' done');};
t('perfect',rep(12,10),300,true);
t('gutter game',rep(20,0),0,true);
t('all 9s',rep(10,[9,0]).flat(),90,true);
t('all spares 5',rep(21,5),150,true);
t('mixed',[10,7,3,9,0,10,0,8,8,2,0,6,10,10,10,8,1],167,true);
t('partial strike pending',[10],0,false);
t('open frames',[3,4,5,2],serial(),false);
function serial(){return 14}
t('strike then spare',[10,5,5,3,0],0+20+13+3,false);
// frame-by-frame cum values and pending bonus
let r=score([10,10]);eq(r.frames.map(f=>f.cum).slice(0,3),[null,null,null]);
r=score([10,10,10]);assert.strictEqual(r.frames[0].cum,30);assert.strictEqual(r.frames[1].cum,null);
r=score([7,3,4]);assert.strictEqual(r.frames[0].cum,14);assert.strictEqual(r.frames[1].cum,null);
// tenth frame variants
const nine=rep(18,0);
t('10th strike+2',[...nine,10,10,10],30,true);
t('10th spare+bonus',[...nine,4,6,10],20,true);
t('10th open',[...nine,4,5],9,true);
t('10th strike incomplete',[...nine,10,10],0,false);
assert.strictEqual(score([...nine,10,10]).frames[9].cum,null);
t('10th spare incomplete',[...nine,4,6],0,false);
t('9th strike 10th open',[...rep(16,0),10,3,4],17+7,true);
// symbols
eq(score([10,5,5,0,3]).frames.map(f=>f.sym.join('')).slice(0,3),['X','5/','-3']);
eq(score([...nine,10,3,7]).frames[9].sym,['X','3','/']);
eq(score([...nine,10,10,10]).frames[9].sym,['X','X','X']);
// next(): pins/frame tracking
eq(next([]),{f:0,n:0,standing:10,done:false});
eq(next([10]),{f:1,n:0,standing:10,done:false});
eq(next([3]),{f:0,n:1,standing:7,done:false});
eq(next([3,4]),{f:1,n:0,standing:10,done:false});
eq(next([...nine,10]),{f:9,n:1,standing:10,done:false});
eq(next([...nine,10,4]),{f:9,n:2,standing:6,done:false});
eq(next([...nine,10,10]),{f:9,n:2,standing:10,done:false});
eq(next([...nine,6,4]),{f:9,n:2,standing:10,done:false});
assert.strictEqual(next([...nine,6,3]).done,true);
assert.strictEqual(next([...nine,6,4,10]).done,true);
assert.strictEqual(next(rep(12,10)).done,true);
console.log('bowling scoring: all tests passed');
