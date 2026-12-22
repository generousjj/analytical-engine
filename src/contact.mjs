import {Plan25} from './plan25.mjs'
// Consistent spur-gear hypothesis for the nine table links. One unit is a
// scan pixel. The manuscript contains no tooth counts certified by this fit.
export class TableTrain{
 static teeth=[180,22,30];
 static module=1.432;
 static pitch=TableTrain.teeth.map(n=>n*TableTrain.module/2);
 static pressure=Math.PI/9;
 static fit(i){
 const [,cx,cz]=Plan25.main[0], [,tx,tz]=Plan25.main.filter(a=>a[4]==='Table')[i];
 const [px,pz]=Plan25.secondary[20+i];
 const [a,b,c]=TableTrain.pitch,inner=a+b,outer=b+c;
 const trace=[[cx,cz],[px,pz],[tx,tz]];
 // Weighted least squares under a radial constraint, keeping the center fixed.
 const angle=Math.atan2(inner*(cz-pz)+(inner+outer)*(cz-tz),inner*(px-cx)+(inner+outer)*(tx-cx));
 const centers=[0,inner,inner+outer].map(r=>[cx+r*Math.cos(angle),cz-r*Math.sin(angle)]);
 const errors=trace.map(([x,z],k)=>Math.hypot(x-centers[k][0],z-centers[k][1]));
 return {trace,centers,angle,errors,inner,outer}
 }
 static angles(i,digit){
 const {angle}=this.fit(i),[a,b,c]=this.teeth;
 const center=-digit*(Math.PI/5)*c/a;
 const pin=angle+Math.PI+(a*(angle-center)-Math.PI)/b;
 const table=angle+Math.PI+(b*(angle-pin)-Math.PI)/c;
 return [center,pin,table]
 }
 // Table and central rims sit in two matching planes per decimal place.
 // The idler starts midway between them. Dimensions in scan pixels.
 static separation=3.8;
 static thickness=2;
 static section(frame,level,i){
 const d=frame.drive,active=d?.index===i;
 const slot=active?d.slot:0,figures=frame.fields?.['T'+i]||[];
 const initial=active?d.initial[level]:0;
 const remaining=active?d.remaining[level]:0;
 const base=this.angles(i,0);
 const pin=base[1]+remaining*Math.PI/5*this.teeth[2]/this.teeth[1];
 const center=(initial-remaining)*Math.PI/30;
 const delta=active?(1-d.lift)*(slot?-1:1)*this.separation:0;
 return {active,slot,delta,center,pin,table:[0,1].map(k=>base[2]-(figures[k]?.[level]||0)*Math.PI/5)}
 }
 static contact(i){
 const [a,b]=this.pitch.slice(i,i+2),m=this.module,alpha=this.pressure;
 const flank=r=>Math.sqrt((r+m)**2-(r*Math.cos(alpha))**2);
 return (flank(a)+flank(b)-(a+b)*Math.sin(alpha))/(Math.PI*m*Math.cos(alpha))
 }
}
