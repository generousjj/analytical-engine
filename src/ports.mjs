import {TableTrain} from './contact.mjs'
import {MillRack} from './rack.mjs'
// Minimize the summed squared departures of the three intermediate pins
// from Plan25.secondary with both endpoint centers fixed, subject to exact
// pitch tangency. The final intermediate gear is a sliding clutch pinion.
export class PortTrain{
 static data={
 I:[[54,48,649.7533311527097,303.1381492889148],[87,26,701.1574623104751,290.296048373751],[88,17,730.7594564518207,298.75907896897775]],
 out:[[92,27,631.1800450641531,418.77131198562273],[93,17,660.1548043653662,431.13922771288935],[95,17,681.5042537381421,419.4417344994159]]
 };
 static fit(key){
 const gear=MillRack.axes.get(key);
 const line=[{x:496,z:358,n:180,zero:0,r:TableTrain.pitch[0],ratio:1,key,name:'central'}];
 for(const [id,n,x,z] of [...this.data[key],[null,30,gear.x,gear.z]]){
 const a=line.at(-1),angle=Math.atan2(a.z-z,x-a.x);
 const zero=angle+Math.PI+(a.n*(angle-a.zero)-Math.PI)/n;
 const ratio=-a.ratio*a.n/n;
 line.push({x,z,n,key,name:id?'g'+id:key,zero,ratio,r:n*TableTrain.module/2,slide:line.length===3})
 }
 return line
 }
 static trains=[PortTrain.fit('I'),PortTrain.fit('out')];
 static axes=new Map(PortTrain.trains.flatMap(row=>row.slice(1)).map(a=>[a.name,a]));
 static sample(frame,index){
 const {s,c,drive}=frame,t=s.t,row=s.rows[index];
 const clamp=x=>Math.max(0,Math.min(1,x));
 const short=frame.mode==='bus';
 const key=short?(s.reverse?'out':'I'):c?.kind==='combine'||c?.kind==='place'?'I':
 c?.kind==='convert'||c?.kind==='output'||(c?.kind==='select'&&frame.active.includes('central'))?'out':null;
 let center=0;
 if(short)center=(s.reverse?-1:1)*row.received*Math.PI/30;
 else if(c?.kind==='combine')center=frame.op.rows[index].moved*Math.PI/30;
 else if(c?.kind==='convert')center=frame.op? -frame.op.rows[index].raw*Math.PI/30:row.angles[2]/4;
 else if(frame.product)center=(key==='out'?-1:1)*row.angles[2];
 const lift=clamp(t-1)-clamp(t-12);
 const reset=clamp((t-13)/(c?.duration===20?3:2));
 const slot=key==='I'?c?.item?.slot??0:drive?.slot??0;
 return {key,slot,center:center*(1-reset),lift}
 }
}
