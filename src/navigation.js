// CSS-pixel navigation shared by the orthographic view and 2D fallback.
function engineNavigation(canvas,api){
 const ids=id=>document.getElementById(id);
 const platform=typeof navigator==='object'?(navigator.userAgentData?.platform||navigator.platform||navigator.userAgent):'';
 const mac=/Mac|iPad|iPhone/i.test(platform);
 const points=new Map();
 let pan=false,gesture=0,space=false;
 const mouseMode=ids('scrollMode');
 mouseMode.value=mac?'pan':'zoom';
 function mode(value){
 pan=value;
 ids('orbitMode').setAttribute('aria-pressed',String(!value));
 ids('panMode').setAttribute('aria-pressed',String(value));
 canvas.style.cursor=value||space?'move':'grab'
 }
 function hint(){
 ids('viewHint').textContent=mouseMode.value==='pan'?'Two fingers to pan · Pinch or double-click to zoom':'Shift-drag to pan · Double-click to center and zoom'
 }
 mouseMode.onchange=hint;hint();mode(false);
 ids('orbitMode').onclick=()=>mode(false);ids('panMode').onclick=()=>mode(true);
 const act=(dx,dy,ratio=1,x,y)=>{
 const rect=canvas.getBoundingClientRect();
 const a=x===undefined?0:x-rect.left-rect.width/2;
 const b=y===undefined?0:y-rect.top-rect.height/2;
 const z=api.zoom(),next=Math.max(.32,Math.min(12,z*ratio));
 const scale=next/z;
 api.move(dx+a*(1-scale),dy+b*(1-scale),scale,next);
 };
 ids('plusView').onclick=()=>act(0,0,1.25);ids('minusView').onclick=()=>act(0,0,.8);
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{
 if(points.size>=2)return;
 canvas.focus?.({preventScroll:true});
 canvas.setPointerCapture(e.pointerId);
 points.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:pan||e.button===1||e.button===2||e.ctrlKey});
 canvas.style.cursor='grabbing'
 };
 canvas.onpointermove=e=>{
 const pt=points.get(e.pointerId);
 if(!pt)return;
 const dx=e.clientX-pt.x,dy=e.clientY-pt.y;
 if(points.size===2){
 const other=Array.from(points.values()).find(p=>p!==pt);
 const d=Math.hypot(pt.x-other.x,pt.y-other.y),q=Math.hypot(e.clientX-other.x,e.clientY-other.y);
 if(!gesture)act(dx/2,dy/2,d>4&&q>4?q/d:1,(pt.x+other.x)/2,(pt.y+other.y)/2)
 }else if(!gesture){
 if(pt.pan||space||e.shiftKey)act(dx,dy);
 else api.orbit(dx,dy)
 }
 pt.x=e.clientX;pt.y=e.clientY
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 points.delete(e.pointerId);
 if(!points.size)canvas.style.cursor=pan?'move':'grab'
 };
 canvas.onwheel=e=>{
 e.preventDefault();
 if(gesture)return;
 const mul=e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1;
 const x=e.deltaX*mul,y=e.deltaY*mul;
 if(e.ctrlKey||e.metaKey)act(0,0,Math.exp(-y*.009),e.clientX,e.clientY);
 else if(e.shiftKey||mouseMode.value==='pan'||Math.abs(x)>Math.abs(y)){
 if(e.shiftKey&&!x)act(-y,0);else act(-x,-y)
 }else act(0,0,Math.exp(-y*.0016),e.clientX,e.clientY)
 };
 // Safari emits GestureEvents for native trackpad pinch.
 canvas.addEventListener?.('gesturestart',e=>{e.preventDefault();gesture=e.scale||1},{passive:false});
 canvas.addEventListener?.('gesturechange',e=>{
 e.preventDefault();if(!gesture||!e.scale)return;
 act(0,0,e.scale/gesture,e.clientX,e.clientY);gesture=e.scale
 },{passive:false});
 canvas.addEventListener?.('gestureend',e=>{e.preventDefault();gesture=0},{passive:false});
 canvas.ondblclick=e=>{
 if(e.shiftKey){api.home();return}
 const rect=canvas.getBoundingClientRect();
 const z=api.zoom(),next=Math.min(12,z*1.8);
 api.move((rect.left+rect.width/2-e.clientX)*next/z,(rect.top+rect.height/2-e.clientY)*next/z,next/z,next)
 };
 canvas.onkeyup=e=>{if(e.code==='Space'){space=false;mode(pan)}};
 canvas.onblur=()=>{gesture=0;space=false;points.clear();mode(pan)};
 canvas.onkeydown=e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.code==='Space'){e.preventDefault();space=true;canvas.style.cursor='move';return}
 const step=e.shiftKey?80:28;
 const actions={ArrowLeft:()=>act(-step,0),ArrowRight:()=>act(step,0),ArrowDown:()=>act(0,step),ArrowUp:()=>act(0,-step),'+':ids('plusView').onclick,'=':ids('plusView').onclick,'-':ids('minusView').onclick,'0':()=>api.home(),Home:()=>api.home()};
 if(Object.hasOwn(actions,e.key)){e.preventDefault();actions[e.key]()}
 };
}
