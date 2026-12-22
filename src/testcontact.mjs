import {TableTrain as T} from './contact.mjs'
import assert from 'node:assert/strict'
const pi=Math.PI,close=(a,b)=>assert(Math.abs(a-b)<1e-8);
let largest=0,sum=0;
for(let i=0;i<9;i++){
 const {centers,angle,errors}=T.fit(i);
 largest=Math.max(largest,...errors);sum+=errors[1]**2+errors[2]**2;
 for(let j=0;j<2;j++){
 const [x,z]=centers[j],[u,v]=centers[j+1];
 close(Math.hypot(u-x,v-z),T.pitch[j]+T.pitch[j+1]);
 assert(T.contact(j)>1);
 for(let t=-200;t<=200;t++){
 const a=T.angles(i,t/20);
 const phase=(angle-a[j])*T.teeth[j]+(angle+pi-a[j+1])*T.teeth[j+1];
 close(Math.cos(phase),-1);close(Math.sin(phase),0)
 }
 }
 close(T.angles(i,10)[2]-T.angles(i,0)[2],-2*pi)
}
console.log({largest,rms:Math.sqrt(sum/18),contact:[T.contact(0),T.contact(1)]});
import {WheelProduct} from './product.mjs'
for(const p of [new WheelProduct(),new WheelProduct('647','324',3,true)]){
 for(const c of p.cycles){
 for(const k of [0,2,3,4.5,8,11.5,12,14]){
 const f=p.at(c.start+k);
 if(!f.drive)continue;
 for(let i=0;i<p.w;i++){
 const {initial,remaining,index,lift}=f.drive;
 close(T.angles(index,remaining[i])[0]-T.angles(index,initial[i])[0],f.s.rows[i].angles[2]);
 if(k>=3&&k<=12)assert.equal(lift,0);
 }
 }
 }
}
console.log('Transfer motion matches both arithmetic paths')
import {Selector50} from './selector.mjs'
for(let i=0;i<4;i++)for(let j=-50;j<=50;j++){
 const {p,tip,end,arm,fork,travel,rad}=Selector50.at(i,j/10);
 close(Math.hypot(p[0]-tip[0],p[1]-tip[1]),arm);
 close(Math.hypot(p[0]-end[0],p[1]-end[1]),fork);
 close(travel,Math.abs(2*arm*Math.sin(rad/2)))
}
console.log('Four fixed pivot and fork lengths verified across 404 settings')
// Both planes, including partial engagement, must have the same tooth phase
// as the separate contact study. Check both directions of playback.
const covered=new Set();let samples=0;
for(const p of [new WheelProduct(),new WheelProduct('647','324',3,true),new WheelProduct('998877665544332211','987654321',40)]){
 for(const c of p.cycles.slice().reverse()){
 if(!p.at(c.start).drive)continue;
 for(let tick=76;tick>=0;tick--){
 const f=p.at(c.start+tick/4),d=f.drive;
 covered.add(d.index+':'+d.slot);covered.add(c.kind);
 for(let level=0;level<p.w;level++){
 const m=T.section(f,level,d.index);
 const {angle}=T.fit(d.index);
 close(m.center,f.s.rows[level].angles[2]);
 close(m.delta,(d.slot?-1:1)*(1-d.lift)*T.separation);
 const gap=T.separation-Math.abs(m.delta);
 if(gap<T.thickness){
 const a=[m.center,m.pin,m.table[d.slot]];
 for(let j=0;j<2;j++){
 const phase=(angle-a[j])*T.teeth[j]+(angle+Math.PI-a[j+1])*T.teeth[j+1];
 close(Math.cos(phase),-1);close(Math.sin(phase),0)
 }
 samples++
 }
 if(tick>=64)close(d.figures[level],d.initial[level]);
 if(tick===48)close(d.figures[level],0);
 for(let i=0;i<9;i++)if(i!==d.index)close(T.section(f,level,i).delta,0)
 }
 }
 }
}
assert(T.separation>T.thickness);
assert(covered.has('restore')&&covered.has('subtract')&&covered.has('accumulate'));
for(let i=0;i<9;i++)assert(covered.has(i+':0')||covered.has(i+':1'));
console.log(samples+' assembled table samples in mesh across nine stations, both planes and trial correction')
