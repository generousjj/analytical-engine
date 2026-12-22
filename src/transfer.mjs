// Three cages. Distances in model units. Positive angles about vertical Y.
export class Transfer {
 constructor(value){
 if(!Number.isInteger(value)||value<0||value>999)throw Error('Use 0 to 999');
 this.digits=String(value).padStart(3,'0').split('').reverse().map(Number)
 }
 at(t){
 t=Math.max(0,Math.min(12,t));
 const sweep=Math.max(0,Math.min(9,t-1)),step=Math.PI/5;
 const lift=Math.min(1,t,11-t),engage=Math.max(0,lift);
 const shaft=step*(sweep-9*Math.max(0,t-11));
 const rows=this.digits.map(d=>{
 const moved=Math.max(0,sweep-(9-d)),a=step*moved;
 return {d,moved,source:d-moved,received:moved,angles:[a-d*step,-2*a,2*a,-a],caught:d>0&&sweep>=9-d&&t<=10}
 });
 return {rows,sweep,shaft,engage,t}
 }
}

// Folded train, after Bromley figures 3 and 4. Geometry is normalized.
export class FoldedTrain extends Transfer {
 static centers=[[0,1.2],[-1.2,1.2-Math.sqrt(1.8**2-1.2**2)],[-.6,1.2-Math.sqrt(1.8**2-1.2**2)-Math.sqrt(1.08)],[.6,1.2-Math.sqrt(1.8**2-1.2**2)-Math.sqrt(1.08)],[1.2,1.2-Math.sqrt(1.8**2-1.2**2)],[0,1.2]];
 static teeth=[40,20,20,20,20,40];
 static phases(){
 const p=[0],c=this.centers,n=this.teeth;
 for(let j=1;j<6;j++){
 const a=Math.atan2(c[j-1][1]-c[j][1],c[j][0]-c[j-1][0]);
 const phase=(a*(n[j-1]+n[j])-n[j-1]*p[j-1]-Math.PI)/n[j];
 p.push(phase%(2*Math.PI/n[j]))
 }
 return p
 }
 constructor(v,shift=0){super(v);this.shift=shift}
 at(t){
 const s=super.at(t),reverse=this.shift<0,offset=Math.abs(this.shift);
 const stages=s.rows.map((r,i)=>{
 const from=s.rows[i-offset]?.moved||0,to=s.rows[i+offset]?.moved||0;
 const a=reverse?to:r.moved,b=reverse?r.moved:from;
 const q=reverse?-2:2;const top=reverse?-a:a-r.d,low=reverse?b-r.d:-b;
 return {source:r.source,received:reverse?to:from,angles:[top,-q*a,q*a,-q*b,q*b,low].map(v=>v*Math.PI/5),motion:[reverse?-a:a,-q*a,q*a,-q*b,q*b,reverse?b:-b]}
 });
 const locks=Array.from({length:6},(_,j)=>Math.min(1,Math.max(0,1-s.t,6*(s.t-11)-(reverse?5-j:j))));
 return {...s,locks,stages,reverse,offset,lost:offset?s.rows[reverse?0:2].moved:0}
 }
}

// Bromley figs. 5-7. Cycle durations are illustrative.
export class Carriage {
 constructor(a,b){this.initial=new Transfer(a).digits;this.addend=new Transfer(b).digits}
 at(time){
 const t=Math.max(0,Math.min(time,6)),r=x=>Math.min(1,Math.max(0,x));
 const sectorLift=r(2*(t-2))-r(t-4),lift=r(2*(t-2))-r(2*(t-2.5)),advance=r(t-3),drive=advance-r(t-5);
 let incoming=false;
 const rows=this.initial.map((d,i)=>{
 const moved=Math.max(0,9*r(t/2)-(9-this.addend[i]));
 const raw=d+moved,warning=raw>=10,bridge=raw===9;
 const selected=incoming,relay=selected&&bridge;
 incoming=warning||relay;
 const wheel=raw+advance*Number(selected);
 return {raw,wheel,warning,bridge,relay,selected,raise:incoming*lift,sector:selected*sectorLift,digit:Math.round(wheel)%10}
 });
 return {t,rows,lift,drive,overflow:incoming,value:rows.reduceRight((n,row)=>10*n+row.digit,0)+(incoming&&advance===1?1000:0)}
 }
}

