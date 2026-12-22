import {PlateVisibility as V} from './visibility.mjs'
import T from '../dist/three.min.js'
import assert from 'node:assert/strict'
const g=new T.BoxGeometry(2,1,3),b=new T.InstancedMesh(g,new T.MeshBasicMaterial(),500);
let seed=271;
const random=()=>((seed=seed*16807%2147483647)/2147483647);
const local=new T.Object3D(),cam=new T.OrthographicCamera(-5,5,4,-4,.1,200),p=new T.Matrix4();
for(let i=0;i<b.count;i++){
 local.position.set(random()*16-8,random()*10-5,random()*12-6);
 local.rotation.set(random(),random(),random());local.scale.set(random(),random(),random());
 local.updateMatrix();b.setMatrixAt(i,local.matrix)
}
V.capture(b);
const array=b.master29;
let shown=0;
for(let i=0;i<60;i++){
 cam.position.set(20*Math.cos(i),12,20*Math.sin(i));cam.lookAt(0,0,0);
 cam.zoom=1+i/10;cam.setViewOffset(800,600,(random()-.5)*800,(random()-.5)*600,800,600);cam.updateMatrixWorld();
 p.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 V.project(b,p.elements);
 const expected=[];
 for(let j=0;j<500;j++){
 const transform=new T.Matrix4().multiplyMatrices(p,new T.Matrix4().fromArray(array,j*16));
 const box=g.boundingBox.clone().applyMatrix4(transform);
 if(box.max.x< -1.001||box.min.x>1.001||box.max.y< -1.001||box.min.y>1.001)continue;
 expected.push(...array.slice(j*16,j*16+16))
 }
 assert.equal(b.count*16,expected.length);
 assert.deepEqual([...b.instanceMatrix.array.slice(0,expected.length)],expected);
 shown+=b.count
}
cam.clearViewOffset();cam.zoom=.1;cam.updateProjectionMatrix();
V.project(b,p.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements);
assert.equal(b.count,500);assert.deepEqual(b.instanceMatrix.array,array);
console.log('30,000 projected boxes verified, '+shown+' visible, then full recovery')
