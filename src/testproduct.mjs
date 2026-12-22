import assert from 'node:assert/strict'
import {WheelProduct as P} from './product.mjs'
const ref=new P()
assert.deepEqual(ref.steps.map(s=>P.read(s.addition.digits)),['650','10400','42900']);
assert.deepEqual(ref.steps.map(s=>P.read(ref.at(ref.cycles.find(c=>c.kind==='accumulate'&&c.j===s.j).start).banks[s.digit-1])),['650','759','532'])
assert.deepEqual(ref.at(9999).fields.V3[0],[2,4,0])
assert.deepEqual(ref.at(9999).fields.V2[0],[0,0,9])
let seed=40273n
function sample(){seed=(seed*16807n)%2147483647n;return String(seed).padStart(10,'0')}
for(const w of [3,40]){
 const max='9'.repeat(w)
 for(const [a,b] of [['0','-0'],[max,max],['1',max],['-105','-105'],['-99',max],['123','100']]){
 const p=new P(a,b,w);assert.equal(p.answer.replace('−','-'),String(BigInt(a)*BigInt(b)));
 for(const c of p.cycles)for(const k of [0,5,12,16.5,18].filter(k=>k<c.duration)){
 const f=p.at(c.start+k);
 for(const banks of Object.values(f.fields))for(const d of banks)if(d)assert(d.every(Number.isFinite))
 }
 }
 for(let i=0;i<1000;i++){
 const a=(i%2?'-':'')+(sample()+sample()+sample()+sample()).slice(-w),b=(i%3?'-':'')+(sample()+sample()+sample()+sample()).slice(-w);
 const p=new P(a,b,w);assert.equal(p.answer.replace('−','-'),String(BigInt(a)*BigInt(b)));
 for(const [ix,m] of p.table.entries())assert.equal(P.read(m),String(BigInt(p.big.word)*BigInt(ix+1)))
 }
}
console.log('2000 products across 3 and 40 digits, 80-digit boundary, signs, guard wheel and Table 1 passed')
