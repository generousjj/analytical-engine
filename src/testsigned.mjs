import {SignedSeries,SignedStroke} from './signed.mjs'
import assert from 'node:assert/strict'
const reference=new SignedSeries();
assert.deepEqual(reference.results.map(r=>(r.negative?'-':'')+r.word),['7','-1','4','-2','1']);
assert.equal(reference.cycles.length,8);assert.equal(new SignedSeries(undefined,true).cycles.length,12);
let seed=7n;
const pick=()=>Number((seed=(seed*16807n)%2147483647n)%1000000n);
for(let i=0;i<3000;i++){
 const list=Array.from({length:1+i%5},()=>[pick()%2?'+':'-',String(pick()-500000)]);
 const m=new SignedSeries(list,!!(i%2));let total=0n;
 for(const [j,[op,d]] of list.entries()){
 total+=BigInt(d)*(op==='-'?-1n:1n);
 const a=m.results[j];assert.equal((a.negative?'-':'')+a.word,String(total))
 }
 const end=m.at(m.duration);assert.equal(end.stored.length,m.partial?list.length:1);
 assert.equal(end.stored.at(-1).word,String(total).replace('-',''));
 for(const c of m.cycles)assert(!(c.fetch&&c.write));
}
for(let n=1;n<=39;n++){
 const a=new SignedStroke('1'+'0'.repeat(n),'1',-1).at(16);
 assert.equal(a.rows.filter(r=>r.selected).length,n);assert(a.rows.every(r=>!r.raise))
}
for(const neg of ['','-']){
 const max=new SignedSeries([['+',neg+'9'.repeat(40)],['+',neg+'1']]);assert(max.overflow);assert.equal(max.at(500).stored.length,0);
 const zero=new SignedSeries([['+',neg+'9'.repeat(40)],['-',neg+'9'.repeat(40)]]);assert.equal(zero.results[1].word,'0');assert.equal(zero.results[1].negative,false)
}
console.log('3000 signed series, both schedules, sign reversal, 39 zero chains and overflow passed')
const reordered=new SignedSeries([['+','13'],['-',''],['-','4']],true,[2,0]);
assert.equal(reordered.results.at(-1).word,'9');assert(reordered.results.at(-1).negative);
assert.deepEqual(reordered.deck.variables.map(v=>v.kind+v.address),['read2','read0','write2','write0']);
assert.equal(reordered.at(0).fields.V2[0][0],4);
assert.equal(reordered.at(999).fields.V0[1][0],9);
assert.throws(()=>new SignedSeries(undefined,true,[1,1,2,3,4]));
assert.deepEqual(reference.deck.operations.map(a=>a.count),[3,2]);
const settings=new Set();
for(const partial of [true,false])for(const n of [1,2,3,4,5]){
 const a=new SignedSeries(SignedSeries.example.slice(0,n),partial);
 assert.deepEqual(a.cycles.filter(c=>c.variable).map(c=>c.variable.id),a.deck.variables.map(v=>v.id));
 for(const c of a.cycles){
 settings.add(c.vertical);
 assert.equal(a.at(c.start+2).controller.index,c.vertical);
 assert.equal(a.at(c.start+5).controller.thrust,0);
 }
}
for(const c of new SignedSeries([['+','2'],['+','3']],true).cycles)settings.add(c.vertical);
assert.equal(settings.size,9);
console.log('Both card streams and all nine settings passed')
