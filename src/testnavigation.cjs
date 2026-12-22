const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' differs from '+b);
for(const platform of ['MacIntel','Win32','Linux x86_64']){
 const el={},listeners={};
 const doc={getElementById:k=>el[k]??={setAttribute(){}}};
 const canvas={style:{},getBoundingClientRect:()=>({left:20,top:80,width:840,height:620}),setPointerCapture(){},addEventListener(k,fn){listeners[k]=fn}};
 let x=0,y=0,z=1,rot=0;
 const api={zoom:()=>z,move:(dx,dy,r,n)=>{x=x*r+dx;y=y*r+dy;z=n},orbit:()=>rot++,home:()=>{x=y=0;z=1}};
 vm.runInNewContext(fs.readFileSync('src/navigation.js','utf8')+';engineNavigation(canvas,api)',{canvas,api,document:doc,navigator:{platform}});
 const event=(clientX,clientY,extra={})=>({clientX,clientY,pointerId:1,button:0,deltaX:0,deltaY:0,preventDefault(){},...extra});
 canvas.onwheel(event(440,390,{deltaX:0,deltaY:32}));
 if(platform==='MacIntel'){close(y,-32);close(z,1)}else assert(z<1);
 api.home();canvas.onpointerdown(event(100,100));canvas.onpointermove(event(150,130));canvas.onpointerup(event(150,130));assert.equal(rot,1);
 for(const extra of [{shiftKey:true},{button:2},{button:1},{ctrlKey:true}]){
 canvas.onpointerdown(event(100,100,extra));canvas.onpointermove(event(121,107,extra));canvas.onpointerup(event(121,107,extra))
 }
 close(x,84);close(y,28);
 const px=(200-x)/z,py=(90-y)/z;
 canvas.onwheel(event(640,480,{ctrlKey:true,deltaY:-31}));
 close((200-x)/z,px);close((90-y)/z,py);
 listeners.gesturestart(event(640,480,{scale:1}));listeners.gesturechange(event(640,480,{scale:1.5}));listeners.gestureend(event(640,480));
 close((200-x)/z,px);close((90-y)/z,py);
 canvas.onkeydown(event(0,0,{key:'0'}));close(z,1);
 canvas.onpointerdown(event(340,390));canvas.onpointerdown(event(540,390,{pointerId:2}));
 canvas.onpointermove(event(240,390));canvas.onpointermove(event(640,390,{pointerId:2}));
 close(z,2);close(x,0);close(y,0);
 canvas.onblur();el.panMode.onclick();canvas.onpointerdown(event(110,210));canvas.onpointermove(event(225,165));close(x,115);close(y,-45);
 canvas.onblur();el.orbitMode.onclick();api.home();
 canvas.onkeydown(event(0,0,{code:'Space'}));canvas.onpointerdown(event(130,190));canvas.onpointermove(event(140,205));
 close(x,10);close(y,15);canvas.onkeyup({code:'Space'});canvas.onpointerup(event(140,205));
 canvas.ondblclick(event(450,405));close(z,1.8);close(x,0);close(y,0);
 canvas.ondblclick(event(450,405,{shiftKey:true}));close(z,1)
}
console.log('Mac, Windows and Linux event simulations passed for pan, drag, cursor focus, pinch, native gestures and reset')
