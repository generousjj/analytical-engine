let open19=false,station19=-1,camera19='angle';
const choose19=Array.from({length:5},(_,i)=>{
 const b=document.createElement('button');b.textContent=i?'Group '+i:'All';$('choose19').append(b);
 b.onclick=()=>{station19=i-1;$('lever19').value='0';draw19()};return b
});
function draw19(){
 if(!open19)return;
 const deg=+$('lever19').value,spread=+$('spread19').value;
 view.selector19?.(station19,camera19,spread,deg,$('rails19').checked);
 $('caption').textContent='BAB/A/050 · '+(spread?'Exploded study':camera19==='plan'?'Plan centers':'Provisional elevation');
 for(const [i,b] of choose19.entries())b.className=i===station19+1?'reading':'';
 for(const mode of ['plan','front','angle'])$(mode+'19').setAttribute('aria-pressed',String(mode===camera19));
 $('lever19').disabled=station19<0;
 $('leverText19').textContent=station19<0?'Choose a group to test its pivot':'Assumed pivot angle  '+deg.toFixed(1)+'°';
 $('station19').textContent=station19<0?'Four selector groups':'Group '+(station19+1);
 const f=Selector50.at(Math.max(0,station19),deg);
 $('numbers19').textContent=station19<0?'Wheel center spacing in scan pixels\n'+Selector50.trace.map((_,i)=>(i+1)+'    '+Selector50.at(i).gap.toFixed(1)).join('\n'):'Pivot to pin      '+f.arm.toFixed(1)+' px\nPivot to fork     '+f.fork.toFixed(1)+' px\nPin displacement  '+f.travel.toFixed(2)+' px'
}
for(const m of ['plan','front','angle'])$(m+'19').onclick=()=>{camera19=m;draw19()};
$('rails19').onchange=$('spread19').oninput=$('lever19').oninput=draw19;
$('zero19').onclick=()=>{station19=-1;camera19='angle';$('spread19').value=$('lever19').value='0';$('rails19').checked=true;draw19()};
$('back19').onclick=()=>selectView('product');
$('liftP').onclick=()=>selectView('selector');
