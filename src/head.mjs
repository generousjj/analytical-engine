import {TableTrain} from './contact.mjs'
// A choice of two paths with opposite parity. g52 and g50 are single
// idlers on the inside face. Their paired counterparts use the outside.
export class HeadTrain{
 static data=[
 ['A',[276,350],[52,34,343.2109800650614,346.4626882108127]],
 ['A',[276,350],[53,35,349.7258498187349,405.9728734677134],[71,19,313.5639880791823,392.2898675286071]],
 ['tail',[337,209],[50,37,401.5486289725231,234.63308022395182]],
 ['tail',[337,209],[51,44,358.6057997857925,275.26028037575776],[62,17,317.47802688757696,260.55996499026963]]
 ];
 static trains=HeadTrain.data.map(([key,end,...pins],route)=>{
 const path=[{name:'central',x:496,z:358,n:180,zero:0,r:TableTrain.pitch[0],ratio:1}];
 for(const [id,n,x,z] of [...pins,[null,60,...end]]){
 const a=path.at(-1),theta=Math.atan2(a.z-z,x-a.x);
 const zero=theta+Math.PI+(a.n*(theta-a.zero)-Math.PI)/n;
 path.push({key,route,name:id?'g'+id:key,n,x,z,r:n*TableTrain.module/2,zero,ratio:-a.ratio*a.n/n,slide:path.length===pins.length})
 }
 return path
 });
 static pins=new Map(HeadTrain.trains.flatMap(p=>p.slice(1,-1)).map(v=>[v.name,v]));
 static sample(f,index,motion){
 const {c}=f;
 let route=-1,slot=0;
 if(f.mode==='bus'){
 route=1;slot=Number(f.index!==3)
 }else if(c?.kind==='combine'){
 route=Number(f.op.dir>0);slot=c.headSide
 }else if(c?.kind==='convert'){
 route=Number(!c.convert);slot=c.headSide
 }else if(c?.kind==='place')route=c.target==='A'?1:3;
 else if(c?.kind==='select'&&motion.key)route=3;
 else if(c?.kind==='output')route=c.i?1:3;
 else if(f.drive){
 if(c.kind==='accumulate')route=index<c.j?1:3;
 else route=c.kind==='subtract'?0:1
 }
 return {route,slot,lift:motion.lift,center:motion.center}
 }
}
