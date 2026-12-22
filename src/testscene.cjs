// Verify the built script, real Three geometries and transforms without a GPU.
const fs=require('fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const els={};function el(){return {value:'',options:[],style:{},selectedIndex:0,append(...e){this.options.push(...e)},replaceChildren(){},setAttribute(){}}}
const page=fs.readFileSync('dist/index.html','utf8');
for(let m of page.matchAll(/<[^>]*?\bid="([^"]+)"[^>]*>/g)){
 const it=els[m[1]]=el();it.value=m[0].match(/value="([^"]+)"/)?.[1]||'';it.checked=m[0].includes('checked')
}
els.count25.value='3';els.op.value='+';
const doc={getElementById:id=>els[id],querySelector:()=>el(),querySelectorAll:()=>[],createElement:()=>({...el(),getContext:()=>({fillText(){},fillRect(){}})})};
const T=require('../dist/three.min.js');
let frames=0;
T.WebGLRenderer=class{setPixelRatio(){}render(scene){frames++;scene.updateMatrixWorld();scene.traverseVisible(o=>{
assert(o.matrixWorld.elements.every(Number.isFinite));if(o.isInstancedMesh){
 assert(o.count<=o.instanceMatrix.count);
 assert(o.instanceMatrix.array.subarray(0,o.count*16).every(Number.isFinite))
 }
})}};
els.machine.clientWidth=850;els.machine.clientHeight=600;els.machine.getContext=()=>({});
const src=page.split('<script>')[1].split('</script>')[0];
const ctx={THREE:T,document:doc,clearInterval,setInterval,console,performance,devicePixelRatio:1,ResizeObserver:class{observe(){}},requestAnimationFrame(){},cancelAnimationFrame(){}};
vm.createContext(ctx);vm.runInContext(src,ctx);
for(const size of ['1','3','40']){
 els.count25.value=size;els.count25.onchange();
 for(const details of [false,true]){
 els.parts25.checked=details;els.parts25.onchange();
 for(const value of [0,11,16,44,59,75.5,76.5,82,99,110])els.time10.oninput({target:{value}})
 assert.equal(els.words10.textContent,'Stored sum  100')
 }}
