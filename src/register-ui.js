let openQ=false,frontQ=true,axisQ=-1;
const buttonsQ=Array.from({length:8},(_,i)=>{
 const b=document.createElement('button');b.textContent=i?String(i):'All';
 $('picks18').append(b);b.onclick=()=>{axisQ=i-1;drawQ()};return b
});
function drawQ(){
 const spread=+$('spread18').value;
 if(openQ){
 view.register18?.($('half18').checked,frontQ,spread,axisQ);
 $('caption').textContent='BAB/A/051 · Upper elevation · '+(spread?'Exploded spacing':'Traced horizontal positions')
 }
 buttonsQ.forEach((b,i)=>b.className=(i===axisQ+1)?'reading':'');
 $('front18').setAttribute('aria-pressed',String(frontQ));$('angle18').setAttribute('aria-pressed',String(!frontQ));
 const a=QuotientPlate.shafts[axisQ];
 $('name18').textContent=a?QuotientPlate.names[axisQ]:'Seven shaft centers';
 $('stats18').textContent=a?'Axis '+(axisQ+1)+'  ·  x = '+a[0]+' px\nVisible height  '+(a[2]-a[1])+' px\nShaft diameter  ≈ '+a[3]*2+' px':'Axis    Center x    Height\n'+QuotientPlate.shafts.map(([x,y,z],i)=>(i+1)+'       '+String(x).padStart(4)+' px    '+String(z-y).padStart(3)+' px').join('\n');
 $('hint18').textContent=spread?'The extra spacing is for inspection. Dimensions in the list stay at the traced values.':'The section shows provisional circular profiles. Shaft depths and clearances are unresolved.'
}
$('front18').onclick=()=>{frontQ=true;drawQ()};
$('angle18').onclick=()=>{frontQ=false;drawQ()};
$('half18').onchange=$('spread18').oninput=drawQ;
$('return18').onclick=()=>{if(!divisionP)switchP(true);selectView('product')};
$('quotientP').onclick=()=>selectView('register');
