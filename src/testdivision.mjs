import {WheelProduct as P} from './product.mjs'
import assert from 'node:assert/strict'
function check(a,b,w){
 const p=new P(a,b,w,true);
 assert.equal(p.answer.replace('−','-'),String(BigInt(a)/BigInt(b)));
 assert.equal(p.rest.replace('−','-'),String(BigInt(a)%BigInt(b)));
 for(const step of p.steps){
 assert(step.digit>=0&&step.digit<=9)
 assert(BigInt(P.read(step.final))<BigInt(p.big.word));
 assert.equal(BigInt(P.read(step.expanded)),BigInt(step.digit)*BigInt(p.big.word)+BigInt(P.read(step.final)))
 }
 return p
}
assert.throws(()=>new P('1','-0',3,true));
const ex=check('647','324',3);assert.equal(ex.steps.at(-1).trial,2);assert(ex.steps.at(-1).corrected);
for(let d=1;d<=999;d++){
 for(let i=1;i<=9&&i*d<=999;i++){
 check(String(i*d-1),String(d),3);check(String(i*d),String(d),3)
 }
}
let seed=791n;
function sample(){seed=(seed*16807n)%2147483647n;return String(seed).padStart(10,'0')}
for(let i=0;i<1500;i++){
 const a=(i%2?'-':'')+(sample()+sample()+sample()+sample());
 const b=(i%3?'-':'')+String(BigInt((sample()+sample()+sample()+sample()).slice(-(1+i%40)))||1n);
 check(a,b,40)
}
check('9'.repeat(40),'1',40);check('9'.repeat(40),'9'.repeat(40),40)
console.log('Trial division passed at three-digit multiple boundaries and 1500 signed 40-place cases')
import {QuotientPlate as Q} from './register.mjs'
for(const [i,s] of ex.steps.entries()){
 const rows=Q.compare(ex,s)
 assert.equal(rows.filter(r=>r.eligible).length,s.trial);
 if(i===2)assert(rows[1].selected&&rows[1].match)
}
for(const [ix,mat,pts] of Q.profiles)for(const [r,y] of pts){
 const [,upper,lower,radius]=Q.shafts[ix];assert(y>=upper&&y<=lower&&r>=radius)
}