for(const mode of ['journey','carry','transfer','barrel','connected','plate'])vm.runInContext("selectView('"+mode+"')",ctx);
els.pair10.onclick();els.time10.oninput({target:{value:110}});assert.equal(els.words10.textContent,'Stored sum  546')
console.log(frames+' scene frames passed')
vm.runInContext("selectView('signed')",ctx);
for(const size of ['3','40']){
 els.depthS.value=size;els.depthS.onchange();
 for(const key of ['negativeS','borrowS','exampleS']){
 els[key].onclick();for(const t of [0,12,23,39,48,50.5,51,52,56,71,84,900])els.timeS.oninput({target:{value:t}});
 assert.equal(els.valueS.textContent,'Stored sum  '+({negativeS:'−1',borrowS:'999',exampleS:'1'}[key]))
 }
}
console.log('Signed scenes and sign cages passed')
els.controlS.onclick();
els.partialsS.checked=true;els.partialsS.onchange();
for(let value=0;value<=240;value+=.5)els.timeS.oninput({target:{value}});
assert.equal(els.valueS.textContent,'Stored sum  1');
els.assemblyS.onclick();
console.log('Control barrel frames passed')
vm.runInContext("selectView('product')",ctx);
for(const id of ['fullP','zeroP','paperP']){
 els[id].onclick();
 const times=vm.runInContext('productP.cycles.map(c=>c.start+8)',ctx);
 for(const value of [...times,9999])els.timeP.oninput({target:{value}})
 console.log(els.answerP.textContent)
}
assert.equal(els.answerP.textContent,'Product  42900');
els.divP.onclick();
for(const id of ['fullP','zeroP','paperP']){
 els[id].onclick();
 const times=vm.runInContext('productP.cycles.flatMap(c=>[c.start+8,c.start+c.duration-1])',ctx);
 for(const value of [...times,99999])els.timeP.oninput({target:{value}})
 console.log(els.answerP.textContent)
}
assert.equal(els.answerP.textContent,'Quotient  1 · Remainder  323');
els.rightP.value='0';els.rightP.oninput();assert(els.playP.disabled);
els.mulP.onclick();assert(!els.playP.disabled)
els.meshP.onclick();
for(let i=0;i<9;i++){
 els.picks17.options[i].onclick();
 els.all17.onclick();els.near17.onclick();els.top17.onclick();
 els.angle17.oninput({target:{value:3.4}});els.step17.onclick()
}
assert(els.value17.textContent.includes('T9'));
console.log('Table contact study passed')
vm.runInContext("selectView('product')",ctx);
els.followP.checked=true;els.followP.onchange();
assert(els.caption.textContent.includes('T2'));
els.layerP.value='2';els.layerP.onchange();
assert(els.caption.textContent.includes('of 6 steps'));
els.nextP.onclick();els.nextP.onclick();assert(els.caption.textContent.includes('T3'));
els.divP.onclick();els.quotientP.onclick();
for(const b of els.picks18.options){
 b.onclick();els.angle18.onclick();els.front18.onclick();
 els.half18.checked=!els.half18.checked;els.half18.onchange();
 for(const value of [0,1,.5]){els.spread18.value=value;els.spread18.oninput()}
}
els.return18.onclick();
assert.equal(els.titleP.textContent,'Division')
console.log('Quotient register and return to division passed')
els.liftP.onclick();
for(const b of els.choose19.options){
 b.onclick();els.angle19.onclick();els.front19.onclick();els.plan19.onclick();
 els.rails19.checked=!els.rails19.checked;els.rails19.onchange();
 for(const value of [0,1,.5]){els.spread19.value=value;els.spread19.oninput()}
 for(const value of [-5,0,5]){els.lever19.value=value;els.lever19.oninput()}
}
els.back19.onclick();
assert.equal(els.titleP.textContent,'Division')
console.log('Selector stations and pivot study passed')
vm.runInContext("selectView('plate')",ctx);
els.bank20.onclick();els.wheel20.onclick();els.top25.onclick();els.time10.oninput({target:{value:11}});
assert(els.read20.textContent.includes('engaged'))
els.whole20.onclick();
console.log('Fitted rack and focus controls passed')
vm.runInContext("selectView('compute')",ctx);
for(const id of ['wideC','negativeC','fourC']){
 els[id].onclick();
 const times=vm.runInContext('modelC.cycles.map(c=>c.start+10)',ctx);
 for(const value of [...times,99999])els.seekC.oninput({target:{value}});
}
assert.equal(els.totalC.textContent,'Result  30');
els.codeC.value='V0 = 4';els.codeC.oninput();els.applyC.onclick();assert(els.runC.disabled);
els.undoC.onclick();assert(!els.runC.disabled);
console.log('Integrated program display passed')
els.readerC.onclick();
for(const id of ['bothC','opC','varC']){
 els[id].onclick();els.zeroC.onclick();
 for(let i=0;i<10;i++)els.stepC.onclick()
}
els.engineC.onclick();console.log('Prism reader views and timing passed')
els.mulP.onclick();
for(const [mode,slider,value] of [['compute','seekC','30'],['product','timeP','42900'],['signed','timeS','1'],['plate','time10','546']]){
 vm.runInContext("selectView('"+mode+"')",ctx);
 els[slider].oninput({target:{value:99999}});
 assert.equal(els.outValue23.textContent,value);
 assert.equal(els.output23.className,'final');
 els[slider].oninput({target:{value:0}});assert.notEqual(els.output23.className,'final')
}
console.log('Completed output banners and reverse scrub passed')
for(const [mode,slider] of [['compute','seekC'],['product','timeP'],['signed','timeS'],['plate','time10']]){
 vm.runInContext("selectView('"+mode+"')",ctx);
 els[slider].oninput({target:{value:99999}});
 assert(!els.look24.hidden);
 els.look24.onclick();assert(!els.window24.hidden);
 els.high24.onclick();els.less24.onclick();els.more24.onclick();els.low24.onclick();els.look24.onclick();assert(els.window24.hidden)
}
console.log('Output wheel focusing and return passed')
vm.runInContext("selectView('product')",ctx);
els.paperP.onclick();els.followP.checked=true;els.followP.onchange();
for(const rig of ['cut','pair','cut']){
 els.rig25.value=rig;els.rig25.onchange();
 for(const value of [257,264,267.5,269,292,300,307,330,343])els.timeP.oninput({target:{value}})
}
els.followP.checked=false;els.followP.onchange();
console.log('Assembly and isolated gear selectors passed')
vm.runInContext("selectView('plate')",ctx);
els.mill26.onclick();
for(const value of [3,10,13,15,33,41,98,104,110]){
 els.time10.oninput({target:{value}});
 assert.equal(els.count25.value,'1')
}
els.whole20.onclick();
console.log('Mill rack cutaway and both return pinions passed')
els.pair10.onclick();els.link27.onclick();
assert.match(els.read20.textContent,/Input to center.*21.0°/);
els.out27.onclick();assert.match(els.read20.textContent,/Center to output.*18.0°/);
els.save27.onclick();assert.match(els.read20.textContent,/two pinions/);
els.whole20.onclick();
console.log('Programmed mill port inspection jumps passed')
for(const [mode,result] of [['plate','546'],['compute','30'],['signed','1'],['product','42900']]){
 vm.runInContext("selectView('"+mode+"')",ctx);
 els.finish28.onclick();
 assert.equal(els.outValue23.textContent,result);
 assert(els.finish28.hidden)
}
for(const h of ['head','program','readers','table','mill','answer']){
 vm.runInContext("exhibit28('#"+h+"')",ctx);
 if(h==='head'){
 assert.match(els.story28.textContent,/One pinion/);
 els.add28.onclick();assert.match(els.story28.textContent,/Two pinions/);
 els.sub28.onclick();assert.match(els.story28.textContent,/One pinion/);
 }
}
assert.equal(els.outValue23.textContent,'546');assert(!els.window24.hidden);
console.log('Show answer, example links and signed direction changes passed')
