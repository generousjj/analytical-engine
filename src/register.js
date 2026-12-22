const register18=group(0,0,0);register18.visible=false;
const u18=.0115,mid18=686;
const root18=QuotientPlate.shafts.map(([x,y0,y1,r])=>{
 const g=group((x-mid18)*u18,0,0,register18);
 cyl(0,(256-(y0+y1)/2)*u18,0,r*u18,(y1-y0)*u18,steel,g,64);
 return g
});
const surfaces18=[[],[]];
for(const [axis,material,points] of QuotientPlate.profiles){
 const parent=root18[axis],mat={iron,brass,steel,bronze}[material];
 const outline=points.concat([points[0]]).map(([r,y])=>new T.Vector2(r*u18,(256-y)*u18));
 // Keep surface normals facing away from the solid.
 const ccw=T.ShapeUtils.area(outline)>0;
 if(!ccw)outline.reverse();
 for(const half of [0,1]){
 const obj=group(0,0,0,parent);
 const geo=new T.LatheGeometry(outline,96,half?Math.PI/2:0,half?Math.PI:2*Math.PI);
 mesh(geo,mat,0,0,0,obj);
 if(half){
 const shape=new T.Shape(outline);
 const cut=new T.ShapeGeometry(shape);
 mesh(cut,mat,0,0,0,obj);
 mesh(cut,mat,0,0,0,obj).scale.x=-1;
 const edge=new T.LineBasicMaterial({color:0x5f442b});
 for(const side of [1,-1]){
 const line=new T.Line(new T.BufferGeometry().setFromPoints(outline.map(p=>new T.Vector3(side*p.x,p.y,.001))),edge);obj.add(line)
 }
 }
 surfaces18[half].push(obj)
 }
}
const rails18=group(0,0,0,register18);
for(const y of [218,230,294,305])box(-.49,(256-y)*u18,-.44,11.7,.012,.012,bronze,rails18);
const pointer18=group(0,0,0,register18);
cyl(0,1.4,0,.068,.245,gold,pointer18);
mesh(new T.ConeGeometry(.11,.17,24),signal,0,1.215,0,pointer18).rotation.z=Math.PI;
let front18=true,expand18=0,focus18=-1;
this.register18=(half,front,expand,index)=>{
 const change=expand18!==expand||mode!=='register18'||front18!==front||focus18!==index;
 front18=front;focus18=index;expand18=expand;
 if(mode!=='register18')this.mode('register18');
 for(const i of [0,1])for(const o of surfaces18[i])o.visible=i===Number(half);
 root18.forEach((obj,i)=>{
 obj.position.x=(QuotientPlate.shafts[i][0]-mid18)*u18+(i-3)*expand*.49;
 obj.position.z=0
 });
 rails18.visible=expand===0;
 pointer18.visible=index>=0;
 if(index>=0)pointer18.position.x=root18[index].position.x;
 if(change)this.home();else render()
};