// Unsigned long cycle. A is loaded with the addend, A' and F with the
// running total. The selected transfer path stays coupled on the J side.
export class LongCycle {
 static F=[FoldedTrain.centers[4][0]+1.8,FoldedTrain.centers[4][1]];
 static phase=(-Math.PI-20*FoldedTrain.phases()[4])/40;
 constructor(a,b){
 const digits=x=>{
 if(!/^[0-9]{1,40}$/.test(String(x)))throw Error('Enter 1 to 40 digits');
 return Array.from(String(x).padStart(40,'0'),Number).reverse()
 };
 this.start=digits(a);this.source=digits(b)
 }
 at(time){
 const t=Math.min(20,Math.max(0,time)),r=x=>Math.max(0,Math.min(x,1));
 const sweep=9*r((t-3)/9),engage=r(t-2)-r(2*(t-14.5));
 const returnSweep=9*r((t-15)/5),shaft=(sweep-returnSweep)*Math.PI/5;
 const lift=r(2*(t-15))-r(2*(t-15.5)),hold=r(2*(t-15))-r(2*(t-17));
 const stroke=r(t-16),drive=stroke-r((t-17.5)/2.5);
 const locks=[0,1,1,2,2,3].map((k,j)=>{
 const rest=1-r(t-2),first=r(2*(t-12)-k);
 return rest+first-(j===0?0:r(2*(t-14.5)))+(j===0?0:r(2*(t-17)-(3-k)))
 });
 let incoming=false;
 const rows=this.source.map((d,i)=>{
 const moved=Math.max(0,sweep-(9-d)),raw=this.start[i]+moved;
 const warning=raw>=10,bridge=raw===9,selected=incoming&&t>=12;
 const relay=bridge&&selected;incoming=warning||relay;
 const delta=moved+stroke*Number(selected),wheel=this.start[i]+delta;
 // J drives both figure wheels. With G clear of A, F drives the train back.
 const angles=[moved-d,-2*delta,2*delta,-2*delta,2*delta,-wheel].map(x=>x*Math.PI/5);
 return {angles,moved,source:d-moved,raw,warning,bridge,selected,relay,sector:selected*hold,
 raise:incoming*lift,wheel,digit:Math.round(wheel)%10}
 });
 const read=fn=>rows.map(fn).reverse().join('').replace(/^0+(?=.)/,'');
 const output=read(row=>row.digit),overflow=incoming&&t>=17;
 return {t,rows,locks,engage,shaft,sweep,lift,drive,overflow,output,
 remaining:read(row=>Math.round(row.source)),result:t<17?null:overflow?'1'+output.padStart(40,'0'):output}
 }
}

// Fig. 8. Three direct reducing sectors, controlled by one illustrative vertical.
export function barrelState(time,mask=1){
 const r=x=>Math.max(0,Math.min(1,x)),t=Math.max(0,Math.min(20,time));
 const thrust=r(t/2)-r((t-2)/2);
 const sectors=[1,2,4].map((teeth,i)=>{
 const selected=!!(mask&teeth),start=4+2*(teeth-1);
 const turns=teeth*r((t-start)/(2*teeth));
 const raised=selected*(r(t-2)-r(t-18));
 return {teeth,selected,turns,raised,lever:selected*r((t-1)*1.5)}
 });
 const travel=sectors.reduce((sum,x)=>sum+(x.selected?x.turns:0),0);
 return {sectors,thrust,travel,barrelAngle:travel*Math.PI/30,reducerAngle:-travel*Math.PI/10}
}
