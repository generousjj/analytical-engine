import {LongCycle} from './transfer.mjs'

// Kinematic short cycle following Bromley's description of BAB.[F]77.
// Four teeth to a decimal step, actual module and pinion counts provisional.
export class ShortCycle{
 static pitch=.06*Math.PI;
 static route=[40,20,60,20,20,40];
 static centers=[-4.2,-2.4,0,2.4,3.6,5.4];
 constructor(word,idle='0',reverse=false){
 const data=new LongCycle(word,idle);
 this.digits=data.start;this.idle=data.source;this.reverse=reverse
 }
 at(time){
 const t=Math.min(15,Math.max(0,time)),r=x=>Math.max(0,Math.min(1,x));
 const engage=r(t-2)-r(2*(t-13.5)),sweep=Math.min(9,Math.max(0,t-3)),reset=r(t-14);
 const rows=this.digits.map((d,i)=>{
 const moved=Math.max(0,sweep-(9-d)),source=d-moved;
 const path=ShortCycle.route,atStart=this.reverse?5:0;
 const angles=path.map((teeth,j)=>Math.PI/5*(j===atStart?-source:(j%2===atStart%2?1:-1)*moved*40/teeth));
 return {source,idle:this.idle[i],received:moved,x:(this.reverse?1:-1)*moved*4*ShortCycle.pitch*(1-reset),angles,
 rack:[-source,-2*moved,2*moved,-moved].map(v=>v*Math.PI/5)}
 });
 const read=k=>rows.map(row=>Math.round(row[k])).reverse().join('').replace(/^0+(?=.)/,'');
 return {rows,t,engage,sweep,reverse:this.reverse,shaft:(sweep-9*reset)*Math.PI/5,source:read('source'),received:read('received'),idle:read('idle')}
 }
}

// Two store slots on one shaft. Transfers consume their source. Output
// goes into the empty upper slot. No JavaScript addition supplies the sum.
export class Journey{
 static steps=[
 [0,'rack','Store upper','Ingress','Fetch the first number'],
 [15,'bus','Ingress','Accumulator','Load the running total'],
 [30,'rack','Store lower','Ingress','Fetch the second number'],
 [45,'bus','Ingress','Addend','Load the addend'],
 [60,'connected','Addend','Accumulator','Add and carry'],
 [80,'bus','Accumulator','Egress','Collect the result'],
 [95,'rack','Egress','Store upper','Write to memory']
 ];
 constructor(a,b){
 const models=[],snapshots=[];
 const reg={'Store upper':a,'Store lower':b,Ingress:'0',Accumulator:'0',Addend:'0',Egress:'0'};
 for(const [i,[start,mode,from,to]] of Journey.steps.entries()){
 snapshots.push({...reg});
 const op=mode==='connected'?new LongCycle(reg[to],reg[from]):new ShortCycle(reg[from],i===0?reg['Store lower']:i===2?reg['Store upper']:'0',i>=5);
 const end=op.at(mode==='connected'?20:15);
 models.push(op);
 reg[from]='0';reg[to]=mode==='connected'?end.output:end.received;
 if(end.overflow)this.overflow=true
 }
 this.models=models;this.snapshots=snapshots
 }
 at(time){
 const now=Math.max(0,Math.min(this.overflow?80:110,time));
 const index=this.overflow&&now>=80?4:Journey.steps.reduce((idx,[start],i)=>start<=now?i:idx,0);
 const [start,mode,from,to,title]=Journey.steps[index];
 const s=this.models[index].at(now-start),registers={...this.snapshots[index]};
 registers[from]=mode==='connected'?s.remaining:s.source;
 registers[to]=mode==='connected'?s.output:s.received;
 return {now,index,start,mode,from,to,title,s,registers,done:now===110,overflow:!!this.overflow&&now===80}
 }
}
