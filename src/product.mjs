// Bromley, pp. 39-40, Table 1. Digit arrays are least significant first.
// Timing and the extra table carry are conventions of this reconstruction.
export class WheelProduct {
 static read(d){return d.slice().reverse().join('').replace(/^0+(?=.)/,'')}
 static add(a,b){
 let carry=0;
 const rows=a.map((d,i)=>{
 const source=b[i]||0,raw=d+source,selected=carry,warning=raw>=10,relay=selected&&raw===9;
 carry=+(warning||relay);
 return {d,source,selected,warning,relay,end:(raw+selected)%10}
 });
 return {rows,digits:rows.map(r=>r.end),carry}
 }
 static parse(s,w){
 s=String(s).trim().replace('−','-');
 if(!/^[+-]?\d+$/.test(s)||s.replace(/^[+-]/,'').length>w)throw Error('Enter whole numbers with up to '+w+' digits each.');
 const d=Array.from(s.replace(/^[+-]/,'').padStart(w,'0'),Number).reverse();
 return {d,sign:+(s[0]==='-'&&d.some(Boolean)),word:WheelProduct.read(d)}
 }
 constructor(a='325',b='132',w=3,division=false){
 if(![3,40].includes(w))throw Error('Choose 3 or 40 levels.');
 this.w=w;
 const x=WheelProduct.parse(a,w),y=WheelProduct.parse(b,w);
 this.inputs=[x,y];this.division=division;
 if(division&&y.word==='0')throw Error('The divisor cannot be zero.');
 const swap=division||x.word.length<y.word.length||(x.word.length===y.word.length&&x.word<y.word);
 const [big,small]=swap?[y,x]:[x,y];this.big=big;this.small=small;
 this.negative=!!((x.sign^y.sign)&&x.word!=='0'&&y.word!=='0');
 const zeros=Array(w).fill(0),work=[...zeros,...zeros];
 const cycles=this.cycles=[],table=this.table=[],steps=this.steps=[];
 let clock=0;
 const emit=(kind,attrs,duration=15)=>{cycles.push({kind,start:clock,duration,...attrs});clock+=duration};
 for(let i=0;i<2;i++){
 const target=(i===+swap)?'A':'tail';
 emit('read',{i,target});emit('place',{i,target})
 }
 emit('select',{});
 let multiple=[...zeros,0];
 for(let n=1;n<=9;n++){
 const addition=WheelProduct.add(multiple,big.d);
 multiple=addition.digits;table.push(multiple);
 emit('build',{n,addition},20)
 }
 if(division){this.divide(emit);this.duration=clock;return}
 let sum=work;
 for(let j=0;j<small.word.length;j++){
 const digit=small.d[j],m=digit?table[digit-1]:[...zeros,0];
 const links=zeros.map((_,k)=>k<j?k+w:k);
 const fragment=work.slice();
 for(let k=0;k<w;k++)fragment[links[k]]=m[(k+w-j)%w];
 fragment[w+j]=m[w]; // extra guard, outside the reconstructed cages
 const addition=WheelProduct.add(sum,fragment);
 if(addition.carry)throw Error('Double register overflow');
 const step={j,digit,fragment,links,guard:m[w],addition,sum};
 steps.push(step);emit('accumulate',step,20);
 sum=addition.digits;
 emit('shift',{j,digit,sum})
 }
 this.product=sum;
 this.answer=(this.negative?'−':'')+WheelProduct.read(sum);
 for(const i of (sum.slice(w).some(Boolean)?[1,0]:[0])){
 emit('output',{i,sum});emit('save',{i,sum})
 }
 this.duration=clock
 }
 // The leading pair is compared at equal decimal orders. The residue uses
 // one more digit than the physical column, split across the two halves.
 static prefix(d){
 const s=WheelProduct.read(d);return s==='0'?0:s.length*100+Number((s+'0').slice(0,2))
 }
 static subtract(a,b){
 let borrow=0;
 const rows=a.map((d,i)=>{
 const source=b[i]||0,raw=d-source,selected=borrow;
 borrow=+(raw<0||selected&&raw===0);
 return {d,source,selected,end:(10+raw-selected)%10}
 });
 return {rows,digits:rows.map(r=>r.end),negative:!!borrow}
 }
 divide(emit){
 const {w,big,small,table,steps}=this;
 let rem=Array(w+1).fill(0),quotient=Array(w).fill(0);
 const prefixes=table.map(WheelProduct.prefix);
 for(let j=small.word.length-1;j>=0;j--){
 const input=small.d[j],expanded=[input,...rem.slice(0,w)];
 const prefix=WheelProduct.prefix(expanded);
 const trial=prefixes.findLastIndex(p=>p<=prefix)+1;
 const m=trial?table[trial-1]:Array(w+1).fill(0);
 const diff=WheelProduct.subtract(expanded,m);
 const corrected=diff.negative,restored=corrected?WheelProduct.add(diff.digits,big.d):null;
 const digit=trial-Number(corrected);
 const final=corrected?restored.digits:diff.digits;
 const next=[digit,...quotient.slice(0,-1)];
 const step={j,input,rem,expanded,prefix,trial,m,diff,corrected,restored,digit,final,quotient,next};
 steps.push(step);
 emit('bring',step);emit('compare',step);emit('subtract',step,20);
 if(corrected)emit('restore',step,20);
 emit('record',step);
 rem=final;quotient=next
 }
 this.negative=this.negative&&quotient.some(Boolean);
 this.remNegative=!!(small.sign&&rem.some(Boolean));
 this.remainder=rem;this.quotient=quotient;
 this.answer=(this.negative?'−':'')+WheelProduct.read(quotient);
 this.rest=(this.remNegative?'−':'')+WheelProduct.read(rem);
 emit('give',{quotient,rem})
 }
 divisionFrame(c,k,put,route,bus,rack){
 const {w,small}=this;
 const move=d=>Math.max(0,Math.min(9,Math.max(0,k-3))+d-9);
 const left=d=>d-move(d),fix=Math.min(1,Math.max(0,k-16));
 let d=c.expanded,q=c.quotient;
 if(c.kind==='give'){
 put('out',q.map(left),0,k<12?+this.negative:0);put('V2',q.map(move),0,k>=12?+this.negative:0);
 put('A',c.rem.slice(0,w),0,+this.remNegative);route('out','rack','V2');rack(q,1);return
 }
 const pending=small.d.map((v,i)=>i<c.j?v:0);
 if(c.kind==='bring'){
 d=c.rem.map(left);put('A',c.expanded.slice(0,w).map(move),1);
 pending[c.j]=left(c.input);route('tail','A')
 }
 put('tail',pending);
 if(c.kind==='compare'){route('A');if(c.trial)route('T'+(c.trial-1))}
 if(c.kind==='subtract'||c.kind==='restore'){
 const neg=c.kind==='subtract',a=neg?c.diff:c.restored;
 d=a.rows.map(r=>r.d+(neg?-1:1)*(move(r.source)+fix*r.selected));
 const n=neg?c.trial:1;
 if(n){bus(this.table[n-1]);route('T'+(n-1),'central','A',neg?'F':'F1')}else route('A');
 put(neg?'F':'F1',d.slice(0,w))
 }
 if(c.kind==='record'){
 d=c.final;q=c.quotient.map(left);put('out',c.next.map(move),1);route('out')
 }
 put('out',q,0,+this.negative);put('A',d.slice(0,w),0,+(c.corrected&&(c.kind==='restore'?k<17:c.kind==='subtract'&&k>=17)));
 if(c.kind!=='bring')put('tail',[d[w]],1)
 }
 at(time){
 const {w,cycles,inputs,table,big,small}=this;
 const t=Math.max(0,Math.min(this.duration,time)),ci=cycles.findLastIndex(c=>c.start<=t),c=cycles[ci];
 const k=t-c.start,move=Math.min(9,Math.max(0,k-3)),adjust=Math.min(1,Math.max(0,k-16));
 const moved=d=>Math.max(0,move+d-9),left=d=>d-moved(d);
 const fields={},signs={},active=[],rows=Array.from({length:40},()=>({x:0,angles:[0,0,0]}));
 const put=(key,d,slot=0,sign=0)=>{(fields[key]??=[])[slot]=d;(signs[key]??=[])[slot]=sign};
 const route=(...keys)=>active.push(...keys);
 const bus=d=>d.slice(0,w).forEach((v,i)=>rows[i].angles[2]=moved(v)*Math.PI/30);
 const rack=(d,dir)=>d.forEach((v,i)=>rows[i].x=dir*moved(v)*4*Math.PI*.06);
 const writeHead=d=>{
 put('A',d.slice(w),0,+this.negative);put('tail',d.slice(0,w));
 put('F',d.slice(w));put('F1',d.slice(0,w))
 };
 const dial=r=>r.d+moved(r.source)+adjust*r.selected;
 for(let i=0;i<2;i++){
 const {d,sign}=inputs[i],target=cycles[2*i].target;
 if(ci<2*i)put('V'+i,d,0,sign);
 if(ci===2*i){
 put('V'+i,d.map(left),0,k<12?sign:0);put('I',d.map(moved),0,k>=12?sign:0);
 rack(d,-1);route('V'+i,'rack','I')
 }
 if(ci===2*i+1){put('I',d.map(left));put(target,d.map(moved));bus(d);route('I','central',target)}
 if(ci>2*i+1&&ci<4)put(target,d)
 }
 if(c.kind==='select'&&this.division){put('tail',small.d);put('A',big.d);route('A','tail')}else if(c.kind==='select'){
 put('A',big.d);put('tail',small.d.map(left));put('out',small.d.map(moved));bus(small.d);route('tail','central','out')
 }
 const j=this.division?0:c.j??(c.sum?this.steps.length:0),slot=j%2;
 const rotated=(m,offset)=>Array.from({length:w},(_,i)=>m[(i+w-offset)%w]);
 const banks=[];
 for(let i=0;i<9;i++){
 const key='T'+i,m=table[i];
 if(ci<5+i)continue;
 const cur=rotated(m,j);
 banks[i]=cur;
 if(ci===5+i){
 put(key,c.addition.rows.slice(0,w).map(dial));put('A',big.d);bus(big.d);route('A','central',key);
 if(i)route('T'+(i-1))
 }else if(c.kind==='shift'){
 put(key,cur.map(left),slot);put(key,rotated(m,j+1).map(moved),1-slot);route(key)
 }else put(key,cur,slot)
 }
 const multiplier=small.d.map((_,i)=>small.d[i+j]||0);
 if(this.division){
 if(c.kind==='build')put('tail',small.d);
 else if(ci>=14)this.divisionFrame(c,k,put,route,bus,rack)
 }else if(c.kind==='build'||c.kind==='accumulate')put('out',multiplier,slot);
 if(c.kind==='accumulate'){
 writeHead(c.addition.rows.map(dial));
 if(c.digit){bus(banks[c.digit-1]);route('T'+(c.digit-1),'central','A','tail','F','F1')}
 else route('out')
 }
 if(c.kind==='shift'){
 writeHead(c.sum);route('out');put('out',multiplier.map(left),slot);
 put('out',multiplier.map((_,i)=>moved(multiplier[i+1]||0)),1-slot)
 }
 if(c.kind==='output'||c.kind==='save'){
 const d=c.sum.slice(c.i*w,(c.i+1)*w),source=c.i?'A':'tail';
 if(c.i)put('tail',c.sum.slice(0,w));
 else if(c.sum.slice(w).some(Boolean))put('V3',c.sum.slice(w),0,+this.negative);
 if(c.kind==='output'){
 put(source,d.map(left));put('out',d.map(moved),0,+this.negative);bus(d);route(source,'central','out')
 }else{
 put('out',d.map(left),0,k<12?+this.negative:0);put('V'+(2+c.i),d.map(moved),0,k>=12?+this.negative:0);
 rack(d,1);route('out','rack','V'+(2+c.i))
 }
 }
 const selected=c.kind==='accumulate'?c.digit:c.kind==='subtract'?c.trial:c.kind==='restore'?1:0;
 const drive=selected?{index:selected-1,slot,initial:banks[selected-1],remaining:banks[selected-1].map(left),lift:1-Math.min(1,Math.max(0,k-1))+Math.min(1,Math.max(0,k-12))}:null;
 // Restore the retained multiple only after the sliding pinion has cleared.
 // This return stroke is an assumption. No return linkage is modeled yet.
 if(drive){
 const reset=Math.max(0,Math.min(1,(k-13)/3));
 drive.figures=drive.remaining.map((d,i)=>d+reset*(drive.initial[i]-d));
 put('T'+drive.index,drive.figures,slot)
 }
 return {now:t,k,c,ci,banks,active,fields,signs,drive,done:t===this.duration,mode:'signed',product:true,s:{rows,t:k}}
 }
}
