import {StoreRack as R} from './rack.mjs'
import {Plan25 as P} from './plan25.mjs'
import {Journey} from './path.mjs'
import {SignedSeries} from './signed.mjs'
import {WheelProduct} from './product.mjs'
import assert from 'node:assert/strict'
const close=(a,b)=>assert(Math.abs(a-b)<1e-7)
assert.equal(P.main.length,28);assert.equal(P.secondary.length,121);
for(const s of R.stations){
 const matches=P.secondary.filter(([x,y])=>Math.hypot(x-s.x,y-s.pinZ)<2)
 assert.equal(matches.length,1)
 close(Math.abs(s.wheelZ-s.pinZ),R.figure+R.radius)
 close(Math.abs(s.pinZ-R.z),R.radius+R.half)
 const phase=(s.x-776)/R.pitch;
 close(phase,Math.round(phase))
}
let cases=0;
for(const m of [new Journey('9876543210','1234567890'),new SignedSeries(undefined,true),new WheelProduct(),new WheelProduct('647','324',3,true)]){
 for(let t=0;t<(m.duration??110);t+=.5){
 const f=m.at(t);
 for(let level=0;level<3;level++){
 const a=R.sample(f,level);
 if(!a.key)continue;
 const d=f.mode==='rack'?f.s.rows[level]:null;
 if(f.s.t>=3&&f.s.t<=12){
 const wheel=d?(f.s.reverse?d.received:d.source):f.fields[a.key][a.slot][level];
 close(a.lift,1);close(-a.pin*R.radius,a.x);
 const turn=-wheel*Math.PI/5;
 close(Math.cos(turn*30+a.pin*28),1);
 cases++
 }
 if(f.s.t>=14)assert.equal(a.lift,0)
 }
 }
}
console.log(cases+' in-mesh samples on 11 fitted store stations, all 3 arithmetic paths')
import {MillRack as M} from './rack.mjs'
import {PlateProgram as Program} from './program.mjs'
for(const path of M.paths){
 for(const a of path){
 assert(a.error<2);
 const actual=a.name.startsWith('g')?P.secondary[+a.name.slice(1)]:P.main.find(x=>x[0]===a.name).slice(1);
 close(a.error,Math.hypot(actual[0]-a.x,actual[1]-a.z));
 if(!a.index)close(Math.abs(a.z-R.z),R.half+a.r);
 else{
 const b=path[a.index-1];close(Math.hypot(a.x-b.x,a.z-b.z),a.r+b.r)
 }
 }
}
const states=new Set();let engaged=0;
for(const model of [new Journey('9876543210','1234567890'),new SignedSeries(),new SignedSeries(undefined,true),new WheelProduct(),new WheelProduct('647','324',3,true),new Program(Program.example)]){
 for(let t=0;t<=(model.duration??110);t+=.25){
 const f=model.at(t);
 for(let level=0;level<3;level++){
 const rack=R.sample(f,level);
 if(!rack.key)continue;
 for(const path of M.paths){
 const [a]=path,angles=path.map(v=>M.sample(v,rack,f)),[first]=angles;
 const rackPhase=(a.side*Math.PI/2-first.angle)*a.n+a.side*(a.x-776-rack.x)*2*Math.PI/R.pitch;
 close(Math.cos(rackPhase),1);close(Math.sin(rackPhase),0);
 if(!first.on){close(first.delta,0);continue}
 if(Math.abs(first.delta)<=1.8)continue;
 const wheel=path.at(-1);
 const d=f.mode==='rack'?f.s.rows[level][f.s.reverse?'source':'received']:f.fields[a.key][first.slot][level];
 const turns=angles.map(o=>o.angle);
 turns[turns.length-1]=wheel.zero-d*Math.PI/5;
 for(let i=1;i<path.length;i++){
 const b=path[i-1],c=path[i],phi=Math.atan2(b.z-c.z,c.x-b.x);
 const phase=b.n*(phi-turns[i-1])+c.n*(phi+Math.PI-turns[i]);
 close(Math.cos(phase),-1);close(Math.sin(phase),0)
 }
 states.add(a.key+first.slot);engaged++
 }
 }
 }
}
assert.deepEqual(states,new Set(['out0','I0','I1']));
console.log(engaged+' in-mesh level samples at both mill ports, including overlapped signed cycles')
