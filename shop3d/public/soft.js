// Draws the same 3D scenes without WebGL, for browsers where 3D graphics are switched off, blocked or crashed.
// A small software renderer: it projects every triangle itself and fills pixels on a plain 2D canvas, with a depth buffer.
import * as THREE from '/lib/three.js';
const NEAR=.3,ENC=new Uint8Array(4097);for(let i=0;i<=4096;i++){const c=i/4096;ENC[i]=Math.round(255*(c<=.0031308?c*12.92:1.055*Math.pow(c,1/2.4)-.055))}
const enc=c=>ENC[c<=0?0:c>=1?4096:c*4096|0];
let CAP=0,X,Y,Q,D,U,V,R,G,B;// per-vertex results: screen x and y, 1/depth, depth, texture position, colour
function room(n){if(n<=CAP)return;CAP=n+1024;X=new Float64Array(CAP);Y=new Float64Array(CAP);Q=new Float64Array(CAP);D=new Float64Array(CAP);U=new Float64Array(CAP);V=new Float64Array(CAP);R=new Float64Array(CAP);G=new Float64Array(CAP);B=new Float64Array(CAP)}
room(6000);
const shapes=new WeakMap(),pics=new WeakMap();

function shape(g,plain){let s=shapes.get(g);if(s)return s;const p=g.attributes.position,n=p.count;if(!g.boundingSphere)g.computeBoundingSphere();
 const idx=g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:n},(_,i)=>i),b=g.boundingSphere;
 s={n,pos:p.array,nor:g.attributes.normal?.array,uv:g.attributes.uv?.array,idx,groups:g.groups,cx:b.center.x,cy:b.center.y,cz:b.center.z,r:b.radius,low:null};shapes.set(g,s);
 // a simpler version for people far away
 if(!plain){const o=g.parameters||{};let l=null;if(/^Sphere/.test(g.type)&&o.widthSegments>8)l=new THREE.SphereGeometry(o.radius,7,5,o.phiStart,o.phiLength,o.thetaStart,o.thetaLength);else if(/^Capsule/.test(g.type))l=new THREE.CapsuleGeometry(o.radius,o.length??o.height,2,6);else if(/^Cylinder/.test(g.type)&&(o.radialSegments>12||o.radialSegments==7))l=new THREE.CylinderGeometry(o.radiusTop,o.radiusBottom,o.height,o.radialSegments>12?10:4);
  if(l){g.computeBoundingBox();l.computeBoundingBox();const a=g.boundingBox,c=l.boundingBox,q=l.attributes.position;for(let i=0;i<q.count;i++)for(const[k,f]of[['x','X'],['y','Y'],['z','Z']]){const w=c.max[k]-c.min[k]||1;q['set'+f](i,a.min[k]+(q['get'+f](i)-c.min[k])/w*(a.max[k]-a.min[k]))}s.low=shape(l,true)}}
 return s}

function level(tex,k){let t=pics.get(tex);if(!t||t.v!==tex.version||t.img!==tex.image){t={v:tex.version,img:tex.image,l:[]};pics.set(tex,t)}
 const i=tex.image;if(!i||!i.width)return null;k=Math.min(k,Math.max(0,Math.floor(Math.log2(Math.min(i.width,i.height)))-1));
 if(!t.l[k]){const w=Math.max(1,i.width>>k),h=Math.max(1,i.height>>k);let src=i,x=null;
  // halve step by step so small text fades smoothly
  for(let j=1;j<=k;j++){const c=document.createElement('canvas');c.width=Math.max(1,i.width>>j);c.height=Math.max(1,i.height>>j);x=c.getContext('2d');x.drawImage(src,0,0,c.width,c.height);src=c}
  if(!x)x=i.getContext?i.getContext('2d'):(()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.drawImage(i,0,0);return q})();
  t.l[k]={w,h,d:new Uint32Array(x.getImageData(0,0,w,h).data.buffer)}}
 return t.l[k]}

