let readerC=false,channelC=0;
function inspectC(read,channel=0){
 readerC=read;channelC=channel;
 $('inspectC').hidden=!read;
 for(const [i,id] of ['bothC','opC','varC'].entries())$(id).setAttribute('aria-pressed',String(i===channel));
 $('engineC').setAttribute('aria-pressed',String(!read));$('readerC').setAttribute('aria-pressed',String(read));
 showC(timeC)
}
$('engineC').onclick=()=>inspectC(false);$('readerC').onclick=()=>inspectC(true);
for(const [i,id] of ['bothC','opC','varC'].entries())$(id).onclick=()=>inspectC(true,i);
let openC=false,modelC=null,timeC=0,frameC=null,textC='',lastC='';
const formatC=PlateProgram.print;
function pauseC(){
 cancelAnimationFrame(frameC);frameC=null;
 $('runC').textContent=timeC===modelC?.duration?'Replay':timeC?'Continue':'Run'
}
function instructionC(job){
 const display=v=>v.startsWith('-')?'('+formatC(v)+')':v;
 return display(job.x)+' '+({'+':'+','-':'−','*':'×','/':'÷'}[job.op])+' '+display(job.y)
}
function showC(t){
 const p=modelC,f=p.at(t),{job,c,variable,ci}=f.cycle;
 timeC=f.now;
 if(f.done)f.destinations=[job.dest];
 const prior=p.jobs[job.index-1];
 output23('compute',f.done?'final':'waiting',f.done?'Final answer':prior?'Last result':'Output',f.done?formatC(job.result):prior?formatC(prior.result):timeC?'Calculating':'Ready',f.done?'Stored in '+job.dest+(job.op==='/'?' · Remainder '+job.model.rest:''):'Card '+(job.index+1)+' of '+p.jobs.length+' → '+job.dest);
 if(openC&&readerC){
 view.reader22?.(p,f,channelC);
 $('caption').textContent='Card readers · '+(channelC===1?'Operation':channelC===2?'Variable':'Operation at left, variable at right');
 $('facesC').replaceChildren(...f.readers.map((r,i)=>{
 const box=document.createElement('div'),code=document.createElement('code');
 const card=r.face;
 box.textContent=(i?'Variable':'Operation')+' · '+r.phase;
 code.textContent=card?card.holes.map(h=>h?'○':'·').join(' ')+'   '+(i?(card.write?'Save ':'Read ')+card.key:({'+':'+','-':'−','*':'×','/':'÷'}[card.op])):'End of string';
 box.append(code);return box
 }))
 }else if(openC){
 view.plate?.(f,0,+$('levelsC').value||3,false,true,true);
 $('caption').textContent='Program · '+(f.done?'Result in '+job.dest:f.active.map(z=>({A:'Head',out:'Output',I:'Input',central:'Central wheels',rack:'Rack',tail:'Tail',F1:'F′',F2:'F″'}[z]||(/^T/.test(z)?'T'+(1+Number(z[1])):z))).join(' · '))
 }
 $('seekC').value=f.now;$('prevC').disabled=!f.now||$('seekC').disabled;$('nextC').disabled=f.done||$('seekC').disabled;
 $('posC').textContent='Card '+(job.index+1)+' of '+p.jobs.length+' · Cycle '+(ci+1)+' / '+job.model.cycles.length;
 const token=f.index+':'+f.done+':'+(f.k>=15);
 if(token===lastC)return;
 lastC=token;
 $('eqC').textContent=instructionC(job)+(f.done?' = '+formatC(job.result):'');
 const prev=p.jobs[job.index-1];
 $('totalC').textContent=f.done?'Result  '+formatC(job.result):prev?'Last result  '+formatC(prev.result):'Ready for '+job.dest;
 const note={
 load:'Load the first number into the mill.',combine:'Combine the input with the running total.',convert:c.convert?'Convert the negative total for storage.':'Send the total to the output.',
 read:'Fetch an operand through the rack.',place:'Move it to the '+(c.target==='A'?'head':'tail')+'.',select:job.op==='/'?'Set the divisor.':'Set the multiplier.',
 build:'Build multiple '+c.n+' of '+job.model.big?.word+'.',
 accumulate:c.digit?'Add the multiple from T'+c.digit+'.':'A zero digit skips addition.',
 shift:'Shift the table wheels to the next decimal place.',bring:'Bring down the next digit, '+c.input+'.',
 compare:'Compare the leading digits to choose a trial.',subtract:'Try quotient digit '+c.trial+'.',restore:'Add back the divisor. The guess was one too high.',record:'Record digit '+c.digit+'.',output:'Move the product to the output wheels.'
 };
 $('explainC').textContent=f.done?'Finished. '+job.dest+' holds '+formatC(job.result)+'.'+(job.op==='/'?' Remainder '+job.model.rest+'.':''):variable?.write?'Write '+formatC(job.result)+' to '+job.dest+'.':(note[c.kind]||'')+(variable?' Read '+variable.key+'.':'');
 for(const [i,b] of Array.from($('opsC').children||[]).entries())b.className=i===job.index?'reading':'';
 $('varsC').replaceChildren(...job.variables.map(v=>{
 const b=document.createElement('button');b.textContent=(v.write?'Save ':'Read ')+v.key;b.className=v===variable&&!f.done?'reading':'';
 b.onclick=()=>seekC(v.start);return b
 }));
 $('storeC').replaceChildren(...Array.from({length:8},(_,i)=>{
 const key='V'+i,box=document.createElement('div'),num=document.createElement('b');
 box.textContent=key;num.textContent=key in f.live?formatC(f.live[key]):'·';box.append(num);
 if(variable?.key===key)box.className=f.done?'finished23':'active';
 return box
 }))
}
function seekC(t){lastC='';showC(t);pauseC()}
function controlsC(disabled){
 for(const id of ['runC','stepC','zeroC','prevC','nextC','seekC'])$(id).disabled=disabled;
 $('opsC').hidden=$('varsC').hidden=disabled
}
function loadC(text){
 pauseC();let next;
 try{next=new PlateProgram(text)}catch(e){
 output23('compute','error','Output','Invalid program');$('errorC').hidden=false;$('errorC').textContent=e.message;controlsC(true);return
 }
 $('errorC').hidden=true;controlsC(false);textC=text;modelC=next;
 $('codeC').value=text;$('editC').open=false;$('seekC').max=next.duration;
 $('opsC').replaceChildren(...next.jobs.map(job=>{
 const b=document.createElement('button');b.textContent=(job.index+1)+'  '+({'+':'Add','-':'Subtract','*':'Multiply','/':'Divide'}[job.op]);
 b.onclick=()=>seekC(job.start);return b
 }));
 seekC(0)
}
$('fourC').onclick=()=>loadC(PlateProgram.example);
$('negativeC').onclick=()=>loadC(PlateProgram.negative);
$('wideC').onclick=()=>loadC(PlateProgram.large);
$('applyC').onclick=()=>loadC($('codeC').value);
$('codeC').oninput=()=>{pauseC();controlsC(true);$('errorC').hidden=false;$('errorC').textContent='Load or discard your edits to resume.'};
$('undoC').onclick=()=>{$('codeC').value=textC;$('editC').open=false;controlsC(false);$('errorC').hidden=true;seekC(timeC)};
$('levelsC').onchange=()=>showC(timeC);
$('seekC').oninput=e=>seekC(+e.target.value);
$('stepC').onclick=()=>{
 const {cycle,done}=modelC.at(timeC);
 const beat=readerC&&cycle.variable?[1.6,2.5,4.2,6,7.8].find(k=>cycle.start+k>timeC+.0001):null;
 seekC(done?0:beat?cycle.start+beat:modelC.cycles.find(c=>c.start>timeC)?.start??modelC.duration)
};
$('zeroC').onclick=()=>seekC(0);
$('prevC').onclick=()=>seekC(modelC.jobs.findLast(j=>j.start<timeC)?.start||0);
$('nextC').onclick=()=>seekC(modelC.jobs.find(j=>j.start>timeC)?.start??modelC.duration);
$('runC').onclick=()=>{
 if(frameC!==null)return pauseC();
 if(timeC===modelC.duration)showC(0);
 let last=performance.now();$('runC').textContent='Pause';
 function advance(now){
 showC(timeC+Math.min(250,now-last)/(+$('speedC').value||32));last=now;
 if(timeC===modelC.duration)return pauseC();
 frameC=requestAnimationFrame(advance)
 }
 frameC=requestAnimationFrame(advance)
};
loadC(PlateProgram.example);

inspectC(false);
