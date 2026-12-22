import assert from 'node:assert/strict';
import {MillAdder, FigureWheel} from './engine.mjs';
const wheel = new FigureWheel(9);
assert.equal(wheel.step(),true); assert.equal(wheel.digit,0); assert.equal(wheel.turns,10);
wheel.step(-1); assert.equal(wheel.digit,9);
const run = (a,b,width=6) => {
  const m = new MillAdder(width,String(a),String(b));
  const seq=[m.snapshot()];
  while(m.phase!=='done' && seq.length<100) seq.push(m.advance());
  assert.equal(m.phase,'done');
  const result=seq.at(-1);
  const sum=BigInt(a)+BigInt(b), mod=10n**BigInt(width);
  assert.equal(result.a,(sum%mod).toString().padStart(width,'0'));
  assert.equal(result.b,String(b).padStart(width,'0'));
  assert.equal(result.overflow,sum>=mod);
  assert.ok(seq.length<=24);
  return seq;
};
const chain=run('099999','1');
const anticipation=chain.find(x=>x.phase==='anticipate');
assert.deepEqual(anticipation.warning,[true,false,false,false,false,false]);
assert.deepEqual(anticipation.incoming,[false,true,true,true,true,true]);
assert.deepEqual(anticipation.propagate,[false,true,true,true,true,false]);
assert.equal(chain.find(x=>x.phase==='carry').a,'100000');
for(const [a,b] of [[0,0],[27,15],[999999,1],[999999,999999],[123456,789012],[500500,499500],[909090,90909]]) run(a,b);
for(let i=0;i<100;i++)for(let j=0;j<100;j++)run(i,j,2);
let seed=41310;
function rnd(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed%1000000; }
for(let i=0;i<2000;i++)run(rnd(),rnd());
assert.throws(()=>new MillAdder(6,'-1','0'));
assert.throws(()=>new MillAdder(6,'1000000','0'));
console.log('All 12,008 arithmetic cases passed, including exhaustive two-digit pairs, deterministic six-digit randomized pairs, and explicit carry-state checks.');
for(let a=0;a<100;a++)for(let b=0;b<=a;b++){
 const m=new MillAdder(2);m.load(a,b,-1);while(m.phase!=='done')m.advance();assert.equal(+m.snapshot().a,a-b)
}
console.log('5050 subtraction cases passed')
import {Deck} from './cards.mjs';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('./ui.js',import.meta.url),'utf8');
const examples=JSON.parse(ui.split('const examples=')[1].split(';')[0].replaceAll("'",'"'));
function execute(code){let d=new Deck(code.replaceAll('|','\n'));while(!d.done)d.step();return d.paper}
examples.forEach((e,i)=>assert.deepEqual(execute(e[1]),[[120],[0,1,1,2,3,5,8,13,21,34],[12],[42]][i]));
assert.throws(()=>execute('DIV V0 V1 V2'));
assert.throws(()=>execute('SET V0 1|JNZ V0 2'));
console.log('Deck tests passed')
import {Sequencer} from './cards.mjs';
for(const [code,answer] of [['SET V0 99999|SET V1 1|ADD V0 V1 V0|PRINT V0',[100000]],...examples.map(e=>[e[1],execute(e[1])])]){
 for(const rate of ['fast','slow','mixed']){
 let d=new Deck(code.replaceAll('|','\n')),seq=new Sequencer(d),i=0,seen=false;
 while(!d.done){
 const before=JSON.stringify([d.memory,d.paper]);let e=seq.next(rate==='fast'||rate==='mixed'&&i%4===3);
 if(seq.queue.length)assert.equal(JSON.stringify([d.memory,d.paper]),before);
 if(e.frame.kind==='anticipate'&&e.frame.selected.filter(Boolean).length===5)seen=true;
 assert.ok(++i<10000)}
 assert.deepEqual(d.paper,answer);if(rate==='slow'&&answer[0]===100000)assert.ok(seen)
 }}
