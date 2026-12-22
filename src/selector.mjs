// BAB/A/050, Science Museum. Plan coordinates in the fit-height 1363×936
// view. Rotate the portrait of the mechanism 90 degrees counterclockwise.
// Each row lists the larger wheel, rear wheel, pivot, link pin and fork end.
// The fourth pivot and fork are particularly uncertain.
export class Selector50{
 static trace=[
 [[457,245],[582,262],[370,277],[429,290],[274,265]],
 [[446,397],[574,395],[365,441],[426,446],[267,440]],
 [[456,550],[582,533],[379,603],[441,601],[283,614]],
 [[495,741],[617,709],[425,804],[486,793],[332,829]]
 ];
 static at(i,deg=0){
 const [a,b,p,l,f]=this.trace[i].map(([x,y])=>[y-500,450-x]);
 const rad=deg*Math.PI/180;
 const rotate=([x,z])=>[p[0]+(x-p[0])*Math.cos(rad)+(z-p[1])*Math.sin(rad),p[1]-(x-p[0])*Math.sin(rad)+(z-p[1])*Math.cos(rad)];
 const tip=rotate(l),end=rotate(f);
 const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v);
 return {a,b,p,l,f,tip,end,rad,arm:distance(p,l),fork:distance(p,f),travel:distance(tip,l),gap:distance(a,b)}
 }
}
