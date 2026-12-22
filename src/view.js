class MillView {
 constructor(canvas){
 const T=THREE, gl=canvas.getContext('webgl2',{antialias:true,alpha:true});
 if(!gl)return new LegacyView(canvas);
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.4));
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,4,-4,.1,80);
 // Original six studio panels. Approximate soft shadows at each roughness
 // by prefiltering into CubeUV without allocating WebGL render targets.
 const metal=(color,r=.3)=>new T.MeshStandardMaterial({color,metalness:.83,roughness:r});
 const brass=metal(0xe6ae57),bronze=metal(0xb67639),steel=metal(0xb9bdc2,.24),iron=metal(0x515154),gold=metal(0xffce78);
 const lights=[[-5,3,3,2,12,6],[5,0,2,1.2,13,4],[1,7,0,10,6,5],[0,-5,5,7,1,2],[-1,1,-6,6,12,3],[1,0,5,.6,10,2]].map(([x,y,z,w,h,p])=>{
 const a=Math.hypot(x,z),d=Math.hypot(x,y,z);
 return {normal:[x/d,y/d,z/d],right:[z/a,0,-x/a],up:[-x*y/(d*a),a/d,-z*y/(d*a)],w:w/(2*d),h:h/(2*d),p,d}
 }).sort((a,b)=>b.d-a.d);
 const pixels=new Uint16Array(336*128*4);
 const soft=(dist,spread)=>.5+.5*Math.tanh(dist/spread);
 for(let mip=5;mip>=-2;mip--){
 const size=1<<Math.max(4,mip),blur=[.70,.57,.446,.35,.215,.14,.095,.063][mip+2];
 for(let face=0;face<6;face++)for(let iy=0;iy<size;iy++)for(let ix=0;ix<size;ix++){
 const u=(ix-.5)*2/(size-2)-1,v=(iy-.5)*2/(size-2)-1;
 const [x,y,z]=[[1,v,u],[-u,1,-v],[-u,v,1],[-1,v,-u],[-u,-1,v],[u,v,-1]][face];
 const len=Math.hypot(x,y,z),dot=([a,b,c])=>(a*x+b*y+c*z)/len;
 let value=.04;
 for(const light of lights){
 const f=dot(light.normal);
 if(f<=0)continue;
 const amount=soft(light.w*f-Math.abs(dot(light.right)),blur)*soft(light.h*f-Math.abs(dot(light.up)),blur);
 value+=amount*(light.p-value)
 }
 const col=ix+face%3*size+48*Math.max(0,4-mip),row=iy+(face>=3?size:0)+4*(32-size);
 const index=4*(row*336+col);
 pixels.fill(T.DataUtils.toHalfFloat(value),index,index+3);pixels[index+3]=15360
 }}
 const studioMap=new T.DataTexture(pixels,336,128,T.RGBAFormat,T.HalfFloatType);
 studioMap.mapping=T.CubeUVReflectionMapping;studioMap.minFilter=studioMap.magFilter=T.LinearFilter;
 studioMap.needsUpdate=true;scene.environment=studioMap;
 const key=new T.DirectionalLight(0xfff4de,1.8);key.position.set(-4,6,4);scene.add(key);
 const fallback=new T.HemisphereLight(0xfff8eb,0xd2c3ae,0);scene.add(fallback);
 const group=(x,y,z,p=scene)=>{let g=new T.Group();p.add(g);g.position.set(x,y,z);return g};
 const mesh=(geo,m,x,y,z,p=scene)=>{let o=new T.Mesh(geo,m);p.add(o);o.position.set(x,y,z);return o};
 let cache={};function cyl(x,y,z,r,h,m,p=scene,n=48){let k=[r,h,n].join();return mesh(cache[k]??=new T.CylinderGeometry(r,r,h,n),m,x,y,z,p)}
 const box=(x,y,z,w,h,d,m,p)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
 function cog(n){
 if(cache[n])return cache[n];const s=new T.Shape(),r=n*.03;
 for(let i=0;i<n;i++)for(let [q,a] of [[-.5,-.072],[-.32,-.071],[-.235,.006],[-.12,.06],[.12,.06],[.235,.006],[.32,-.071]]){
 let t=(i+q)*2*Math.PI/n;s[i===0&&q===-.5?"moveTo":"lineTo"]((r+a)*Math.cos(t),(r+a)*Math.sin(t))}
 s.closePath();if(n===30)for(let j=0;j<8;j++){let t=j*Math.PI/4,h=new T.Path();h.absarc(.54*Math.cos(t),.54*Math.sin(t),.15,0,Math.PI*2,true);s.holes.push(h)}
 const g=new T.ExtrudeGeometry(s,{depth:.106,bevelSegments:1,bevelSize:.006,bevelThickness:.006});g.rotateX(-Math.PI/2);return cache[n]=g}
 let strip=document.createElement('canvas');strip.width=2048;strip.height=160;
 let ctx=strip.getContext('2d');ctx.fillStyle='#ebbc72';ctx.fillRect(0,0,2048,160);
 ctx.fillStyle='#241708';ctx.font='bold 131px Georgia';ctx.textAlign='center';
 for(let i=0;i<=10;i++){ctx.fillText(i%10,i*204.8,126);ctx.fillRect((i+.5)*204.8,0,3,34)}
 const tex=new T.CanvasTexture(strip);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;tex.anisotropy=8;
 const band=new T.MeshStandardMaterial({map:tex,metalness:.54,roughness:.39,emissiveMap:tex,emissive:0x707070});
 const axes=[-1.62,1.62],pins=[-.36,.36],rows=[];
 for(let x of [...axes,...pins,2.77,3.04])cyl(x,0,0,.064,6.8,steel);
 for(let x of [-2.82,2.82])for(let z of [-.82,.93]){
 cyl(x,0,z,.073,6.68,steel);for(let sign of [-1,1]){cyl(x,sign*3.12,z,.119,.27,bronze);cyl(x,sign*3.39,z,.134,.13,brass,scene,6)}}
 for(let sign of [-1,1]){
 box(.12,sign*3.245,0,6.28,.15,2.16,iron);
 box(.12,sign*3.25,0,6.3,.034,2.18,bronze);
 for(let x of [...axes,...pins]){cyl(x,sign*3.35,0,.23,.12,bronze);cyl(x,sign*3.445,0,.145,.12,steel,scene,6)}
 }
 for(let i=0;i<6;i++){
 let y=i-2.5, wheels=axes.map((x,j)=>{
 const g=group(x,y,0);mesh(cog(30),brass,0,.12,0,g).rotation.y=j*Math.PI/30;
 cyl(0,-.073,0,.793,.355,band,g);cyl(0,-.27,0,.81,.054,bronze,g);
 cyl(0,.29,0,.24,.13,bronze,g);cyl(0,.38,0,.16,.08,steel,g,6);
 box(x,y-.279,.88,.038,.24,.06,steel);
 box(x,y-.41,.46,.057,.04,.9,iron);
 return g});
 const gears=pins.map(x=>{let g=group(x,y,0);mesh(cog(12),steel,0,.12,0,g);cyl(0,.095,0,.161,.24,bronze,g);return g});
 const lever=group(2.77,y,0);box(-.05,0,.35,.09,.074,.77,bronze,lever);cyl(0,0,0,.125,.126,brass,lever);
 const wire=group(3.04,y,0);cyl(0,0,0,.1,.68,bronze,wire);box(-.25,0,0,.57,.067,.09,brass,wire);
 const bridge=cyl(3.04,y+.5,0,.079,.32,gold);bridge.visible=false;
 if(i<5)box(.12,y+.5,-.82,5.97,.055,.21,iron);
 rows.push({wheels,gears,lever,wire,bridge})
 }
 const detail=group(0,0,0);
 for(const child of [...scene.children])if(child!==detail&&!child.isLight)detail.add(child);
 const body=group(0,0,0), stack=[],drive=[],feed=[];
 const plate=(x,y,z,w,h,d,m)=>box(x,y,z,w,h,d,m,body);
 const rod=(x,y,z,r,h,m)=>cyl(x,y,z,r,h,m,body,24);
 const profile=new T.Shape();
 for(let i=0;i<30;i++)for(let [f,r] of [[0,.84],[.2,.94],[.52,.94],[.72,.84]]){
 let t=(i+f)*Math.PI/15;profile[i||f?'lineTo':'moveTo'](Math.cos(t)*r,Math.sin(t)*r)}
 profile.closePath();
 const simple=new T.ExtrudeGeometry(profile,{depth:.105,bevelEnabled:false});simple.rotateX(-Math.PI/2);
 const gear=(x,y,z,r,m)=>{let g=mesh(r>1?cog(30):simple,m,x,y,z,body);g.scale.set(r/.9,.75,r/.9);return g};
 const column=(x,z,r)=>{
 rod(x,0,z,.048,4.45,steel);rod(x,2.18,z,.12,.12,bronze);
 const rings=[];
 for(let i=0;i<6;i++){
 let y=-1.65+i*.64;
 let drum=rod(x,y,z,r*.91,.28,band),top=gear(x,y+.14,z,r,brass);
 rings.push([drum,top]);}
 stack.push(rings)};
 for(let sign of [-1,1]){
 plate(0,sign*2.04,0,14.6,.15,6.6,iron);
 plate(0,sign*2.05,0,14.65,.035,6.65,bronze);
 for(let z of [-3.15,3.15])for(let x of [-7,-.85,7]){
 rod(x,0,z,.086,4.45,steel);rod(x,sign*1.91,z,.14,.24,brass);rod(x,sign*2.21,z,.116,.12,brass)}
 }
 // Open top frame for inspection
 for(let o of body.children)if(o.position.y>2&&o.geometry.type==='BoxGeometry')o.visible=false;
 for(let z of [-3.15,3.15])plate(0,2.08,z,14.3,.13,.2,bronze);
 for(let x of [-7,-.85,7])plate(x,2.08,0,.19,.14,6.35,iron);
 for(let z of [-.72,.72])for(let k=0;k<6;k++)column(-.12+k*1.23,z,.54);
 const rack=group(0,0,0,body);
 for(let i=0;i<6;i++){
 const y=-1.65+i*.64;
 box(2.9,y+.15,0,7.7,.085,.18,steel,rack);
 drive.push(gear(-3.93,y,0,1.82,bronze));
 rod(-3.93,y+.11,0,.45,.18,brass)}
 rod(-3.93,0,0,.16,4.5,steel);
 // Approximate polar groups around the central wheel. Functional assignments are interpretive.
 for(const [deg,r] of [[-15,.40],[15,.4],[42,.44],[68,.39],[92,.34],[119,.46],[148,.39],[173,.33],[196,.41],[220,.36],[245,.41],[270,.35],[295,.4],[320,.34]]){
 const t=deg*Math.PI/180;column(-3.93+(1.82+r)*Math.cos(t),(1.82+r)*Math.sin(t),r)}
 // Transfer pinions along the rack, one per decimal level
 for(const z of [-.29,.29]){
 rod(-.99,0,z,.055,4.3,steel);
 for(let i=0;i<6;i++)drive.push(gear(-.99,-1.51+i*.64,z,.215,brass))}
 for(let z of [-1.53,1.53])for(let h of [-1.91,1.93])plate(3,h,z,7.6,.09,.13,bronze);
 const markers=stack.map((col,i)=>{
 const {x,z}=col[0][0].position;
 const g=rod(x,2.26,z,i<12?.23:.18,.064,new T.MeshBasicMaterial({color:0xf8c368}));g.visible=false;return g});
 const flags=stack[12].map(([drum])=>{
 const {x,y,z}=drum.position;const flag=rod(x+.37,y,z+.28,.066,.27,gold);flag.visible=false;return flag});
 const paper=new T.MeshStandardMaterial({color:0xffebc0,roughness:1});
 for(let j=0;j<2;j++){
 let x=-5.7+j*3.17;
 plate(x,-1.7,3.72,2.58,.24,1.65,iron);
 for(let dx of [-1,1])plate(x+dx,-.93,3.67,.12,1.54,.15,brass);
 let roll=rod(x,-.34,3.67,.33,2.24,bronze);roll.rotation.z=Math.PI/2;
 let pack=group(x,-.64,4.01,body);feed.push(pack);
 for(let i=0;i<4;i++)box(0,i*.55,0,1.72,.525,.035,paper,pack);
 for(let i=0;i<4;i++)for(let k=0;k<12;k++)box(-.71+(k%6)*.263,i*.55-.16+((k*7+i*3)%5)*.077,.023,.093,.052,.014,iron,pack)
 }
 plate(4.7,-1.85,3.72,3.9,.23,1.5,iron);
 let roller=rod(4.7,-.85,3.62,.34,3.35,bronze);roller.rotation.z=Math.PI/2;
 for(let x of [3.12,6.28])plate(x,-1.29,3.6,.15,1.12,.3,steel);
 const sheet=document.createElement('canvas');sheet.width=512;sheet.height=320;
 const ink=sheet.getContext('2d'),printTex=new T.CanvasTexture(sheet);
 const slip=mesh(new T.PlaneGeometry(2.85,1.78),new T.MeshBasicMaterial({map:printTex,side:T.DoubleSide}),4.7,-.03,3.99,body);
 const lab=group(0,0,0);lab.visible=false;
 const xs=[-2.4,-.6,.6,2.4],parts=[],fingers=group(xs[0],0,0,lab);
 // Involute flank sampled from base to tip, 20 degree standard full-depth form.
 function toothProfile(n,sector=false){
 const m=.06,r=m*n/2,base=r*Math.cos(Math.PI/9),root=r-1.25*m,tip=r+m;
 const inv=x=>{let a=Math.acos(base/x);return Math.tan(a)-a};
 const half=x=>Math.PI/(2*n)+inv(r)-inv(x)-.003;
 const shape=new T.Shape();let first=true;
 function point(radius,angle){shape[first?'moveTo':'lineTo'](radius*Math.cos(angle),radius*Math.sin(angle));first=false}
 const reducing=typeof sector==='number';
 for(let i=reducing?n-sector:sector?14:0;i<(reducing?n:sector?22:n);i++){
 let theta=2*Math.PI*i/n;
 point(root,theta-half(base));
 for(let j=0;j<=5;j++){let rr=base+(tip-base)*j/5;point(rr,theta-half(rr))}
 point(tip,theta);
 for(let j=5;j>=0;j--){let rr=base+(tip-base)*j/5;point(rr,theta+half(rr))}
 point(root,theta+half(base));point(root,theta+Math.PI/n)
 }
 if(reducing){for(let k=2*n-1;k>=2*(n-sector)-1;k--)point(.38,k*Math.PI/n)}
 else if(sector)for(let k=43;k>=27;k--)point(.88,k*Math.PI/n);
 shape.closePath();
 let hole=new T.Path();hole.absarc(0,0,n===40?.92:n===60?1.04:.112,0,Math.PI*2,true);if(!sector)shape.holes.push(hole);
 let geo=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,curveSegments:24});geo.rotateX(-Math.PI/2);return geo
 }
 const big=toothProfile(40),small=toothProfile(20);
 const centers=FoldedTrain.centers,phases=FoldedTrain.phases();
 const shaftGroup=group(0,0,1.2,lab),levels=[];
 cyl(0,0,0,.085,8.1,steel,shaftGroup);
 for(const [x,z] of centers.slice(1,5))cyl(x,0,z,.087,7.6,steel,lab);
 for(let sign of [-1,1]){
 for(const [x,z] of centers.slice(0,5)){
 cyl(x,sign*3.59,z,.185,.15,bronze,lab);cyl(x,sign*3.71,z,.123,.11,steel,lab,6)}
 for(let j=0;j<5;j++){
 const [x,z]=centers[j],[u,v]=centers[j+1];
 const bar=box((x+u)/2,sign*3.48,(v+z)/2,Math.hypot(x-u,z-v)+.16,.104,.22,iron,lab);
 bar.rotation.y=Math.atan2(z-v,u-x)}
 }
 for(let i=0;i<3;i++){
 const y=2*(i-1);
 const gears=centers.map(([x,z],j)=>{
 const outer=j===0||j===5,upper=j===0||j===1;
 const g=group(x,y,z,lab),h=j===2?1.09:j===3?1.05:.136;
 const o=mesh(outer?big:small,j===2?bronze:outer?brass:steel,0,-h/2,0,g);
 o.scale.y=h;o.rotation.y=phases[j];
 if(outer){
 const ring=mesh(new T.CylinderGeometry(1.093,1.093,.32,96,1,true),band,0,-.23,0,g);
 cyl(0,-.41,0,1.094,.04,bronze,g);
 cyl(0,-.185,0,.155,.45,steel,g);
 for(let spoke=0;spoke<3;spoke++){
 const sp=group(0,-.05,0,g);sp.rotation.y=spoke*Math.PI/3;
 box(0,0,0,.105,.06,1.93,bronze,sp)
 }
 const lug=group(0,0,0,g);lug.rotation.y=-Math.PI/5+.055;
 box(0,.145,.835,.075,.145,.31,bronze,lug);
 box(x,y+(upper?.52:-.52)-.39,z+1.145,.04,.13,.045,gold,lab);
 box(x,y+(upper?.52:-.52)-.49,z+1.24,.04,.04,.22,steel,lab);
 }else cyl(0,0,0,.145,h+.036,bronze,g);
 return g});
 const f=group(0,y,0,shaftGroup);f.rotation.y=-.06;box(0,0,.436,.077,.10,.86,steel,f);
 levels.push(gears)
 }
 cyl(-.37,-.47,2.55,.033,6.12,steel,lab);
 for(let i=0;i<3;i++)for(let dy of [-.52,.52]){
 const y=2*(i-1)+dy-.49;
 box(-.185,y,2.55,.395,.032,.036,steel,lab)
 }
 const carryLab=group(-1,0,0);carryLab.visible=false;
 const sectorGeo=toothProfile(40,true),bank=[],C=group(2.4,0,0,carryLab),E=group(-.26,0,1.62,carryLab);
 const signal=new T.MeshStandardMaterial({color:0xff7435,emissive:0x942905,metalness:.4});
 const carryAxes=[[0,0],[2.4,0],[-.26,1.62],[1.58,1.23]];
 for(let [x,z] of carryAxes){
 cyl(x,0,z,.084,7.25,steel,carryLab);
 for(let sign of [-1,1]){
 cyl(x,sign*3.35,z,.19,.16,bronze,carryLab);
 cyl(x,sign*3.48,z,.13,.12,steel,carryLab,6)
 }}
 function link(p,x,z,u,v,y,m,w=.1,h=.1){
 const b=box((x+u)/2,y,(z+v)/2,Math.hypot(u-x,v-z),h,w,m,p);
 b.rotation.y=Math.atan2(z-v,u-x);return b
 }
 for(let y of [-3.23,3.23])for(let [a,b] of [[0,1],[1,3],[3,2],[2,0]])link(carryLab,...carryAxes[a],...carryAxes[b],y,iron,.22,.15);
 box(.09,0,0,.075,6.4,.07,bronze,C);
 for(let i=0;i<3;i++){
 const y=(i-1)*2;
 const F=group(0,y,0,carryLab),S=group(0,y,0,C),W=group(1.58,y,1.23,carryLab),flag=group(0,y,0,E);
 const rim=mesh(big,brass,0,-.07,0,F);rim.scale.y=.14;
 mesh(new T.CylinderGeometry(1.093,1.093,.38,96,1,true),band,0,.08+.19,0,F);
 cyl(0,.49,0,1.096,.055,bronze,F);cyl(0,.16,0,.185,.83,steel,F);
 for(let j=0;j<6;j++){let a=j*Math.PI/3;cyl(.85*Math.sin(a),.53,.85*Math.cos(a),.048,.045,steel,F,6)}
 // Stationary index above the front numeral.
 box(0,y+.61,1.16,.055,.24,.07,gold,carryLab);
 box(-.13,y+.71,1.39,.07,.07,.54,iron,carryLab).rotation.y=-.52;
 const f=group(0,0,0,F);f.rotation.y=Math.atan2(1.3,.96)-Math.PI/5;
 box(0,-.21,.84,.17,.11,1.63,bronze,f);
 cyl(0,-.21,1.616,.13,.15,brass,f);
 const slug=cyl(0,-.21,1.616,.068,.33,steel,f);
 mesh(sectorGeo,steel,0,-.064,0,S).scale.y=.128;
 cyl(0,0,0,.235,.22,bronze,S);
 const blade=group(0,0,0,S);blade.rotation.y=-Math.PI*.65;
 box(0,0,.48,.22,.105,.94,steel,blade);
 cyl(0,-.16,0,.37,.105,brass,S);
 cyl(0,-.21,0,.154,.22,bronze,flag);
 const lever=box(.4,-.21,0,.88,.085,.105,bronze,flag);
 box(.8,-.135,0,.13,.12,.12,gold,flag);
 cyl(0,-.03,0,.15,.32,bronze,W);
 link(W,0,0,-1.04,.39,-.025,steel);
 link(W,0,0,-.28,-.27,.015,bronze);
 cyl(-.28,.824,-.27,.049,1.60,steel,W);
 if(i<2){
 link(W,0,0,.56,-.93,-.01,bronze);
 cyl(.56,.704,-.93,.055,1.43,steel,W);
 link(W,.56,-.93,.62,-1.06,1.41,steel,.12,.07)
 }
 bank.push({F,S,W,flag,lever,slug,rim});
 }
 this.carry=(s,joined=false)=>{
 const phi=joined?LongCycle.phase:0;
 E.position.y=.34*s.lift;C.rotation.y=Math.PI/40-phi+s.drive*Math.PI/5;
 bank.forEach(({F,S,W,flag,lever,slug,rim},i)=>{
 rim.rotation.y=phi;
 const r=s.rows[i],y=(i-1)*2;
 F.rotation.y=-r.wheel*Math.PI/5;S.position.y=y-.34*(1-r.sector);
 W.position.y=y+.34*r.raise;flag.rotation.y=r.warning?0:-.85;
 lever.material=r.warning&&s.t<5?signal:bronze;
 slug.position.y=-.21+.34*s.lift*Number(r.relay);slug.material=r.relay&&s.lift?signal:steel;
 if(s.t>=5)flag.rotation.y=-.85
 });if(!joined)render()
 };

 const pawls=levels.map(gs=>gs.map((g,j)=>{
 const pitch=2*Math.PI/FoldedTrain.teeth[j],zero=phases[j]+Math.PI/2+pitch/2;const a=zero+pitch*Math.round(([-1.57,-2.4,-2.85,2.85,2.4,1.57][j]-zero)/pitch);
 const base=group(g.position.x,0,g.position.z,lab);base.rotation.y=a;
 const arm=group(0,0,0,base);
 box(0,0,.26,.085,.092,.44,steel,arm);
 cyl(0,0,.44,.094,.125,bronze,arm);
 const tip=box(0,0,.05,.047,.085,.10,gold,arm);
 return {base,arm,tip}
 }));
 this.transfer=(s,joined=false)=>{
 const e=s.engage;
 shaftGroup.rotation.y=s.shaft;
 shaftGroup.position.y=-.11+(.255+(s.reverse?-.52:.52))*e;
 const heights=[.52,.26+.26*e,.065+.94*s.offset*e,-.125,joined?-.52:-.26-.26*e,-.52];
 levels.forEach((gs,i)=>gs.forEach((g,j)=>{
 g.position.y=2*(i-1)+heights[j];g.rotation.y=s.stages[i].angles[j];
 const {base,arm,tip}=pawls[i][j];base.position.y=g.position.y;
 arm.position.z=(j===0||j===5?1.19:.59)+.24*(1-s.locks[j]);tip.material=s.locks[j]===1?signal:gold
 }));
 if(!joined)render()
 };
 // Whole-column view. Batch small parts as simplified cylinders at this scale.
 const fullStack=group(0,0,0),batches=[],dummy=new T.Object3D();
 fullStack.visible=false;
 const [fx,fz]=LongCycle.F;
 function batch(radius,height,material,position,open=false){
 const geo=new T.CylinderGeometry(radius,radius,height,open?32:16,1,open);
 const obj=new T.InstancedMesh(geo,material,40);
 obj.frustumCulled=false;fullStack.add(obj);
 batches.push((s)=>{s.rows.forEach((row,i)=>{
 const [x,y,z,a=0,scale=1]=position(row,s);dummy.scale.setScalar(scale);
 dummy.position.set(x,2*i-39+y,z);dummy.rotation.set(0,a,0);dummy.updateMatrix();obj.setMatrixAt(i,dummy.matrix)
 });obj.instanceMatrix.needsUpdate=true})
 }
 const cols=[...centers.slice(0,5),...carryAxes.map(([x,z])=>[x+fx,z+fz])];
 for(const [x,z] of cols){
 cyl(x,0,z,.093,81.6,steel,fullStack,12);
 for(const sign of [-1,1])cyl(x,40.5*sign,z,.19,.25,bronze,fullStack,12)
 }
 for(const y of [-40.25,40.25])for(const [j,k] of [[0,1],[1,2],[2,3],[3,4],[4,0],[4,5],[5,6],[6,8],[8,7],[7,5]])link(fullStack,...cols[j],...cols[k],y,iron,.23,.15)
 centers.forEach(([x,z],j)=>{
 const pos=(r,s)=>[x,[.52,.26+.26*s.engage,.065,-.125,-.52,-.52][j],z,r.angles[j]];
 batch(j===0||j===5?1.21:.61,j===2||j===3?1.06:.14,j===0||j===5?brass:steel,pos);
 if(!j||j===5)batch(1.09,.33,band,(r,s)=>[x,pos(r,s)[1]-.23,z,r.angles[j]],true)
 });
 batch(1.21,.14,brass,r=>[fx,-.52,fz,-r.wheel*Math.PI/5]);
 batch(1.09,.38,band,r=>[fx,-.25,fz,-r.wheel*Math.PI/5],true);
 batch(.4,.19,bronze,(r,s)=>[fx+2.4,-.86+.34*r.sector,fz,s.drive*Math.PI/5]);
 batch(.24,.14,steel,(r,s)=>[fx+2.4-.98*Math.cos((s.drive-.5)*Math.PI/5),-.86+.34*r.sector,fz+.98*Math.sin((s.drive-.5)*Math.PI/5)]);
 batch(.105,1.59,bronze,r=>[fx+1.3,.30+.34*r.raise,fz+.96]);
 batch(.16,.22,signal,(r,s)=>[fx-.26,-.73+.34*s.lift,fz+1.93,0,r.warning&&s.t<16?1:0]);
 batch(.16,.12,gold,(r,s)=>[fx+1.76,-.86+.34*r.sector,fz+.52,0,r.sector]);
 // A brace across the two frames makes the modeled J to F spacing visible.
 const braces=group(0,0,0);braces.visible=false;
 for(let y of [-3.48,3.48])link(braces,...centers[4],fx,fz,y,iron,.21,.12);
 let wide=false;
 this.connected=(s,offset,all)=>{
 if(mode!=='connected')return;
 const change=wide!==all;wide=all;
 fullStack.visible=wide;lab.visible=carryLab.visible=braces.visible=!wide;
 if(wide)batches.forEach(update=>update(s));
 else{
 const rows=s.rows.slice(offset,offset+3);
 this.transfer({...s,stages:rows,offset:0,reverse:false},true);
 this.carry({...s,rows,t:s.t<16?2:5},true)
 }
 if(change)this.home();else render()
 };
 // Figure 8 detail. One active row, with three direct reducing controls.
 const control=group(.95,0,0);control.visible=false;
 const carriage9=group(0,0,0,control),drum=group(0,0,0,carriage9),R=group(-2.4,0,0,control);
 const roundGear=(geo,x,y,z,h,m,parent,phase=0)=>{
 const o=mesh(geo,m,x,y-h/2,z,parent);o.scale.y=h;o.rotation.y=phase;return o
 };
 cyl(0,0,0,.104,6.8,steel,carriage9);
 cyl(0,0,0,1.5,4.72,bronze,drum,120);
 for(const y of [-2.38,2.38]){
 cyl(0,y,0,1.55,.11,brass,drum,96);
 cyl(0,y*1.06,0,.25,.26,steel,drum)
 }
 roundGear(toothProfile(60),0,2.8,0,.16,brass,drum,Math.PI/60);
 cyl(0,2.8,0,1.08,.09,bronze,drum);
 cyl(0,0,0,.099,6.55,steel,R);
 roundGear(small,0,2.8,0,.16,steel,R,0);
 for(let y of [-3.1,3.1]){
 link(control,-3.6,0,-2.4,0,y,iron,.29,.18);
 link(control,-2.4,0,2.95,0,y,iron,.29,.18);
 for(const x of [-3.6,-2.4,2.42])cyl(x,y,0,.19,.26,brass,control);
 box(.16,y,0,.75,.24,.35,bronze,carriage9)
 }
 for(let x of [-3.6,2.42])cyl(x,0,0,.082,6.6,steel,control);
 const motions=[];
 for(let i=0;i<3;i++){
 const y=1.48-1.48*i,n=2**i;
 roundGear(small,0,y,0,.13,brass,R,0);
 cyl(0,y,0,.16,.21,bronze,R);
 const pack=group(-3.6,y,0,control);
 const tooth=toothProfile(20,n);
 roundGear(tooth,0,0,0,.125,steel,pack,Math.PI/20);
 cyl(0,0,0,.16,.18,bronze,pack);
 const rod=group(0,0,0,pack);rod.rotation.y=Math.PI/2-(n/2)*Math.PI/10;
 box(0,0,.26,.105,.09,.42,steel,rod);
 const lever=group(2.42,y,0,control);
 cyl(0,0,0,.155,.23,brass,lever);
 box(0,0,0,.13,.12,1.35,steel,lever);
 box(-.224,0,.61,.55,.12,.135,gold,lever);
 box(.26,0,-.61,.62,.12,.14,bronze,lever);
 const studs=group(0,y,0,drum);studs.rotation.y=-.385;
 const pin=cyl(1.64,0,0,.056,.32,gold,studs,16);pin.rotation.z=Math.PI/2;
 const head=cyl(1.8,0,0,.083,.075,gold,studs,6);head.rotation.z=Math.PI/2;
 const sockets=new T.InstancedMesh(new T.CylinderGeometry(.047,.047,.035,8),iron,60);
 for(let j=0;j<60;j++){
 const a=j*Math.PI/30-.385;
 dummy.position.set(1.507*Math.cos(a),y,-1.507*Math.sin(a));
 dummy.rotation.set(0,a,Math.PI/2,'YXZ');dummy.updateMatrix();sockets.setMatrixAt(j,dummy.matrix)
 }
 drum.add(sockets);motions.push({pack,lever,studs,head})
 }
 this.barrel=b=>{
 carriage9.position.x=.42*b.thrust;drum.rotation.y=b.barrelAngle;
 R.rotation.y=b.reducerAngle;
 motions.forEach(({pack,lever,studs,head},i)=>{
 const s=b.sectors[i];pack.position.y=1.48-1.48*i-.32*(1-s.raised);
 pack.rotation.y=s.turns*Math.PI/10;
 studs.visible=s.selected;head.material=s.lever?signal:gold;lever.rotation.y=.29*s.lever
 });render()
 };

 // Six reconstructed control tracks on the head barrel. Only nine of the
 // 60 angular positions carry logic. The branch drive is outside this cut.
 const headRig=group(-.95,0,0);headRig.visible=false;
 const slider14=group(0,0,0,headRig),rotor14=group(0,0,0,slider14);
 cyl(0,0,0,1.5,4.8,bronze,rotor14,120);
 cyl(0,0,0,.11,6.95,steel,slider14);
 roundGear(toothProfile(60),0,2.8,0,.145,brass,rotor14,Math.PI/60);
 for(const y of [-2.4,2.4]){
 cyl(0,y,0,1.57,.13,brass,rotor14,96);
 cyl(0,y*1.065,0,.25,.24,steel,rotor14);
 }
 for(const y of [-3.12,3.12]){
 box(.67,y,-.16,5.8,.17,.36,iron,headRig);
 box(.18,y,0,.92,.23,.38,bronze,headRig);
 for(const x of [-2.08,2.42,3.36])cyl(x,y,0,.19,.28,brass,headRig);
 }
 for(const x of [-2.08,2.42,3.36])cyl(x,0,0,.094,6.61,steel,headRig);
 const sockets14=new T.InstancedMesh(new T.CylinderGeometry(.039,.039,.025,10),iron,360);
 rotor14.add(sockets14);
 const fingers14=Array.from({length:6},(_,i)=>{
 const y=1.85-.74*i;
 const lever=group(2.42,y,0,headRig);
 cyl(0,0,0,.17,.25,brass,lever);
 box(0,0,0,.145,.14,1.47,steel,lever);
 box(-.24,0,.61,.57,.17,.14,gold,lever);
 box(.28,0,-.61,.65,.14,.14,bronze,lever);
 const slide=group(3.36,y,-.61,headRig);
 box(.24,0,0,1.38,.1,.1,steel,slide);
 cyl(.95,0,0,.135,.19,brass,slide);
 box(3.36,y,-.29,.18,.26,.51,bronze,headRig);
 const pins=[];
 for(let j=0;j<60;j++){
 const a=j*Math.PI/30-.385;
 dummy.position.set(1.506*Math.cos(a),y,-1.506*Math.sin(a));
 dummy.rotation.set(0,a,Math.PI/2,'YXZ');dummy.updateMatrix();sockets14.setMatrixAt(60*i+j,dummy.matrix);
 if(!SeriesDeck.bits[j]?.[i])continue;
 const stud=group(0,y,0,rotor14);stud.rotation.y=a;
 cyl(1.64,0,0,.045,.32,gold,stud,16).rotation.z=Math.PI/2;
 const cap=cyl(1.8,0,0,.071,.073,brass,stud,6);cap.rotation.z=Math.PI/2;
 pins.push({j,cap})
 }
 return {lever,pins,slide}
 });
 this.headBarrel=f=>{
 if(mode!=='headBarrel')this.mode('headBarrel');
 const {index,thrust,press,vertical}=f.controller;
 rotor14.rotation.y=-index*Math.PI/30;slider14.position.x=.42*thrust;
 for(const [i,{lever,pins,slide}] of fingers14.entries()){
 const angle=press*SeriesDeck.bits[vertical][i]*.29;
 lever.rotation.y=angle;slide.position.x=3.36+.61*Math.sin(angle);
 for(const {j,cap} of pins)cap.material=j===vertical&&angle>0?signal:brass
 }
 render()
 };
 const routeRack=group(0,0,0),routeBus=group(0,0,0);
 routeRack.visible=routeBus.visible=false;
 const p10=ShortCycle.pitch;
 const shape10=new T.Shape(),half10=p10/4,trim=.06*Math.tan(Math.PI/9);
 for(const side of [1,-1])for(let j=0;j<62;j++){
 const x=(side===1?j-12:49-j)*p10;
 const points=[[0,.09],[half10-trim,.09],[half10+trim,.21],[3*half10-trim,.21],[3*half10+trim,.09],[p10,.09]];
 for(const [dx,z] of (side===1?points:points.reverse()))shape10[side===1&&j===0&&dx===0?'moveTo':'lineTo'](x+dx,z*side)
 }
 shape10.closePath();
 const railGeo=new T.ExtrudeGeometry(shape10,{depth:.14,bevelEnabled:false});railGeo.rotateX(-Math.PI/2);
 const centerGear=toothProfile(60);
 function buildPath(root,isRack){
 const stations=isRack?[[9*p10,-2.55],[9*p10,-.75],[-9*p10,.75],[-9*p10,2.55]]:ShortCycle.centers.map(x=>[x,0]);
 const last=stations.length-1,drivers=[];
 stations.forEach(([x,z],j)=>{
 const axis=group(x,0,z,root);drivers.push(axis);
 cyl(0,0,0,.086,j===0||j===last?8.3:7.6,steel,axis);
 for(let y of [-3.54,3.54]){
 cyl(x,y,z,.19,.2,bronze,root);cyl(x,y*1.045,z,.11,.13,steel,root,6);
 if(j)link(root,...stations[j-1],x,z,y,iron,.22,.13)
 }
 if(j===0||j===last)for(let k=-1;k<2;k++){
 const finger=group(0,2*k,0,axis);finger.rotation.y=-.06;box(0,0,.436,.077,.10,.86,steel,finger)
 }
 });
 function drum(x,y,z,phase){
 const g=group(x,y,z,root);
 roundGear(big,0,0,0,.14,brass,g,phase);
 cyl(0,-.11,0,.155,.45,steel,g);
 mesh(new T.CylinderGeometry(1.085,1.085,.335,80,1,true),band,0,-.238,0,g);
 cyl(0,-.42,0,1.086,.037,bronze,g);
 for(let angle=0;angle<3;angle++)box(0,-.035,0,.09,.07,1.89,bronze,g).rotation.y=angle*Math.PI/3;
 const tab=group(0,.135,0,g);tab.rotation.y=-Math.PI/5+.055;
 box(0,0,.835,.075,.145,.31,bronze,tab);return g
 }
 const banks=[-2,0,2].map(y=>{
 const rail=isRack?mesh(railGeo,steel,0,y-.07,0,root):null;
 const spare=isRack?drum(stations[0][0],y,stations[0][1],Math.PI/40):null;
 const gears=stations.map(([x,z],j)=>{
 if(j===0||j===last)return drum(x,y,z,isRack||j===last?Math.PI/40:0);
 const g=group(x,y,z,root),central=!isRack&&j===2;
 roundGear(central?centerGear:small,0,0,0,.14,central?brass:bronze,g,isRack||j%2===0?0:Math.PI/20);
 cyl(0,0,0,.165,.28,steel,g);
 if(central)for(let k=0;k<4;k++)box(0,0,0,.115,.1,2.16,bronze,g).rotation.y=k*Math.PI/4;
 return g
 });
 return {rail,gears,spare,y}
 });
 return (s,index,offset)=>{
 const h=isRack?(index===2?-.43:.51):0;
 drivers.forEach((d,j)=>{
 if(j!==0&&j!==last)return;
 const active=j===(s.reverse?last:0);
 d.position.y=h-.15+(active?.285*s.engage:0);d.rotation.y=active?s.shaft:0
 });
 banks.forEach(({rail,gears,spare,y},i)=>{
 const row=s.rows[offset+i];
 if(isRack){
 rail.position.x=row.x+(s.reverse?-36*p10:0);rail.position.y=y+h-.07;
 spare.rotation.y=-row.idle*Math.PI/5;spare.position.y=y+(index===2?.51:-.43)
 }
 gears.forEach((g,j)=>{
 g.rotation.y=isRack?row.rack[s.reverse?last-j:j]:row.angles[j];
 const selector=j===1||j===last-1;
 g.position.y=y+h+(selector?.275*(1-s.engage):0)
 })
 })
 }
 }
 const updateRack=buildPath(routeRack,true),updateBus=buildPath(routeBus,false);
 this.journey=(frame,offset)=>{
 if(mode!==frame.mode)this.mode(frame.mode);
 if(mode==='connected'){this.connected(frame.s,offset,false);return}
 (mode==='rack'?updateRack:updateBus)(frame.s,frame.index,offset);render()
 };
 /* ASSEMBLY */
 let mode=null,target=new T.Vector3(0,0,.45),focus=1;
 this.mode=m=>{if(m!=='plate'){this.endWindow();$('look24').hidden=true}mode=m;reader22.visible=m==="reader22";selector19.visible=m==='selector';register18.visible=m==='register18';fixture.visible=m==='tableTrain';headRig.visible=m==='headBarrel';assembly.visible=m==='plate';marks25.hidden=true;routeRack.visible=m==='rack';routeBus.visible=m==='bus';control.visible=m==='barrel';wide=false;fullStack.visible=false;braces.visible=m==='connected';
 if(m==='connected')carryLab.position.set(fx,-.52,fz);else carryLab.position.set(-1,0,0);
 lab.visible=m==='transfer'||m==='connected';carryLab.visible=m==='carry'||m==='connected';body.visible=!reader22.visible&&!selector19.visible&&!register18.visible&&!fixture.visible&&!headRig.visible&&!assembly.visible&&!routeBus.visible&&!routeRack.visible&&!control.visible&&m!=='detail'&&!lab.visible&&!carryLab.visible;detail.visible=m==='detail';
 target.set(m==='store'?3:m==='mill'?-3.93:0,0,m==='whole'?.45:0);focus=m==='whole'||m==='top'?2.22:m==='carry'?1.04:m==='transfer'?1.12:m==='detail'?1:1.22;this.home()};
 let old=0;
 this.sync=(memory,values,printed,n,frame={})=>{
 const {kind,active=[],turns,selected,warnings}=frame;
 markers.forEach((m,i)=>{m.visible=active.includes(i)});
 flags.forEach((f,i)=>f.visible=!!(selected?.[i]||warnings?.[i]));
 const transport=kind==='read'||kind==='write';
 const pulse=kind==='transfer'||kind==='carry';
 const origins=drive.map(g=>g.rotation.y);
 const oldAngle=stack[12].map(([a])=>a.rotation.y);
 const delta=oldAngle.map((t,i)=>turns?(t+turns[0][i]*Math.PI/5)*.4/1.82:0);
 const startFeed=feed.map(g=>g.position.y);
 const oldRoll=roller.rotation.x;
 
 let nums=[...memory,...values];let start=performance.now(),changes=[];
 stack.forEach((rings,j)=>{let num=String(Math.abs(nums[j]||0)).padStart(6,'0');rings.forEach(([a,b],i)=>{let t=-(turns?.[j-12]?.[i]??Number(num[5-i]))*Math.PI/5;changes.push([a,b,a.rotation.y,t])})});
 ink.fillStyle='#f6e6c5';ink.fillRect(0,0,512,320);ink.fillStyle='#241914';ink.font='bold 52px monospace';ink.textAlign='right';printed.slice(-4).forEach((v,i)=>ink.fillText(v,472,68+i*72));printTex.needsUpdate=true;
 cancelAnimationFrame(old);function move(t){let k=Math.min(1,(t-start)/185);
 for(let [a,b,u,v] of changes)a.rotation.y=b.rotation.y=u+(v-u)*k;
 drive.forEach((g,i)=>{g.rotation.y=origins[i]+(i<6?(pulse?delta[i]*k:0):transport?(i<12?1:-1)*Math.sin(Math.PI*k)*.7:0)});
 roller.rotation.x=oldRoll+(kind==='print'?k*.6:0);
 rack.position.x=transport?.16*Math.sin(Math.PI*k):0;feed.forEach((g,j)=>g.position.y=startFeed[j]*(1-k)-.64*k+(kind==='card'||kind==='fast'?.28*Math.sin(Math.PI*k):0));
 render();if(k<1)old=requestAnimationFrame(move)}old=requestAnimationFrame(move)
 };
 let yaw=-.14,pitch=.235,zoom=1,panX=0,panY=0,frame,prev;
 this.lighting=(level,draw=true)=>{
 for(const mat of [brass,bronze,steel,iron,gold,band,headBand28,highlight25,focusMaterial])mat.envMapIntensity=level;
 key.intensity=1.8*Math.sqrt(level/.38);if(draw)render()
 };
 this.lighting(.38,false);
 const render=()=>{if(!mode)return;camera.position.set(15*Math.sin(yaw)*Math.cos(pitch),15*Math.sin(pitch),15*Math.cos(yaw)*Math.cos(pitch));if(wide)camera.position.multiplyScalar(4);camera.position.add(target);camera.lookAt(target);camera.zoom=zoom/(mode==='whole'||mode==='top'?Math.max(1.25,2.23/Math.max(1,canvas.clientWidth/canvas.clientHeight)):focus);camera.far=150;
 const w=canvas.clientWidth||1,h=canvas.clientHeight||1;
 camera.setViewOffset(w,h,-panX,-panY,w,h);
 $('zoomText').textContent=Math.round(zoom*100)+'%';crop29();renderer.render(scene,camera);updateLabels()};
 this.home=()=>{
 panX=panY=0;
 if(mode==='reader22'){
 const a=canvas.clientWidth/(canvas.clientHeight||1);
 target.set(channel22?readers22[channel22-1].base.position.x:0,0,.63);
 yaw=channel22?.51:.16;pitch=channel22?.49:.38;
 focus=Math.max(channel22?2.12:2.65,(channel22===1?2.59:channel22===2?3.47:5.45)/a)/Math.max(4.25,3.92/a);
 zoom=1;render();return
 }
 if(mode==='selector'){
 const a=canvas.clientWidth/(canvas.clientHeight||1);
 const x=group19<0?0:v19[group19].a[0]*u19;
 target.set(x,spread19*.53,-spread19*.44);
 yaw=cam19==='angle'?.36:0;pitch=cam19==='plan'?1.57079:cam19==='angle'?.46:0;
 const height=cam19==='plan'?3.45:cam19==='front'?3.23:4.25;
 focus=Math.max(height+.85*spread19,(group19<0?5.96:2.15)/a)/Math.max(4.25,3.92/a);zoom=1;render();return
 }
 if(mode==='register18'){
 const a=canvas.clientWidth/(canvas.clientHeight||1);
 const x=focus18<0?0:(QuotientPlate.shafts[focus18][0]-mid18)*u18+(focus18-3)*expand18*.49;
 target.set(x,0,0);
 yaw=front18?0:-.18;pitch=front18?0:.42;
 focus=(focus18>=0?Math.max(1.77,2.15/a):Math.max(2.45,(6.6+1.6*expand18)/a))/Math.max(4.25,3.92/a);zoom=1;render();return
 }
 if(mode==='tableTrain'){
 const angle=trains17[table17].fit.angle;
 const a=canvas.clientWidth/(canvas.clientHeight||1);
 target.set(0,0,0);
 if(close17)target.set(2.915*Math.cos(angle),0,-2.915*Math.sin(angle));
 yaw=close17?angle:0;pitch=top17?1.57079:close17?.76:1.02;
 focus=(close17?Math.max(1.18,1.68/a):Math.max(4.2,4.2/a))/Math.max(4.25,3.92/a);zoom=1;render();return
 }
 if(mode==='plate'){
 const a=canvas.clientWidth/(canvas.clientHeight||1);
 if(window24){
 const s=stations20.find(s=>s.key===window24.key);
 target.set((s.x-575)*unit,((window24.slot?-3.8:3.8)-.95-(held24[0].mode==='signed'?13:0))*unit,(s.wheelZ-350)*unit);
 yaw=0;pitch=0;focus=Math.max(.46,.91/a)/Math.max(4.25,3.92/a);zoom=1;render();return
 }
 if(cut25==='head'){
 target.set(-4.2,0,.32);yaw=.08;pitch=1.25;
 focus=Math.max(1.32,1.63/a)/Math.max(4.25,3.92/a);zoom=1;render();return
 }
 if(cut25!==null){
 const {centers,angle}=TableTrain.fit(cut25);
 const [x,z]=centers[1];
 target.set((x-575)*unit,.045,(z-350)*unit);
 yaw=Math.PI/2+angle;pitch=1.15;
 focus=Math.max(.99,1.27/a)/Math.max(4.25,3.92/a);
 zoom=1;render();return
 }
 if(crop20){
 if(crop20===4){
 target.set(1.84,0,.1);yaw=0;pitch=is25Top?1.57079:1.28;
 focus=Math.max(1.82,1.95/a)/Math.max(4.25,3.92/a);zoom=1;render();return
 }
 if(crop20===3){
 target.set(2.83,0,.1);yaw=0;pitch=is25Top?1.57079:1.21;
 focus=Math.max(1.75,1.5/a)/Math.max(4.25,3.92/a);zoom=1;render();return
 }
 const far=crop20===1;
 target.set(far?5.54:3.5,0,far?.09:.67);yaw=is25Top?0:.045;
 pitch=is25Top?1.57079:planCount===40?.47:1.06;
 focus=Math.max(planCount===40&&!is25Top?6.55:far?2.15:1.15,(far?4.48:1.55)/a)/Math.max(4.25,3.92/a);
 zoom=1;render();return
 }
 const ext=planCount===40&&!is25Top?8.3:5.25;
 focus=Math.max(ext,9.95/a)/Math.max(4.25,3.92/a);
 target.set(0,0,0);yaw=is25Top?0:.125;pitch=is25Top?1.57079:planCount===40?.58:.92;zoom=1;render();return
 }

 if(mode==='rack'||mode==='bus'){
 const a=canvas.clientWidth/(canvas.clientHeight||1),rackMode=mode==='rack';
 target.set(rackMode?0:.6,0,0);focus=Math.max(rackMode?5.65:4.65,(rackMode?9.65:6.9)/a)/Math.max(4.25,3.92/a);
 yaw=rackMode?.12:.095;pitch=rackMode?.51:.29;zoom=1;render();return}
 if(mode==='headBarrel'){target.set(-.05,0,0);focus=1.02;yaw=.39;pitch=.26;zoom=1;render();return}
 if(mode==='barrel'){target.set(.27,0,0);focus=1.14;yaw=-.21;pitch=.4;zoom=1;render();return}
 if(mode==='connected'){
 target.set(1.95,wide?0:-.22,.36);
 const aspect=canvas.clientWidth/(canvas.clientHeight||1);
 focus=(wide?42.6:Math.max(4.85,4.78/aspect))/Math.max(4.25,3.92/aspect);
 yaw=.027;pitch=wide?.05:.21;zoom=1;render();return
 }
 yaw=mode==='top'?0:mode==='carry'?.027:mode==='transfer'?.68:mode==='detail'?-.14:.31;pitch=mode==='top'?1.569:mode==='carry'?.23:mode==='transfer'?.31:mode==='detail'?.235:.48;zoom=1;render()};
 canvas.addEventListener?.('webglcontextrestored',()=>{tex.needsUpdate=true;studioMap.needsUpdate=true;fallback.intensity=.55;requestAnimationFrame(render)});
 new ResizeObserver(()=>{let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);let a=w/h,k=Math.max(4.25,3.92/a);Object.assign(camera,{left:-a*k,right:a*k,top:k,bottom:-k});render()}).observe(canvas);
 // Merge bursts of trackpad, wheel and pointer events into one redraw.
 let pending29=false;
 function drag29(){
 if(pending29)return;
 pending29=true;
 requestAnimationFrame(()=>{pending29=false;render()})
 }
 engineNavigation(canvas,{
 home:()=>this.home(),zoom:()=>zoom,
 move:(dx,dy,r,z)=>{panX=panX*r+dx;panY=panY*r+dy;zoom=z;drag29()},
 orbit:(dx,dy)=>{yaw-=dx*.009;pitch=Math.max(-1.57079,Math.min(1.57079,pitch+dy*.008));drag29()}
 });
 this.setState=(s,instant)=>{
 cancelAnimationFrame(frame);const start=performance.now(),angle=Math.PI/5;
 const dest=rows.map((r,i)=>[-s.bTurns[i]*angle,-s.aTurns[i]*angle,
 (s.phase==='restore'||s.phase==='done'?0:s.bTurns[i])*angle*2.5,
 ['ready','transfer'].includes(s.phase)?0:.24,
 s.warning[i]&&s.phase!=='done'?-.78:0,s.incoming[i]&&['anticipate','carry'].includes(s.phase)?.145:0]);
 let from=instant||!prev?dest:prev;
 const animate=now=>{let u=instant?1:Math.min(1,(now-start)/190);u=u*u*(3-2*u);
 prev=dest.map((d,i)=>d.map((v,j)=>from[i][j]+u*(v-from[i][j])));
 rows.forEach(({wheels,gears,wire,bridge,lever},i)=>{
 let [b,a,p,l,w,c]=prev[i];wheels[0].rotation.y=b;wheels[1].rotation.y=a;
 gears[0].rotation.y=p+Math.PI/12;gears[1].rotation.y=-p;
 gears[1].position.y=i-2.5+l;lever.rotation.y=w;wire.position.y=i-2.5+c;
 bridge.visible=i<5&&s.propagate[i]&&['anticipate','carry'].includes(s.phase)
 });render();if(u<1)frame=requestAnimationFrame(animate)};animate(start)
 }
 }
}
