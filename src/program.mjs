import {SignedSeries} from './signed.mjs'
import {PrismReader} from './reader.mjs'
import {WheelProduct} from './product.mjs'

// Logical operation and variable strings. Each address uses one 40-digit set.
export class PlateProgram {
 static example='V0 = 7\nV1 = 5\nV2 = 8\nV3 = 6\nV4 = 3\n\nV0 + V1 → V5\nV5 × V2 → V6\nV6 − V3 → V7\nV7 ÷ V4 → V0';
 static negative='V0 = 7\nV1 = 8\nV2 = -19\n\nV0 - V1 → V0\nV0 * V2 → V3';
 static large='V0 = '+'9'.repeat(39)+'\nV1 = 1\nV2 = 7\n\nV0 + V1 → V3\nV3 × V2 → V4';
 static normalize(v){return v.replaceAll('−','-').replaceAll('×','*').replaceAll('÷','/').replaceAll('→','->').toUpperCase()}
 static print(v){return v.replace('-','−')}
 constructor(text){
 const store={},jobs=this.jobs=[],cycles=this.cycles=[];
 this.operations=[];this.addresses=[];
 let cursor=0;
 for(const [i,raw] of text.split(/\r?\n/).entries()){
 const line=PlateProgram.normalize(raw.split('#')[0].trim());
 if(!line)continue;
 const fail=msg=>{throw Error('Line '+(i+1)+' · '+msg)};
 const value=line.match(/^(V[0-7])\s*=\s*([+-]?\d{1,40})$/);
 if(value){
 if(jobs.length)fail('Load initial values before the instructions.');
 const [,key,word]=value;
 if(key in store)fail(key+' is already loaded.');
 const a=WheelProduct.parse(word,40);store[key]=(a.sign?'-':'')+a.word;continue
 }
 const operation=line.match(/^(V[0-7])\s*([+*/-])\s*(V[0-7])\s*->\s*(V[0-7])$/);
 if(!operation)fail('Use V0 = 12 or V0 + V1 → V2. Addresses run from V0 to V7.');
 if(jobs.length>=32)fail('This study accepts 32 instructions at a time.');
 const holes=PrismReader.punch(operation[2]),{op}=PrismReader.decode(holes);
 const cards=[1,3,4].map((k,n)=>PrismReader.punch(operation[k],n===2));
 const [left,right,dest]=cards.map(card=>PrismReader.decode(card).key);
 this.operations.push({start:cursor,holes,op});
 if(left===right)fail('Use two copies of a number. A read clears its address.');
 for(const key of [left,right])if(!(key in store))fail(key+' is empty. A read clears its address.');
 if(dest!==left&&dest!==right&&dest in store)fail(dest+' is occupied. Choose an empty address or reuse an input.');
 const x=store[left],y=store[right],sum=op==='+'||op==='-';
 if(op==='/'&&y==='0')fail('The divisor cannot be zero.');
 const model=sum?new SignedSeries([['+',x],[op,y]]):new WheelProduct(x,y,40,op==='/');
 if(model.overflow||model.product?.slice(40).some(Boolean))fail('The result exceeds one 40-digit column.');
 const total=sum?model.results.at(-1):null;
 const result=sum?(total.negative?'-':'')+total.word:PlateProgram.normalize(model.answer);
 const job={index:jobs.length,left,right,op,dest,x,y,sum,model,result,before:{...store},start:cursor,end:cursor+model.duration,variables:[]};
 jobs.push(job);
 for(const [ci,c] of model.cycles.entries()){
 const start=cursor+c.start;
 let variable=null;
 if(c.fetch||c.write||['read','save','give'].includes(c.kind)){
 const n=job.variables.length;
 variable={...PrismReader.decode(cards[n]),holes:cards[n],index:n,start};this.addresses.push(variable);
 job.variables.push(variable)
 }
 cycles.push({ci,c,job,start,variable})
 }
 if(job.variables.length!==3)fail('Unexpected transfer.');
 delete store[left];delete store[right];store[dest]=result;job.after={...store};cursor=job.end
 }
 if(!jobs.length)throw Error('Enter an instruction such as V0 + V1 → V2.');
 this.duration=cursor;this.result=jobs.at(-1).result;this.final={...store}
 }
 at(time){
 const now=Math.max(0,Math.min(this.duration,time)),index=this.cycles.findLastIndex(c=>c.start<=now);
 const cycle=this.cycles[index],{job,c,variable}=cycle;
 const f=job.model.at(now-job.start);
 const map=key=>key==='V0'?job.left:key==='V1'?(job.sum&&c.write?job.dest:job.right):key==='V2'?job.dest:key;
 const live={...job.before},fields={},signs={};
 for(const v of job.variables)if(now>=v.start+15){
 if(v.write)live[v.key]=job.result;else delete live[v.key]
 }
 for(const key in f.fields)if(!/^V/.test(key)){
 fields[key]=f.fields[key];signs[key]=f.signs[key]
 }
 for(const [key,value] of Object.entries(live)){
 const a=WheelProduct.parse(value,40);fields[key]=[a.d];signs[key]=[a.sign]
 }
 if(variable){
 const local=variable.write?(job.sum?'V1':'V2'):'V'+variable.index;
 const slot=variable.write&&job.sum?1:0;
 fields[variable.key]=[f.fields[local][slot]];signs[variable.key]=[f.signs[local][slot]]
 }
 return {...f,program:true,readers:[PrismReader.at(this.operations,now),PrismReader.at(this.addresses,now)],fields,signs,active:f.active.map(map),paths:f.paths?.map(p=>p.map(map)),now,done:now===this.duration,live,cycle,index}
 }
}
