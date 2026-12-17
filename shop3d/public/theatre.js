// The opinion theatre: all 100 customers take a seat, grouped by how their visit ended, and come to the stage one at a time.
import {crew,marquee} from '/panel.js';
export function theatre({THREE,scene,camera,orbit,pose,lam,paint,P,calm}){
 const Y=170,INK='#2b0a2e',g=new THREE.Group();g.position.y=Y;g.visible=false;scene.add(g);
 const ROWS=[12,14,16,18,19,21],SPREAD=1.2,R=i=>13+i*2.5,seats=[];
 ROWS.forEach((n,r)=>{for(let k=0;k<n;k++){const a=(k/(n-1)-.5)*2*SPREAD;seats.push({a,r,x:Math.sin(a)*R(r),y:r*1.25,z:8-Math.cos(a)*R(r)})}});seats.sort((p,q)=>p.a-q.a||p.r-q.r);
 ROWS.forEach((_,r)=>{const s=new THREE.Shape(),A=SPREAD+.1,o=R(r)+1.25,i=R(r)-1.25;s.absarc(0,0,o,Math.PI/2-A,Math.PI/2+A,false);s.absarc(0,0,i,Math.PI/2+A,Math.PI/2-A,true);const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:r*1.25+1,bevelEnabled:false,curveSegments:40}),lam(r%2?'#7a2a86':'#93379f'));m.rotation.x=-Math.PI/2;m.position.set(0,-1,8);g.add(m)});
 const stage=new THREE.Mesh(new THREE.CylinderGeometry(4,4.3,.9,48),[lam('#1b3fd1'),lam('#ffc21a'),lam(INK)]);stage.position.set(0,-.45,11);g.add(stage);
 const beam=new THREE.Mesh(new THREE.ConeGeometry(3.4,22,40,1,true),new THREE.MeshBasicMaterial({color:'#ffe89a',transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}));beam.position.set(0,11,11);g.add(beam);
 const mic=new THREE.Group(),st=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.5,8),lam(INK)),hd=new THREE.Mesh(new THREE.SphereGeometry(.17,12,10),lam('#cfc7d2'));st.position.y=.75;hd.position.y=1.55;mic.add(st,hd);mic.position.set(.75,0,12.1);g.add(mic);
 const cush=new THREE.InstancedMesh(new THREE.CylinderGeometry(.78,.78,.14,20),lam('#fff'),100),o=new THREE.Object3D();seats.forEach((s,i)=>{o.position.set(s.x,s.y+.07,s.z);o.updateMatrix();cush.setMatrixAt(i,o.matrix)});g.add(cush);
 const team=crew({THREE,lam,paint,calm});team.group.position.set(-.8,0,16.4);g.add(team.group);const board=marquee({THREE,lam,w:27,h:13.5});board.group.position.set(-1,16.2,-25);g.add(board.group);
 // confetti, only for a signup
 const CN=90,conf=new THREE.InstancedMesh(new THREE.BoxGeometry(.34,.2,.03),lam('#fff'),CN),cf=new THREE.Object3D();conf.frustumCulled=false;for(let i=0;i<CN;i++)conf.setColorAt(i,new THREE.Color(['#ffc21a','#f2558c','#23b5a4','#5b83ff','#fff'][i%5]));conf.visible=false;g.add(conf);let boom=-9;
 const signs=new THREE.Group();g.add(signs);
 const TONE={gold:'#ffc21a',blue:'#7ea0ff',red:'#ff6b74',grey:'#b9adbb'};let seat=P.map((_,i)=>i),group=P.map(()=>''),lit=null,on=false,free={top:0,right:0,bottom:0},cur=-1,prev=-1,t0=-9,at=0;
 function seatAll(V,key,label,tone){const n={};V.forEach(v=>n[key(v)]=(n[key(v)]||0)+1);const rank=k=>k=='signed'?1e4:k=='later'?1e3:k=='busy'?-1:n[k],order=Object.keys(n).sort((a,b)=>rank(b)-rank(a)),ids=P.map((_,i)=>i).sort((a,b)=>order.indexOf(key(V[a]))-order.indexOf(key(V[b]))||a-b);
  ids.forEach((id,i)=>{seat[id]=i;group[id]=key(V[id]);cush.setColorAt(i,new THREE.Color(TONE[tone(V[id])]))});cush.instanceColor.needsUpdate=true;
  signs.children.slice().forEach(m=>{signs.remove(m);m.geometry.dispose();[].concat(m.material).forEach(x=>{x.map?.dispose();x.dispose()})});let c=0;
  for(const k of order){const mid=c+n[k]/2;c+=n[k];if(n[k]<4)continue;const a=seats[Math.min(99,Math.floor(mid))].a,w=Math.min(9.5,4+n[k]*.2),txt=label(k),tex=paint(768,256,(x,W,H)=>{x.fillStyle=TONE[tone(V[ids[c-1]])];x.fillRect(0,0,W,H);x.fillStyle=INK;x.textAlign='center';x.textBaseline='middle';x.font='400 110px "Bowlby One","Arial Black",sans-serif';x.fillText(n[k],W/2,78);let f=74;do{x.font=`700 ${f}px Hind,sans-serif`;f-=3}while(x.measureText(txt).width>W-50);x.fillText(txt,W/2,190)}),m=new THREE.Mesh(new THREE.BoxGeometry(w,w/3,.25),[0,0,0,0,1,0].map(v=>v?new THREE.MeshBasicMaterial({map:tex}):lam(INK)));m.position.set(Math.sin(a)*30,10.2+w/6,8-Math.cos(a)*30);m.rotation.y=-a;signs.add(m)}
  return ids}
 const home=i=>{const s=seats[seat[i]];return[s.x,s.y+.14,s.z,-s.a]};
 function move(i,now,k,toStage){const[x,y,z]=home(i),a=toStage?[x,y,z]:[0,0,11],b=toStage?[0,0,11]:[x,y,z];return{x:a[0]+(b[0]-a[0])*k,y:a[1]+(b[1]-a[1])*k+7*4*k*(1-k),z:a[2]+(b[2]-a[2])*k,k}}
 return{seatAll,isOn:()=>on,open(v){if(v&&!on)at=0;on=v;g.visible=v;if(!v)cur=prev=-1},speak(i,now){if(i==cur)return;prev=cur;cur=i;t0=now},light(set){lit=set},frame(f){free=f},group:i=>group[i],
  head(v){v.set(0,Y+2.5,11)},team,board,party(now){boom=now+1.1},
  draw(now){const k=calm?1:Math.min(1,(now-t0)/.95);for(let i=0;i<100;i++){const[x,y,z,yaw]=home(i);let s={x,y:y+Y,z,yaw,mood:'still',size:1.12,ground:y+Y,tilt:0};
    if(i==cur){if(k<1){const m=move(i,now,k,true);s={...s,x:m.x,y:m.y+Y,z:m.z,mood:'air',ground:null,tilt:k*6.283,yaw:0}}else s={...s,x:0,y:Y,z:11,yaw:.1+Math.sin(now*1.3)*.12,size:1.55,ground:Y,mood:!calm&&Math.sin(now*2.1)>.55?'yay':'still'}}
    else if(i==prev&&k<1){const m=move(i,now,k,false);s={...s,x:m.x,y:m.y+Y,z:m.z,mood:'air',ground:null}}
    else if(!calm){if(lit?.has(i))s.mood=Math.sin(now*3+i)>.1?'yay':'still';else if((i*37+Math.floor(now*1.4))%53==0)s.mood='yay'}
    pose(i,s,now)}beam.material.opacity=.17+(calm?0:Math.sin(now*3)*.03);team.draw(now);board.draw(calm?0:now);const q=now-boom;conf.visible=!calm&&q>0&&q<4;if(conf.visible){for(let i=0;i<CN;i++){const a=i*2.4,v=3+(i*7%10)*.45;cf.position.set(Math.cos(a)*v*Math.min(q,1.6)*.8,Math.max(.05,2+(9+i*3%7)*q-4.9*q*q+(i%5)),11+Math.sin(a)*v*Math.min(q,1.6)*.6);cf.rotation.set(now*5+i,now*3+i,i);cf.updateMatrix();conf.setMatrixAt(i,cf.matrix)}conf.instanceMatrix.needsUpdate=true}},
  // the camera backs off until the stage fits the space left free by the panels, then centres it there
  aim(dt,now){const tall=camera.aspect<.9,W=innerWidth,H=innerHeight,sway=calm?0:Math.sin(now*.2)*1.2,t=Math.tan(camera.fov*Math.PI/360),w=Math.max(160,W-free.right),h=Math.max(160,H-free.top-free.bottom);at=Math.min(1,at+dt*.9);const e=at*at*(3-2*at);
   // a narrow screen has no room for the big screen as well, and the card already shows the proof
   board.group.visible=signs.visible=!tall;
   const d=Math.max((tall?33:50)*H/(2*t*w),(tall?17:36)*H/(2*t*h),30),ppu=2*d*t/H,dx=free.right/2*ppu,dy=(free.bottom-free.top)/2*ppu,up=d*(tall?.36:.2),mid=Y+(tall?4.5:10.8);
   orbit.target.set(dx,mid-dy,2);camera.position.set(dx+sway,mid-dy+up+(1-e)*14,2+Math.sqrt(d*d-up*up)+(1-e)*18)}}}
