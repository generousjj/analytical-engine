// The plate batches use local instance transforms and an orthographic camera.
// Retain an untouched matrix list so a pan back into view never loses a part.
export class PlateVisibility{
 static capture(b){
 if(!b.master29){
 b.master29=new Float32Array(b.instanceMatrix.array.length);
 if(!b.geometry.boundingBox)b.geometry.computeBoundingBox();
 const {min,max}=b.geometry.boundingBox;
 b.extents29=['x','y','z'].map(k=>Math.max(Math.abs(min[k]),Math.abs(max[k])))
 }
 b.total29=b.count;
 b.master29.set(b.instanceMatrix.array.subarray(0,b.count*16));
 b.compact29=false;b.instanceMatrix.needsUpdate=true
 }
 static project(b,p){
 const src=b.master29,n=b.total29,dst=b.instanceMatrix.array;
 if(!n)return;
 const [x,y,z]=b.extents29;
 let written=0;
 for(let i=0;i<n*16;i+=16){
 const px=p[0]*src[i+12]+p[4]*src[i+13]+p[8]*src[i+14]+p[12];
 const py=p[1]*src[i+12]+p[5]*src[i+13]+p[9]*src[i+14]+p[13];
 if(Math.abs(px)>1.001||Math.abs(py)>1.001){
 let skip=false;
 for(let j=0;j<2;j++){
 const half=x*Math.abs(p[j]*src[i]+p[j+4]*src[i+1]+p[j+8]*src[i+2])+
 y*Math.abs(p[j]*src[i+4]+p[j+4]*src[i+5]+p[j+8]*src[i+6])+
 z*Math.abs(p[j]*src[i+8]+p[j+4]*src[i+9]+p[j+8]*src[i+10]);
 if(Math.abs(j?py:px)>1.001+half){skip=true;break}
 }
 if(skip)continue
 }
 if(b.compact29||i!==written)for(let k=0;k<16;k++)dst[written+k]=src[i+k];
 written+=16
 }
 b.count=written/16;
 if(b.compact29||b.count!==n)b.instanceMatrix.needsUpdate=true;
 b.compact29=b.count!==n
 }
}
