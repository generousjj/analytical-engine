 // The 1840 plate gives center locations, not an elevation. One drawing
 // unit is one scan pixel. Unlabeled shafts use a plain cylindrical envelope.
 const assembly=group(0,0,0);assembly.visible=false;
 const prm=Plan25,unit=1/60;

 const focusMaterial=new T.MeshStandardMaterial({color:0xf0ac56,metalness:.65,roughness:.32,emissive:0x582405,envMapIntensity:.42});
 const geom25=new T.CylinderGeometry(1,1,1,32);
 const wheel25=new T.CylinderGeometry(1,1,1,40,1,true);
 const pin25=new T.CylinderGeometry(1,1,1,12);
 const ring25=new T.TorusGeometry(1,.026,6,80);ring25.rotateX(-Math.PI/2);
 const box25=new T.BoxGeometry(1,1,1);
 function inst25(geometry,material,max){
 const batch=new T.InstancedMesh(geometry,material,max);batch.frustumCulled=false;
 batch.count=0;assembly.add(batch);return batch
 }
 function fluted25(n,inner=0){
 const path=new T.Shape(),root=(n-2.5)/(n+2);
 for(let j=0;j<n;j++)for(const [a,r] of [[-.5,root],[-.26,root],[-.19,1],[.19,1],[.26,root]]){
 const t=(j+a)*Math.PI*2/n;path[j===0&&a===-.5?'moveTo':'lineTo'](r*Math.cos(t),r*Math.sin(t))
 }
 path.closePath();
 if(inner){const hole=new T.Path();hole.absarc(0,0,inner,0,Math.PI*2,true);path.holes.push(hole)}
 const geo=new T.ExtrudeGeometry(path,{depth:1,bevelEnabled:false});geo.translate(0,0,-.5);geo.rotateX(-Math.PI/2);return geo
 }
 const smallCog25=fluted25(18),bigCog25=fluted25(30,.63);
 const highlight25=metal(0xa46936,.32);

