const selector19=group(0,0,0);selector19.visible=false;
const u19=.015;
selector19.scale.setScalar(u19);
const v19=Selector50.trace.map((_,i)=>Selector50.at(i));
const groups19=[],moving19=[],guides19=[];
function bearing19(x,z,r,y,h,m,parent,n=48){
 return cyl(x,y,z,r,h,m,parent,n)
}
const copper19=metal(0xb96335,.38);
function wheel19(x,z,r,y,parent,material){
 const g=group(x,y,z,parent);
 const rim=new T.LatheGeometry([[r-8,-6],[r,-6],[r,6],[r-8,6],[r-8,-6]].map(([x,y])=>new T.Vector2(x,y)),96);
 mesh(rim,material,0,0,0,g);
 for(const y of [-6,6])ring17(g,r-3,y,bronze,1.4);
 for(let j=0;j<4;j++){
 const arm=group(0,0,0,g);arm.rotation.y=j*Math.PI/2;
 box(r*.52,0,0,r*.81,6,8,bronze,arm);
 cyl(r-4,7,0,2.25,2.4,steel,arm,6)
 }
 cyl(0,0,0,22,18,material,g);cyl(0,0,0,14,24,bronze,g);
 return g
}
for(const [i,{a,b,p,l,f}] of v19.entries()){
 const g=group(0,0,0,selector19);groups19.push(g);
 const head=group(0,0,0,g),arms=group(0,0,0,g),rear=group(0,0,0,g),base=group(0,0,0,g);
 const rails=group(0,0,0,g);guides19.push(rails);
 for(const [point,r] of [[a,12],[b,9],[p,8],[f,4]]){
 bearing19(...point,r,0,380,steel,g);bearing19(...point,r*1.5,-179,14,brass,g);
 bearing19(...point,r*1.45,188,8,bronze,g,6);
 }
 link(rails,...a,...b,-166,iron,22,12);link(rails,...a,...p,-166,iron,22,12);link(rails,...p,...f,-166,iron,18,12);
 for(const y of [-82,53]){
 wheel19(...a,65,y,base,brass);wheel19(...b,58,y,rear,steel);
 bearing19(...a,29,y+16,9,bronze,base);
 bearing19(...a,25,y+25,8,brass,base);
 bearing19(...a,18,y-18,13,iron,base);
 bearing19(...p,14,y,17,bronze,arms);
 }
 const lever=group(p[0],0,p[1],arms);
 const pin=[l[0]-p[0],l[1]-p[1]],fork=[f[0]-p[0],f[1]-p[1]];
 for(const y of [-62,73]){
 link(lever,0,0,...pin,y,copper19,10,7);
 link(lever,0,0,fork[0]*.62,fork[1]*.62,y,steel,10,7);
 for(const s of [-1,1])link(lever,fork[0]*.62,fork[1]*.62,fork[0]+s*10,fork[1],y,steel,5,7);
 bearing19(0,0,16,y,11,brass,lever);
 bearing19(...pin,9,y,14,brass,lever);
 }
 bearing19(...pin,5,10,184,steel,lever);
 bearing19(...pin,8,107,8,copper19,lever,6);
 for(const y of [113,145]){
 bearing19(...a,31,y,10,brass,head);
 bearing19(...a,24,y+7,5,bronze,head)
 }
 bearing19(...a,19,129,34,steel,head);
 bearing19(...p,11,130,44,bronze,head);
 const outline=ring17(g,69,198,signal,1.5);outline.position.x=a[0];outline.position.z=a[1];
 moving19.push({lever,arms,head,rear,base,outline})
}
for(let i=1;i<4;i++){
 for(const key of ['a','p'])link(selector19,...v19[i-1][key],...v19[i][key],-165,iron,19,10)
}
let group19=-1,cam19='angle',spread19=0;
this.selector19=(i,cam,spread,degrees,rails)=>{
 const change=group19!==i||cam19!==cam||spread19!==spread||mode!=='selector';
 group19=i;cam19=cam;spread19=spread;
 if(mode!=='selector')this.mode('selector');
 for(const [j,part] of moving19.entries()){
 const selected=i===j;
 part.lever.rotation.y=selected?Selector50.at(j,degrees).rad:0;
 part.outline.visible=selected;
 part.head.position.y=spread*98;
 part.arms.position.y=spread*39;
 part.rear.position.z=-spread*81;
 part.base.position.y=-spread*32;
 guides19[j].visible=rails
 }
 for(const item of selector19.children)if(item.isMesh)item.visible=rails;
 if(change)this.home();else render()
};
