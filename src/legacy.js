/* Lightweight offline 3D mesh projection. All wheel orientations come from engine states. */
class LegacyView {
  constructor(canvas) {
    this.canvas=canvas;this.ctx=canvas.getContext('2d');this.yaw=0.13;this.pitch=0.16;this.zoom=1;
    this.faces=[];this.texts=[];this.snap=null;this.a=[];this.b=[];this.last=0;this.focus=0;
    this.dpr=1;this.drag=null;this.frame=0;
    new ResizeObserver(()=>this.resize()).observe(canvas);
    this.panX=0;this.panY=0;
    engineNavigation(canvas,{home:()=>this.home(),zoom:()=>this.zoom,
      move:(x,y,r,z)=>{this.panX=this.panX*r+x;this.panY=this.panY*r+y;this.zoom=z;this.render()},
      orbit:(dx,dy)=>{this.yaw+=dx*.007;this.pitch=Math.min(.8,Math.max(-.4,this.pitch+dy*.005));this.render()}
    });
    this.resize();
  }
  resize(){const rect=this.canvas.getBoundingClientRect();this.w=rect.width;this.h=rect.height;this.dpr=Math.min(2,devicePixelRatio||1);this.canvas.width=Math.round(this.w*this.dpr);this.canvas.height=Math.round(this.h*this.dpr);this.render()}
  home(){this.panX=this.panY=0;this.yaw=.13;this.pitch=.16;this.zoom=1;this.render()}
  setState(s,instant=false){
    this.snap=s;
    if(instant || this.a.length!==s.aTurns.length){this.a=s.aTurns.slice();this.b=s.bTurns.slice()}
    cancelAnimationFrame(this.frame);
    const begin=performance.now(),fromA=this.a.slice(),fromB=this.b.slice(),duration=instant?1:180;
    const loop=now=>{
      let k=Math.min(1,(now-begin)/duration);k=k*k*(3-2*k);
      this.a=s.aTurns.map((v,i)=>fromA[i]+(v-fromA[i])*k);this.b=s.bTurns.map((v,i)=>fromB[i]+(v-fromB[i])*k);
      this.render();if(k<1)this.frame=requestAnimationFrame(loop);
    };this.frame=requestAnimationFrame(loop);this.render()
  }
  // Orthographic camera with yaw/pitch. Model units are arbitrary.
  p(v){let [x,y,z]=v;const c=Math.cos(this.yaw),s=Math.sin(this.yaw);
    let x1=x*c-z*s,z1=x*s+z*c;
    const cp=Math.cos(this.pitch),sp=Math.sin(this.pitch);let y1=y*cp-z1*sp,z2=y*sp+z1*cp;
    return [this.panX+this.w/2+x1*this.scale,this.panY+this.h/2-y1*this.scale,z2];
  }
  poly(pts,col,outline=false){const p=pts.map(v=>this.p(v));this.faces.push({p,z:p.reduce((n,v)=>n+v[2],0)/p.length,col,outline})}
  box(x,y,z,w,h,d,colors){const q=[ [x-w/2,y-h/2,z-d/2],[x+w/2,y-h/2,z-d/2],[x+w/2,y+h/2,z-d/2],[x-w/2,y+h/2,z-d/2],[x-w/2,y-h/2,z+d/2],[x+w/2,y-h/2,z+d/2],[x+w/2,y+h/2,z+d/2],[x-w/2,y+h/2,z+d/2] ];
    const fs=[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]];
    fs.forEach((f,i)=>this.poly(f.map(j=>q[j]),Array.isArray(colors)?colors[i]:colors,true));
  }
  cylinder(x,y,z,r,h,angle=0,teeth=0,col='#b18a4e'){
    const N=teeth?teeth*4:32,top=[],bottom=[];
    for(let i=0;i<N;i++){const a=angle+2*Math.PI*i/N,rad=teeth?r*(i%4===0||i%4===3?.85:1):r;
      top.push([x+Math.sin(a)*rad,y+h/2,z+Math.cos(a)*rad]);bottom.push([x+Math.sin(a)*rad,y-h/2,z+Math.cos(a)*rad])}
    const palette=col==='#b18a4e'?['#856230','#a67c3f','#bc9554','#d3ae6b']:col==='#547b79'?['#704422','#916034','#b98648','#d7aa6a']:['#806d46','#a28d61','#b9a476','#c7b790'];
    for(let i=0;i<N;i++){
      const j=(i+1)%N,rad=angle+(i+.5)*2*Math.PI/N;
      const t=Math.cos(rad+this.yaw-.7)*.5+.5;
      this.poly([bottom[i],bottom[j],top[j],top[i]],palette[Math.min(3,Math.floor(t*4))],false);
    }
    this.poly(top,col,true);this.poly(bottom,palette[0],true);
  }
  label(x,y,z,text,color='#16130d',size=.16,align='center'){const p=this.p([x,y,z]);this.texts.push({p,z:p[2],text,color,size,align})}
  wheel(x,y,z,turns,selected,isSource){
    const angle=-turns*Math.PI/5,metal=isSource?'#547b79':'#b18a4e';
    this.cylinder(x,y+.14,z,.55,.13,angle,20,metal);
    this.cylinder(x,y,z,.47,.28,angle,0,'#bca778');
    this.cylinder(x,y-.15,z,.53,.075,angle,20,metal);
    // Printed digit ring rotates with the detents. Render only the camera-facing labels.
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5+angle,vis=Math.cos(a-this.yaw);
      if(vis>.38)this.label(x+Math.sin(a)*.486,y,z+Math.cos(a)*.486,String(j),'#131813',.195);
    }
    if(selected){
      const zz=z+.66;
      this.box(x,y,zz,.17,.10,.12,['#ce9f49','#f1ce80','#b28c40','#ecc478','#f3d492','#8f7138']);
    }
  }
  render(){
    if(!this.ctx||!this.snap||!this.w||!this.h)return;
    const c=this.ctx;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,this.w,this.h);
    document.getElementById('zoomText').textContent=Math.round(this.zoom*100)+'%';
    this.scale=Math.min(this.h/7.55,this.w/5.4)*this.zoom;
    this.faces=[];this.texts=[];
    const n=this.snap.aDigits.length;
    // Ground plane shadow and reference grid.
    const bg=c.createRadialGradient(this.w*.5,this.h*.48,3,this.w*.5,this.h*.48,Math.max(this.w,this.h)*.65);
    bg.addColorStop(0,'#303c39');bg.addColorStop(.7,'#1f2a29');bg.addColorStop(1,'#152322');c.fillStyle='#070707';c.fillRect(0,0,this.w,this.h);
    c.strokeStyle='#00000000';c.lineWidth=1;
    for(let i=-6;i<=6;i++){let p=this.p([i,-3.13,-5]),q=this.p([i,-3.13,5]);c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke();
      p=this.p([-6,-3.13,i]);q=this.p([6,-3.13,i]);c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke()}
    const frame=['#34403c','#465550','#182e2a','#53645a','#778272','#263731'];
    this.box(0,-3.04,0,3.5,.18,1.77,frame);
    this.box(0,3.0,0,3.5,.15,1.77,frame);
    for(let i=0;i<n;i++){
      let y=-2.55+i*1.02;
      // Rear support plate for every cage.
      this.box(0,y-.43,-.61,3.26,.075,.22,frame);
      this.box(-1.58,y-.43,0,.14,.075,1.5,frame);this.box(1.58,y-.43,0,.14,.075,1.5,frame);
    }
    for(const x of [-1.58,1.58])for(const z of [-.65,.65])this.cylinder(x,0,z,.055,5.93,0,0,'#bca778');
    for(const x of [-.93,.93])this.cylinder(x,0,0,.072,5.94,0,0,'#bca778');
    for(let i=0;i<n;i++){
      const y=-2.55+i*1.02,active=this.snap.last.active.includes(i),warn=this.snap.warning[i],carry=this.snap.incoming[i];
      // Pinion between axes; illustrative transfer linkage, not a reconstructed tooth mesh.
      const pinionAngle=this.b[i]*Math.PI/4;
      this.cylinder(0,y+.14,0,.43,.12,pinionAngle,16,'#b18a4e');
      this.cylinder(0,y+.28,0,.085,.17,0,0,'#bca778');
      this.wheel(-.93,y,0,this.b[i]||0,active&&['transfer','restore'].includes(this.snap.phase),true);
      this.wheel(.93,y,0,this.a[i]||0,active&&this.snap.phase!=='restore',false);
      // Simplified carry warning flags and selected sector, indicated by geometric lever.
      const lit=warn||carry,flagY=y-.22;
      this.box(1.34,flagY,.5,.12,.085,.15,lit?'#d8af5d':'#677775');
      if(lit){this.box(1.34,flagY+.11,.58,.076,.22,.06,'#d8af5d');}
    }
    this.faces.sort((a,b)=>a.z-b.z);
    for(const f of this.faces){
      c.beginPath();f.p.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.closePath();c.fillStyle=f.col;c.fill();
      if(f.outline){c.strokeStyle='#111b1680';c.lineWidth=.55;c.stroke()}
    }
    this.texts.sort((a,b)=>a.z-b.z);
    for(const t of this.texts){c.fillStyle=t.color;c.font='700 '+Math.max(8,t.size*this.scale)+'px ui-monospace, monospace';c.textAlign=t.align;c.textBaseline='middle';c.fillText(t.text,t.p[0],t.p[1]);}
    // Screen-space labels remain legible while orbiting.
    c.font='600 11px system-ui';c.textBaseline='middle';c.fillStyle='#d0d9d1';c.textAlign='center';
    const left=this.p([-.93,3.32,0]),right=this.p([.93,3.32,0]);c.fillText('SOURCE',left[0],left[1]);c.fillStyle='#f0c77e';c.fillText('ACCUMULATOR',right[0],right[1]);
  }
}
