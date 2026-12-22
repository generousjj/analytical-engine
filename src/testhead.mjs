import {HeadTrain as H} from './head.mjs'
import {PortTrain as P} from './ports.mjs'
import {Plan25} from './plan25.mjs'
import {Journey} from './path.mjs'
import {SignedSeries} from './signed.mjs'
import {PlateProgram} from './program.mjs'
import {WheelProduct} from './product.mjs'
import assert from 'node:assert/strict'
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b)
let count=0,max=0;
for(const path of H.trains){
 for(let i=1;i<path.length;i++){
 const a=path[i-1],b=path[i];
 near(Math.hypot(a.x-b.x,a.z-b.z),a.r+b.r)
 if(i<path.length-1){
 const [x,z]=Plan25.secondary[+b.name.slice(1)];
 max=Math.max(max,Math.hypot(b.x-x,b.z-z))
 }
 }
}
assert(max<5.2)
const routes=new Set();
for(const m of [new Journey('507','39'),new SignedSeries(),new SignedSeries(undefined,true),new SignedSeries([['-','999'],['+','21']]),new PlateProgram(PlateProgram.example),new WheelProduct(),new WheelProduct('647','324',3,true),new WheelProduct('999','999')]){
 for(let t=0;t<(m.duration??110);t+=.25){
 const f=m.at(t);
 for(let j=0;j<3;j++){
 const d=H.sample(f,j,P.sample(f,j));
 if(d.route<0||!d.lift)continue;
 routes.add(d.route);
 const path=H.trains[d.route],end=path.at(-1);
 const digit=f.mode==='bus'?f.s.rows[j][f.s.reverse?'source':'received']:f.fields[end.key][d.slot][j];
 const phases=path.map(a=>a.zero+a.ratio*d.center);
 phases[phases.length-1]=end.zero-digit*Math.PI/10;
 for(let i=1;i<path.length;i++){
 const a=path[i-1],b=path[i],theta=Math.atan2(a.z-b.z,b.x-a.x);
 const chk=(theta-phases[i-1])*a.n+(theta+Math.PI-phases[i])*b.n;
 if(Math.abs(Math.cos(chk)+1)>1e-7)console.log(f.c?.kind||f.index,t,j,d,digit);
 near(Math.cos(chk),-1);near(Math.sin(chk),0);count++
 }
 }
 }
}
assert.deepEqual(routes,new Set([0,1,3]));
console.log(count+' engaged head and tail pairs, maximum fit displacement '+max.toFixed(3)+' px')