const trainScale=.019,centers17=TableTrain.pitch.map(x=>x*trainScale);
function profile17(index,count){
 const n=count||TableTrain.teeth[index],m=TableTrain.module*trainScale,r=n*m/2;
 const base=r*Math.cos(TableTrain.pressure),root=r-1.25*m,top=r+m*(count===17?.85:1),low=Math.max(base,root);
 const inv=x=>{const u=Math.acos(Math.min(1,base/x));return Math.tan(u)-u};
 const half=x=>Math.PI/(2*n)+inv(r)-inv(x)-.018/n;
 const s=new T.Shape();let first=true;
 const point=(radius,t)=>{s[first?'moveTo':'lineTo'](radius*Math.cos(t),radius*Math.sin(t));first=false};
 for(let i=0;i<n;i++){
 const t=i*2*Math.PI/n;
 point(root,t-Math.PI/n);if(low>root)point(root,t-half(low));
 for(let j=0;j<=5;j++){const d=low+(top-low)*j/5;point(d,t-half(d))}
 point(top,t);
 for(let j=5;j>=0;j--){const d=low+(top-low)*j/5;point(d,t+half(d))}
 if(low>root)point(root,t+half(low))
 }
 s.closePath();const hole=new T.Path();hole.absarc(0,0,r*[.936,.35,.74][index],0,2*Math.PI,true);s.holes.push(hole);
 const g=new T.ExtrudeGeometry(s,{depth:.095,curveSegments:64,bevelEnabled:false});
 g.rotateX(-Math.PI/2);return g
}
const contactGeo=[0,1,2].map(i=>profile17(i));

 // Share the involute profile with the contact cutaway. Recenter the
 // extrusions so add25 places their mid-plane at the given elevation.
 const fitted25=contactGeo.map(g=>g.clone().translate(0,-.0475,0).scale(1/trainScale,1/.095,1/trainScale));
 const trainMap25=new Map();
 for(let i=0;i<9;i++){
 const {centers}=TableTrain.fit(i);
 trainMap25.set('T'+i,{i,point:centers[2]});
 trainMap25.set('g'+(20+i),{i,point:centers[1]})
 }
 /* RACK20 */
 const answerMat23=new T.MeshStandardMaterial({color:0x5bffd1,emissive:0x137454,roughness:.35,metalness:.45});
 const readBand24=band.clone();readBand24.color.set(0xe2ffc7);readBand24.emissive.set(0x739873);
 const inGear26=profile20(36),outGear26=profile20(20);
 const headBand28=band.clone();
 headBand28.map=band.map.clone();headBand28.map.repeat.set(2,1);
 headBand28.emissiveMap=headBand28.map;headBand28.map.needsUpdate=true;
 const groups25={
 bezel29:inst25(box25,new T.MeshBasicMaterial({color:0x05352c}),12),
 line29:inst25(box25,new T.MeshBasicMaterial({color:0x7effcf}),12),
 dial28:inst25(wheel25,headBand28,160),
 inGear:inst25(inGear26,steel,3),inGearOn:inst25(inGear26,focusMaterial,3),
 outGear:inst25(outGear26,steel,6),outGearOn:inst25(outGear26,focusMaterial,6),
 readBand:inst25(wheel25,readBand24,6),
 answer23:inst25(ring25,answerMat23,8),answerGear:inst25(wheel20,answerMat23,14),answerRim:inst25(geom25,answerMat23,170),
 storeWheel:inst25(wheel20,brass,78),storeOn:inst25(wheel20,focusMaterial,24),
 storeIdler:inst25(pin20,steel,35),idlerOn:inst25(pin20,focusMaterial,6),
 rackTeeth:inst25(rail20,steel,3),teethOn:inst25(rail20,focusMaterial,3),
 witness:inst25(box25,brass,42),
 gear:inst25(bigCog25,brass,180),gearOn:inst25(bigCog25,focusMaterial,100),
 pinion:inst25(smallCog25,steel,390),joint:inst25(smallCog25,highlight25,390),
 hub:inst25(geom25,steel,390),web:inst25(box25,bronze,600),
 centerBand:inst25(fitted25[0],brass,6),centerBandOn:inst25(fitted25[0],focusMaterial,6),
 bridge:inst25(fitted25[1],steel,27),bridgeOn:inst25(fitted25[1],focusMaterial,3),
 multiple:inst25(fitted25[2],brass,54),multipleOn:inst25(fitted25[2],focusMaterial,54),

 shaft:inst25(pin25,steel,240),cap:inst25(geom25,bronze,240),nut:inst25(new T.CylinderGeometry(1,1,1,6),steel,240),
 rim:inst25(geom25,brass,3600),rimOn:inst25(geom25,focusMaterial,900),number:inst25(wheel25,band,1500),
 small:inst25(pin25,iron,8200),back:inst25(geom25,iron,250),guide:inst25(box25,iron,560),
 outer:inst25(ring25,brass,80),outerOn:inst25(ring25,focusMaterial,80),spoke:inst25(box25,bronze,320),
 rack:inst25(box25,steel,42),rackOn:inst25(box25,focusMaterial,42),outline:inst25(ring25,signal,15)
 };
 for(const n of [17,19,26,27,30,34,35,37,44,48,60]){
 const geo=profile17(1,n).translate(0,-.0475,0).scale(1/trainScale,1/.095,1/trainScale);
 groups25['link'+n]=inst25(geo,n===30||n===60?brass:steel,30);
 groups25['live'+n]=inst25(geo,focusMaterial,24)
 }
 const matrix25=new T.Object3D(),projection29=new T.Matrix4();
 function crop29(){
 if(!assembly.visible)return;
 camera.updateMatrixWorld();
 projection29.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 for(const batch of Object.values(groups25))PlateVisibility.project(batch,projection29.elements)
 }
 function add25(name,x,y,z,sx,sy,sz,a=0){
 const b=groups25[name];if(b.count>=b.instanceMatrix.count)throw Error(name+" capacity");
 matrix25.position.set(x*unit,y*unit,z*unit);matrix25.scale.set(sx*unit,sy*unit,sz*unit);
 matrix25.rotation.set(0,a,0);matrix25.updateMatrix();b.setMatrixAt(b.count++,matrix25.matrix)
 }
 const allShafts=[...prm.main.map(row=>{
 if(['A','tail'].includes(row[0]))return [row[0],row[1],row[2],30*TableTrain.module,row[4]];
 const axis=MillRack.axes.get(row[0]);
 if(axis)return [axis.name,axis.x,axis.z,axis.r,row[4]];
 const fit=trainMap25.get(row[0]);
 if(fit)return [row[0],...fit.point,TableTrain.pitch[2],row[4]];
 const station=stations20.find(s=>s.key===row[0]);
 return station?[station.key,station.x,station.wheelZ,row[3],row[4]]:row
 }),...prm.secondary.map(([x,y,r],i)=>{
 const head=HeadTrain.pins.get('g'+i);
 if(head)return [head.name,head.x,head.z,head.r,'Head link'];
 const link=PortTrain.axes.get('g'+i);
 if(link)return [link.name,link.x,link.z,link.r,'Link'];
 const axis=MillRack.axes.get('g'+i);
 if(axis)return [axis.name,axis.x,axis.z,axis.r,'Port'];
 const fit=trainMap25.get('g'+i);
 if(fit)return ['g'+i,...fit.point,TableTrain.pitch[1],'Bridge'];
 const station=stations20.find(s=>Math.hypot(s.x-x,s.pinZ-y)<2);
 return station?['p'+station.key,station.x,station.pinZ,17,'Idler',station]:['g'+i,x,y,r,'Auxiliary']
 })];