console.log('15 sequencer runs passed, including carry selection and delayed writes')
import {Transfer} from './transfer.mjs';
for(let n=0;n<1000;n++){
 const machine=new Transfer(n);
 for(let tick=0;tick<=48;tick++){
 const s=machine.at(tick/4);
 for(const r of s.rows){
 assert.equal(r.source+r.received,r.d);
 const [a,k,l,b]=r.angles;
 assert.ok(Math.abs(2*(a+r.d*Math.PI/5)+k)<1e-10);
 assert.ok(Math.abs(k+l)+Math.abs(l+2*b)<1e-10);
 if(r.caught)assert.ok(Math.abs(s.shaft-a-9*Math.PI/5)<1e-10)
 }
 }
 const end=machine.at(12);assert.equal(end.shaft,0);
 assert.equal(end.rows.reduce((t,r,i)=>t+r.received*10**i,0),n)
}
console.log('1000 transfer sweeps passed at 49 samples each')
import {FoldedTrain} from './transfer.mjs';
const c=FoldedTrain.centers,p=FoldedTrain.phases(),n=FoldedTrain.teeth;
for(let j=1;j<6;j++){
 const dx=c[j][0]-c[j-1][0],dz=c[j][1]-c[j-1][1];
 assert.ok(Math.abs(Math.hypot(dx,dz)-.03*(n[j]+n[j-1]))<1e-9);
 const a=Math.atan2(-dz,dx);
 assert.ok(Math.abs(Math.cos((a-p[j-1])*n[j-1]+(a-p[j])*n[j])+1)<1e-9)
}
for(let shift of [-1,0,1])for(let v=0;v<1000;v++){
 const f=new FoldedTrain(v,shift);
 for(let t=1;t<=10;t+=.25){
 const s=f.at(t);
 for(let i=0;i<3;i++){
 const [a,g,u,l,j,b]=s.stages[i].motion;
 assert.equal(Math.abs(2*a+g)+Math.abs(g+u)+Math.abs(l+j)+Math.abs(j+2*b),0);
 if(i+s.offset<3)assert.equal(Math.abs(u+s.stages[i+s.offset].motion[3]),0)
 }}
 const s=f.at(12),result=s.stages.reduce((z,r,i)=>z+r.received*10**i,0);
 assert.equal(result,shift===1?v*10%1000:shift===-1?Math.floor(v/10):v);
 assert.equal(s.lost,shift===1?Math.floor(v/100):shift===-1?v%10:0)
}
console.log('3000 folded transfer and shift cycles passed')
// Verify the rendered angles, not just the tabular displacement.
for(const shift of [-1,0,1]){
 const m=new FoldedTrain(507,shift),start=m.at(0);
 for(let i=0;i<=120;i++){
 const s=m.at(i/10);
 s.stages.forEach((row,k)=>row.angles.forEach((a,j)=>{
 assert.ok(Math.abs(a-start.stages[k].angles[j]-row.motion[j]*Math.PI/5)<1e-10)
 }))
 }
}
import {Carriage} from './transfer.mjs';
for(let a=0;a<1000;a++)for(let b=0;b<1000;b++){
 const c=new Carriage(a,b),s=c.at(3);
 for(let i=1;i<3;i++){
 const p=10**i;
 assert.equal(s.rows[i].sector,Number(a%p+b%p>=p));
 }
 assert.equal(c.at(6).value,a+b)
}
for(let dir of [-1,0,1]){
 const f=new FoldedTrain(507,dir);
 for(let j=0;j<6;j++)assert.equal(f.at(11+(j+.5)/6).locks[dir<0?5-j:j].toFixed(3),'0.500')
}
console.log('1 million sums and sector selections passed, plus 18 lock checks')
import {LongCycle,barrelState} from './transfer.mjs';
for(const bad of ['',' -1','1.2','9'.repeat(41)])assert.throws(()=>new LongCycle(0,bad));
const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,[a,b].join(' vs '));
approx(Math.hypot(LongCycle.F[0]-c[4][0],LongCycle.F[1]-c[4][1]),1.8);
approx(Math.cos(20*p[4]+40*LongCycle.phase),-1);
for(let k=1;k<=40;k++){
 const model=new LongCycle('9'.repeat(k),'1');
 const raised=model.at(15.5),hold=model.at(16);
 assert.equal(raised.rows.filter(r=>r.raise===1).length,k);
 assert.equal(hold.rows.filter(r=>r.sector===1).length,Math.min(k,39));
 assert.ok(hold.rows.every(r=>r.raise===0));
 assert.equal(model.at(17).result,'1'+'0'.repeat(k));
 assert.equal(model.at(20).overflow,k===40)
}
for(let mask=0;mask<8;mask++){
 for(let i=0;i<=200;i++){
 const s=barrelState(i/10,mask);
 assert.ok(s.travel<=mask);
 if(s.thrust)assert.equal(s.travel,0);
 approx(60*s.barrelAngle+20*s.reducerAngle,0);
 if(i>=180)assert.equal(s.travel,mask)
 }
}
let wideSeed=315n;
const randomWord=()=>String(wideSeed=(wideSeed*6364136223846793005n+1442695040888963407n)%(10n**40n));
for(let k=0;k<10000;k++){
 const a=randomWord(),b=randomWord(),m=new LongCycle(a,b),end=m.at(20);
 assert.equal(end.result,String(BigInt(a)+BigInt(b)));
 assert.equal(end.remaining,'0');
 if(k<10)for(let t=0;t<=20;t+=.125){
 const s=m.at(t);
 for(const [i,row] of s.rows.entries()){
 const [aa,g,l,q,j,out]=row.angles;
 if(t<=14.5)approx(2*(aa+m.source[i]*Math.PI/5)+g,0);
 approx(g+l,0);approx(l+q,0);approx(q+j,0);
 approx(j+2*(out+m.start[i]*Math.PI/5),0);
 approx(out,-row.wheel*Math.PI/5);
 if(t>16&&t<=17){assert.equal(row.raise,0);assert.equal(row.sector,Number(row.selected))}
 }
 }
}
console.log('40 carry lengths, 8 barrel settings, 10000 wide additions and mesh ratios passed')
