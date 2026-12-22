let seriesS=null,elapsedS=0,animS=null,openS=false;
let orderS=[],inspectHeadS=false,drive28=false,level28=0;
function inspectS(flag,drive=false){
 drive28=drive;
 $('controls28').hidden=!drive;$('drive28').setAttribute('aria-pressed',String(drive));
 inspectHeadS=flag;
 $('controlS').setAttribute('aria-pressed',String(flag));$('assemblyS').setAttribute('aria-pressed',String(!flag&&!drive));
 $('tracksS').hidden=!flag;
 showS(elapsedS)
}
$('assemblyS').onclick=()=>inspectS(false);
$('controlS').onclick=()=>inspectS(true);
function choose28(direction){
 if(!seriesS)return;
 const c=seriesS.cycles.find(c=>c.kind==='combine'&&(!direction||c.stroke.direction===direction));
 if(!c)return;
 const value=Math.max(...c.stroke.n);
 level28=c.stroke.n.indexOf(value);
 elapsedS=c.start+12-value/2;
 inspectS(false,true);stopS()
}
$('drive28').onclick=()=>choose28(0);
$('add28').onclick=()=>choose28(1);
$('sub28').onclick=()=>choose28(-1);
const termRows=Array.from({length:5},(_,i)=>{
 const cell=document.createElement('div'),sel=document.createElement('select'),input=document.createElement('input');
 for(const op of ['+','-']){
 const o=document.createElement('option');o.textContent=op==='+'?'Add':'Subtract';o.value=op;sel.append(o)
 }
 sel.setAttribute('aria-label','Operation '+(i+1));input.setAttribute('aria-label','Stored number '+(i+1));
 sel.onchange=input.oninput=loadS;const addr=document.createElement('b');addr.textContent='V'+i;cell.append(sel,addr,input);$('termsS').append(cell);return [sel,input]
});
function stopS(){
 cancelAnimationFrame(animS);animS=null;
 $('playS').textContent=elapsedS===seriesS?.duration?'Replay':elapsedS?'Continue':'Run series'
}
function signText(r){return (r.negative?'−':'')+r.word}
function showS(t){
 if(!seriesS)return;
 const f=seriesS.at(t),{c,op,k,ci}=f;
 elapsedS=f.now;
 if(f.done&&!seriesS.overflow)f.destinations=['V'+f.stored.at(-1).address];
 if(openS&&inspectHeadS){
 view.headBarrel?.(f);
 const {index,vertical,press}=f.controller;
 $('caption').textContent='Head barrel · '+(index!==vertical?'Indexing to setting '+(seriesS.cycles[ci+1]?.vertical??0):press?'Pressing levers':'Setting '+vertical)+' · Reconstructed stud layout';
 $('tracksS').textContent='Studs from top to bottom  ·  '+SeriesDeck.tracks.map((name,i)=>(SeriesDeck.bits[vertical][i]?'● ':'○ ')+name).join('   ');
 }else if(openS&&drive28&&!f.done){
 const motion=PortTrain.sample(f,level28),m=HeadTrain.sample(f,level28,motion);
 $('add28').disabled=!seriesS.cycles.some(c=>c.stroke?.direction===1);
 $('sub28').disabled=!seriesS.cycles.some(c=>c.stroke?.direction===-1);
 view.plate?.(f,level28,1,false,false,true,'head');
 $('caption').textContent='Head gears · Level '+(level28+1)+' · '+(m.slot?'Lower':'Upper')+' wheels';
 $('story28').textContent=m.route<0?'The head is disconnected while memory moves.':(m.route?'Two pinions reverse the motion. ':'One pinion keeps the same direction. ')+(m.lift===1?'Engaged.':m.lift?'Sliding into or out of mesh.':'Released.')
 }else if(openS){
 if(f.done)$('story28').textContent='The transfer is complete. Read the result on the memory wheels.';
 view.plate?.(f,0,Number($('depthS').value)||3,false,true,true);
 $('caption').textContent='Signed series · '+f.paths.map(p=>p.map(key=>({central:'Central wheels',A:'Head',I:'Input',out:'Output',F1:'F′',F2:'F″'}[key]||key)).join(' → ')).join('   /   ')
 }
 const instruction=c.fetch;
 const opIdx=instruction?.operation.id, varIdx=c.variable?.id;
 function light(id,idx){
 const nodes=$(id).children||[];
 for(let i=0;i<nodes.length;i++)nodes[i].className=i===idx?'reading':''
 }
 light('operationsS',opIdx);light('variablesS',varIdx);
 $('barrelS').textContent='Head setting '+c.vertical+' · '+SeriesDeck.labels[c.vertical]+(instruction?'  /  '+instruction.repeat+' of '+instruction.operation.count+' reads':'');
 $('timeS').value=f.now;
 $('cycleS').textContent='Cycle '+(ci+1)+' of '+seriesS.cycles.length+' · '+Math.floor(k)+' / '+c.duration;
 $('prevS').disabled=ci===0&&k===0;$('nextS').disabled=f.done;
 const writing=c.write,combining=c.kind==='combine',overflow=f.done&&seriesS.overflow;
 const head=combining?op.output:c.raw,bit=combining?op.sign:c.sign;
 const sum=(bit%2?'−':'')+SignedStroke.magnitude(head,bit);
 const committed=combining&&k<17?((c.sign%2?'−':'')+SignedStroke.magnitude(c.raw,c.sign)):sum;
 output23('signed',overflow?'error':f.done?'final':'waiting',overflow?'Overflow':f.done?'Signed sum':'Running total',overflow?'Not stored':f.done?signText(f.stored.at(-1)):committed,f.done&&!overflow?'Stored in '+f.destinations[0]:'Cycle '+(ci+1));
 $('valueS').textContent=overflow?'Overflow · stopped':f.done?'Stored sum  '+signText(f.stored.at(-1)):combining&&k>=3&&k<17?'Previous total  '+committed:'Total  '+committed;
 const messages=[];
 if(c.fetch){
 const q=c.fetch;
 messages.push('Read '+(q.stored<0?'−':'')+q.word+' into '+(q.slot?'lower':'upper')+' input wheels. '+(q.op==='-'&&q.stored<0?'Subtracting a negative makes it an addition.':''))
 }
 if(combining){
 const subtract=c.item.dir<0,bank=subtract?'F':'F′',what=subtract?'borrow':'carry';
 if(k<12)messages.push((subtract?'Subtract ':'Add ')+c.item.word+' using '+bank+'.');
 else if(k<15)messages.push('Lock the digits before correcting them.');
 else if(k<16)messages.push('Prepare '+op.rows.filter(d=>d.selected).length+' corrections. A '+(subtract?'zero':'nine')+' passes the lift up.');
 else if(k<17)messages.push('Apply each '+what+' together.'+(op.running?' The sign wheel turns one position.':''));
 else messages.push('The head now holds '+sum+'.')
 }
 if(c.kind==='convert')messages.push(c.convert?'Subtract the head’s complement from zero on the output wheels to recover the magnitude.':'Transfer the positive magnitude to the output wheels.');
 if(writing)messages.push('Write '+signText(writing)+' to the second set on V'+writing.address+'.');
 $('storyS').textContent=overflow?'The total exceeds forty digits. The simulator halted before sending it to the store.':messages.join(' ');
 const status=[['Read',c.fetch?'V'+c.fetch.address+' → I'+(c.fetch.slot?'₂':'₁'):''],['Accumulate',combining?(op.dir===1?'+ ':'− ')+c.item.word:''],['Convert',c.kind==='convert'?(c.convert?'F″ active':'Direct'):''],['Write',writing?signText(writing):'']];
 $('trackS').replaceChildren(...status.map(([label,val])=>{
 const box=document.createElement('div'),b=document.createElement('b');box.textContent=label;b.textContent=val||'Idle';box.append(b);if(val)box.className='on';return box
 }));
 $('signS').textContent=(c.kind==='write'||c.kind==='convert'?'Last head sign    ':'Head sign wheel   ')+bit+'  '+(bit%2?'negative':'positive or zero')+'\nLast six digits   '+head.padStart(6,'0').slice(-6)+'\nStored so far     '+(f.stored.map(signText).join('   ')||'·');
 $('rawS').textContent='Head register snapshot · '+head.padStart(40,'0')
}
function loadS(){
 elapsedS=0;stopS();seriesS=null;
 const values=termRows.map(([op,n])=>[op.value,n.value.trim()]);
 orderS=orderS.filter(i=>values[i][1]);
 for(const [i,[op,n]] of values.entries())if(n&&!orderS.includes(i))orderS.push(i);
 $('addressS').replaceChildren(...orderS.map((address,i)=>{
 const menu=document.createElement('select');menu.setAttribute('aria-label','Source for instruction '+(i+1));
 for(const v of orderS.slice().sort()){
 const a=document.createElement('option');a.value=String(v);a.textContent='V'+v;menu.append(a)
 }
 menu.value=String(address);
 menu.onchange=()=>{const j=orderS.indexOf(+menu.value);[orderS[i],orderS[j]]=[orderS[j],orderS[i]];loadS()};
 return menu
 }));
 try{seriesS=new SignedSeries(values,$('partialsS').checked,orderS)}catch(error){
 output23('signed','error','Output','Check inputs');$('storyS').textContent=error.message;for(const id of ['formulaS','valueS','trackS','signS','cycleS','rawS','operationsS','variablesS','barrelS','tracksS'])$(id).textContent=''
 }
 for(const id of ['playS','stepS','resetS','timeS','prevS','nextS'])$(id).disabled=!seriesS;
 if(!seriesS)return;
 $('formulaS').textContent=seriesS.items.map((a,i)=>(a.op==='-'?'− ':i?'+ ':'')+(a.stored<0?'(−'+a.word+')':a.word)).join(' ');
 function strip(id,cards,format,find){
 $(id).replaceChildren(...cards.map(card=>{
 const b=document.createElement('button');b.textContent=format(card);
 const cycle=seriesS.cycles.find(c=>find(c,card));
 b.disabled=!cycle;b.onclick=()=>gotoS(cycle.start);return b
 }))
 }
 strip('operationsS',seriesS.deck.operations,a=>(a.op==='+'?'Add':'Subtract')+(a.count>1?' ×'+a.count:''),(c,a)=>c.fetch?.operation===a);
 strip('variablesS',seriesS.deck.variables,v=>(v.kind==='read'?'Read':'Save')+' V'+v.address,(c,v)=>c.variable===v);
 $('timeS').max=seriesS.duration;showS(0)
}
function exampleS(list){orderS=[];termRows.forEach(([op,n],i)=>{op.value=list[i]?.[0]||'+';n.value=list[i]?.[1]||''});loadS()}
$('exampleS').onclick=()=>exampleS(SignedSeries.example);
$('borrowS').onclick=()=>exampleS([['+','1000'],['-','1']]);
$('negativeS').onclick=()=>exampleS([['+','7'],['-','8']]);
$('partialsS').onchange=loadS;
$('depthS').onchange=()=>showS(elapsedS);
function gotoS(t){showS(t);stopS()}
$('timeS').oninput=e=>gotoS(+e.target.value);
$('resetS').onclick=()=>gotoS(0);
$('prevS').onclick=()=>gotoS(seriesS.cycles.findLast(c=>c.start<elapsedS)?.start||0);
$('nextS').onclick=()=>gotoS(seriesS.cycles.find(c=>c.start>elapsedS)?.start??seriesS.duration);
$('stepS').onclick=()=>{
 const {k,c,done}=seriesS.at(elapsedS);
 gotoS(done?0:c.start+([3,12,15,15.5,16,17,20].find(z=>z>k&&z<=c.duration)??c.duration))
};
$('playS').onclick=()=>{
 if(animS!==null)return stopS();
 if(elapsedS===seriesS.duration)showS(0);
 let last=performance.now();$('playS').textContent='Pause';
 function advance(now){showS(elapsedS+Math.min(180,now-last)/Number($('speedS').value));last=now;
 if(elapsedS>=seriesS.duration)return stopS();animS=requestAnimationFrame(advance)}
 animS=requestAnimationFrame(advance)
};
exampleS(SignedSeries.example);

inspectS(false);
