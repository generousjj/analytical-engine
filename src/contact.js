// A separate single-plane contact rig. Fitting never edits Plan25.main.
const fixture=group(0,0,0);fixture.visible=false;
function ring17(parent,r,y,m,thickness=.005){
 const o=mesh(new T.TorusGeometry(r,thickness,6,144),m,0,y,0,parent);
 o.rotation.x=-Math.PI/2;return o
}
const central17=group(0,0,0,fixture);
mesh(contactGeo[0],brass,0,0,0,central17);
cyl(0,0,0,.112,1.45,steel,fixture);cyl(0,.04,0,.317,.26,bronze,central17);
cyl(0,.19,0,.193,.092,brass,central17);cyl(0,.76,0,.147,.09,bronze,fixture,6);
ring17(central17,centers17[0]-.105,.102,gold,.009);
for(let i=0;i<8;i++){
 const arm=group(0,0,0,central17);arm.rotation.y=i*Math.PI/4;
 box(1.29,.038,0,2.105,.069,.102,bronze,arm);
 for(const x of [.24,2.313])cyl(x,.126,0,.032,.052,steel,arm,6)
}
const trains17=Array.from({length:9},(_,i)=>{
 const fit=TableTrain.fit(i);
 const [[cx,cz],[px,pz],[tx,tz]]=fit.centers;
 const wheel=(x,z)=>group((x-cx)*trainScale,0,(z-cz)*trainScale,fixture);
 const pin=wheel(px,pz),table=wheel(tx,tz),frame=wheel(tx,tz);
 const pinGear=mesh(contactGeo[1],steel,0,0,0,pin);
 const brassGear=mesh(contactGeo[2],brass,0,0,0,table);
 cyl(0,.04,0,.11,.19,bronze,pin);cyl(0,.05,0,.098,.18,brass,table);
 for(let j=0;j<3;j++){
 const bar=box(0,.048,0,.66,.078,.048,bronze,table);bar.rotation.y=j*Math.PI/3
 }
 const engraved=mesh(new T.CylinderGeometry(.358,.358,.19,80,1,true),band,0,-.122,0,table);
 engraved.rotation.y=-TableTrain.angles(i,0)[2];
 for(const y of [-.23,-.015])cyl(0,y,0,.369,.026,bronze,table);
 for(const [x,z] of [[px,pz],[tx,tz]]){
 const shaft=wheel(x,z);
 cyl(0,-.05,0,.052,1.14,steel,shaft);cyl(0,-.432,0,.123,.09,bronze,shaft);
 cyl(0,.536,0,.082,.073,brass,shaft,6)
 }
 frame.rotation.y=fit.angle;
 box(-.33,-.48,0,1.095,.095,.165,iron,frame);
 const mark=ring17(frame,.465,.21,signal,.013);
 const guides=[ring17(pin,centers17[1],.13,signal),ring17(table,centers17[2],.13,signal)];
 return {fit,table,pin,mark,guides,pinGear,brassGear}
});
const guide17=ring17(central17,centers17[0],.13,signal);
let table17=0,close17=true,top17=false;
this.contact17=(index,turn,guides,close,top,lift=0,initial=0,figure=turn)=>{
 const update=table17!==index||close17!==close||top17!==top||mode!=='tableTrain';
 table17=index;close17=close;top17=top;
 if(mode!=='tableTrain')this.mode('tableTrain');
 const angles=TableTrain.angles(index,turn);
 central17.rotation.y=angles[0]-TableTrain.angles(index,initial)[0];guide17.visible=guides;
 trains17.forEach(({pin,table,mark,guides:circles,brassGear},i)=>{
 const active=i===index,phases=active?angles:TableTrain.angles(i,0);
 pin.position.y=active?.252*lift:.252;pin.rotation.y=phases[1];table.rotation.y=active?TableTrain.angles(i,figure)[2]:phases[2];
 mark.visible=active&&!guides;brassGear.material=active?focusMaterial:brass;
 for(const ring of circles)ring.visible=guides&&active
 });
 if(update)this.home();else render()
};
