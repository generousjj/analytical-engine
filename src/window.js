 // Reuse the exact frame, fitted shafts and material batches in the plate.
 let held24=null,window24=null,origin24=null,inspect24=false;
 const labels24=Array.from({length:3},()=>{
 const el=document.createElement('span');el.className='selected25 final23 window24';el.hidden=true;
 marks25.append(el);return el
 });
 function update24(){
 for(const [i,el] of labels24.entries()){
 if(!window24){el.hidden=true;continue}
 const {key,slot,count,first,figures}=window24;
 const s=stations20.find(s=>s.key===key);
 const h=(i-(count-1)/2)*16-(held24[0].mode==='signed'?13:0)+(slot?-3.8:3.8)-.95;
 const v=new T.Vector3((s.x-575-25)*unit,h*unit,(s.wheelZ-350+16)*unit).project(camera);
 el.hidden=Math.abs(v.x)>.87||Math.abs(v.y)>.96;
 el.style.left=(1+v.x)*50+'%';el.style.top=(1-v.y)*50+'%';
 const place=['Ones','Tens','Hundreds','Thousands'][first+i]||'10'+String(first+i).split('').map(n=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[n]).join('');
 el.textContent=place+'  '+figures[count-1-i]
 }
 }
 this.endWindow=()=>{
 if(!window24)return;
 window24=null;origin24=null;dirty20=true;
 $('window24').hidden=true;for(const b of labels24)b.hidden=true;
 $('look24').textContent='Read wheels'
 };
 this.windowStep=key=>{
 if(!held24?.[0].destinations)return;
 if(key==='open'&&window24){
 const restore=origin24;
 this.endWindow();this.plate(...held24);
 if(restore){
 yaw=restore.yaw;pitch=restore.pitch;zoom=restore.zoom;focus=restore.focus;panX=restore.x;panY=restore.y;target.copy(restore.target);render()
 }
 return
 }
 const w=new WheelWindow(held24[0]);
 if(!window24)origin24={yaw,pitch,zoom,focus,x:panX,y:panY,target:target.clone()};
 const next=key==='last'?w.leading:key==='first'?0:window24?.[key]??0;
 window24=w.read(next);
 const {offset,count,figures,first,slot}=window24;
 $('window24').hidden=false;$('look24').textContent='Back to engine';
 $('summary24').textContent=window24.key+' · '+(slot?'lower':'upper')+' · places '+(first+1)+' to '+(first+count)+' · '+figures;
 $('less24').disabled=window24.prev===null;$('more24').disabled=window24.next===null;
 inspect24=true;dirty20=true;
 try{this.plate(held24[0],offset,count,false,true,true)}finally{inspect24=false}
 };
