// Signed accumulation after Bromley 1998, figs 13-15. A holds a 40-place
// decimal complement. Sign is the parity of its 41st wheel. Motion within
// a timing unit is illustrative. Overflow interlock is a simulator safeguard.
export class SignedStroke{
 static digits(word){
 if(!/^\d{1,40}$/.test(word))throw Error('Use up to 40 decimal digits.');
 return Array.from(word.padStart(40,'0'),Number).reverse()
 }
 static read(digits){return digits.slice().reverse().join('').replace(/^0+(?=.)/,'')}
 static mod(x){return ((x%10)+10)%10}
 constructor(head,operand,direction,sign=0){
 this.h=SignedStroke.digits(head);this.n=SignedStroke.digits(operand);
 this.direction=direction;this.sign=sign;
 if(![1,-1].includes(direction))throw Error('Invalid direction')
 }
 at(time){
 const r=x=>Math.max(0,Math.min(1,x)),t=Math.min(20,Math.max(0,time));
 const sweep=Math.max(0,Math.min(9,t-3)),stroke=r(t-16),dir=this.direction;
 const lift=r(2*(t-15))-r(2*(t-15.5)),held=r(2*(t-15))-r(2*(t-17));
 let carry=false;
 const rows=this.n.map((d,i)=>{
 const moved=Math.max(0,sweep-(9-d)),source=d-moved,raw=this.h[i]+dir*moved;
 const warning=dir>0?raw>=10:raw<=-1;
 const bridge=raw===(dir>0?9:0);
 const selected=carry&&t>=12,relay=selected&&bridge;
 carry=warning||relay;
 const wheel=raw+dir*stroke*Number(selected);
 return {source,moved,raw,wheel,warning,bridge,relay,selected,raise:carry*lift,sector:selected*held,digit:SignedStroke.mod(Math.round(wheel))}
 });
 const running=carry&&t>=12;
 const sign=SignedStroke.mod(this.sign+(running&&t>=17?dir:0));
 const output=SignedStroke.read(rows.map(row=>row.digit));
 const overflow=t>=17&&((running&&((this.sign%2===1)===(dir<0)))||(sign%2===1&&output==='0'));
 return {t,rows,running,sign,signMotion:this.sign+(running?dir*stroke:0),output,overflow,dir,sweep,lift,
 remaining:SignedStroke.read(rows.map(row=>Math.round(row.source)))}
 }
 static magnitude(raw,sign){
 if(!(sign%2))return raw;
 return new SignedStroke('0',raw,-1).at(20).output
 }
}

