import {PlateProgram as P} from './program.mjs'
import {StoreRack} from './rack.mjs'
import assert from 'node:assert/strict'
const m=new P(P.example);
assert.deepEqual(m.jobs.map(j=>j.result),['12','96','90','30']);
assert.deepEqual(m.final,{V0:'30'});
assert.equal(new P(P.negative).result,'19');
assert.equal(new P(P.large).result,'7'+'0'.repeat(39));
for(const j of m.jobs){
 assert.deepEqual(m.at(j.start).live,j.before);
 assert.deepEqual(m.at(j.end).live,j.after)
}
for(const text of ['V0 = 1\nV0 + V0 -> V1','V0 = 1\nV1 = 0\nV0 / V1 -> V2','V0=9\nV1=1\nV2=3\nV0+V1->V2','V0=1\nV1=2\nV0+V1->V2\nV1+V2->V3','V0='+'9'.repeat(40)+'\nV1=9\nV0*V1->V2','V0 = 8','V1 = 2\nV0 + V1 -> V3'])assert.throws(()=>new P(text))
for(const text of [P.example,P.negative,P.large,'V3=-647\nV7=324\nV3/V7->V7']){
 const p=new P(text);
 for(let i=0;i<=p.duration;i+=.5){
 const f=p.at(i),v=f.cycle.variable;
 if(v){
 assert(f.active.includes(v.key));
 assert.equal(StoreRack.sample(f,0).key,v.key);
 assert(f.fields[v.key][0].every(Number.isFinite));
 }
 }
 assert.deepEqual(p.at(p.duration).live,p.final)
}
for(let i=0;i<250;i++){
 const a=i-127,b=2*i-19,c=451-i,d=23*i+13;
 const p=new P('V7='+a+'\nV3='+b+'\nV2='+c+'\nV0='+d+'\nV7-V3->V3\nV3*V2->V5\nV5/V0->V5');
 assert.equal(p.result,String(BigInt((a-b)*c)/BigInt(d)))
}
console.log('Integrated card chains, invalid programs, remapped gears and 250 mixed calculations passed')
