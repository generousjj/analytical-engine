function explainD(p,c,k,done){
 const val=WheelProduct.read;
 let story='',q=c.quotient,r=c.expanded;
 const pair=d=>val(d).slice(0,2);
 if(c.kind==='select')story='Set aside '+p.small.word+' as the dividend. Use '+p.big.word+' to prepare nine multiples.';
 if(c.kind==='bring'){
 r=k<12?c.rem:c.expanded;
 story='Bring down '+c.input+'. The previous remainder '+val(c.rem)+' becomes '+val(c.expanded)+'.'
 }
 if(c.kind==='compare'){
 story=c.trial?'Match decimal places, then compare the leading digits. '+pair(r)+' against '+pair(c.m)+' suggests '+c.trial+'. A tie may overestimate by one.':'No multiple fits at this place. Try a zero.'
 }
 if(c.kind==='subtract'){
 story='Try '+c.trial+'. Subtract '+val(c.m)+' from '+val(c.expanded)+'.';
 if(k>=17){
 r=c.diff.digits;
 if(c.corrected)story+=' The result is negative. Reduce the guess by one.';
 else story+=' The guess holds.'
 }
 }
 if(c.kind==='restore'){
 r=k<17?c.diff.digits:c.final;
 story='The guess of '+c.trial+' was one too high. Add '+p.big.word+' back and use '+c.digit+' instead.'
 }
 if(c.kind==='record'){r=c.final;q=k>=12?c.next:c.quotient;story='Keep '+c.digit+' as the next quotient digit. The remainder is '+val(r)+'.'}
 if(c.kind==='give'){r=c.rem;story='Send the quotient to V2. The remainder stays in the mill.'}
 const negative=(c.kind==='subtract'&&k>=17||c.kind==='restore'&&k<17)&&c.corrected;
 const rem=negative?'−'+val(WheelProduct.subtract(c.m,c.expanded).digits):r?val(r):'0';
 $('hiP').textContent=done?p.answer:q?val(q):'0';$('loP').textContent=done?p.rest:rem;
 $('answerP').textContent=done?'Quotient  '+p.answer+' · Remainder  '+p.rest:c.kind==='restore'?'Correct the guess':c.kind==='compare'||c.kind==='subtract'?'Try digit '+c.trial:c.kind==='record'?'Keep digit '+c.digit:c.kind==='bring'?'Bring down '+c.input:c.kind==='give'?'Save quotient':c.kind==='select'?'Set divisor':$('answerP').textContent;
 if(story)$('storyP').textContent=story;
 $('noteP').textContent='Working magnitudes are shown until the final signs are applied. Brackets mark an extra digit.';
}
let divisionP=false,productP=null,timeP=0,animP=null,openP=false;
function pauseP(){
 cancelAnimationFrame(animP);animP=null;
 $('playP').textContent=productP&&timeP===productP.duration?'Replay':timeP?'Continue':'Run'
}
const tableP=Array.from({length:9},(_,i)=>{
 const b=document.createElement('button'),a=document.createElement('strong'),n=document.createElement('code');
 a.textContent='T'+(i+1);b.append(a,n);$('tableP').append(b);
 b.onclick=()=>jumpP(productP.cycles.find(c=>c.kind==='build'&&c.n===i+1).start);
 return {b,n}
});
function showP(time){
 const p=productP;if(!p)return;
 const frame=p.at(time),{c,k,ci}=frame,w=p.w;
 timeP=frame.now;
 if(frame.done)frame.destinations=p.division||!p.product.slice(w).some(Boolean)?['V2']:['V3','V2'];
 output23('product',frame.done?'final':'waiting',frame.done?(p.division?'Quotient':'Product'):'Output',frame.done?p.answer:timeP?'Calculating':'Ready',frame.done?(p.division?'Remainder '+p.rest+' · V2':'Stored in '+frame.destinations.join(' + ')):'Cycle '+(ci+1)+' / '+p.cycles.length);
 const titles={bring:'Bring down',compare:'Compare leading digits',subtract:'Trial subtraction',restore:'Add back',record:'Record digit',give:'Save quotient',read:'Read memory',place:'Load the mill',select:p.division?'Set divisor':'Set multiplier',build:'Build the table',accumulate:'Add a multiple',shift:'Shift one place',output:'Unload the mill',save:'Write memory'};
 const names={central:'Central wheels',A:'Head',tail:'Tail',out:'Egress',I:'Ingress',F1:'F′'};
 const drive=frame.drive;
 if(openP&&drive&&$('followP').checked&&view.contact17){
 const place=Number($('layerP').value)||0;
 const start=drive.initial[place],left=drive.remaining[place];
 if($('rig25').value!=='pair')view.plate(frame,place,1,false,false,true,drive.index);
 else view.contact17(drive.index,left,false,true,false,drive.lift,start,drive.figures[place]);
 $('caption').textContent='T'+(drive.index+1)+' · Level '+(place+1)+' · '+(drive.slot?'Lower':'Upper')+' · '+(k>=13?'Released':drive.lift>0?'Sliding':'In mesh')+' · '+(start-left).toFixed(1)+' of '+start+' steps transferred';
 }else if(openP){
 view.plate?.(frame,0,w,false,true,true);
 $('caption').textContent=titles[c.kind]+' · '+(c.kind==='shift'?'Nine table axes up, multiplier down':frame.active.map(z=>names[z]||(/^T/.test(z)?'T'+(+z[1]+1):z)).join(' · '))
 }
 $('cycleP').textContent='Cycle '+(ci+1)+' of '+p.cycles.length+' · '+Math.floor(k)+' / '+c.duration;
 $('timeP').value=timeP;$('prevP').disabled=!timeP;$('nextP').disabled=frame.done;
 let story='';
 const val=WheelProduct.read;
 if(c.kind==='read')story='The rack moves '+p.inputs[c.i].word+' from V'+c.i+' into the mill. The sign is recorded separately.';
 if(c.kind==='place')story='The central wheels deliver '+p.inputs[c.i].word+' to the '+names[c.target].toLowerCase()+'.';
 if(c.kind==='select')story='Read '+p.small.word+' from right to left. Each digit will pick a multiple of '+p.big.word+'.';
 if(c.kind==='build')story='Prepare T'+c.n+'. '+(c.n===1?'Copy '+p.big.word:val(p.table[c.n-2])+' + '+p.big.word+' = '+val(p.table[c.n-1]))+'.';
 if(c.kind==='accumulate'){
 story=c.digit?'Digit '+c.digit+' picks T'+c.digit+'. Add '+val(c.fragment)+' to '+val(c.sum)+'.':'A zero skips the addition. The tables will still move one place.';
 if(k>=12&&c.digit)story+=' '+c.addition.rows.filter(r=>r.selected).length+' carry positions'+(k<17?' selected.':' corrected.')
 }
 if(c.kind==='shift')story='Every table shifts up one place. Its highest digit wraps to the bottom. '+(c.j+1<p.steps.length?'Next digit is '+p.steps[c.j+1].digit+'.':'All multiplier digits are used.');
 if(c.kind==='output'||c.kind==='save')story=(c.kind==='output'?'Move the ':'Save the ')+(c.i?'high':'low')+' half '+val(c.sum.slice(c.i*w,(1+c.i)*w))+(c.kind==='output'?' to the output wheels.':' in V'+(2+c.i)+'.');
 const result=(c.kind==='accumulate'&&k>=17?c.addition.digits:c.sum)??Array(2*w).fill(0);
 $('hiP').textContent=result.slice(w).reverse().join('');$('loP').textContent=result.slice(0,w).reverse().join('');
 $('answerP').textContent=frame.done?'Product  '+p.answer:c.sum?'Running product  '+(p.negative&&result.some(Boolean)?'−':'')+val(result):titles[c.kind];
 $('storyP').textContent=story;
 const j=p.division?0:c.j??(c.sum?p.steps.length:0);
 const compare=QuotientPlate.compare(p,c);
 $('compareP').hidden=!compare.length;
 if(compare.length){
 const raw=val(c.expanded);
 $('compareP').textContent='Compare '+raw+' with each multiple by length, then by its leading pair. '+(compare.some(z=>z.match)?'A tie requires a trial.':'The largest eligible multiple wins.');
 }
 for(const [i,{b,n}] of tableP.entries()){
 const d=frame.banks[i],s=d?.slice().reverse().join('');
 b.className=c.n===i+1||c.kind==='accumulate'&&c.digit===i+1||['compare','subtract'].includes(c.kind)&&c.trial===i+1||c.kind==='restore'&&i===0?'reading':'';
 const guard=p.table[i][w];
 n.textContent=!d?'·':c.n===i+1&&k<17?'Building…':(guard?'['+guard+'] ':'')+(p.division?s:s.slice(0,w-j)+'│'+s.slice(w-j));
 if(compare.length){
 const row=compare[i];
 n.textContent=val(p.table[i])+'  ·  '+row.pair+'  '+(row.match?'tie':row.eligible?'fits':'too large')
 }
 }
 $('noteP').textContent='Head and tail show settled digits.'+(p.table.some(d=>d[w])?' Brackets show a simulated extra digit.':'');
 if(p.division)explainD(p,c,k,frame.done);
 for(const [i,b] of Array.from($('jumpsP').children||[]).entries())b.className=c.j===(p.division?p.steps.length-1-i:i)?'reading':''
}
function jumpP(time){showP(time);pauseP()}
function loadP(){
 timeP=0;pauseP();productP=null;
 try{productP=new WheelProduct($('leftP').value,$('rightP').value,+$('widthP').value,divisionP)}
 catch(e){
 output23('product','error','Output','Check inputs');$('storyP').textContent=e.message;$('compareP').hidden=true;
 for(const id of ['cycleP','answerP','hiP','loP','noteP','jumpsP'])$(id).textContent='';
 for(const {b,n} of tableP){b.disabled=true;b.className='';n.textContent='·'}
 }
 for(const id of ['playP','stepP','resetP','timeP','prevP','nextP'])$(id).disabled=!productP;
 if(!productP)return;
 for(const {b} of tableP)b.disabled=false;
 $('layerP').replaceChildren(...Array.from({length:productP.w},(_,i)=>{
 const o=document.createElement('option');o.value=String(i);o.textContent='Level '+(i+1);return o
 }));
 $('layerP').value='0';
 $('timeP').max=productP.duration;
 $('jumpsP').replaceChildren(...productP.cycles.filter(c=>c.kind===(divisionP?'compare':'accumulate')).map(c=>{
 const b=document.createElement('button');b.textContent=divisionP?'↓ '+c.input:(productP.w===3?'Digit ':'')+c.digit;b.setAttribute('aria-label','Jump to place '+(c.j+1)+', digit '+(divisionP?c.input:c.digit));
 b.onclick=()=>jumpP(c.start);return b
 }));
 showP(0)
}
function exampleP(a,b,w){$('leftP').value=a;$('rightP').value=b;$('widthP').value=String(w);loadP()}
$('leftP').oninput=$('rightP').oninput=$('widthP').onchange=loadP;
$('paperP').onclick=()=>divisionP?exampleP('647','324',3):exampleP('325','132',3);
$('zeroP').onclick=()=>divisionP?exampleP('909','9',3):exampleP('215','103',3);
$('fullP').onclick=()=>divisionP?exampleP('647'+'0'.repeat(37),'324',40):exampleP('1'+'0'.repeat(37)+'25','403',40);
$('timeP').oninput=e=>jumpP(+e.target.value);
$('prevP').onclick=()=>jumpP(productP.cycles.findLast(c=>c.start<timeP)?.start||0);
$('nextP').onclick=()=>jumpP(productP.cycles.find(c=>c.start>timeP)?.start??productP.duration);
$('stepP').onclick=()=>{
 const {c,k,done}=productP.at(timeP);
 jumpP(done?0:c.start+([3,12,15,16,17,20].find(n=>n>k&&n<=c.duration)??c.duration))
};
$('resetP').onclick=()=>jumpP(0);
$('playP').onclick=()=>{
 if(animP!==null)return pauseP();
 if(timeP===productP.duration)showP(0);
 let last=performance.now();$('playP').textContent='Pause';
 function advance(now){showP(timeP+Math.min(180,now-last)/Number($('speedP').value));last=now;
 if(timeP>=productP.duration)return pauseP();animP=requestAnimationFrame(advance)}
 animP=requestAnimationFrame(advance)
};

