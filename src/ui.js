const $=id=>document.getElementById(id),view=new MillView($('machine')),mill=new MillAdder();
for(const [id,key] of [['look24','open'],['less24','prev'],['more24','next'],['low24','first'],['high24','last']]){
 $(id).onclick=()=>view.windowStep?.(key)
}
let timer,scale,negative,state,sub,valid;
function fmt(x){
 const v=String(x).padStart(scale+1,'0'),n=scale?v.slice(0,-scale):v;
 return Number(n).toLocaleString('en-US')+(scale?'.'+v.slice(-scale):'')
}
function pause(){clearInterval(timer);timer=null}
function render(s,instant=false){
 state=s;view.setState(s,instant);
 const done=s.phase==='done',ready=s.phase==='ready',word=sub?'borrow':'carry';
 const value=fmt((s.overflow?'1':'')+s.a);
 const answer=(negative?'−':'')+value;
 output23('detail',done?'final':'waiting',done?'Answer':'Output',done?answer:ready?'Ready':'Calculating');
 $('result').textContent=done?answer:ready?'?':'…';
 $('left').textContent=fmt(s.b);$('right').textContent=fmt(s.a);
 $('play').textContent=done?'Replay':timer?'Pause':ready?'Calculate':'Continue';
 $('step').disabled=done;
 const count=s.incoming.filter(Boolean).length;
 const story={
 ready:['How it works',negative?'The answer will be negative. The wheels subtract the smaller number from the larger one, then the display adds the minus sign.':'The right stack starts at '+fmt(s.a)+'. The left stack shows how much to '+(sub?'subtract.':'add.')],
 transfer:['Moving the wheels','Each moving wheel on the left counts down by one. Its partner on the right turns '+(sub?'backward':'forward')+'. The right stack is still changing.'],
 warn:['Checking each digit',s.warning.some(Boolean)?'A wheel passed from '+(sub?'0 to 9. We need to borrow from the next place.':'9 to 0. We need to carry one to the next place.'):'No wheel crossed zero, so there is no need to '+word+'.'],
 anticipate:['Looking ahead',count?count+' wheel'+(count===1?' is':'s are')+' ready to move together. A '+(sub?'zero passes the borrow':'nine passes the carry')+' on to the next place.':s.overflow?'The carry adds an extra digit beyond the six wheels.':'No more wheels need to move.'],
 carry:['Reading the result','The '+(count?'selected wheels have moved one step.':'digit check is complete.')+' The answer is '+answer+'.'],
 restore:['Resetting the left stack','The left wheels return to their starting positions. The answer stays at '+answer+'.'],
 done:['Calculation complete',s.overflow?'The leading 1 comes from a carry above the top wheel.':negative?'The wheels show the size of the difference. The minus sign tells you the second number was larger.':'The right stack now shows '+value+'. Try another calculation or replay this one.']
 }[s.phase];
 $('stage').textContent=story[0];$('story').textContent=story[1];
 $('trace').textContent='Step '+s.ticks+' · '+s.phase+' · Source '+s.b+' · Accumulator '+s.a+' · '+word+' warnings '+s.warning.filter(Boolean).length+' · Selected wheels '+count+(scale?' · Decimal places '+scale:'');
}
function reset(){
 pause();const raw=['a','b'].map(k=>$(k).value.trim().replace(/^\./,'0.'));
 scale=Math.max(...raw.map(x=>(x.split('.')[1]||'').length));
 const digits=raw.map(x=>x.replace('.','').padEnd(x.split('.')[0].length+scale,'0').replace(/^0+(?=\d)/,''));
 valid=raw.every(x=>/^\d+([.]\d*)?$/.test(x))&&scale<=5&&digits.every(x=>x.length<=6);
 $('play').disabled=$('step').disabled=!valid;
 if(!valid){$('stage').textContent='Check your numbers';$('story').textContent='Use two nonnegative numbers. Each must fit six digits after matching decimal places, with up to five decimal places.';for(let k of ['result','left','right','trace'])$(k).textContent='?';$('play').textContent='Calculate';return}
 sub=$('op').value==='-';negative=sub&&Number(digits[0])<Number(digits[1]);if(negative)digits.reverse();
 render(mill.load(...digits,sub?-1:1),true)
}
function tick(){let s=mill.advance();if(s.phase==='done')pause();render(s)}
function run(){if(timer){pause();$('play').textContent='Continue';return}if(state.phase==='done')reset();timer=setInterval(tick,+$('speed').value);tick()}
$('play').onclick=run;$('step').onclick=()=>{pause();tick()};$('reset').onclick=reset;$('home').onclick=()=>view.home();
$('speed').onchange=()=>{if(timer){pause();timer=setInterval(tick,+$('speed').value)}};
for(const k of ['a','b','op']){$(k).oninput=reset;if(k!=='op')$(k).onkeydown=e=>{if(e.key==='Enter'&&valid)run()}}
document.querySelectorAll('.presets button').forEach(el=>el.onclick=()=>{const [a,o,b]=el.textContent.split(' ');$('a').value=a;$('b').value=b;$('op').value=o==='+'?'+':'-';reset();run()});
reset();
const examples=[
['Multiply 5 × 4 × 3 × 2 × 1. Watch V1 grow each time the cards repeat.','SET V0 5|SET V1 1|SET V2 1|MUL V1 V0 V1|SUB V0 V2 V0|JNZ V0 4|PRINT V1|STOP'],
['Print ten numbers. Each new number is the sum of the two before it.','SET V0 0|SET V1 1|SET V2 10|SET V3 1|PRINT V0|ADD V0 V1 V4|ADD V1 V5 V0|ADD V4 V5 V1|SUB V2 V3 V2|JNZ V2 5|STOP'],
['Load two numbers, divide them and print the quotient.','SET V0 144|SET V1 12|DIV V0 V1 V2|PRINT V2|STOP'],
['Send two values to the mill and print their sum.','SET V0 27|SET V1 15|ADD V0 V1 V2|PRINT V2|STOP']];
let deck,clock,seq;
function halt(){clearInterval(clock);clock=null;$('go').textContent=deck?.done?'Replay':'Run cards'}
function showDeck(e){
 $('memory').replaceChildren(...deck.memory.map((x,i)=>{let el=document.createElement('div');el.textContent='V'+i;let b=document.createElement('b');b.textContent=x;el.append(b);if(e?.frame.active?.includes(i))el.className='changed';return el}));
 output23('whole mill store top',deck.paper.length?'final':'waiting','Printer',deck.paper.join('  ·  ')||'Waiting');
 $('paper').textContent=deck.paper.join('   ')||'Waiting for a print card';
 $('card').textContent=e?'Card '+e.line+'   '+e.card:'Ready · '+deck.cards.length+' cards';
 $('report').textContent=e?.frame.text||'Choose Run cards or move one card at a time.';
 $('one').disabled=deck.done;
 const f=e?.frame||{},v=f.values||[0,0,0];
 $('phaseInfo').textContent=f.kind?({fast:'Whole card',card:'Card reader',read:'Store to mill',load:'Set wheels',transfer:'Digit transfer',warn:'Check boundaries',anticipate:'Select wheels',carry:'Apply corrections',write:'Write to store',print:'Printer',control:'Program control'})[f.kind]:'';
 $('registers').textContent='Input A   '+v[0]+'     Input B   '+v[1]+'     Output   '+v[2];
 view.sync?.(deck.memory,v,deck.paper,deck.n,f)
}
function clearDeck(){deck=new Deck($('code').value);seq=new Sequencer(deck);halt();showDeck()}
function choose(){let [msg,c]=examples[$('example').selectedIndex];$('explain').textContent=msg;$('code').value=c.split('|').join('\n');clearDeck()}
function advanceCard(){try{showDeck(seq.next(!$('slow').checked));if(deck.done)halt()}catch(e){deck.done=true;halt();$('report').textContent=e.message;$('one').disabled=true}}
$('go').onclick=()=>{if(clock){halt();$('go').textContent='Continue';return}if(deck.done)clearDeck();clock=setInterval(advanceCard,$("slow").checked?650:390);$('go').textContent='Pause';advanceCard()};
$('one').onclick=()=>{halt();advanceCard()};$('clear').onclick=clearDeck;$('example').onchange=choose;$('code').oninput=()=>{clearDeck();$('explain').textContent='Custom program'};
$('slow').onchange=halt;
let train,position=0,motor,lastFrame;
function stopTrain(){cancelAnimationFrame(motor);motor=0;$('animateTrain').textContent=position>=12?'Replay':'Run transfer'}
function displayTrain(t){
 position=t;const s=train.at(t);view.transfer?.(s);$('crank').value=t;
 const word=k=>s.stages.slice().reverse().map(r=>Math.round(r[k])).join('');
 $('fromWheel').textContent=word('source');$('toWheel').textContent=word('received');
 $('degree').textContent=Math.round(s.shaft*180/Math.PI)+'°';
 const direction=s.reverse?'lower to upper':'upper to lower';
 $('sweepText').textContent=t<1?'Select the '+direction+' path.'+(s.offset?' Lift S to bridge adjacent levels.':' Keep S and L on the same level.'):t<10?'Sweep '+Math.round(s.sweep*10)/10+' of 9. Each finger picks up its digit when the remaining travel matches it.':t<11?'Disengage G and J and withdraw the fingers.':'Lock the gears in order from source to receiver as the shaft returns.';
 $('locked').textContent='Locked   '+(['A','G','S','L','J','A′'].filter((_,j)=>s.locks[j]===1).join('  ')||'None');
 if(t===12)$('sweepText').textContent='Receiver reads '+Number(word('received'))+'. '+(s.reverse?'Remainder '+s.lost+'.':s.lost?'Overflow of '+s.lost+' thousands falls outside this three-level model.':'The source wheels are now at zero.');
 $('angles').textContent=s.stages.slice().reverse().map((r,i)=>['100s',' 10s','  1s'][i]+' '+r.motion.map(a=>String(Math.round(a*36)).padStart(4)).join(' ')).join('\n');
}
function setupTrain(){
 stopTrain();const v=$('trainNumber').value;const ok=/^\d{1,3}$/.test(v);
 for(let id of ['animateTrain','nudge','crank'])$(id).disabled=!ok;
 if(!ok){$('sweepText').textContent='Enter a whole number from 0 to 999.';return}
 train=new FoldedTrain(+v,Number($('shift').value)||0);displayTrain(0);stopTrain()
}
$('shift').onchange=setupTrain;$('trainNumber').oninput=setupTrain;
$('crank').oninput=e=>{stopTrain();displayTrain(+e.target.value);stopTrain()};
$('nudge').onclick=()=>{stopTrain();displayTrain(position>=12?0:Math.floor(position)+1);stopTrain()};
$('animateTrain').onclick=()=>{
 if(motor)return stopTrain();
 if(position>=12)displayTrain(0);
 lastFrame=performance.now();$('animateTrain').textContent='Pause';
 function loop(now){displayTrain(Math.min(12,position+Math.min(100,now-lastFrame)/720));lastFrame=now;if(position>=12)return stopTrain();motor=requestAnimationFrame(loop)}
 motor=requestAnimationFrame(loop)
};
setupTrain();
let carriage,cycle=0,runF;
function pauseF(){
 cancelAnimationFrame(runF);runF=null;
 $('addRun').textContent=cycle===6?'Replay':cycle?'Continue':'Run addition'
}
function showF(t){
 cycle=t;$('hand').value=t;
 const s=carriage.at(t);view.carry?.(s);
 const places=['Ones','Tens','Hundreds'];
 $('digitsF').textContent=s.rows.map(r=>r.digit).reverse().join('');
 $('into').textContent=t<2?'·':s.rows.map((r,i)=>r.selected?10**i:0).filter(Boolean).concat(s.overflow?[1000]:[]).join(', ')||'None';
 $('sumF').textContent=t>=4?s.value:'?';
 const moving=s.rows.filter(r=>r.selected).length;
 $('guideF').textContent=t===0?'Start with '+Number($('leftNum').value)+'. Each brass wheel stores one digit. Read from top to bottom.':t<2?'Add each digit separately. A wheel passing nine trips its lever.':t>=2.5&&t<3?'The wires drop clear. The selected sectors stay raised.':t<3?(s.rows.some(r=>r.relay)?'A nine passes the lift up another level. The next wheel can prepare early.':s.rows.some(r=>r.warning)?'Each orange lever requests a carry one level higher.':'No wheel passed nine. No carries are needed.'):t<4?(moving?moving+' of 3 sectors engaged. Each engaged wheel advances one digit on the same stroke.':'The shaft turns freely. No wheel is engaged.'):t<5?'Lower the sectors to release the wheels.':t<6?'Return the shaft with the gears clear.':Number($('leftNum').value)+' + '+Number($('rightNum').value)+' = '+s.value+'. '+(s.overflow?'The leading 1 goes beyond the three wheels.':'The wheels hold the sum.');
 $('traceF').textContent=s.rows.map((r,i)=>places[i].padEnd(10)+r.digit+'   '+(t>=5?'At rest':r.warning?'Tripped lever':r.relay&&t>=2?'Passes lift up':r.selected&&t>=2?'Receives carry':'')).reverse().join('\n')
}
function resetF(){
 cycle=0;pauseF();
 const v=[$('leftNum').value,$('rightNum').value],bad=v.some(n=>!/^\d{1,3}$/.test(n));
 $('addRun').disabled=$('addStep').disabled=$('hand').disabled=bad;
 if(bad){$('guideF').textContent='Enter two whole numbers from 0 to 999.';for(const id of ['sumF','digitsF','into','traceF'])$(id).textContent='';return}
 carriage=new Carriage(...v.map(Number));showF(0)
}
$('leftNum').oninput=$('rightNum').oninput=resetF;
$('hand').oninput=e=>{showF(+e.target.value);pauseF()};
$('addStep').onclick=()=>{showF([2,2.5,3,4,5,6].find(x=>x>cycle)||0);pauseF()};
$('addRun').onclick=()=>{
 if(runF)return pauseF();if(cycle===6)showF(0);
 let last=performance.now();$('addRun').textContent='Pause';
 function tick(now){showF(Math.min(6,cycle+Math.min(100,now-last)/1300));last=now;if(cycle===6)return pauseF();runF=requestAnimationFrame(tick)}
 runF=requestAnimationFrame(tick)
};
resetF();
let inBarrel=false;
function mask9(){return Number($('one9').checked||false)+2*Number($('two9').checked||false)+4*Number($('four9').checked||false)}
for(const key of ['one9','two9','four9'])$(key).onchange=()=>{show9(0);stop9()};
function updateBarrel9(t){
 const mask=mask9(),state=barrelState(t,mask);
 view.barrel?.(state);
 $('travel9').textContent=Number(state.travel.toFixed(2))+' of '+mask+' positions';
 const active=state.sectors.find(s=>s.turns>0&&s.turns<s.teeth);
 $('phase9').textContent='Barrel · '+(Math.round(t*10)/10)+' / 20';
 $('story9').textContent=t<2?'The barrel moves sideways. Studs in the active row push the levers on the right.':t<4?'The barrel pulls back into engagement with R. Selected sectors rise.':t>=18?'The sectors drop clear. The next row is '+mask+' positions from the starting row.':active?(active.selected?'The '+active.teeth+'-tooth sector turns R, which turns the barrel.':'This sector turns below its gear. It adds no movement.'):'The selected sectors take turns moving the barrel.';
}

