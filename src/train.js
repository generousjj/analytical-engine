let open17=false,station17=0,turn17=0,near17=true,above17=false,raf17=null;
const picks17=Array.from({length:9},(_,i)=>{
 const b=document.createElement('button');b.textContent='T'+(1+i);$('picks17').append(b);
 b.onclick=()=>{station17=i;seek17(0)};return b
});
function pause17(){cancelAnimationFrame(raf17);raf17=null;$('run17').textContent=turn17>=10?'Replay':'Turn'}
function draw17(t){
 turn17=t;$('angle17').value=t;
 const s=station17,f=TableTrain.fit(s);
 if(open17){
 view.contact17?.(s,t,$('pitch17').checked,near17,above17);
 $('caption').textContent='T'+(s+1)+' · Single-level gear study · Fitted to Plan 25'
 }
 picks17.forEach((b,i)=>b.className=i===s?'reading':'');
 $('top17').textContent=above17?'Angle view':'From above';
 $('near17').setAttribute('aria-pressed',String(near17));$('all17').setAttribute('aria-pressed',String(!near17));
 $('value17').textContent='T'+(s+1)+'  ·  '+t.toFixed(2)+' digit steps';
 const angle=TableTrain.angles(s,t),start=TableTrain.angles(s,0);
 $('angleRead17').textContent=['Central    180','Pinion      22','Table       30'].map((label,i)=>label+' teeth   '+((angle[i]-start[i])*180/Math.PI).toFixed(2)+'°').join('\n');
 $('fit17').textContent='To match both gear pairs, the pinion center moves '+f.errors[1].toFixed(2)+' pixels and the table center moves '+f.errors[2].toFixed(2)+' pixels from the trace.';
 $('measure17').textContent='Scan coordinates    x, y\n'+f.trace.map(([x,y],i)=>['Center','Pinion','Table '][i]+'  '+x+', '+y+' → '+f.centers[i].map(v=>v.toFixed(1)).join(', ')).join('\n')+'\nContact ratios   '+[0,1].map(i=>TableTrain.contact(i).toFixed(2)).join(' / ')
}
function seek17(t){draw17(t);pause17()}
$('angle17').oninput=e=>seek17(+e.target.value);
$('pitch17').onchange=()=>draw17(turn17);
$('top17').onclick=()=>{above17=!above17;draw17(turn17)};
$('near17').onclick=()=>{near17=true;draw17(turn17)};
$('all17').onclick=()=>{near17=false;draw17(turn17)};
$('step17').onclick=()=>seek17(turn17>=10?0:Math.floor(turn17)+1);
$('reset17').onclick=()=>seek17(0);
$('run17').onclick=()=>{
 if(raf17!==null)return pause17();
 if(turn17>=10)draw17(0);
 $('run17').textContent='Pause';let last=performance.now();
 function animate(now){
 draw17(Math.min(10,turn17+Math.min(150,now-last)/1150));last=now;
 if(turn17>=10)return pause17();
 raf17=requestAnimationFrame(animate)
 }
 raf17=requestAnimationFrame(animate)
};