// Drop unassigned pinion bodies wherever the provisional swept envelopes
// would overlap a known station. Keep the shaft markers in the drawing.
 const plain28=new Set(allShafts.filter(([key,x,z,r,type])=>type==='Auxiliary'&&allShafts.some(([other,u,v,R,role])=>
 other!==key&&role!=='Auxiliary'&&Math.hypot(u-x,v-z)<r+R+2)).map(row=>row[0]));
// Interpretive bearing rails. Connect neighboring stations in the drawing,
// leaving the central wheel opening unobstructed. No historical dimensions.
 const railCache25=new Map();
 function bearingLinks(details){
 if(railCache25.has(details))return railCache25.get(details);
 const points=allShafts.slice(1).filter(p=>details||p[4]!=='Auxiliary').map(p=>[p[1]-575,p[2]-350]);
 const ready=[points.shift()],links=[];
 while(points.length){
 let best=Infinity,ix=0,src;
 for(const from of ready)for(let i=0;i<points.length;i++){
 const to=points[i],d=Math.hypot(from[0]-to[0],from[1]-to[1]);
 if(d<best){best=d;ix=i;src=from}
 }
 const dest=points.splice(ix,1)[0];ready.push(dest);
 if(best<120)links.push([...src,...dest])
 }
 railCache25.set(details,links);return links
 }
 function rail25(x,z,u,v,y,w=4){
 add25('guide',(x+u)/2,y,(z+v)/2,Math.hypot(u-x,v-z)+w,3.2,w,Math.atan2(z-v,u-x))
 }
 // Support plates outside the moving envelopes. The old inner pillars
 // crossed the head idler and the central spokes. Attach each end to the
 // nearest principal bearing with a short arm.
 const pillars28=[[-410,98],[-403,-103],[-240,-224],[-95,-270],[77,-214],[222,-176],[535,-65],[535,95],[326,117],[143,195],[-18,254],[-185,248],[-344,167]].map(([x,z])=>{
 const distance=a=>Math.hypot(a[1]-575-x,a[2]-350-z);
 for(const a of allShafts)if(distance(a)<a[3]+8)throw Error('Support crosses '+a[0]);
 if(x>85&&Math.abs(z-8.5)<22)throw Error('Support crosses rack');
 const target=allShafts.slice(1,prm.main.length).sort((a,b)=>distance(a)-distance(b))[0];
 return [x,z,target[1]-575,target[2]-350]
 });
 function frame25(half,details){
 for(const sign of [-1,1]){
 if((crop20>=2||cut25!==null)&&sign>0)continue;
 const y=sign*half;
 for(const [x,z,u,v] of bearingLinks(details))rail25(x,z,u,v,y,sign>0?3:5.5);
 for(const [x,z,u,v] of [[-305,0,-215,0],[-216,0,-161,-103],[-216,0,-164,112],[-163,112,-64,147],[-64,147,39,82],[39,82,76,-47],[76,-47,34,-121],[34,-121,-89,-151],[-89,-151,-161,-103],[76,-47,185,-67],[39,82,139,79],[139,79,205,76],[185,-67,249,-59],[205,76,505,76],[205,39,505,39],[505,39,505,76],[205,39,205,76],[249,-59,385,-51],[385,-51,505,-58],[505,-58,505,-22],[505,-22,461,-22]]){
 rail25(x,z,u,v,y,sign>0?4.8:8.8)
 }
 for(const [x,z,u,v] of pillars28){
 rail25(x,z,u,v,y,7);
 add25('cap',x,y,z,5.4,4,5.4);
 if(sign<0)add25('shaft',x,0,z,2.6,2*half,2.6)
 }
 }
 }

 const marks25=document.getElementById('locator25');
 const labelItems=[];
 for(const [key,x,z,r,name] of prm.main){
 if(name!=='Table'&&name!=='Store'&&!['central','A','I','out','V0','F','tail','T6','F1','F2'].includes(key))continue;
 const b=document.createElement('span');b.textContent=({F1:"F′",F2:"F″",F:"F"}[key]||name);marks25.append(b);
 labelItems.push({b,key,p:new T.Vector3((x-575)*unit,0,(z-350)*unit)})
 }
 /* WINDOW24 */
 let crop20=0,dirty20=false,cut25=null;
 this.look20=index=>{if(index!==crop20){crop20=index;dirty20=true}};
 let pHeight=0,is25Top=false,planCount=3;
 function updateLabels(){
 if(!assembly.visible)return;
 update24();
 for(const {b,p,key} of labelItems){
 p.y=pHeight*unit;
 const w=p.clone().project(camera);
 b.style.left='calc('+((1+w.x)*50)+'% + '+(key==='out'?-10:key==='V0'?14:0)+'px)';b.style.top='calc('+((1-w.y)*50)+'% + '+(key==='V0'?14:key==='out'?-11:0)+'px)';
 b.hidden=!!window24||Math.abs(w.x)>.95||Math.abs(w.y)>.95
 }}
 this.plate=(frame,offset,count,top,labels,details,section=null)=>{
 if(cut25!==section){cut25=section;dirty20=true}
 const cut=cut25!==null,plane=cut25==='head'?frame.c?.headSide||0:cut?frame.drive.slot:0;
 if(!inspect24){
 this.endWindow();
 held24=frame.destinations?.length?[frame,offset,count,top,labels,details]:null;
 $('look24').hidden=!held24
 }
 const change=dirty20||mode!=='plate'||planCount!==count||is25Top!==top;
 dirty20=false;planCount=count;is25Top=top;
 if(mode!=='plate')this.mode('plate');
 marks25.hidden=!labels;
 const signed=frame.mode==='signed'&&!cut,active=frame.active||prm.route[frame.index],pitch=16,half=count*pitch/2+4+(signed?13:0);
 pHeight=half+8;
 for(const child of Object.values(groups25))child.count=0;
 for(const {b,key} of labelItems){
 b.className=active.includes(key)?'selected25':'';
 b.style.display=['F1','F2'].includes(key)&&!signed?'none':'';
 if(/^T/.test(key)){
 b.style.display=frame.product?(active.includes(key)||count<40?'':'none'):(key==='T6'?'':'none');
 b.textContent=frame.product?'T'+(1+Number(key[1])):'Table'
 }
 if(/^V/.test(key)){
 b.style.display=crop20||active.includes(key)||key==='V0'&&!signed?'':'none';
 b.textContent=signed||crop20?key:'Store'
 }
 if(crop20>=3&&/^V/.test(key)&&key!=='V0')b.style.display='none';
 if(crop20&&!/^V/.test(key)&&!['I','out'].includes(key))b.style.display='none';
 if(frame.destinations?.includes(key)){
 b.className='selected25 final23';b.textContent=key+(frame.destinations.length>1?(key==='V3'?' · high':' · low'):' · Output');b.style.display=''
 }
 if(key==='F')b.textContent=signed?'F':'Carry';
 }
 const rackRows=Array.from({length:count},(_,i)=>StoreRack.sample(frame,i+(count===40?0:offset)));
 const motions=rackRows.map((_,i)=>PortTrain.sample(frame,i+(count===40?0:offset)));
 const headRows=motions.map((m,i)=>HeadTrain.sample(frame,i+(count===40?0:offset),m));
 for(const [key,xx,zz,rad,type,station] of allShafts){
 const x=xx-575,z=zz-350,central=key==='central',little=type==='Auxiliary',lit=active.includes(key);
 if(little&&!details)continue;
 const port=MillRack.axes.get(key),link27=PortTrain.axes.get(key);
 const headPin=HeadTrain.pins.get(key),head=key==='A'||key==='tail';
 if(central)add25('shaft',x,0,z,5.4,2*half+3,5.4);
 if(!central){
 const r=Math.min(rad*.19,3.3);
 if(cut)add25('shaft',x,-half/2+3.5,z,r,half+7,r);
 else{
 add25('shaft',x,0,z,r,2*half+8,r);
 add25('cap',x,half,z,r*1.9,3,r*1.9);
 add25('nut',x,half+2.6,z,r*1.25,2.5,r*1.25);
 }
 add25('back',x,-half,z,rad*.79,2,rad*.79)
 }
 if(signed&&!little&&!headPin&&!central&&!station&&type!=='Bridge'&&type!=='Port'&&type!=='Link'){
 for(let k=0;k<(type==='Carry'?1:2);k++){
 const n=frame.signs[key]?.[k]||0,ang=-n*Math.PI/5,h=half-9-k*6;
 add25('rim',x,h,z,rad*.91,1.6,rad*.91,ang);
 if(['I','A','out','V0'].includes(key))add25('number',x,h-2.7,z,rad*.86,3.6,rad*.86,ang)
 }}
 const final23=frame.destinations?.includes(key);
 if(final23){
 for(const y of [half+5,half+8,-half-2])add25('answer23',x,y,z,rad+2,rad+2,rad+2)
 }else if(lit&&!cut)add25('outline',x,half+6,z,rad+1.5,rad+1.5,rad+1.5);
 for(let i=0;i<count;i++){
 const level=i+(count===40?0:offset),row=frame.s.rows[level],y=(i-(count-1)/2)*pitch-(signed?13:0);
 if(central){
 const a=motions[i].center;
 const r=TableTrain.pitch[0];
 for(const side of [-1,1]){
 if(cut&&side>0&&plane)continue;
 const h=y+1.85+side*TableTrain.separation;
 const hot=lit&&motions[i].slot===Number(side<0);
 if(count<40)add25(hot?'centerBandOn':'centerBand',x,h,z,1,TableTrain.thickness,1,a);
 else add25(hot?'outerOn':'outer',x,h,z,r,r,r);
 for(let j=0;j<4;j++)add25('spoke',x,h,z,1.94*r,1.55,3.8,a+j*Math.PI/4);
 }
 add25('rim',x,y+1.85,z,11,9.6,11);
 continue
 }
 const fit=trainMap25.get(key);
 const mech=fit&&TableTrain.section(frame,level,fit.i);
 if(type==='Bridge'){
 const h=y+1.85+mech.delta;
 if(count<40)add25(mech.active?'bridgeOn':'bridge',x,h,z,1,TableTrain.thickness,1,mech.pin);
 else add25(mech.active?'rimOn':'small',x,h,z,rad,2,rad,mech.pin);
 add25('rim',x,h,z,6,3,6);
 continue
 }
 if(headPin){
 const m=headRows[i],on=m.route===headPin.route;
 const a=headPin.zero+headPin.ratio*m.center;
 const double=headPin.route%2;
 for(const side of double?[-1,1]:[m.slot?-1:1]){
 if(cut&&plane&&side>0)continue;
 const hot=on&&m.slot===Number(side<0);
 const delta=double?4.36+(headPin.slide?1.65*(1-(hot?m.lift:0)):0):3.24*(on?m.lift:0);
 const h=y+1.85+side*delta;
 if(count<40){
 add25((hot?'live':'link')+headPin.n,x,h,z,1,.84,1,a);
 add25('rim',x,h,z,rad*.37,1.5,rad*.37)
 }else add25(hot?'rimOn':'small',x,h,z,rad,.84,rad,a)
 }
 continue
 }
 if(type==='Link'){
 const m=motions[i],on=m.key===link27.key;
 const angle=link27.zero+link27.ratio*m.center;
 const sides=link27.slide?[on?m.lift*(m.slot?-1:1):0]:[-1,1];
 for(const side of sides){
 if(cut&&plane&&side>0)continue;
 const h=y+1.85+side*4.36;
 const hot=on&&(link27.slide||m.slot===Number(side<0));
 if(count<40)add25((hot?'live':'link')+link27.n,x,h,z,1,.84,1,angle);
 else add25(hot?'rimOn':'small',x,h,z,rad,.84,rad,angle);
 if(count<40)add25('rim',x,h,z,rad*.36,1.6,rad*.36)
 }
 continue
 }
 if(type==='Port'){
 const link=MillRack.sample(port,rackRows[i],frame),h=y+1.85+link.delta*3.24/3.8;
 const gear=(port.key==='I'?'inGear':'outGear')+(link.on?'On':'');
 if(count<40)add25(gear,x,h,z,1,.84,1,link.angle);
 else add25(link.on?'rimOn':'small',x,h,z,rad,.84,rad,link.angle);
 add25('rim',x,h,z,rad*.36,2.75,rad*.36);
 continue
 }
 if(station){
 const sample=rackRows[i],selected=station.key===sample.key;
 const h=y+1.85+(selected?sample.lift*(sample.slot?-3.8:3.8):0);
 if(count<40)add25(selected?'idlerOn':'storeIdler',x,h,z,1,1.9,1,sample.pin*station.side);
 else add25(selected?'rimOn':'small',x,h,z,17,1.9,17,sample.pin*station.side);
 add25('rim',x,h,z,5.4,2.75,5.4);
 continue
 }
 if(little){
 if(plain28.has(key))continue;
 if(count<40){add25((xx+zz)%3?'pinion':'joint',x,y,z,rad,5,rad);add25('hub',x,y+3,z,rad*.4,1.8,rad*.4)}
 else add25('small',x,y,z,rad*.86,4.4,rad*.86);
 continue}
 const pair=type!=='Carry';
 for(let k=0;k<(pair?2:1);k++){
 const h=y+(pair?(k?-3.8:3.8):0);
 if(cut&&plane&&k===0&&pair)continue;
 let digit=signed||cut?0:prm.value(key,frame,level,k===1);
 const identity=key==='A'?(k?'Accumulator':'Addend'):key==='V0'?(k?'Store lower':'Store upper'):key==='I'&&!k?'Ingress':key==='out'&&!k?'Egress':key==='F'?'Accumulator':null;
 if(identity===frame.from)digit=row.source;
 if(identity===frame.to)digit=frame.mode==='connected'?row.wheel:row.received;
 if(signed||cut)digit=frame.fields[key]?.[k]?.[level]||0;
 const a=-digit*Math.PI/(head?10:5);
 if(count<40){
 if(head){
 for(const face of [0,1]){
 const route=(key==='A'?0:2)+face;
 const hot=headRows[i].route===route&&headRows[i].slot===k;
 const gear=HeadTrain.trains[route].at(-1);
 add25(hot?'live60':'link60',x,h+1.85+(k?-1:1)*(face?.56:-.56),z,1,.84,1,a+gear.zero)
 }
 }else if(port){
 const sign=k?-1:1;
 add25(lit?'storeOn':'storeWheel',x,h+1.85-sign*.56,z,1,.84,1,a+port.zero);
 add25(motions[i].key===key&&motions[i].slot===k?'live30':'link30',x,h+1.85+sign*.56,z,1,.84,1,a+link27.zero)
 }
 else if(type==='Store')add25(final23&&k===(!frame.program&&frame.c?.write?1:0)?'answerGear':lit?'storeOn':'storeWheel',x,h+1.85,z,1,2,1,a);
 else if(mech)add25(lit&&(!mech.active||k===mech.slot)?'multipleOn':'multiple',x,h+1.85,z,1,TableTrain.thickness,1,mech.table[k]);
 else add25(lit?'gearOn':'gear',x,h+1.85,z,rad,2,rad,a);
 for(let j=0;j<3;j++)add25('web',x,h+1.8,z,(mech?1.7:1.33)*rad,1.65,rad*.092,(mech?mech.table[k]:a)+j*Math.PI/3)
 }else add25(final23&&k===(!frame.program&&frame.c?.write?1:0)?'answerRim':lit?'rimOn':'rim',x,h+1.85,z,rad*.94,1.9,rad*.94,a);
 if(window24&&window24.key===key&&window24.slot===k){
 // The reading index is stationary. Only the numbered wheel turns.
 for(const side of [-1,1]){
 const z0=z+rad*.87+.34;
 add25('bezel29',x,h-.95+side*2.05,z0,7,.63,.24);
 add25('bezel29',x+side*3.2,h-.95,z0,.62,4.68,.24);
 add25('line29',x,h-.95+side*2.05,z0+.16,6.66,.26,.12);
 add25('line29',x+side*3.2,h-.95,z0+.16,.26,4.36,.12)
 }
 }
 if(head)add25('dial28',x,h-.95,z,rad*.87,3.7,rad*.87,a);
 else if(type==='Store'&&count<40||['A','V0','I','out','F'].includes(key)||frame.product&&(type==='Table'||key==='tail'))add25(window24&&window24.key===key&&window24.slot===k?'readBand':'number',x,h-.95,z,rad*.87,3.7,rad*.87,a);
 else add25('small',x,h-1,z,rad*.83,3.6,rad*.83,a)
 }
 }}
 for(let i=0;i<count;i++){
 const row=frame.s.rows[i+(count===40?0:offset)];
 const sample=rackRows[i],on=!!sample.key;
 const y=(i-(count-1)/2)*pitch-(signed?13:0)+1.85;
 const phase=sample.x%rackPitch20;
 if(count<40)add25(on?'teethOn':'rackTeeth',776-575+phase,y,8.5,1,9.6,1);
 else add25(on?'rackOn':'rack',915-575,y,8.5,499,9.6,24);
 add25('witness',816-575+sample.x,y+5.05,8.5,3,.55,20)
 }
 frame25(half,details);
 for(const b of Object.values(groups25))PlateVisibility.capture(b);
 if(change)this.home();else render()
 };
