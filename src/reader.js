// H. P. Babbage, 1888, sections 20-21. The paths of the loose chain
// beyond the displayed faces, synchronizing drive and springs are omitted.
const reader22=group(0,0,0);reader22.visible=false;
const cardMat22=new T.MeshStandardMaterial({color:0xf6dfad,metalness:.04,roughness:.77});
const cordMat22=new T.MeshStandardMaterial({color:0x86502f,roughness:.8});
const cardCache22=new Map();
function drilled22(holes,drum=false){
 const key=Number(drum)+':'+holes.map(Number).join('');
 if(cardCache22.has(key))return cardCache22.get(key);
 const size=holes.length===4?2.58:4.38;
 const w=size/2,h=drum?.852:.818,s=new T.Shape();
 s.moveTo(-w,-h);s.lineTo(w,-h);s.lineTo(w,h);s.lineTo(-w,h);s.closePath();
 const drill=(x,y,r)=>{
 const p=new T.Path();p.absarc(x,y,r,0,2*Math.PI,true);s.holes.push(p)
 };
 holes.forEach((on,i)=>{if(on)drill((i-(holes.length-1)/2)*(holes.length===4?.458:.365),0,drum?.131:.109)});
 if(!drum)for(const x of [-w+.165,w-.165])for(const y of [-.678,.678])drill(x,y,.062);
 const geometry=new T.ExtrudeGeometry(s,{depth:drum?.075:.04,bevelEnabled:false,curveSegments:12});
 cardCache22.set(key,geometry);return geometry
}
const readers22=[4,10].map((n,channel)=>{
 const w=n===4?2.58:4.38,base=group(channel?2.14:-3.04,0,0,reader22);
 const sled=group(0,0,0,base),rotor=group(0,0,0,sled);
 const axle=(y,z,r,width,mat,p)=>{
 const obj=cyl(0,y,z,r,width,mat,p,48);obj.rotation.z=Math.PI/2;return obj
 };
 axle(0,0,.096,w+1.11,steel,sled);
 for(const side of [-1,1]){
 const x=side*(w/2+.254);
 box(x,-1.47,.48,.15,.16,3.6,iron,base);
 box(x,-.74,0,.135,1.48,.18,bronze,sled);
 box(x,-1.355,0,.24,.19,.6,brass,sled);
 box(x,-.45,2.085,.15,2.1,.16,iron,base);
 cyl(x,.655,2.085,.12,.141,brass,base,8);
 const boss=cyl(x,0,0,.21,.305,brass,sled,48);boss.rotation.z=Math.PI/2;
 const nut=cyl(x+side*.22,0,0,.148,.12,bronze,sled,6);nut.rotation.z=Math.PI/2;
 box(side*(w/2+.045),0,0,.085,1.74,1.74,bronze,rotor);
 }
 box(0,-1.578,-.66,w+.76,.16,.23,bronze,base);
 box(0,-1.578,2.08,w+.76,.16,.23,bronze,base);
 const faces=[];
 for(let j=-1;j<=2;j++){
 const face=group(0,0,0,rotor);face.rotation.x=j*Math.PI/2;
 mesh(drilled22(Array(n).fill(true),true),iron,0,0,.78,face);
 const paper=group(0,0,.861,face);
 const card=mesh(drilled22(Array(n).fill(false)),cardMat22,0,0,0,paper);
 const ties=group(0,0,0,paper);
 for(const side of [-1,1]){
 const x=side*(w/2-.165);
 const curve=new T.CatmullRomCurve3([new T.Vector3(x,-.678,-.001),new T.Vector3(x,-.678,.093),new T.Vector3(x,-.89,.059),new T.Vector3(x,-.949,-.115),new T.Vector3(x,-.94,-.183),new T.Vector3(x,-.86,-.183)]);
 mesh(new T.TubeGeometry(curve,16,.027,8,false),cordMat22,0,0,0,ties)
 }
 faces.push({j,paper,card,ties})
 }
 const pins=Array.from({length:n},(_,i)=>{
 const x=(i-(n-1)/2)*(n===4?.458:.365);
 const pin=group(x,0,1.308,base);
 const shaft=cyl(0,0,.625,.046,1.25,steel,pin,16);shaft.rotation.x=Math.PI/2;
 const button=cyl(0,0,1.26,.093,.118,bronze,pin,16);button.rotation.x=Math.PI/2;
 const bush=cyl(x,0,2.085,.105,.23,brass,base,24);bush.rotation.x=Math.PI/2;
 return {pin,button}
 });
 box(0,-.155,2.085,w+.5,.15,.155,bronze,base);
 return {base,rotor,sled,faces,pins}
});
let channel22=0;
this.reader22=(model,frame,channel)=>{
 const changed=mode!=='reader22'||channel22!==channel;
 channel22=channel;
 if(mode!=='reader22')this.mode('reader22');
 readers22.forEach(({rotor,sled,faces,pins},i)=>{
 const deck=i?model.addresses:model.operations;
 const state=frame.readers[i];
 sled.position.z=.74*state.press;rotor.rotation.x=-state.angle;
 for(const {j,paper,card,ties} of faces){
 const token=deck[state.n+j];paper.visible=!!token;
 if(token)card.geometry=drilled22(token.holes);
 ties.visible=j<2&&!!deck[state.n+j+1]
 }
 pins.forEach(({pin,button},k)=>{
 pin.position.z=1.308+.333*(state.pins[k]||0);
 button.material=state.press>.55&&state.face?.holes[k]?signal:bronze
 })
 });
 if(changed)this.home();else render()
};
