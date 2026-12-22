// Independent logical strings and an illustrative four-face prism.
// The punches are chosen here, not claimed as a surviving historical code.
export class PrismReader{
 static ops=['+','-','*','/'];
 static punch(key,write=false){
 const op=this.ops.indexOf(key),address=/^V[0-7]$/.test(key)?Number(key[1]):-1;
 if(op<0&&address<0)throw Error('Unknown card');
 const holes=Array(op>=0?4:10).fill(false);
 holes[op>=0?op:address]=true;
 if(address>=0)holes[write?9:8]=true;
 return holes
 }
 static decode(holes){
 const operation=holes.length===4;
 if(!operation&&holes.length!==10)throw Error('Wrong card width');
 const channels=holes.slice(0,operation?4:8);
 if(channels.filter(Boolean).length!==1)throw Error('Choose exactly one punch');
 const j=channels.findIndex(Boolean);
 if(operation)return {op:this.ops[j]};
 if(Boolean(holes[8])===Boolean(holes[9]))throw Error('Choose read or save');
 return {key:'V'+j,write:!!holes[9]}
 }
 static at(deck,now){
 const i=deck.findLastIndex(card=>card.start<=now);
 const card=deck[i],t=card?now-card.start:Infinity;
 const smooth=v=>{const q=Math.max(0,Math.min(1,v));return q*q*(3-2*q)};
 const press=smooth(t/1.6)-smooth((t-2.5)/1.6);
 const fraction=smooth((t-4.2)/3.6);
 const cursor=i+fraction;
 const n=Math.floor(cursor),angle=(cursor-n)*Math.PI/2;
 const pins=card?.holes.map(open=>open?0:Math.max(0,press-.55)/.45)||[];
 return {press,pins,n,angle,cursor,card,face:deck[n],phase:t<1.6?'Approach':t<2.5?'Read':t<4.2?'Withdraw':t<7.8?'Advance':n===deck.length?'End':'Hold'}
 }
}
