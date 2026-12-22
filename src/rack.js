 // A moving window onto the two-sided rack. Teeth translate by their
 // periodic phase, while the bronze witness moves by the whole stroke.
 const rackShape20=new T.Shape();
 const rackPitch20=StoreRack.pitch,rackHalf20=StoreRack.half;
 const m20=StoreRack.module;
 for(const side of [1,-1])for(let i=0;i<127;i++){
 const x=(side===1?i-28:98-i)*rackPitch20;
 const taper=m20*Math.tan(Math.PI/9),q=rackPitch20/4;
 const profile=[[0,-1.25*m20],[q-1.25*taper,-1.25*m20],[q+taper,m20],[3*q-taper,m20],[3*q+1.25*taper,-1.25*m20],[4*q,-1.25*m20]];
 for(const [dx,z] of (side===1?profile:profile.reverse()))rackShape20[side===1&&i===0&&dx===0?'moveTo':'lineTo'](x+dx,side*(rackHalf20+z))
 }
 rackShape20.closePath();
 const rail20=new T.ExtrudeGeometry(rackShape20,{depth:1,bevelEnabled:false});
 rail20.translate(0,0,-.5);rail20.rotateX(-Math.PI/2);
 function profile20(n){
 const r=n*m20/2,root=r-1.25*m20,tip=r+m20,base=r*Math.cos(Math.PI/9);
 const inv=x=>{const a=Math.acos(base/x);return Math.tan(a)-a};
 const half=x=>Math.PI/(2*n)+inv(r)-inv(x)-.001;
 const s=new T.Shape();
 for(let i=0;i<n;i++){
 const theta=i*2*Math.PI/n;
 const pt=(r,a)=>s.lineTo(r*Math.cos(theta+a),r*Math.sin(theta+a));
 if(!i)s.moveTo(root*Math.cos(-Math.PI/n),root*Math.sin(-Math.PI/n));else pt(root,-Math.PI/n);
 pt(root,-half(base));
 for(let j=0;j<=3;j++){const x=base+(tip-base)*j/3;pt(x,-half(x))}
 pt(tip,0);
 for(let j=3;j>=0;j--){const x=base+(tip-base)*j/3;pt(x,half(x))}
 pt(root,half(base))
 }
 s.closePath();
 const hole=new T.Path();hole.absarc(0,0,r*(n===30?.68:.3),0,Math.PI*2,true);s.holes.push(hole);
 const geo=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});geo.translate(0,0,-.5);geo.rotateX(-Math.PI/2);return geo
 }
 const wheel20=profile20(30),pin20=profile20(28);
 const stations20=StoreRack.stations;
