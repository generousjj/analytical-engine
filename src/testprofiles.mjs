// Intersect sampled 2D tooth contours used by the actual Three extrusions.
// Coordinates are rotated into the X, -Z plane, with nominal pitch tangency
// at X=0 and individual gear centers on the X axis.
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import T from '../dist/three.min.js'
import {TableTrain} from './contact.mjs'
import {StoreRack as R} from './rack.mjs'
const src=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const code=src('assembly.js').split('const trainScale=')[1].split('const fitted25=')[0];
const context=vm.createContext({T,TableTrain,StoreRack:R})
const {trainScale,contactGeo,profile20,rail20,profile17}=vm.runInContext('const trainScale='+code+src('rack.js')+';({trainScale,contactGeo,profile20,rail20,profile17})',context)
function contour(geo,scale=1){
 return geo.parameters.shapes.getPoints().map(p=>[p.x/scale,p.y/scale])
}
const store=Object.fromEntries([20,28,30,36].map(n=>[n,contour(profile20(n))]));
const mill=Object.fromEntries(TableTrain.teeth.map((n,i)=>[n,contour(contactGeo[i],trainScale)]));
for(const n of [17,19,26,27,34,35,37,44,48,60])mill[n]=contour(profile17(1,n),trainScale);
const rack=contour(rail20);
function edges(path,x,y,t,m){
 const C=Math.cos(t),S=Math.sin(t),out=[];
 let a,b;
 for(const [u,v] of path){
 const c=x+C*u-S*v,d=y+S*u+C*v;
 if(Math.min(a,c)<1.01*m&&Math.max(a,c)>-1.01*m)out.push([a,b,c,d]);
 a=c;b=d
 }
 return out
}
function cross(ax,ay,bx,by,cx,cy){return (bx-ax)*(cy-ay)-(by-ay)*(cx-ax)}
function count(A,B){
 let hits=0;
 for(const [a,b,c,d] of A)for(const [e,f,g,h] of B){
 if(Math.min(b,d)>Math.max(f,h)||Math.max(b,d)<Math.min(f,h))continue;
 if(cross(a,b,c,d,e,f)*cross(a,b,c,d,g,h)<-1e-12&&cross(e,f,g,h,a,b)*cross(e,f,g,h,c,d)<-1e-12)hits++
 }
 return hits
}
let total=0,passes=0;
for(const [profiles,m,pairs] of [[store,R.module,[[20,20],[20,30],[28,30],[36,30],[20,0],[28,0],[36,0]]],[mill,TableTrain.module,[[180,22],[22,30],[180,48],[48,26],[26,17],[17,30],[180,27],[27,17],[17,17],[180,34],[34,60],[180,35],[35,19],[19,60],[180,37],[37,60],[180,44],[44,17],[17,60]]]]){
 for(const [n,k] of pairs){
 let hits=0;
 for(let i=0;i<120;i++){
 const theta=i/120*2*Math.PI;
 const A=edges(profiles[n],-n*m/2,0,theta/n,m);
 const B=k?edges(profiles[k],k*m/2,0,Math.PI+(Math.PI-theta)/k,m):edges(rack,R.half,theta*m/2,Math.PI/2,m);
 assert(A.length&&B.length);hits+=count(A,B);passes++
 }
 if(hits)console.log(n,k,hits);
 total+=hits
 }
}
assert.equal(total,0)
console.log(passes+' sampled tooth pairs without crossing edges on the active profiles')
