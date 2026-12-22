let plateOpen=false,flat25=false,focus20=0;
let savedDepth20=3;
function look20(index){
 if(index&&!focus20)savedDepth20=+$('count25').value;
 if(index>=2)$('count25').value='1';
 if(!index&&focus20)$('count25').value=String(savedDepth20);
 focus20=index;view.look20?.(index);
 if(index&&+$('count25').value===40)$('count25').value='3';
 for(const [i,id] of ['whole20','bank20','wheel20','mill26','link27'].entries())$(id).setAttribute('aria-pressed',String(i===index));
 refresh25()
}
function port27(index){
 if(!journey||journey.overflow&&index>4)return;
 const model=journey.models[index];
 const value=Math.max(...model.digits);
 offset10=model.digits.indexOf(value);$('level10').value=offset10;
 t10=Journey.steps[index][0]+12-value/2;
 look20(index===6?3:4);pause10()
}
$('link27').onclick=()=>port27(1);
$('in27').onclick=()=>port27(1);
$('out27').onclick=()=>port27(5);
$('save27').onclick=()=>port27(6);
$('mill26').onclick=()=>look20(3);$('bank20').onclick=()=>look20(1);$('wheel20').onclick=()=>look20(2);$('whole20').onclick=()=>look20(0);
function refresh25(){
 const depth=+$('count25').value;
 $('level10').max=depth===1&&plateOpen?39:37;offset10=Math.min(+$('level10').max,offset10);
 $('level10').value=offset10;
 $('top25').textContent=flat25?'Angle view':'From above';show10(t10)
}
$('count25').onchange=$('parts25').onchange=$('tags25').onchange=refresh25;
$('top25').onclick=()=>{flat25=!flat25;refresh25()};
let journey,t10=0,frame10=null,offset10=0,journeyOpen=false;
const routeControls=['time10','step10','run10','phase10','zero10','level10'];
for(const [i,entry] of Journey.steps.entries()){
 const opt=document.createElement('option');opt.textContent=(i+1)+' / 7   '+entry[4];opt.value=entry[0];$('phase10').append(opt)
}
function pause10(){
 cancelAnimationFrame(frame10);frame10=null;
 $('run10').textContent=t10>=Number($('time10').max)?'Replay':t10?'Continue':'Run all'
}
function show10(t){
 if(!journey)return;
 const f=journey.at(t),{s,index,mode,registers,from,to}=f;t10=f.now;
 if(f.done)f.destinations=['V0'];
 output23('plate journey',f.done?'final':f.overflow?'error':'waiting',f.done?'Sum':f.overflow?'Overflow':'Output',f.done?registers['Store upper']:f.overflow?'Not stored':index>=5?index===5?journey.snapshots[5].Accumulator:journey.snapshots[6].Egress:t?'Calculating':'Ready',f.done?'V0 · upper':f.overflow?'Over 40 digits':index>=5?'Transferring to V0':'Cycle '+(index+1)+' / 7');
 const depth=plateOpen?Number($('count25').value):3;
 if(plateOpen){
 view.look20?.(focus20);view.plate(f,offset10,depth,flat25,$('tags25').checked,$('parts25').checked);
 const sample=StoreRack.sample(f,depth===40?0:offset10);
 $('path27').hidden=focus20<3;
 $('out27').disabled=$('save27').disabled=!!journey.overflow;
 $('read20').hidden=!focus20;
 $('read20').textContent=sample.key?'Level '+(1+(depth===40?0:offset10))+' · '+(Math.abs(sample.x)/StoreRack.pitch).toFixed(1)+' teeth from rest. '+(sample.lift===1?'The selected pinion is engaged.':'The pinion is clear or moving.'):'The rack is idle while the mill works.';
 if(focus20===4){
 const m=PortTrain.sample(f,offset10);
 $('read20').textContent=m.key?(m.key==='I'?'Input to center':'Center to output')+' · Level '+(offset10+1)+' · '+(m.lift===1?'Engaged':m.lift?'Sliding':'Clear')+' · Center turned '+Math.abs(m.center*180/Math.PI).toFixed(1)+'°':sample.key?'The rack is moving. The gears to the center are disengaged.':'The head is adding the numbers.'
 }
 if(focus20===3&&sample.key)$('read20').textContent=(index===6?'Output → two pinions → rack → V0. ':'V0 → rack → one pinion → input. ')+$('read20').textContent
 }
 else if(journeyOpen)view.journey?.(f,offset10);
 $('time10').value=t10;$('phase10').selectedIndex=index;
 const rackMode=mode==='rack',adding=mode==='connected';
 const desc=adding?'Addition · Upper wheels give off the addend. Lower wheels collect the sum.':rackMode?(s.reverse?'Egress on the left · Store on the right':'Ingress on the left · Store on the right'):(s.reverse?'Egress on the left · Accumulator on the right':'Ingress on the left · '+to+' on the right');
 if(plateOpen){
 const name=s=>({Ingress:'Input',Egress:'Output',Accumulator:'Running total','Store upper':'Upper memory','Store lower':'Lower memory'}[s]||s);
 $('caption').textContent='Plan 25 · 6 August 1840     /     '+name(from)+' → '+name(to)
 }
 else if(journeyOpen)$('caption').textContent=desc+'   /   Levels '+(offset10+1)+' to '+(offset10+3);
 const label=f.done?'Stored sum':f.overflow?'Overflow':plateOpen&&index>=5?(index===5?'Output wheels':'Memory')+(s.t<12?' in motion':'') :to;
 $('words10').textContent=label+'  '+(f.overflow?s.result:registers[to]);
 const k=s.t;
 const phase=k<=2?'Select':k<=3?'Engage':k<12?'Transfer':adding?(k<15?'Lock':k<16?'Lift and release':k<17?'Carry':'Lock sum'):k<14?'Lock':'Return';
 $('stage10').textContent=(f.done?'Complete':phase)+'  ·  '+(Math.round(k*10)/10)+' / '+(adding?20:15);
 $('help10').textContent=f.done?'Read the upper wheels on the right. They now hold the sum.':f.overflow?'The leading 1 needs another wheel. The model stops before writing a truncated result.':adding?(k<12?'The addend runs down to zero. Each digit passing nine raises a warning.':k<15?'Settle the wheels before moving any carries.':k<16?'Each nine passes the lift upward. The sectors stay raised as the wires drop.':k<17?'All selected sectors now turn together.':'Lock the corrected digits and release the sectors.'):k<3?(rackMode?index===6?'Select the empty upper wheels to receive the answer.':'Select the '+(index===2?'lower':'upper')+' wheels on the right. The other number stays put.':'Connect '+from.toLowerCase()+' to the central wheels and then to '+to.toLowerCase()+'.'):k<12?(rackMode?'One digit moves its own toothed bar by four teeth. Watch the bars slide different distances.':'The larger wheel carries motion between registers. Each level can turn independently.'):k<14?'Lock the received digits, then disengage the pinions.':rackMode?'The bars slide home while the wheels hold their new positions.':'The driving shaft returns with its fingers clear.';
 $('slice10').textContent=depth===1?'Level '+(offset10+1)+' of 40':(depth===40?'Readout · ':'')+'Levels '+(offset10+1)+' to '+(offset10+3)+' of 40';
 if(plateOpen&&!f.done&&!f.overflow)$('help10').textContent=['The upper wheels in the store send their number to the mill through the horizontal rack.','The central wheels carry the first number from the input to the head on the left.','The same rack now brings the second number from the lower wheels.','The head holds the first number while a second set of wheels receives the addend.','The head combines the digits. The carry mechanism below it corrects each rollover.','The central wheels bring the sum back across the mill to the output.','The output drives the rack in reverse to save the sum in the store.'][index];
 if(plateOpen&&index>=5&&!f.done&&s.t<12)$('help10').textContent='The sum is '+(index===5?journey.snapshots[5].Accumulator:journey.snapshots[6].Egress)+'. Each digit travels separately. The number on the receiving wheels changes until every wheel stops.';
 function display(id,pairs){
 $(id).replaceChildren(...pairs.map(([name,value])=>{
 const item=document.createElement('div'),v=document.createElement('b');item.textContent=name;v.textContent=value;item.append(v);return item
 }))
 }
 display('route10',[[from,registers[from]],[to,registers[to]]]);display('all10',Object.entries(registers));
 $('table10').textContent='Level   Source   '+(adding?'Sum    Carry':rackMode?'Input  Teeth':'Input  Center')+'\n'+s.rows.slice(offset10,offset10+(depth===1?1:3)).map((r,i)=>String(i+offset10+1).padStart(4)+'        '+Math.round(r.source)+'       '+(adding?r.digit:Math.round(r.received))+'  '+String(adding?(r.selected?'yes':'·'):rackMode?Math.round(plateOpen?Math.abs(StoreRack.sample(f,i+offset10).x)/StoreRack.pitch:Math.abs(r.x)/ShortCycle.pitch):Math.round((plateOpen?PortTrain.sample(f,i+offset10).center:r.angles[2])*180/Math.PI)+'°').padStart(6)).reverse().join('\n');
}
function load10(){
 pause10();t10=0;journey=null;
 try{journey=new Journey($('upper10').value.trim(),$('lower10').value.trim())}catch{
 output23('plate journey','error','Output','Check inputs');
 $('help10').textContent='Enter one to forty digits in each wheel set.';
 for(const id of ['words10','route10','table10','all10','stage10'])$(id).textContent=''
 }
 for(const key of routeControls)$(key).disabled=!journey;
 $('time10').max=journey?.overflow?80:110;
 for(const opt of $('phase10').options)opt.disabled=!!journey?.overflow&&+opt.value>=80;
 show10(0);pause10()
}
$('upper10').oninput=$('lower10').oninput=load10;
for(const [id,a,b] of [['basic10','99','1'],['pair10','507','39'],['long10','9'.repeat(39),'1']])$(id).onclick=()=>{
 $('upper10').value=a;$('lower10').value=b;offset10=id==='long10'?37:0;$('level10').value=offset10;load10()
};
$('phase10').onchange=$('time10').oninput=e=>{show10(+e.target.value);pause10()};
$('level10').oninput=e=>{offset10=+e.target.value;show10(t10)};
$('zero10').onclick=()=>{show10(0);pause10()};
$('step10').onclick=()=>{show10(t10>=+$('time10').max?0:t10>=75&&t10<75.5?75.5:Math.floor(t10)+1);pause10()};
$('run10').onclick=()=>{
 if(frame10!==null)return pause10();
 if(t10>=+$('time10').max)show10(0);
 let last=performance.now();$('run10').textContent='Pause';
 function advance(now){
 show10(t10+Math.min(160,now-last)/Number($('rate10').value));last=now;
 if(t10>=+$('time10').max)return pause10();frame10=requestAnimationFrame(advance)
 }
 frame10=requestAnimationFrame(advance)
};
$('lights10').oninput=e=>view.lighting?.(+e.target.value);
if(!view.lighting)document.querySelector('.lights10').hidden=true;
load10();