export class SoftRenderer{
 constructor(canvas){this.soft=true;this.domElement=canvas;this.x=canvas.getContext('2d',{alpha:false});if(!this.x)throw Error('no canvas');this.capabilities={getMaxAnisotropy:()=>1};this.budget=1700000;this.dpr=Math.min(1.5,window.devicePixelRatio||1);this.ms=0;this.n=0;this.cw=this.ch=1;this.m=new THREE.Matrix4();this.m2=new THREE.Matrix4();this.c=new THREE.Color();this.v=new THREE.Vector3();this.v2=new THREE.Vector3()}
 setPixelRatio(){}
 setSize(w,h){this.cw=Math.max(1,w);this.ch=Math.max(1,h);this.fit()}
 fit(){const k=Math.min(this.dpr,Math.sqrt(this.budget/(this.cw*this.ch))),W=Math.max(2,Math.round(this.cw*k)),H=Math.max(2,Math.round(this.ch*k));if(W===this.W&&H===this.H)return;this.W=W;this.H=H;this.domElement.width=W;this.domElement.height=H;this.img=this.x.createImageData(W,H);this.px=new Uint32Array(this.img.data.buffer);this.z=new Float32Array(W*H)}
 render(scene,camera){const t0=performance.now();scene.updateMatrixWorld();if(!camera.parent)camera.updateMatrixWorld();
  this.pv=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements;this.py=camera.projectionMatrix.elements[5]*this.H/2;
  const col=c=>{c.getRGB(this.c,THREE.SRGBColorSpace);return[this.c.r*255,this.c.g*255,this.c.b*255]},bg=scene.background?.isColor?col(scene.background):[255,255,255];
  this.px.fill(0xff000000|bg[2]<<16|bg[1]<<8|bg[0]);this.z.fill(0);
  this.fog=scene.fog?{near:scene.fog.near,far:scene.fog.far,c:col(scene.fog.color)}:null;
  this.sky=[0,0,0];this.gnd=[0,0,0];this.suns=[];const solid=[],clear=[];
  const walk=o=>{if(!o.visible)return;if(o.isHemisphereLight){for(const[k,i]of[['r',0],['g',1],['b',2]]){this.sky[i]+=o.color[k]*o.intensity/Math.PI;this.gnd[i]+=o.groundColor[k]*o.intensity/Math.PI}}
   else if(o.isAmbientLight){for(const[k,i]of[['r',0],['g',1],['b',2]]){this.sky[i]+=o.color[k]*o.intensity/Math.PI;this.gnd[i]+=o.color[k]*o.intensity/Math.PI}}
   else if(o.isDirectionalLight){const d=this.v.setFromMatrixPosition(o.matrixWorld).sub(this.v2.setFromMatrixPosition(o.target.matrixWorld)).normalize(),k=o.intensity/Math.PI;this.suns.push([d.x,d.y,d.z,o.color.r*k,o.color.g*k,o.color.b*k])}
   else if(o.isMesh){const s=shape(o.geometry),e=o.matrixWorld.elements,p=this.pv,x=e[0]*s.cx+e[4]*s.cy+e[8]*s.cz+e[12],y=e[1]*s.cx+e[5]*s.cy+e[9]*s.cz+e[13],z=e[2]*s.cx+e[6]*s.cy+e[10]*s.cz+e[14],w=p[3]*x+p[7]*y+p[11]*z+p[15];(!Array.isArray(o.material)&&o.material.transparent?clear:solid).push([w,o])}
   for(const c of o.children)walk(c)};walk(scene);
  solid.sort((a,b)=>a[0]-b[0]);clear.sort((a,b)=>b[0]-a[0]);
  for(const[,o]of solid)this.mesh(o);for(const[,o]of clear)this.mesh(o);
  this.x.putImageData(this.img,0,0);
  // keep it moving smoothly: fewer pixels on slow computers, more on fast ones
  const ms=performance.now()-t0;this.ms=this.ms?this.ms*.9+ms*.1:ms;if(++this.n%24===0){const b=this.ms>45?this.budget*.8:this.ms<28?this.budget*1.2:this.budget;this.budget=Math.min(2600000,Math.max(300000,b));this.fit()}}
 mesh(o){const s=shape(o.geometry);if(!o.isInstancedMesh){this.draw(s,o.material,o.matrixWorld.elements,null);return}
  const a=o.instanceMatrix.array,c=o.instanceColor?.array;for(let i=0;i<o.count;i++){this.m2.fromArray(a,i*16);this.m.multiplyMatrices(o.matrixWorld,this.m2);this.draw(s,o.material,this.m.elements,c?[c[i*3],c[i*3+1],c[i*3+2]]:null)}}
 draw(s,mat,e,tint){const p=this.pv,W=this.W,H=this.H,sc=Math.sqrt(Math.max(e[0]*e[0]+e[1]*e[1]+e[2]*e[2],e[4]*e[4]+e[5]*e[5]+e[6]*e[6],e[8]*e[8]+e[9]*e[9]+e[10]*e[10])),rad=s.r*sc;
  if(rad<1e-3)return;
  // skip what is off screen or too small to see
  const cx=e[0]*s.cx+e[4]*s.cy+e[8]*s.cz+e[12],cy=e[1]*s.cx+e[5]*s.cy+e[9]*s.cz+e[13],cz=e[2]*s.cx+e[6]*s.cy+e[10]*s.cz+e[14],cw=p[3]*cx+p[7]*cy+p[11]*cz+p[15];
  if(cw<-rad+NEAR)return;if(cw>rad+NEAR){const size=rad*this.py/cw;if(size<.55)return;const near=cw-rad,x=(p[0]*cx+p[4]*cy+p[8]*cz+p[12]),y=(p[1]*cx+p[5]*cy+p[9]*cz+p[13]),m=rad*2.6;if(Math.abs(x)-m*Math.max(1,this.py*2/W)>cw||Math.abs(y)-m*Math.max(1,this.py*2/H)>cw)return;if(s.low&&size<26)s=s.low}
  // vertices
  const many=Array.isArray(mat),first=many?mat[0]:mat,n=s.n,pos=s.pos,nor=s.nor,uv=s.uv;room(n+12);
  const a0=p[0]*e[0]+p[4]*e[1]+p[8]*e[2],a1=p[0]*e[4]+p[4]*e[5]+p[8]*e[6],a2=p[0]*e[8]+p[4]*e[9]+p[8]*e[10],a3=p[0]*e[12]+p[4]*e[13]+p[8]*e[14]+p[12],
   b0=p[1]*e[0]+p[5]*e[1]+p[9]*e[2],b1=p[1]*e[4]+p[5]*e[5]+p[9]*e[6],b2=p[1]*e[8]+p[5]*e[9]+p[9]*e[10],b3=p[1]*e[12]+p[5]*e[13]+p[9]*e[14]+p[13],
   w0=p[3]*e[0]+p[7]*e[1]+p[11]*e[2],w1=p[3]*e[4]+p[7]*e[5]+p[11]*e[6],w2=p[3]*e[8]+p[7]*e[9]+p[11]*e[10],w3=p[3]*e[12]+p[7]*e[13]+p[11]*e[14]+p[15];
  for(let i=0,j=0;i<n;i++,j+=3){const x=pos[j],y=pos[j+1],z=pos[j+2],w=w0*x+w1*y+w2*z+w3;D[i]=w;X[i]=a0*x+a1*y+a2*z+a3;Y[i]=b0*x+b1*y+b2*z+b3;if(w>=NEAR){const q=1/w;Q[i]=q;X[i]=(X[i]*q+1)*W/2;Y[i]=(1-Y[i]*q)*H/2}if(uv){U[i]=uv[i*2];V[i]=1-uv[i*2+1]}}
  const parts=many&&s.groups.length?s.groups:[{start:0,count:s.idx.length,materialIndex:0}];let lit=false;
  for(const g of parts){const m=many?mat[g.materialIndex]:mat;if(!m||!m.visible)continue;
   const cr=m.color.r*(tint?tint[0]:1),cg=m.color.g*(tint?tint[1]:1),cb=m.color.b*(tint?tint[2]:1),end=Math.min(g.start+g.count,s.idx.length),tex=m.map||null;
   if(!tex){// light every corner the way the WebGL version does
    const fog=m.fog!==false&&this.fog,er=m.emissive?m.emissive.r*m.emissiveIntensity:0,eg=m.emissive?m.emissive.g*m.emissiveIntensity:0,eb=m.emissive?m.emissive.b*m.emissiveIntensity:0,lam=m.isMeshLambertMaterial&&nor,S=this.sky,N=this.gnd;
    let lo=0,hi=n-1;if(many){lo=n;hi=0;for(let k=g.start;k<end;k++){const i=s.idx[k];if(i<lo)lo=i;if(i>hi)hi=i}}
    for(let i=lo;i<=hi;i++){let r=cr,gg=cg,b=cb;if(lam){const j=i*3,x=nor[j],y=nor[j+1],z=nor[j+2];let nx=e[0]*x+e[4]*y+e[8]*z,ny=e[1]*x+e[5]*y+e[9]*z,nz=e[2]*x+e[6]*y+e[10]*z;const l=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);nx*=l;ny*=l;nz*=l;const h=ny*.5+.5;let lr=N[0]+(S[0]-N[0])*h,lg=N[1]+(S[1]-N[1])*h,lb=N[2]+(S[2]-N[2])*h;for(const d of this.suns){const k=nx*d[0]+ny*d[1]+nz*d[2];if(k>0){lr+=k*d[3];lg+=k*d[4];lb+=k*d[5]}}r=cr*lr+er;gg=cg*lg+eg;b=cb*lb+eb}
     r=enc(r);gg=enc(gg);b=enc(b);if(fog){let f=(D[i]-fog.near)/(fog.far-fog.near);if(f>0){if(f>1)f=1;f=f*f*(3-2*f);r+=(fog.c[0]-r)*f;gg+=(fog.c[1]-gg)*f;b+=(fog.c[2]-b)*f}}R[i]=r;G[i]=gg;B[i]=b}}
   const both=m.side===THREE.DoubleSide,op=m.transparent?m.opacity:1,I=s.idx;
   for(let k=g.start;k<end;k+=3){const a=I[k],b=I[k+1],c=I[k+2],out=(D[a]<NEAR?1:0)+(D[b]<NEAR?1:0)+(D[c]<NEAR?1:0);if(out===3)continue;if(!out)this.tri(a,b,c,both,tex,op,m);else this.cut([a,b,c],n,both,tex,op,m)}}}
 cut(t,n,both,tex,op,m){// part of this triangle is behind the camera
  const W=this.W,H=this.H,cx=i=>D[i]>=NEAR?(X[i]*2/W-1)*D[i]:X[i],cy=i=>D[i]>=NEAR?(1-Y[i]*2/H)*D[i]:Y[i],o=[];let f=n;
  for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],ia=D[a]>=NEAR;if(ia)o.push(a);if(ia!==(D[b]>=NEAR)){const k=(NEAR-D[a])/(D[b]-D[a]),L=(A)=>A[a]+(A[b]-A[a])*k,x=cx(a)+(cx(b)-cx(a))*k,y=cy(a)+(cy(b)-cy(a))*k;D[f]=NEAR;Q[f]=1/NEAR;X[f]=(x/NEAR+1)*W/2;Y[f]=(1-y/NEAR)*H/2;U[f]=L(U);V[f]=L(V);R[f]=L(R);G[f]=L(G);B[f]=L(B);o.push(f++)}}
  for(let i=1;i<o.length-1;i++)this.tri(o[0],o[i],o[i+1],both,tex,op,m)}
 tri(a,b,c,both,tex,op,m){const W=this.W,H=this.H,x0=X[a],y0=Y[a],x1=X[b],y1=Y[b],x2=X[c],y2=Y[c],dx1=x1-x0,dy1=y1-y0,dx2=x2-x0,dy2=y2-y0,ar=dx1*dy2-dx2*dy1;
  if(both?ar===0:ar>=0)return;
  const top=Math.min(y0,y1,y2),bot=Math.max(y0,y1,y2),ya=Math.max(0,Math.ceil(top-.5)),yb=Math.min(H-1,Math.ceil(bot-.5)-1);if(ya>yb||Math.min(x0,x1,x2)>=W||Math.max(x0,x1,x2)<=0)return;
  // corners sorted from top to bottom
  let ax=x0,ay=y0,bx=x1,by=y1,ex=x2,ey=y2,t;if(ay>by){t=ax;ax=bx;bx=t;t=ay;ay=by;by=t}if(by>ey){t=bx;bx=ex;ex=t;t=by;by=ey;ey=t}if(ay>by){t=ax;ax=bx;bx=t;t=ay;ay=by;by=t}
  const kl=(ex-ax)/(ey-ay),k1=by>ay?(bx-ax)/(by-ay):0,k2=ey>by?(ex-bx)/(ey-by):0,q=1/ar,px=this.px,Z=this.z,
   z0=Q[a],za=Q[b]-z0,zb=Q[c]-z0,zx=(za*dy2-zb*dy1)*q,zy=(zb*dx1-za*dx2)*q;
  if(tex){let L0=level(tex,0);if(!L0)return;const u0=U[a]*z0,v0=V[a]*z0,ua=U[b]*Q[b]-u0,ub=U[c]*Q[c]-u0,va=V[b]*Q[b]-v0,vb=V[c]*Q[c]-v0,ux=(ua*dy2-ub*dy1)*q,uy=(ub*dx1-ua*dx2)*q,vx=(va*dy2-vb*dy1)*q,vy=(vb*dx1-va*dx2)*q,fog=m.fog!==false&&this.fog;
   for(let y=ya;y<=yb;y++){const yc=y+.5,l=ax+(yc-ay)*kl,r=yc<by?ax+(yc-ay)*k1:bx+(yc-by)*k2;let xa=Math.ceil(Math.min(l,r)-.5),xb=Math.ceil(Math.max(l,r)-.5)-1;if(xa<0)xa=0;if(xb>=W)xb=W-1;if(xa>xb)continue;
    const ox=xa+.5-x0,oy=yc-y0;let z=z0+ox*zx+oy*zy,u=u0+ox*ux+oy*uy,v=v0+ox*vx+oy*vy;
    // how many picture dots fall on one screen dot here decides which size of the picture to use
    const h=(xb-xa)/2,zm=z+h*zx,um=u+h*ux,vm=v+h*vx,w2=1/(zm*zm),gx=Math.hypot((ux*zm-um*zx)*w2*L0.w,(vx*zm-vm*zx)*w2*L0.h),gy=Math.hypot((uy*zm-um*zy)*w2*L0.w,(vy*zm-vm*zy)*w2*L0.h),rho=Math.sqrt(gx*gy),L=rho>1.5?level(tex,Math.min(9,Math.round(Math.log2(rho)))):L0,tw=L.w,th=L.h,d=L.d;
    let f=0;if(fog){f=(1/zm-fog.near)/(fog.far-fog.near);f=f<=0?0:f>=1?1:f*f*(3-2*f)}const F=f*256|0,I=256-F,fr=fog?fog.c[0]*F:0,fg=fog?fog.c[1]*F:0,fb=fog?fog.c[2]*F:0,fine=rho<1.4;
    for(let i=y*W+xa,e=y*W+xb;i<=e;i++,z+=zx,u+=ux,v+=vx){if(z<=Z[i])continue;const w=1/z;let s;
     if(fine){let tx=u*w*tw-.5,ty=v*w*th-.5;if(tx<0)tx=0;if(ty<0)ty=0;let i0=tx|0,j0=ty|0;if(i0>tw-1)i0=tw-1;if(j0>th-1)j0=th-1;const i1=i0<tw-1?i0+1:i0,j1=j0<th-1?j0+1:j0,a=(tx-i0)*16|0,b=(ty-j0)*16|0,p=d[j0*tw+i0],p1=d[j0*tw+i1],p2=d[j1*tw+i0],p3=d[j1*tw+i1];
      if(p===p1&&p===p2&&p===p3)s=p;else{const A=a>15?15:a,C=b>15?15:b,k3=A*C,k1=A*16-k3,k2=C*16-k3,k0=256-k1-k2-k3;s=0xff000000|((p>>>16&255)*k0+(p1>>>16&255)*k1+(p2>>>16&255)*k2+(p3>>>16&255)*k3>>8)<<16|((p>>>8&255)*k0+(p1>>>8&255)*k1+(p2>>>8&255)*k2+(p3>>>8&255)*k3>>8)<<8|(p&255)*k0+(p1&255)*k1+(p2&255)*k2+(p3&255)*k3>>8}}
     else{let tx=u*w*tw|0,ty=v*w*th|0;if(tx<0)tx=0;else if(tx>=tw)tx=tw-1;if(ty<0)ty=0;else if(ty>=th)ty=th-1;s=d[ty*tw+tx]}
     Z[i]=z;px[i]=F?0xff000000|((s>>>16&255)*I+fb>>8)<<16|((s>>>8&255)*I+fg>>8)<<8|(s&255)*I+fr>>8:s}}
   return}
  const r0=R[a],g0=G[a],c0=B[a],ra=R[b]-r0,rb=R[c]-r0,ga=G[b]-g0,gb=G[c]-g0,ba=B[b]-c0,bb=B[c]-c0;
  if(op<1){const A=op*256|0,I=256-A,r=r0*A,g=g0*A,bl=c0*A;for(let y=ya;y<=yb;y++){const yc=y+.5,l=ax+(yc-ay)*kl,e=yc<by?ax+(yc-ay)*k1:bx+(yc-by)*k2;let xa=Math.ceil(Math.min(l,e)-.5),xb=Math.ceil(Math.max(l,e)-.5)-1;if(xa<0)xa=0;if(xb>=W)xb=W-1;let z=z0+(xa+.5-x0)*zx+(yc-y0)*zy;for(let i=y*W+xa,n=y*W+xb;i<=n;i++,z+=zx)if(z>Z[i]){const s=px[i];px[i]=0xff000000|((s>>>16&255)*I+bl>>8)<<16|((s>>>8&255)*I+g>>8)<<8|(s&255)*I+r>>8}}return}
  const flat=bot-top<3||Math.abs(ra)+Math.abs(rb)+Math.abs(ga)+Math.abs(gb)+Math.abs(ba)+Math.abs(bb)<9;
  if(flat){const s=0xff000000|c0+(ba+bb)/3<<16|g0+(ga+gb)/3<<8|r0+(ra+rb)/3;for(let y=ya;y<=yb;y++){const yc=y+.5,l=ax+(yc-ay)*kl,e=yc<by?ax+(yc-ay)*k1:bx+(yc-by)*k2;let xa=Math.ceil(Math.min(l,e)-.5),xb=Math.ceil(Math.max(l,e)-.5)-1;if(xa<0)xa=0;if(xb>=W)xb=W-1;let z=z0+(xa+.5-x0)*zx+(yc-y0)*zy;for(let i=y*W+xa,n=y*W+xb;i<=n;i++,z+=zx)if(z>Z[i]){Z[i]=z;px[i]=s}}return}
  const rx=(ra*dy2-rb*dy1)*q,ry=(rb*dx1-ra*dx2)*q,gx=(ga*dy2-gb*dy1)*q,gy=(gb*dx1-ga*dx2)*q,Bx=(ba*dy2-bb*dy1)*q,By=(bb*dx1-ba*dx2)*q;
  for(let y=ya;y<=yb;y++){const yc=y+.5,l=ax+(yc-ay)*kl,e=yc<by?ax+(yc-ay)*k1:bx+(yc-by)*k2;let xa=Math.ceil(Math.min(l,e)-.5),xb=Math.ceil(Math.max(l,e)-.5)-1;if(xa<0)xa=0;if(xb>=W)xb=W-1;const ox=xa+.5-x0,oy=yc-y0;let z=z0+ox*zx+oy*zy,r=r0+ox*rx+oy*ry,g=g0+ox*gx+oy*gy,bl=c0+ox*Bx+oy*By;
   for(let i=y*W+xa,n=y*W+xb;i<=n;i++,z+=zx,r+=rx,g+=gx,bl+=Bx)if(z>Z[i]){Z[i]=z;px[i]=0xff000000|(bl<0?0:bl>255?255:bl)<<16|(g<0?0:g>255?255:g)<<8|(r<0?0:r>255?255:r)}}}}
