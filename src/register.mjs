// BAB/A/051 second scan. Top band only, before the lower studies.
// Trace coordinates refer to the 1267 x 936 display with 48 px side inset.
// A shaft is [x, yTop, yBottom, radius]. Profiles use [radius,y] in a
// radial half-section. Underconstrained depth is set to zero.
export class QuotientPlate{
 static shafts=[
 [257,218,305,11],[341,204,344,11],[671,179,332,18],
 [838,189,326,11],[952,164,336,20],[1048,184,349,11],[1112,191,317,11]
 ];
 static names=['Left wheel','Sliding collar','Central assembly','Intermediate axis','Register A','Sleeve','Axis R'];
 static profiles=[
 // shaft number, metal, radial contour
 [0,'brass',[[11,242],[35,242],[35,254],[11,254]]],
 [0,'bronze',[[11,281],[56,281],[56,292],[11,292]]],
 [1,'steel',[[11,238],[15,238],[15,270],[31,270],[31,279],[11,279]]],
 [2,'iron',[[18,207],[26,207],[26,318],[18,318]]],
 [2,'brass',[[26,230],[65,230],[65,241],[56,241],[56,253],[65,253],[65,265],[31,265],[31,253],[38,253],[38,240],[26,240]]],
 [2,'bronze',[[26,266],[45,266],[45,276],[51,276],[51,267],[61,267],[61,288],[26,288]]],
 [2,'steel',[[37,281],[66,281],[66,273],[168,273],[168,260],[163,260],[163,269],[60,269],[60,277],[37,277]]],
 [3,'brass',[[11,241],[59,241],[59,255],[11,255]]],
 [4,'iron',[[20,185],[25,185],[25,317],[20,317]]],
 [4,'steel',[[25,181],[32,181],[32,191],[29,191],[29,207],[34,207],[34,214],[25,214]]],
 [4,'brass',[[25,230],[65,230],[65,241],[57,241],[57,254],[65,254],[65,265],[33,265],[33,252],[40,252],[40,240],[25,240]]],
 [4,'bronze',[[25,265],[45,265],[45,275],[52,275],[52,266],[61,266],[61,287],[25,287]]],
 [4,'steel',[[25,286],[58,286],[58,292],[25,292]]],
 [5,'bronze',[[11,221],[16,221],[16,327],[11,327]]],
 [5,'steel',[[16,258],[37,258],[37,291],[16,291]]],
 [6,'brass',[[11,260],[35,260],[35,272],[11,272]]]
 ];
 static compare(p,c){
 if(!p.division||c.j===undefined)return [];
 return p.table.map((digits,i)=>{
 const value=digits.slice().reverse().join('').replace(/^0+(?=.)/,'');
 const pair=(value+'0').slice(0,2),key=value.length*100+Number(pair);
 return {n:i+1,pair,order:value.length,match:key===c.prefix,eligible:key<=c.prefix,selected:c.trial===i+1}
 })
 }
}
