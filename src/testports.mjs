import {PortTrain as T} from './ports.mjs'
import {Plan25} from './plan25.mjs'
import {Journey} from './path.mjs'
import {PlateProgram as P} from './program.mjs'
import {SignedSeries} from './signed.mjs'
import {WheelProduct} from './product.mjs'
import assert from 'node:assert/strict'
let count=0,max=0;
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b)
for(const row of T.trains)for(let i=1;i<5;i++){
 const a=row[i-1],b=row[i];
 near(Math.hypot(a.x-b.x,a.z-b.z),a.r+b.r);
 if(i!==4){
 const [x,z]=Plan25.secondary[+b.name.slice(1)];
 max=Math.max(max,Math.hypot(b.x-x,b.z-z))
 }
}
assert(max<5);
const states=new Set();
for(const m of [new Journey('987654321','123456789'),new P(P.example),new P(P.large),new SignedSeries(),new SignedSeries(undefined,true),new SignedSeries([['-','999'],['+','21']]),new WheelProduct(),new WheelProduct('647','324',3,true)]){
 for(let t=0;t<(m.duration??110);t+=.25){
 const f=m.at(t);
 for(let j=0;j<3;j++){
 const p=T.sample(f,j);
 assert(Number.isFinite(p.center));
 if(!p.key||p.lift===0)continue;
 states.add(p.key+p.slot);
 const row=T.trains[p.key==='I'?0:1];
 const phase=row.map(a=>a.zero+p.center*a.ratio);
 const digit=f.mode==='bus'?f.s.rows[j][f.s.reverse?'received':'source']:f.fields[p.key][p.slot][j];
 phase[4]=row[4].zero-digit*Math.PI/5;
 for(let i=1;i<5;i++){
 const a=row[i-1],b=row[i],angle=Math.atan2(a.z-b.z,b.x-a.x);
 const diff=(angle-phase[i-1])*a.n+(angle+Math.PI-phase[i])*b.n;
 near(Math.cos(diff),-1);near(Math.sin(diff),0);count++
 }
 }
 }
}
assert.deepEqual(states,new Set(['I0','I1','out0']));
console.log(count+' phased contacts at ingress and egress. Maximum shift '+max.toFixed(3)+' px')
