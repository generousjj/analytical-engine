// Plan 25 store detail. Pixel coordinates in the Plan25 crop.
// 11 tooth pitches per nominal station, 3 per digit. These are inferred.
// This constraint ensures a repeatable neutral phase across the bank.
export class StoreRack{
 static spacing=43.4;
 static pitch=StoreRack.spacing/11;
 static module=StoreRack.pitch/Math.PI;
 static radius=14*StoreRack.module;
 static figure=15*StoreRack.module;
 static half=30.5-StoreRack.radius;
 static z=358.5;
 static stations=[0,1,2,3,4,5,6,7,1,6,7].map((n,i)=>{
 const side=i<8?1:-1,x=776+n*StoreRack.spacing;
 const pinZ=StoreRack.z+side*30.5;
 return {key:'V'+i,x,pinZ,side,wheelZ:pinZ+side*(StoreRack.radius+StoreRack.figure)}
 });
 static sample(frame,level){
 const t=frame.s.t,clamp=x=>Math.min(1,Math.max(0,x));
 const read=frame.mode==='rack',status=frame.mode==='signed';
 const path=frame.active??[];
 const key=read?'V0':status&&path.includes('rack')?path.find(k=>/^V/.test(k)):null;
 if(!key)return {key:null,x:0,pin:0,lift:0,slot:0};
 const slot=read?Number(frame.index===2):frame.fields[key]?.[1]?1:0;
 const lift=clamp(t-2)-clamp(2*(t-13));
 const row=frame.s.rows[level];
 const steps=-row.x/(4*Math.PI*.06)*(status?1-clamp(t-14):1);
 const x=steps*3*this.pitch;
 return {key,slot,lift,x,pin:-x/this.radius}
 }
}

// A fitted hypothesis for the input and return end of the double-sided rack.
// In the XZ plane positive gear rotation takes +X toward -Z. Only the last
// element of each chain is a numbered wheel. Zero angles include keying.
export class MillRack{
 static fit(key){
 const side=key==='I'?-1:1;
 const trace=side<0?[[765,323,36,'g90'],[760,283,30,'I']]:
 [[729,385,20,'g98'],[710,399,20,'g97'],[713,429,30,'out']];
 const list=[];
 for(const [u,v,n,name] of trace){
 const r=n*StoreRack.module/2;
 let x=u,z=StoreRack.z+side*(StoreRack.half+r);
 let zero=side*(Math.PI/2+(x-776)/r);
 if(list.length){
 const a=list.at(-1),theta=Math.atan2(a.z-v,u-a.x);
 x=a.x+(a.r+r)*Math.cos(theta);z=a.z-(a.r+r)*Math.sin(theta);
 zero=theta+Math.PI+(a.n*(theta-a.zero)-Math.PI)/n
 }
 list.push({name,x,z,n,r,zero,side,key,index:list.length,error:Math.hypot(x-u,z-v)})
 }
 return list
 }
 static paths=[MillRack.fit('I'),MillRack.fit('out')];
 static axes=new Map(MillRack.paths.flat().map(item=>[item.name,item]));
 static sample(axis,rack,frame){
 const input=axis.key==='I';
 const reading=frame.mode==='rack'?!frame.s.reverse:!!(frame.c?.fetch||frame.c?.kind==='read');
 const on=!!rack.key&&reading===input;
 const slot=input?frame.c?.fetch?.slot??0:0;
 const turn=-axis.side*(axis.index%2?-1:1)*rack.x/axis.r;
 return {on,slot,angle:axis.zero+turn,delta:on?rack.lift*(slot?-3.8:3.8):0}
 }
}
