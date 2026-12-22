import {Journey,ShortCycle} from './path.mjs'
import assert from 'node:assert/strict'
const near=(a,b)=>assert(Math.abs(a-b)<1e-8)
for(let j=1;j<6;j++)near(ShortCycle.centers[j]-ShortCycle.centers[j-1],.03*(ShortCycle.route[j-1]+ShortCycle.route[j]))
for(let side of [false,true]){
 const f=new ShortCycle('1234567890987654321','590',side),base=f.at(0)
 for(let k=0;k<=120;k++){
 const s=f.at(k/8);assert.equal(s.idle,'590')
 for(const [i,row] of s.rows.entries()){
 const a=row.angles.map((v,j)=>(v-base.rows[i].angles[j])*ShortCycle.route[j]);
 for(let j=1;j<a.length;j++)near(a[j-1]+a[j],0);
 if(k<=108){near(row.x,(side?-1:1)*.6*row.rack[1]);near(row.x,(side?1:-1)*.6*row.rack[2])}
 if(k===120)near(row.x,0)
 }}
}
let seed=709n;
const word=()=>String(seed=(seed*6364136223846793005n+1442695040888963407n)%10n**40n)
for(let k=0;k<2000;k++){
 const a=k<40?'9'.repeat(k+1):word(),b=k<40?'1':word();
 const journey=new Journey(a,b),out=journey.at(110),total=String(BigInt(a)+BigInt(b));
 assert.equal(out.overflow,total.length>40)
 if(out.overflow){assert.equal(out.s.result,total);assert.equal(out.index,4)}
 else{assert.equal(out.registers['Store upper'],total);assert(out.done);assert.equal(out.registers.Egress,'0')}
 if(k<50)for(const [i,[start,mode,from,to]] of Journey.steps.entries()){
 if(out.overflow&&i>4)break;
 const js=journey.at(start);
 assert.equal(js.index,i);assert.equal(js.registers[from],journey.snapshots[i][from]);
 assert.equal(js.registers[to],journey.snapshots[i][to])
 }
}
console.log('2000 register journeys, overflow, gear ratios and rack pitch passed')
