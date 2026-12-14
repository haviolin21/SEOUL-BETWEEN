import * as T from './vendor/three.module.min.js'
import {clamp,halo} from './horizon.js'
// Right, up, distance along the route. A shifted lens keeps architectural lines vertical.
const NEAR=.12
export class View {
  constructor(ctx){
    this.c=ctx;this.camera=new T.PerspectiveCamera(56,1,NEAR,2400)
    this.matrix=new T.Matrix4()
  }
  aim(x,y,z,yaw,tilt,w,h,pitch=0){
    const camera=this.camera
    const f=Math.min(h*.955,w*1.22)
    const cy=h*.501+tilt*f
    Object.assign(this,{x,y,z,yaw,cy,f,w,h})
    camera.fov=360/Math.PI*Math.atan(.5*h/f)
    camera.aspect=w/h;camera.position.set(x,y,-z)
    camera.rotation.set(pitch,-yaw,0,'YXZ');camera.updateMatrixWorld()
    this.pitch=pitch
    camera.updateProjectionMatrix();camera.projectionMatrix.elements[9]=2*cy/h-1
    this.cy=cy+Math.tan(pitch)*f
    this.m=this.matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements
  }
  vertex(x,y,z,u=0,v=0){
    const edge=this.z+10+(this.turnDistance||0)
    if(this.fold&&z>edge){
      const arc=Math.min(Math.PI,(z-edge)/15)
      z=edge+(15-y)*Math.sin(arc)-Math.max(0,z-edge-Math.PI*15)
      y=15-(15-y)*Math.cos(arc)
    }
    const m=this.m
    return [m[0]*x+m[4]*y-m[8]*z+m[12],m[1]*x+m[5]*y-m[9]*z+m[13],m[3]*x+m[7]*y-m[11]*z+m[15],u,v]
  }
  screen(p){return [(1+p[0]/p[2])*this.w*.5,(1-p[1]/p[2])*this.h*.5,p[2],p[3],p[4]]}
  point(x,y,z){
    let q=this.vertex(x,y,z)
    if(q[2]<NEAR)return null
    return this.screen(q)
  }
  clip(verts){
    let out=[]
    for(let i=0,j=verts.length-1;i<verts.length;j=i++){
      const a=verts[j],b=verts[i],ia=a[2]>NEAR,ib=b[2]>NEAR
      if(ia!==ib){
        let t=(NEAR-a[2])/(b[2]-a[2])
        out.push(this.screen(a.map((s,k)=>s+(b[k]-s)*t)))
      }
      if(ib)out.push(this.screen(b))
    }
    if(out.length<3||out.every(q=>q[0]<-1)||out.every(q=>q[0]>this.w+1)||out.every(q=>q[1]<-1)||out.every(q=>q[1]>this.h+1))return []
    return out
  }
  poly(points,color){
    const v=this.clip(points.map(p=>this.vertex(...p)))
    if(!v.length)return
    const c=this.c
    c.beginPath()
    for(let p of v)c.lineTo(p[0],p[1])
    c.closePath();c.fillStyle=color;c.fill()
  }
  tube(a,b,d,color){
    let start=this.vertex(...a),end=this.vertex(...b)
    if(start[2]<=NEAR&&end[2]<=NEAR)return
    const slice=(a,b)=>a.map((x,i)=>x+(b[i]-x)*(NEAR-a[2])/(b[2]-a[2]))
    if(start[2]<=NEAR)start=slice(start,end)
    if(end[2]<=NEAR)end=slice(end,start)
    const [x,y,z]=this.screen(start),[X,Y,Z]=this.screen(end),dx=X-x,dy=Y-y
    const l=Math.sqrt(dx*dx+dy*dy)||.01,rr=this.f*d*.5
    const s=Math.max(.3,rr/z),t=Math.max(.3,rr/Z),m=Math.max(s,t)
    if(Math.max(x,X)<-m||Math.min(x,X)>this.w+m||Math.max(y,Y)<-m||Math.min(y,Y)>this.h+m)return
    const vx=dy/l,vy=-dx/l,c=this.c
    c.beginPath();c.moveTo(x+vx*s,y+vy*s);c.lineTo(X+vx*t,Y+vy*t)
    c.lineTo(X-vx*t,Y-vy*t);c.lineTo(x-vx*s,y-vy*s);c.closePath()
    c.fillStyle=color;c.fill()
  }
  disk(x,y,z,r,color,asp=1){
    const q=this.point(x,y,z);if(!q)return
    let size=this.f*r/q[2],c=this.c
    c.fillStyle=color;c.beginPath();c.ellipse(q[0],q[1],size,size*asp,0,0,Math.PI*2);c.fill()
  }
  glow(x,y,z,r,col,a=1,asp=1){
    const q=this.point(x,y,z);if(!q)return
    const s=r*this.f/q[2]
    if(q[0]<-s||q[0]>this.w+s||q[1]<-s||q[1]>this.h+s)return
    halo(this.c,q[0],q[1],s,col,a,asp)
  }
  // Perspective texture mapping with near clipping and adaptive subdivisions.
  tri(img,a,b,c){
    const ux=b[3]-a[3],uy=c[3]-a[3],vx=b[4]-a[4],vy=c[4]-a[4]
    const det=ux*vy-uy*vx
    if(Math.abs(det)<.00001)return
    const ax=b[0]-a[0],ay=b[1]-a[1],bx=c[0]-a[0],by=c[1]-a[1]
    const p=(ax*vy-bx*vx)/det,q=(ay*vy-by*vx)/det
    const r=(bx*ux-ax*uy)/det,s=(by*ux-ay*uy)/det
    const ctx=this.c,cx=(a[0]+b[0]+c[0])/3,cy=(a[1]+b[1]+c[1])/3
    ctx.save();ctx.beginPath()
    for(let v of [a,b,c]){
      let x=v[0]-cx,y=v[1]-cy,k=.74/(Math.hypot(x,y)||1)
      ctx.lineTo(v[0]+x*k,v[1]+y*k)
    }
    ctx.closePath();ctx.clip()
    ctx.transform(p,q,r,s,a[0]-p*a[3]-r*a[4],a[1]-q*a[3]-s*a[4])
    // The expanded clip must also be covered by the sampled rectangle.
    // Otherwise narrow gaps show through on the side of a passing vehicle.
    const dx=Math.min(16,1/Math.max(.01,Math.hypot(p,q)))
    const dy=Math.min(16,1/Math.max(.01,Math.hypot(r,s)))
    const x0=Math.max(0,Math.min(a[3],b[3],c[3])-dx),x1=Math.min(img.width,Math.max(a[3],b[3],c[3])+dx)
    const y0=Math.max(0,Math.min(a[4],b[4],c[4])-dy),y1=Math.min(img.height,Math.max(a[4],b[4],c[4])+dy)
    ctx.drawImage(img,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);ctx.restore()
  }
  tex(img,a,b,d,nu=1,nv=1,rows=null){
    let pt=(u,v)=>this.vertex(a[0]+(b[0]-a[0])*u+(d[0]-a[0])*v,a[1]+(b[1]-a[1])*u+(d[1]-a[1])*v,a[2]+(b[2]-a[2])*u+(d[2]-a[2])*v,u*img.width,v*img.height)
    const face=this.clip([pt(0,0),pt(1,0),pt(1,1),pt(0,1)])
    if(!face.length)return
    // On a software canvas a storefront can require hundreds of clipped
    // triangles. Distant or nearly parallel walls need very few subdivisions.
    if(this.economy&&(nu>1||nv>1)){
      const depth=face.map(p=>p[2])
      const ratio=Math.max(...depth)/Math.min(...depth)
      if(ratio<1.01)nu=nv=1
      else if(ratio<1.38){nu=Math.min(3,nu);nv=Math.min(2,nv)}
      else if(ratio<3){nu=Math.min(9,nu);nv=Math.min(3,nv)}
    }
    // Put panel boundaries on the projected seams instead of splitting the
    // paint bands diagonally. Only pay for extra rows on nearby vehicles.
    if(rows&&nu>1&&Math.min(...face.map(p=>p[2]))<22)nv=rows.length-1
    else rows=null
    if(nu===1&&nv===1){
      for(let k=2;k<face.length;k++)this.tri(img,face[0],face[k-1],face[k])
      return
    }
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
      let u=i/nu,v=rows?rows[j]:j/nv,U=(i+1)/nu,V=rows?rows[j+1]:(j+1)/nv
      let verts=this.clip([pt(u,v),pt(U,v),pt(U,V),pt(u,V)])
      for(let k=2;k<verts.length;k++)this.tri(img,verts[0],verts[k-1],verts[k])
    }
  }
  panel(x,low,high,a,b,color){
    this.poly([[x,low,a],[x,low,b],[x,high,b],[x,high,a]],color)
  }
  slab(y,l,r,a,b,color){
    this.poly([[l,y,a],[r,y,a],[r,y,b],[l,y,b]],color)
  }
}