// A readable encoding for the separate strings in Bromley pp. 43-44.
// Repetition counts, address order and vertical numbers are simulator conventions.
export class SeriesDeck{
 constructor(list,partial,addresses){
 const populated=list.map(([,n],i)=>String(n).trim()?i:-1).filter(i=>i>=0);
 const order=addresses??populated;
 if(!populated.length||list.length>5)throw Error('Choose one to five inputs.');
 if(order.length!==populated.length||new Set(order).size!==order.length||order.some(i=>!populated.includes(i)))throw Error('Each occupied address must be read once.');
 this.operations=[];this.variables=[];this.items=[];
 for(const [index,address] of order.entries()){
 const op=list[populated[index]][0];
 if(this.operations.at(-1)?.op!==op)this.operations.push({op,count:0,id:this.operations.length});
 const operation=this.operations.at(-1);operation.count++;
 const read={address,kind:'read',index};
 this.variables.push(read);
 const item=SignedSeries.parse([operation.op,list[read.address][1]],index);
 this.items.push({...item,address:read.address,read,operation,repeat:operation.count});
 if(partial||index===order.length-1)this.variables.push({address,kind:'write',index})
 }
 // A partial sum is deposited during the following combine, after the next fetch.
 this.variables.sort((a,b)=>(a.index-b.index)*2+(a.kind==='write'?3:0)-(b.kind==='write'?3:0));
 this.variables.forEach((v,id)=>v.id=id)
 }
 static head(side,kind,dir=0){
 if(kind==='load'||kind==='write')return 0;
 if(kind==='combine')return 1+side*2+Number(dir<0);
 return (kind==='handoff'?5:7)+side
 }
 static tracks=['A₁','A₂','Add','Subtract','Copy','Output'];
 static bits=['000000','101000','100100','011000','010100','100011','010011','100001','010001'].map(x=>Array.from(x,Number));
 static motion(c,next,k){
 const rise=x=>Math.min(1,Math.max(0,x));
 const thrust=rise(k-1)-rise(k-3),press=rise((thrust-.58)/.42);
 const vertical=c.vertical,index=vertical+((next?.vertical??0)-vertical)*rise((k-c.duration+3)/3);
 return {vertical,index,press,thrust}
 }
 static labels=['Rest','I + → A₁','I − → A₁','I + → A₂','I − → A₂','A₁ → A₂ + out','A₂ → A₁ + out','A₁ → out','A₂ → out'];
}
export class SignedSeries{
 static example=[['+','7'],['+','-8'],['+','5'],['-','6'],['-','-3']];
 static parse([op,text],i){
 text=String(text).trim().replace('−','-');
 if(!/^[+-]?\d{1,40}$/.test(text)||!['+','-'].includes(op))throw Error('Check row '+(i+1)+'. Enter a whole number of up to 40 digits.');
 const word=text.replace(/^[+-]/,'').replace(/^0+(?=.)/,'');
 const stored=text[0]==='-'&&word!=='0'?-1:1;
 return {word,stored,op,dir:(op==='-'?-1:1)*stored,index:i,slot:i%2}
 }
 constructor(list=SignedSeries.example,partial=false,addresses){
 if(!list.length||list.length>5)throw Error('Choose one to five inputs.');
 this.deck=new SeriesDeck(list,partial,addresses);this.items=this.deck.items;this.partial=partial;
 const cycles=this.cycles=[];let clock=0,raw='0',sign=0,headSide=0;
 const add=(kind,data,duration)=>{
 const vertical=SeriesDeck.head(headSide,kind==='convert'&&data.fetch?'handoff':kind,data.item?.dir);
 const variable=data.fetch?.read??data.write?.card;
 cycles.push({kind,raw,sign,headSide,start:clock,duration,vertical,variable,...data});clock+=duration
 };
 add('load',{fetch:this.items[0]},15);
 for(const [i,item] of this.items.entries()){
 const next=this.items[i+1];
 const selected=SeriesDeck.head(headSide,'combine',item.dir);
 const stroke=new SignedStroke(raw,item.word,SeriesDeck.bits[selected][2]?1:-1,sign);
 const end=stroke.at(20);
 add('combine',{item,stroke,fetch:partial?null:next,write:partial?this.results.at(-1):null},20);
 raw=end.output;sign=end.sign;
 if(end.overflow){this.overflow=true;break}
 const card=this.deck.variables.find(v=>v.kind==='write'&&v.index===i);
 const result={index:i,address:card?.address,card,raw,sign,word:SignedStroke.magnitude(raw,sign),negative:!!(sign%2)};
 this.results.push(result);
 if(partial||!next){
 const convert=result.negative?new SignedStroke('0',raw,-1):null;
 add('convert',{convert,result,fetch:next},convert?20:15);
 headSide=1-headSide;
 if(!next)add('write',{write:result},15)
 }
 }
 this.duration=clock
 }
 results=[];
 at(time){
 const t=Math.max(0,Math.min(this.duration,time)),ci=this.cycles.findLastIndex(c=>c.start<=t);
 const c=this.cycles[ci],k=t-c.start,sweep=Math.min(9,Math.max(0,k-3));
 const active=new Set(),fields={},signs={},paths=[];
 function set(key,slot,digits,sign){
 const line=fields[key]??=[null,null];line[slot]=digits;
 const bits=signs[key]??=[0,0];bits[slot]=sign
 }
 const transfer=word=>{
 const values=SignedStroke.digits(word),into=values.map(d=>Math.max(0,sweep-(9-d)));
 return {into,left:values.map((d,i)=>d-into[i])}
 };
 const memory=index=>'V'+index;
 for(const item of this.items){
 const when=this.cycles.find(x=>x.fetch===item);
 if(!when||when.start>t)set(memory(item.address),0,SignedStroke.digits(item.word),item.stored<0?1:0)
 }
 let rack=null;const stored=[];
 for(const prev of this.cycles.slice(0,ci))if(prev.write){
 const res=prev.write;set(memory(res.address),1,SignedStroke.digits(res.word),Number(res.negative));stored.push(res)
 }
 if(c.fetch){
 const m=c.fetch,tr=transfer(m.word);rack=tr.into.map(v=>-v);
 set(memory(m.address),0,tr.left,k<12?Number(m.stored<0):0);
 set('I',m.slot,tr.into,k>=12?Number(m.dir<0):0);
 paths.push([memory(m.address),'rack','I'])
 }
 if(c.write){
 const m=c.write,tr=transfer(m.word);rack=tr.into;
 set('out',0,tr.left,k<12?Number(m.negative):0);set(memory(m.address),1,tr.into,k>=12?Number(m.negative):0);
 paths.push(['out','rack',memory(m.address)]);if(k>=15)stored.push(m)
 }
 let op=null,rotation=null;
 if(c.kind==='combine'){
 op=c.stroke.at(k);
 const bank=c.item.dir===1?'F1':'F';
 set('I',c.item.slot,op.rows.map(r=>r.source),k<12?Number(c.item.dir<0):0);
 set('A',c.headSide,op.rows.map(r=>r.wheel),op.signMotion);
 set('F1',0,op.rows.map(r=>r.wheel),op.signMotion);
 set('F',0,op.rows.map(r=>9-r.wheel),9-op.signMotion);
 rotation=op.rows.map(r=>r.moved*Math.PI*2/15);
 paths.push(['I','central','A',bank])
 }else if(c.kind==='convert'){
 const tr=transfer(c.raw);op=c.convert?.at(k);
 set('A',c.headSide,tr.left,k<12?c.sign:0);
 if(c.fetch)set('A',1-c.headSide,tr.into,k>=12?c.sign:0);
 set('out',0,op?op.rows.map(r=>r.wheel):tr.into,k>=12?Number(c.result.negative):0);
 if(op)set('F2',0,op.rows.map(r=>r.wheel),op.signMotion);
 rotation=tr.into.map(v=>-v*Math.PI*2/15);
 paths.push(op?['A','central','out','F2']:['A','central','out'])
 }
 for(const path of paths)for(const name of path)active.add(name);
 const rows=Array.from({length:40},(_,i)=>({x:(rack?.[i]||0)*4*Math.PI*.06,angles:[0,0,rotation?.[i]||0]}));
 return {now:t,c,ci,k,controller:SeriesDeck.motion(c,this.cycles[ci+1],k),op,fields,signs,active:[...active],stored,paths,done:t===this.duration,s:{rows,t:k},mode:'signed'}
 }
}