let longCycle,elapsed9=0,frame9=null,all9=false,level9=0;
const checkpoints9=[2,3,4,5,6,7,8,9,10,11,12,13,14,15,15.5,16,17,18,19,20];
function stop9(){
 cancelAnimationFrame(frame9);frame9=null;
 $('run9').textContent=elapsed9===20?'Replay':elapsed9?'Continue':inBarrel?'Run barrel':'Run addition'
}
function show9(t){
 if(!longCycle)return;
 elapsed9=t;
 if(inBarrel){$('time9').value=t;updateBarrel9(t);return}
 const s=longCycle.at(t),rows=s.rows.slice(level9,level9+3);
 view.connected?.(s,level9,all9);
 $('time9').value=t;
 const count=s.rows.filter(r=>r.selected).length;
 const generated=s.rows.filter(r=>r.warning).length;
 const [title,desc]=t===0?['Ready','Read up from the bottom. The upper brass wheels on the left hold the number to add. Watch them count down to zero.']:
 t<=2?['Select','The control barrel selects addition. The wheels wait while the controls move.']:
 t<=3?['Engage','The input pinions slide into gear. The lower wheels share a connection with the carry stack on the right.']:
 t<12?['Transfer','Each finger picks up its wheel when the travel left matches its digit. A rollover trips an orange lever.']:
 t<15?['Lock','The gears settle in order. '+generated+' rollover'+(generated===1?'':'s')+' detected. The input disconnects before the carry stroke.']:
 t<15.5?['Lift','The warning levers lift the wires. Each nine in the way passes that lift to the next level.']:
 t<16?['Select sectors',count+' of 40 sectors selected. The wires drop while the sectors stay engaged.']:
 t<17?['Carry',count?'All selected wheels turn together. Pinion J passes the correction back to the lower wheel on the left.':'The shaft turns without moving any wheels.']:
 t<20?['Secure','The locks settle again. The sectors lower before the shaft rewinds.']:
 ['Complete',s.overflow?'The leading 1 is outside the 40 wheels. It appears only in the displayed sum.':'The lower wheels and the carry stack now hold the same number.'];
 $('phase9').textContent=title+' · '+(Math.round(t*10)/10)+' / 20';
 $('story9').textContent=desc;
 output23('connected',s.result===null?'waiting':s.overflow?'error':'final',s.result===null?'Output':s.overflow?'Overflow':'Sum',s.result??'Calculating');
 $('result9').textContent=s.result!==null?'Sum  '+s.result:'Wheels  '+s.output;
 $('levelText9').textContent=all9?'40 levels · simplified':'Levels '+(level9+1)+' to '+(level9+3);
 $('wide9').textContent=all9?'Inspect 3 levels':'Show all 40';
 $('table9').textContent=all9?'Left to add\n'+s.remaining+'\n'+count+' selected sectors':"Level   Left   Sum   Carry in\n"+rows.map((r,i)=>String(level9+i+1).padStart(4)+'      '+Math.round(r.source)+'     '+r.digit+'     '+(r.selected?(t>=17?'done':t>=15.5?'raised':'yes'):'·')).reverse().join('\n');
}
function load9(){
 elapsed9=0;stop9();longCycle=null;
 try{longCycle=new LongCycle($('total9').value.trim(),$('add9').value.trim())}catch{
 $('story9').textContent='Enter two whole numbers of up to 40 digits each.';$('result9').textContent='';$('phase9').textContent='Waiting';$('table9').textContent=''
 }
 for(const key of ['run9','step9','reset9','time9','wide9','level9'])$(key).disabled=!longCycle;
 show9(0)
}
$('total9').oninput=$('add9').oninput=load9;
for(const [key,a,b] of [['small9','99','1'],['mixed9','586','447'],['chain9','9'.repeat(39),'1']])$(key).onclick=()=>{
 $('total9').value=a;$('add9').value=b;level9=0;$('level9').value=0;all9=key==='chain9';load9()
};
$('wide9').onclick=()=>{all9=!all9;show9(elapsed9)};
$('level9').oninput=e=>{level9=+e.target.value;all9=false;show9(elapsed9)};
$('time9').oninput=e=>{show9(+e.target.value);stop9()};
$('step9').onclick=()=>{show9(checkpoints9.find(t=>t>elapsed9)||0);stop9()};
$('reset9').onclick=()=>{show9(0);stop9()};
$('run9').onclick=()=>{
 if(frame9!==null)return stop9();
 if(elapsed9===20)show9(0);
 let last=performance.now();$('run9').textContent='Pause';
 function tick(now){
 show9(Math.min(20,elapsed9+Math.min(now-last,150)/(+$('rate9').value||720)));last=now;
 if(elapsed9>=20)return stop9();
 frame9=requestAnimationFrame(tick)
 }
 frame9=requestAnimationFrame(tick)
};
load9();
/* JOURNEY */
$('studyMenu').onchange=e=>selectView(e.target.value);
function selectView(m){
 clearOutput23(m);
 const extra=!['plate','signed','product','compute'].includes(m);
 $('studyMenu').value=extra?m:'';$('studyMenu').className=extra?'activeMenu':'';
 pauseC();openC=m==='compute';$('computePanel').hidden=!openC;if(openC)halt();
 open19=m==='selector';$('selectorPanel').hidden=!open19;if(open19)halt();
 openQ=m==='register';$('registerPanel').hidden=!openQ;if(openQ)halt();
 pause17();open17=m==='train';$('trainPanel').hidden=!open17;if(open17)halt();
 pauseP();openP=m==='product';$('productPanel').hidden=!openP;if(openP)halt();
 stopS();openS=m==='signed';$('signedPanel').hidden=!openS;if(openS)halt();
 pause10();plateOpen=m==='plate';journeyOpen=plateOpen||m==='journey';
 $('rack20').hidden=!plateOpen;if(!plateOpen)view.look20?.(0);
 $('settings25').hidden=$('about25').hidden=!plateOpen;$('journeyPanel').hidden=!journeyOpen;if(journeyOpen)halt();
 inBarrel=m==='barrel';
 if(inBarrel&&!longCycle){$('total9').value='99';$('add9').value='1';load9()}
 stop9();$('longPanel').hidden=m!=='connected'&&!inBarrel;
 $('drumPanel').hidden=!inBarrel;$('addHead9').hidden=$('inspect9').hidden=inBarrel;
 if(inBarrel)halt();
 if(m==='connected')halt();
 pauseF();$('carriage').hidden=m!=='carry';document.querySelector('.legend').hidden=openC||open19||openQ||open17||openP||openS||journeyOpen||inBarrel||m==='connected'||m==='carry'||m==='transfer';
 if(m==='carry')halt();
 stopTrain();$('study').hidden=m!=='transfer';
 if(m==='transfer')halt();
 if(m==='detail')halt();pause();if($('play').textContent==='Pause')$('play').textContent='Continue';
 for(let el of document.querySelectorAll('[data-mode]'))el.setAttribute('aria-pressed',el.dataset.mode===m);
 $('program').hidden=openC||open19||openQ||open17||openP||openS||journeyOpen||inBarrel||m==='connected'||m==='carry'||m==='detail'||m==='transfer';for(let el of document.querySelectorAll('.side > section:not(#program):not(#study):not(#carriage):not(#longPanel):not(#journeyPanel):not(#signedPanel):not(#productPanel):not(#trainPanel):not(#registerPanel):not(#selectorPanel):not(#computePanel)'))el.hidden=m!=='detail';
 $('caption').textContent=({barrel:'Control barrel · Reducing sectors on the left, stud readers on the right',connected:'Left · Input and sum wheels     /     Right · Carry wheels and sectors',carry:'Anticipating carriage · Hundreds at the top, ones at the bottom',transfer:'1838 mill · Folded transfer train',whole:'Mill on the left, memory on the right. Cards and printer at the front.',top:'Plan view · Two banks of memory flank the transfer rack.',mill:'The mill · The left circular assembly performs arithmetic.',store:'The store · V0 to V5 in the back row, V6 to V11 in front.',detail:'Isolated arithmetic demonstration · Separate from the program.'})[m];
 if(openC)showC(timeC);else if(open19)draw19();else if(openQ)drawQ();else if(open17)draw17(turn17);else if(openP)showP(timeP);else if(openS)showS(elapsedS);else if(journeyOpen)refresh25();else view.mode?.(m);
 if(['whole','mill','store','top'].includes(m))output23(m,deck.paper.length?'final':'waiting','Printer',deck.paper.join('  ·  ')||'Waiting');
 if(m==='detail')output23(m,$('result').textContent.match(/\d/)?'final':'waiting','Output',$('result').textContent||'Waiting');
 if(inBarrel||m==='connected')show9(elapsed9);
 if(m==='carry'&&carriage)showF(cycle);
 if(m==='transfer'&&train)displayTrain(position);
 document.querySelector('.note').hidden=openC||open19||openQ||open17||openP||openS||journeyOpen||inBarrel||m==='connected'||m==='transfer'||m==='carry';
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>selectView(b.dataset.mode));
choose();selectView(view.plate?'plate':'whole');
if(!view.mode)document.querySelector('[data-mode=signed]').hidden=true;
if(!view.mode)document.querySelector('[data-mode=plate]').hidden=true;
if(!view.mode){
 document.querySelector('[data-mode=product]').hidden=true;document.querySelector('[data-mode=compute]').hidden=true;
 for(const o of $('studyMenu').options)if(['selector','register','train','journey','connected','barrel','carry','transfer'].includes(o.value))o.disabled=true
}
if(!view.mode)$('caption').textContent='WebGL 2 unavailable. Only the simplified adder is visible. Programs still run.';
$('finish28').onclick=()=>{
 if(outputMode==='compute'&&modelC){readerC=false;seekC(modelC.duration);inspectC(false)}
 if(outputMode==='product'&&productP)jumpP(productP.duration);
 if(outputMode==='signed'&&seriesS){inspectS(false);gotoS(seriesS.duration)}
 if((outputMode==='plate'||outputMode==='journey')&&journey){show10(journey.overflow?80:110);pause10()}
};
// Entry points load only built-in examples and start paused.
function exhibit28(hash){
 if(!view.plate)return;
 switch(hash){
 case '#answer':selectView('plate');$('pair10').onclick();$('finish28').onclick();$('look24').onclick();break;
 case '#mill':selectView('plate');$('pair10').onclick();port27(5);break;
 case '#head':selectView('signed');$('negativeS').onclick();choose28(-1);break;
 case '#program':selectView('compute');inspectC(false);break;
 case '#readers':selectView('compute');inspectC(true);break;
 case '#table':selectView('product');$('followP').checked=true;$('followP').onchange();break;
 case '#addition':selectView('plate');look20(0);break
 }
}
if(typeof location!=='undefined')exhibit28(location.hash);
