// Read the destination registers of a completed arithmetic frame.
// Offset zero always means units of the least significant half.
export class WheelWindow{
 constructor(frame){
 if(!frame.done||!frame.destinations?.length)throw Error('Transfer has not finished.');
 this.slot=!frame.program&&frame.c?.write?1:0;
 this.columns=frame.destinations.slice().reverse().map(key=>{
 const figures=frame.fields?.[key]?.[this.slot]??frame.s.rows.map(row=>row.received);
 if(!figures?.length||figures.some(n=>!Number.isInteger(n)||n<0||n>9))throw Error('Unsettled destination figures');
 return {key,figures,sign:frame.signs?.[key]?.[this.slot]??0}
 });
 this.span=this.columns[0].figures.length;
 this.values=this.columns.flatMap(col=>col.figures);
 this.magnitude=this.values.slice().reverse().join('').replace(/^0+(?=.)/,'');
 this.negative=!!(this.columns[0].sign%2);
 this.number=(this.negative?'−':'')+this.magnitude
 }
 get leading(){
 const top=this.magnitude.length-1;
 return Math.max(top-top%this.span,top-2)
 }
 read(start){
 const index=Math.max(0,Math.min(this.values.length-1,start));
 const col=Math.floor(index/this.span),entry=this.columns[col];
 const count=Math.min(3,this.span),offset=Math.min(index%this.span,this.span-count);
 const first=this.span*col+offset;
 return {offset,count,first,key:entry.key,figures:entry.figures.slice(offset,offset+count).reverse().join(''),slot:this.slot,
 prev:first===0?null:offset===0?first-1:first-1-(offset-1)%count,
 next:first+count>=this.values.length?null:offset+count===this.span?first+count:Math.min(first+count,(col+1)*this.span-count)}
 }
}