function switchP(div){
 divisionP=div;$('quotientP').hidden=!div;
 $('titleP').textContent=div?'Division':'Multiplication';
 $('opP').textContent=div?'÷':'×';
 $('mulP').setAttribute('aria-pressed',String(!div));$('divP').setAttribute('aria-pressed',String(div));
 $('leftP').setAttribute('aria-label',div?'Dividend':'First factor');$('rightP').setAttribute('aria-label',div?'Divisor':'Second factor');
 $('paperP').textContent=div?'647 ÷ 324':'325 × 132';$('zeroP').textContent=div?'909 ÷ 9':'215 × 103';
 $('hiLabelP').textContent=div?'Quotient':'Head';$('loLabelP').textContent=div?'Remainder':'Tail';
 $('methodD').hidden=!div;$('methodP').hidden=$('limitsP').hidden=div;
 $('paperP').onclick()
}
$('mulP').onclick=()=>{if(divisionP)switchP(false)};
$('divP').onclick=()=>{if(!divisionP)switchP(true)};
switchP(false);

$('meshP').onclick=()=>{
 if(!productP)return;
 const {c}=productP.at(timeP);
 station17=(c.n||(c.kind==='restore'?1:c.trial||c.digit)||1)-1;
 near17=true;turn17=0;selectView('train')
}

$('followP').onchange=()=>{
 $('rig25').hidden=$('layerP').hidden=!$('followP').checked;
 if(!productP)return;
 if($('followP').checked&&!productP.at(timeP).drive){
 const next=productP.cycles.filter(c=>productP.at(c.start).drive);
 const dest=next.find(c=>c.start>timeP)||next[0];
 if(dest){
 const first=productP.at(dest.start).drive.initial.findIndex(d=>d>0);
 $('layerP').value=String(Math.max(0,first));
 return jumpP(dest.start+2)
 }
 }
 showP(timeP)
};
$('rig25').onchange=$('layerP').onchange=()=>showP(timeP);
