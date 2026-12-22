let outputMode='',outputSignature='';
function output23(modes,kind='waiting',label='Output',number='Waiting',detail=''){
 if(!modes.split(' ').includes(outputMode))return;
 if(kind!=='final'){$('look24').hidden=true;view.endWindow?.()}
 $('finish28').hidden=kind!=='waiting'||!['plate','journey','compute','signed','product'].includes(outputMode);
 const box=$('output23');
 const token=[outputMode,kind,label,number,detail].join('|');
 if(outputSignature===token)return;
 outputSignature=token;box.hidden=false;box.className=kind;
 $('outLabel23').textContent=label;$('outValue23').textContent=number;
 $('outValue23').className=String(number).length>17?'longOutput':'';
 $('outDetail23').textContent=detail;
}
function clearOutput23(mode){
 view.endWindow?.();$('look24').hidden=true;
 outputMode=mode;outputSignature='';$('output23').hidden=true
}
