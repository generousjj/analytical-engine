import {MillAdder} from "./engine.mjs";
export class Deck{
 constructor(code){
 this.cards=code.trim().split(/\n/).map(x=>x.trim().toUpperCase().split(/\s+/));this.pc=0;this.memory=Array(12).fill(0);this.paper=[];this.n=0;this.done=false
 }
 step(){
 if(this.done)return;
 const card=this.cards[this.pc], [op,...args]=card,line=this.pc+1;
 const fail=msg=>{throw Error('Card '+line+' · '+msg)};
 if(++this.n>500)fail('Stopped at 500 steps.');
 const reg=s=>{if(!/^V([0-9]|1[01])$/.test(s))fail('Use V0 through V11.');return +s.slice(1)};
 const read=s=>this.memory[reg(s)];
 const count={SET:2,ADD:3,SUB:3,MUL:3,DIV:3,PRINT:1,JNZ:2,STOP:0};
 if(!Object.hasOwn(count,op)||args.length!==count[op])fail('Check the instruction and number of arguments.');
 const frames=[];const [a,b,d]=args;let next=line,x=0,y=0,out=0,to=-1,story='';
 if(op==='STOP'){this.done=true;story='The program has finished.'}
 else if(op==='PRINT'){out=read(a);this.paper.push(out);story='Print '+out+' from '+a+'.'}
 else if(op==='JNZ'){x=read(a);if(!/^\d+$/.test(b)||+b<1||+b>this.cards.length)fail('Unknown card number.');if(x)next=+b-1;story=x?'Return to card '+b+' because '+a+' is nonzero.':'Continue because '+a+' is zero.'}
 else if(op==='SET'){if(!/^-?\d{1,6}$/.test(b))fail('Use a whole number of up to six digits.');to=reg(a);out=+b;story='Store '+out+' in '+a+'.'}
 else{
 x=read(a);y=read(b);to=reg(d);
 const calc=(m,n,minus=false)=>{
 const symbol=minus?' − ':' + ';
 const note=m+symbol+n;
 frames.push({kind:'load',values:[m,n,0],text:'Set the mill to '+note+'.'});
 const z=new MillAdder(6,String(m),String(n));z.load(m,n,minus?-1:1);while(z.phase!=='done'){
 const s=z.advance();
 if(s.phase==='restore'||s.phase==='done')continue;
 const num=s.incoming.filter(Boolean).length;
 const label=minus?'borrow':'carry';
 frames.push({kind:s.phase,values:[+s.a,+s.b,s.phase==='carry'?+s.a:0],turns:[s.aTurns,s.bTurns],selected:s.incoming,warnings:s.warning,text:{
 transfer:note+' · Move one position on each active wheel.',
 warn:'Check for wheels that crossed '+(minus?'from 0 to 9.':'from 9 to 0.'),
 anticipate:num?'Select '+num+' wheel'+(num===1?'':'s')+' for the '+label+'.':'No '+label+' is needed.',
 carry:note+' = '+Number(s.a)+'.'
 }[s.phase]})
 }
 return Number(z.snapshot().a)+(z.overflow?1000000:0)};
 let u=Math.abs(x),v=Math.abs(y);
 if(op==='ADD'||op==='SUB'){
 const t=op==='SUB'?-y:y;
 if((x<0)===(t<0))out=(x<0?-1:1)*calc(u,v);
 else out=(u>=v?Math.sign(x):Math.sign(t))*calc(Math.max(u,v),Math.min(u,v),true)
 }else{
 if(op==='MUL'){
 for(const digit of String(v)){out*=10;if(out>999999)fail('Product exceeds six wheels.');for(let i=0;i<+digit;i++){out=calc(out,u);if(out>999999)fail('Product exceeds six wheels.')}}
 }else{
 if(!v)fail('Cannot divide by zero.');
 let rem=0;for(const digit of String(u)){rem=rem*10+Number(digit);out*=10;while(rem>=v){rem=calc(rem,v,true);out++}}
 }
 if((x<0)!==(y<0))out=-out
 }
 story=x+' '+({ADD:'+',SUB:'−',MUL:'×',DIV:'÷'})[op]+' '+y+' = '+out+'. Save in '+d+'.'
 }
 if(Math.abs(out)>999999)fail('Result exceeds six wheels.');
 if(to>=0)this.memory[to]=out;
 this.pc=next;if(next>=this.cards.length)this.done=true;
 return {frames,reads:args.slice(0,op==='SET'?0:op==='JNZ'||op==='PRINT'?1:2).map(reg),line,op,x,y,out,to,story,card:card.join(' ')}
 }
}

// A card runs on a preview copy. Only its last phase commits memory and paper.
export class Sequencer {
 constructor(deck){this.deck=deck;this.queue=[]}
 next(fast=false){
 const d=this.deck;
 if(d.done)return;
 if(!this.queue.length){
 const copy=Object.assign(Object.create(Deck.prototype),d,{memory:d.memory.slice(),paper:d.paper.slice()});
 const e=copy.step(),values=[0,0,0];
 const add=f=>this.queue.push({...e,frame:f});
 add({kind:'card',text:'Read card '+e.line+' · '+e.card,values:values.slice()});
 e.reads.forEach((i,j)=>{
 values[j]=d.memory[i];add({kind:'read',text:'Move '+values[j]+' from V'+i+' into the mill.',active:[i,12+j],values:values.slice()})});
 for(const f of e.frames)add({...f,active:[12,13,...(f.kind==='carry'?[14]:[])]});
 add({kind:e.to>=0?'write':e.op==='PRINT'?'print':'control',active:e.to>=0?[14,e.to]:[],values:[e.x,e.y,e.out],text:e.story});
 this.pending=copy
 }
 const event=fast?this.queue.at(-1):this.queue.shift();
 if(fast)this.queue=[];
 if(!this.queue.length){Object.assign(d,this.pending);this.pending=null}
 if(fast)event.frame={...event.frame,kind:'fast',active:[...event.reads,...event.frame.active]};
 return event
 }
}
