'use strict';
function walkInside(){
const T=THREE,V=(...a)=>new T.Vector3(...a),pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos,clamp=T.MathUtils.clamp;
let seed=312;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)];
const renderer=new T.WebGLRenderer({antialias:true}),canvas=renderer.domElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.04,52);
canvas.id='room3';canvas.setAttribute('aria-label','Хижина Чудес. Осмотритесь мышью, ходите клавишами WASD.');
scene.background=new T.Color(0x291620);scene.fog=new T.FogExp2(0x301c30,.024);
const hemi=new T.HemisphereLight(0xffe6c6,0xecc194,1.27),keyLight=new T.DirectionalLight(0xffebba,1.32);
keyLight.position.set(-2,6,3);scene.add(hemi,keyLight);
function light(x,y,z,c,str,range){
 const l=new T.PointLight(c,str,range);l.position.set(x,y,z);scene.add(l);return l
}
const group=(p,x=0,y=0,z=0)=>{let g=new T.Group();p.add(g);g.position.set(x,y,z);return g},set=group(scene),mats=new Map(),geos=new Map(),colliders=[];
function mat(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.97,flatShading:true}));return mats.get(c)}
const lit=c=>new T.MeshBasicMaterial({color:c});
function geo(k,fn){if(!geos.has(k))geos.set(k,fn());return geos.get(k)}
function mesh(p,g,c,x,y,z,w=1,h=1,d=1){let m=new T.Mesh(g,mat(c));p.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=!m.material.isMeshBasicMaterial;m.receiveShadow=true;return m}
const box=(p,c,x,y,z,w,h,d)=>mesh(p,geo('b',()=>new T.BoxGeometry()),c,x,y,z,w,h,d);
const log=(p,c,x,y,z,r,h,n=10,k=1)=>mesh(p,geo(n+'/'+k,()=>new T.CylinderGeometry(k,1,1,n)),c,x,y,z,r,h,r);
const orb=(p,c,x,y,z,w,h=w,d=w,q=0)=>mesh(p,geo('s'+q,()=>new T.IcosahedronGeometry(1,q)),c,x,y,z,w,h,d);
function rod(p,c,a,b,r,n=7){let v=V(...a),u=V(...b),m=log(p,c,...v.clone().lerp(u,.5).toArray(),r,v.distanceTo(u),n);m.quaternion.setFromUnitVectors(V(0,1,0),u.sub(v).normalize());return m}
function imageTex(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function panel(p,t,x,y,z,w,h,basic=false){let m=mesh(p,geo('p',()=>new T.PlaneGeometry()),basic?new T.MeshBasicMaterial({map:t}):new T.MeshStandardMaterial({map:t}),x,y,z,w,h);m.castShadow=false;return m}
const halo=imageTex(96,96,c=>{let g=c.createRadialGradient(48,48,1,48,48,48);g.addColorStop(0,'white');g.addColorStop(.24,'#ffffff8a');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,96,96)});
function glow(p,x,y,z,w,c=0xffac45,opacity=.55){let m=new T.Sprite(new T.SpriteMaterial({map:halo,color:c,depthWrite:false,transparent:true,opacity,blending:T.AdditiveBlending}));p.add(m);m.position.set(x,y,z);m.scale.setScalar(w);return m}
const wood=0x5b3026,oak=0x8c4a31,dark=0x321f26,red=0xa63826,cream=0xffd690,coal=0x231e29,windowLight=lit(0xffe6a3),metal=0x324343;
function board(p,label,x,y,z,w,h,bg='#ffca64',fg='#471b1a',rot=0){
 let g=group(p,x,y,z);g.rotation.z=rot;
 box(g,dark,0,0,0,w+.08,h+.08,.14);
 const t=imageTex(768,Math.round(768*h/w),(c,W,H)=>{
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle='#55201925';for(let j=0;j<90;j++)c.fillRect(rand()*W,rand()*H,rand()*155,rand()*5);
 c.strokeStyle='#4e201b77';c.lineWidth=7;c.strokeRect(6,6,W-12,H-12);
 c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='1000 '+H*1.03+'px Georgia,serif';c.fillText(label,W/2,H*.555,W*.925);
 for(let i of [.025,.975])for(let j of [.12,.88]){c.beginPath();c.arc(i*W,H*j,6,0,tau);c.fillStyle='#482726';c.fill()}
 });panel(g,t,0,0,.076,w,h);return g
}
function lantern(p,x,y,z,k=1){let g=group(p,x,y,z);g.scale.setScalar(k);log(g,windowLight,0,0,0,.17,.4,6);log(g,metal,0,.27,0,.27,.2,6,.12);log(g,coal,0,-.23,0,.21,.08,6);for(let i=0;i<6;i++)log(g,metal,.17*sin(i*pi/3),0,.17*cos(i*pi/3),.015,.4);glow(g,0,0,.09,1.6)}
function block(x,z,w,d){colliders.push([x,z,w*.5+.32,d*.5+.32])}
function wallwin(p,x,y,z,w,h,r=0){let a=group(p,x,y,z);a.rotation.y=r;
 box(a,dark,0,0,0,w+.22,h+.22,.15);box(a,windowLight,0,0,.09,w,h,.04);for(let m of [-1,1])box(a,wood,0,0,.14,.065,h*1.14,.06).rotation.z=m*.38;
 box(a,wood,0,0,.16,w,.075,.05);box(a,oak,0,-h/2-.1,.13,w+.28,.13,.35);glow(a,0,0,.23,w*1.9,0xffbb4a,.29)}


const plank=[0x8e5033,0x714031,0x955734,0x824229,0x9c5d3b],slate=[0x304559,0x3c5960,0x345055,0x3d4c60],bindings=[0x9e3026,0x3e7370,0xae7a31,0xc05835,0x393348,0xa9a374,0x563144,0x527954];
const blue=lit(0x8efffb),amber=lit(0xffca6d);
function rug(x,z,w,h,lab=false){
 let t=imageTex(512,900,(c,W,H)=>{
  c.fillStyle=lab?'#255065':'#882c27';c.fillRect(0,0,W,H);
  c.strokeStyle='#e3ae58';c.lineWidth=7;
  for(let d of [14,27,64])c.strokeRect(d,d,W-2*d,H-2*d);
  c.fillStyle='#ffdc86';
  for(let i=0;i<18;i++)for(let a of [46,W-46]){c.save();c.translate(a,52+i*47);c.rotate(pi/4);c.fillRect(-8,-8,16,16);c.restore()}
  c.translate(W/2,H/2);
  for(let i=0;i<3;i++){c.beginPath();c.arc(0,0,85+i*36,0,tau);c.stroke()}
  for(let i=0;i<12;i++){c.rotate(pi/6);c.fillRect(-6,88,12,30)}
  c.font='bold 124px Georgia';c.textAlign='center';c.fillText(lab?'Σ':'?',0,42);
  for(let j of [-240,240]){c.save();c.translate(0,j);c.rotate(pi/4);c.strokeRect(-42,-42,84,84);c.restore()}
 });panel(set,t,x,.018,z,w,h).rotation.x=-pi/2
}
box(set,dark,0,-.17,-1,17,.25,23);
for(let i=0;i<38;i++)for(let j=0;j<5;j++)box(set,j<2?pick(slate):pick(plank),(i-18.5)*.443,-.051,-10+j*4.4,.435,.1,4.39);
rug(0,3.04,3.75,9.3);rug(0,-7.15,3.82,7.44,true);
for(let s of [-1,1]){
 for(let i=0;i<19;i++){
  const y=.18+i*.36;
  if(s>0)box(set,pick(slate),0,y,-12.1,17,.352,.22);
  if(s>0)box(set,pick(plank),0,y,10.05,17,.352,.22);
  box(set,pick(plank),s*8.34,y,3.6,.24,.352,13.07);
  box(set,pick(slate),s*8.34,y,-7.55,.24,.352,9.3);
  if(y<3.72)box(set,pick(plank),s*5.31,y,-2.91,6.17,.352,.32)
 }
 for(let z of [-11.74,-7.6,-2.91,1.25,5.55,9.72]){
   box(set,dark,s*8.07,2.44,z,.38,4.9,.38);
   rod(set,wood,[s*8.09,3.38,z],[s*6.37,4.82,z],.21,6);
   rod(set,wood,[s*8.2,4.72,z],[0,7.58,z],.23,7);
   if(s>0)box(set,wood,0,4.9,z,16.3,.28,.32)
 }
 box(set,wood,s*2.15,2.26,-2.9,.35,4.56,.54);
 rod(set,dark,[s*2.13,2.75,-2.89],[s*1.16,3.86,-2.89],.21,6);
 box(set,0x4c3028,s*4.19,6.31,-1,8.94,.18,23).rotation.z=-s*.337;
 for(let z of [3.47,7.7,-5.27,-9.6]){
  wallwin(set,s*8.04,2.4,z,2.45,2.85,-s*pi/2);
  box(set,wood,s*7.9,.74,z,.36,.15,3.06)
 }
 for(let z of [2.4,8,-6.8]){
  rod(set,coal,[s*3.96,5.96,z],[s*3.96,3.63,z],.028);
  lantern(set,s*3.96,3.65,z,1.53)
 }
}
box(set,wood,0,5.45,-2.92,16.6,3.8,.39);
box(set,0x552d22,0,3.77,-2.91,16.68,.37,.54);
board(set,'ЛАБОРАТОРИЯ',0,3.99,-2.54,4.15,.62,'#ffcb71','#491f18',-.02);
board(set,'СУВЕНИРЫ',0,3.99,-3.28,3.31,.6).rotation.y=pi;
for(let j=0;j<23;j++){
 const x=(j-11)*.68,y=4.2+.013*x*x;
 if(j>0)rod(set,coal,[x-.68,4.2+.013*(x-.68)**2,-.54],[x,y,-.54],.017,4);
 const col=[0xffcf59,0xff6241,0x57ffd0,0xefbcff][j%4];
 orb(set,lit(col),x,y-.085,-.54,.063,.098,.063,1);glow(set,x,y-.085,-.54,.56,col,.76)
}
function shelf(x,z,rot=0){
 const g=group(set,x,0,z);g.rotation.y=rot;
 box(g,dark,0,1.95,0,2.22,3.9,.4);
 for(let i of [-1,1])box(g,wood,i*1.12,1.96,.21,.15,3.93,.48);
 for(let j=0;j<6;j++){
  const y=.22+j*.71;
  box(g,oak,0,y,.27,2.4,.105,.62);
  if(j===5)break;
  if(j===3||j===1){
   for(let i=0;i<5;i++){
    const c=pick(bindings),a=.43*(i-2);
    log(g,c,a,y+.26,.33,.15,.4,9,.83);log(g,cream,a,y+.3,.33,.153,.126,9);log(g,dark,a,y+.51,.33,.09,.13)
   }
  }else{
   for(let i=0;i<12;i++){
    let h=.36+rand()*.28,a=(i-5.5)*.17;
    box(g,pick(bindings),a,y+.06+h/2,.32,.151,h,.32);
    box(g,cream,a,y+.04+h*.78,.49,.136,.047,.012)
   }
  }
 }
}
for(let s of [-1,1]){
 shelf(s*6.55,-2.38);shelf(s*6.54,-11.7);shelf(s*3.71,-11.7);
 wallwin(set,s*3.62,2.35,-2.68,1.84,2.22);
 lantern(set,s*2.18,2.42,-2.35,1.24);
 box(set,metal,s*2,2,-11.6,.23,4,.26)
}
const gateway=group(set,0,2.31,-11.22);
for(let j=0;j<3;j++)mesh(gateway,new T.TorusGeometry(1.34+.15*j,j===1?.052:.09,6,48),j===1?blue:metal,0,0,0);
for(let i=0;i<12;i++)box(gateway,blue,1.79*sin(i*pi/6),1.79*cos(i*pi/6),0,.072,.16,.17).rotation.z=-i*pi/6;
glow(gateway,0,0,.03,4.52,0x23dbfa,.53);
board(gateway,'GA4',0,0,.1,1.33,.68,'#77eedc','#122a30');
for(let s of [-1,1]){
 box(set,metal,s*6.36,1.13,-8.13,2.31,2.24,1.48);
 for(let i=0;i<5;i++){
   box(set,coal,s*6.36,.32+i*.41,-7.36,2.12,.34,.09);
   for(let k=0;k<8;k++)box(set,pick([blue,amber,red]),s*6.36-.89+k*.23,.32+i*.41,-7.284,.11,.08,.08)
 }
 block(s*6.36,-8.13,2.36,1.5)
}
box(set,wood,0,1.75,9.86,2.5,3.5,.29);board(set,'ВЫХОД',0,2.47,9.65,1.83,.56).rotation.y=pi;orb(set,cream,-.83,1.51,9.6,.107);
block(-5.3,-2.91,6.5,.68);block(5.3,-2.91,6.5,.68);block(0,-11.52,16,1.5);
for(let s of [-1,1])block(s*6.63,-2.14,2.39,.75);
const hallLight=light(0,3.9,1,0xff9842,26,10);
light(0,3,-8.2,0x32d4fa,27,9);light(-4,3,6,0xffbf55,12,9);light(4,3,6,0xffbf55,12,9);

const places=[[-2.92,-.55,1.92],[2.98,-.55,2.52],[-1.74,-9.41,2.54],[1.74,-9.41,1.96],[-5.01,1.21,2.58],[5.05,1.16,1.14]];
const pins=[...$('pins').children],people=[];
function desk(x,z,i){
 const g=group(set,x,0,z);box(g,wood,0,.49,0,1.68,.98,.89);box(g,oak,0,1,0,1.92,.133,1.06);
 for(let j of [-.54,0,.54]){box(g,dark,j,.55,.461,.49,.63,.055);orb(g,cream,j,.64,.501,.04)}
 if(i===2||i===3){
   box(g,metal,0,1.24,0,.14,.53,.18);box(g,coal,0,1.63,0,1.49,.89,.24);
   for(let j=0;j<6;j++)box(g,j%3?blue:amber,-.53,1.94-j*.11,.128,.17,.036,.01);
   for(let j=0;j<6;j++){let h=.14+rand()*.45;box(g,j%2?blue:amber,-.24+.143*j,1.32+h*.5,.13,.09,h,.018)}
   box(g,metal,0,1.12,.33,1.1,.07,.29);
 }else{
   lantern(g,-.54,1.42,.03,1.16);
   for(let j=0;j<4;j++){let a=box(g,pick(bindings),.31,1.12+j*.111,0,.79,.099,.52);a.rotation.y=rand()*.39}
 }
 block(x,z,1.9,1.06)
}
desk(-4.46,-.65,0);desk(4.44,-.64,1);desk(-4.27,-9.37,2);desk(4.27,-9.37,3);
for(let s of [-1,1]){
 const g=group(set,6.74*s,0,1.02);
 box(g,wood,0,.51,0,1.28,1,1.72);box(g,oak,0,1.06,0,1.39,.12,1.8);
 if(s<0){box(g,metal,0,1.49,0,.86,.75,.66);board(g,'0.00',0,1.73,.34,.72,.26,'#edda8e','#502519')}
 else for(let j=0;j<6;j++){let x=rand()-.5;orb(g,red,x,1.22,rand()-.5,.142,.144,.143,1)}
 block(6.74*s,1.02,1.4,1.8)
}
const fakeShade=imageTex(90,90,(c)=>{let g=c.createRadialGradient(45,45,2,45,45,44);g.addColorStop(0,'#1f1021cc');g.addColorStop(1,'#39181b00');c.fillStyle=g;c.fillRect(0,0,90,90)});
places.forEach(([x,z,h],i)=>{
 const actor=pins[i].querySelector('canvas'),tex=new T.CanvasTexture(actor);tex.colorSpace=T.SRGBColorSpace;
  const body=mesh(scene,geo('upright',()=>new T.PlaneGeometry()),new T.MeshBasicMaterial({map:tex,alphaTest:.28,side:T.DoubleSide}),x,h/2+.03,z,h*crew[i][3]/crew[i][4],h,1);
 const shadow=panel(set,fakeShade,x,.033,z,h*.88,.87,true);shadow.rotation.x=-pi/2;shadow.material.transparent=true;shadow.material.depthWrite=false;
 const a=art[Number(i===5)];
 function redraw(){
   showActor(actor,i);
   const texture=new T.CanvasTexture(actor);texture.colorSpace=T.SRGBColorSpace;
   body.material.map=texture;body.material.needsUpdate=true;tex.dispose()
 }
 if(!a.complete||!a.naturalWidth)a.addEventListener('load',redraw,{once:true});else redraw();
 people.push(body);block(x,z,.72,.53)
});
// Batch repeated static geometry while keeping interactive meshes separate.
set.updateMatrixWorld(true);
const batches=new Map(),tmp=[];
set.traverse(m=>{if(!m.isMesh)return;let k=m.geometry.uuid+m.material.uuid+m.castShadow;if(!batches.has(k))batches.set(k,[]);batches.get(k).push(m)});
for(const arr of batches.values()){
 if(arr.length<2)continue;
 const m=arr[0],ins=new T.InstancedMesh(m.geometry,m.material,arr.length);ins.castShadow=m.castShadow;ins.receiveShadow=true;
 arr.forEach((v,i)=>{ins.setMatrixAt(i,v.matrixWorld);v.removeFromParent()});scene.add(ins)
}
const bill=group(scene,0,2.35,-1.7),ink=lit(0x16121c),gold=lit(0xffdf38),iris=group(bill,0,.05,.16);
const shape=new T.Shape();shape.moveTo(-1,-.77);shape.lineTo(1,-.77);shape.lineTo(0,1.08);shape.closePath();
const tri=new T.ExtrudeGeometry(shape,{depth:.19,bevelEnabled:true,bevelSize:.034,bevelThickness:.033,bevelSegments:1});
mesh(bill,tri,ink,0,0,-.116,1.04,1.04,1);
mesh(bill,tri,gold,0,0,-.089);
const seam=lit(0xe4ac21);
for(let i=0;i<3;i++){let y=-.6+i*.16,w=.98-.54*(y+.77);box(bill,seam,0,y,.145,w*2,.017,.007);
 for(let x=-.77+i%2*.18;x<w;x+=.38)if(Math.abs(x)<w)box(bill,seam,x,y-.08,.145,.016,.16,.008)}
orb(iris,ink,0,0,0,.473,.314,.087,3);orb(iris,lit(0xffffeb),0,0,.014,.446,.289,.092,3);
const pupil=orb(iris,ink,0,0,.105,.061,.266,.036,2);
for(let i=-1;i<=1;i++)for(let s of [-1,1])rod(iris,ink,[i*.21,s*(.291-.042*i*i),.01],[i*.29,s*(.421-.062*i*i),.01],.017);
log(bill,ink,0,1.14,0,.343,.066,24);log(bill,ink,0,1.46,0,.16,.65,20);log(bill,0x423243,0,1.239,0,.17,.082,20);
const hands=[];
for(let s of [-1,1]){
 log(bill,ink,s*.087,-.452,.19,.138,.18,4,0).rotation.z=s*pi/2;
 const arm=group(bill,s*.67,-.23,.02);hands.push(arm);
 rod(arm,ink,[0,0,0],[.4*s,-.22,.08],.043);rod(arm,ink,[.4*s,-.22,.08],[.68*s,.12,.17],.042);
 orb(arm,ink,.68*s,.12,.17,.08,.08,.07,1);
 for(let i=0;i<3;i++)rod(arm,ink,[.68*s,.12,.17],[s*(.68+i*.09),.27-.055*i,.17],.026);
 const leg=group(bill,s*.29,-.77,0);rod(leg,ink,[0,0,0],[s*.08,-.24,.05],.044);rod(leg,ink,[s*.08,-.24,.05],[-s*.03,-.52,.04],.045);orb(leg,ink,.014*s,-.51,.09,.08,.075,.122,1)
}
glow(bill,0,.08,-.36,4,0xffcb29,.43);
const spark=glow(hands[1],.72,.47,.12,1.22,0x57faff,1);
const flame=orb(hands[1],lit(0x6fffff),.72,.41,.13,.099,.156,.095,1);
bill.scale.setScalar(.52);
const cameraPos=camera.position,lab=$('lab'),porch=$('porch'),switchRoom=$('switchRoom'),billTag=$('spirit'),keys=new Set();
let yaw=0,pitch=-.115,drag,previous=0,flight=null,inLab=false,stopped=false,walking=false;
function size(){
 const w=innerWidth,h=innerHeight;camera.aspect=w/h;
 camera.fov=clamp(57/Math.min(1,camera.aspect/.95),56,camera.aspect<.4?101:92);
 camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.55,devicePixelRatio));renderer.setSize(w,h)
}
function jump(toLab=false,instant=false){
 keys.clear();drag=null;
 const dest=V(0,2.34,toLab?-3.68:8.42);
 if(instant||still||Math.abs(cameraPos.z-dest.z)<.25){cameraPos.copy(dest);yaw=0;pitch=-.115;flight=null}
 else flight={from:cameraPos.clone(),to:dest,t:0,yaw:yaw%tau,pitch};
}
function going(){
 const labSide=cameraPos.z< -2.95;
 if(labSide!==inLab){inLab=labSide;lab.textContent=inLab?'К стойкам':'В лабораторию'}
}
function advance(dt){
 if(flight){
  flight.t=Math.min(1,flight.t+dt*.88);
  let u=flight.t,t=u*u*(3-2*u);
  cameraPos.lerpVectors(flight.from,flight.to,t);cameraPos.x=flight.from.x*(1-clamp(t*3,0,1));
  yaw=(1-t)*flight.yaw;pitch=flight.pitch*(1-t)-.115*t;
  if(u===1)flight=null;return
 }
 const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
 yaw+=axis('ArrowLeft','ArrowRight')*dt*1.72;
 const f=clamp(axis('KeyW','KeyS')+axis('ArrowUp','ArrowDown'),-1,1),r=axis('KeyD','KeyA');
 if(!f&&!r)return;
 const rate=dt*4.32/Math.hypot(f,r),dx=(r*cos(yaw)-f*sin(yaw))*rate,dz=(-r*sin(yaw)-f*cos(yaw))*rate;
 const clear=(x,z)=>Math.abs(x)<7.46&&z>-10.49&&z<9.3&&!colliders.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d);
 if(clear(cameraPos.x+dx,cameraPos.z))cameraPos.x+=dx;
 if(clear(cameraPos.x,cameraPos.z+dz))cameraPos.z+=dz;
 cameraPos.y+=(1.68-cameraPos.y)*Math.min(1,dt*4)
}
function blocked(){return !!document.querySelector('dialog[open]')}
function active(i){if(i===6)deal();else pins[i].click()}
function marker(b,p,i){
 let v=p.clone().project(camera),x=(1+v.x)*innerWidth/2,y=(1-v.y)*innerHeight/2;
 const hide=v.z<0||v.z>1||x<35||x>innerWidth-35||y<78||y>innerHeight-65||((i===2||i===3)!==inLab&&i!==6)||(i===6&&inLab);
 b.hidden=hide;if(hide)return;
 b.style.left=clamp(x,52,innerWidth-52)+'px';b.style.top=y+'px'
}
function tick(t){
 if(stopped)return;
 requestAnimationFrame(tick);
 if(blocked()||document.hidden){keys.clear();drag=null;previous=t;return}
 if(t-previous<25)return;
 const dt=Math.min(.07,(t-previous)/1000);previous=t;t=still?0:t/1000;
 advance(dt);going();
 camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld();
 bill.position.y=2.24+.11*sin(t*1.47);bill.lookAt(cameraPos);bill.rotateZ(.09*sin(t*1.5));
 iris.scale.y=1-.96*Math.pow(Math.max(0,cos(t*1.6+2)),170);pupil.position.x=.101*sin(t);
 hands[0].rotation.z=.28*sin(t*1.9);hands[1].rotation.z=.16*sin(t*2.25);spark.material.opacity=.83+.17*sin(8*t);
 hallLight.intensity=(lamp?9:31)+.75*sin(t*4);hemi.intensity=lamp?.88:1.26;
 people.forEach((v,i)=>{v.rotation.y=Math.atan2(cameraPos.x-v.position.x,cameraPos.z-v.position.z);marker(pins[i],V(v.position.x,.02,v.position.z),i)});
 marker(billTag,V(0,1.34,-1.7),6);
 renderer.render(scene,camera)
}
const ray=new T.Raycaster();
canvas.onpointerdown=e=>{if(e.button||flight)return;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:yaw,b:pitch}};
canvas.onpointermove=e=>{if(!drag)return;yaw=drag.a+(drag.x-e.clientX)*.005;pitch=clamp(drag.b+(drag.y-e.clientY)*.005,-1.16,1.19)};
canvas.onlostpointercapture=()=>drag=null;
canvas.onpointerup=e=>{
 if(!drag||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)return;
 drag=null;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);
 const target=ray.intersectObjects(people,false).find(a=>[2,3].includes(people.indexOf(a.object))===inLab);
 if(target)return active(people.indexOf(target.object));
 if(ray.intersectObject(bill,true).some(a=>a.object.isMesh))return deal();
 let aim=ray.ray.closestPointToPoint(V(0,2.13,-2.91),V());
 if(aim.distanceTo(V(0,2.13,-2.91))<2.22)return jump(!inLab);
 aim=ray.ray.closestPointToPoint(V(0,1.67,9.76),V());
 if(aim.distanceTo(V(0,1.67,9.76))<1.46)porch.click()
};
function keyDown(e){
 if(blocked()||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.code==='KeyE'&&!e.repeat){
   const ranked=people.map((p,i)=>({i,dist:p.position.distanceTo(cameraPos)})).filter(item=>[2,3].includes(item.i)===inLab).sort((a,b)=>a.dist-b.dist);
   if(ranked[0].dist<3.12)active(ranked[0].i);else if(Math.hypot(cameraPos.x,cameraPos.z+2.9)<2.57)jump(!inLab);else $('continue').click()
 }
 if(e.code.startsWith('Arrow'))e.preventDefault();keys.add(e.code)
}
size();jump(false,true);
addEventListener('keydown',keyDown);addEventListener('keyup',e=>keys.delete(e.code));addEventListener('resize',size);addEventListener('blur',()=>keys.clear());
document.querySelectorAll('#insidePad button').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)};b.onlostpointercapture=()=>keys.delete(b.dataset.key)});
lab.onclick=()=>jump(!inLab);switchRoom.onclick=roster;window.resetCabin=()=>jump(inLab,true);
field.prepend(canvas);field.classList.add('inside');
canvas.addEventListener('webglcontextlost',()=>{stopped=true;field.classList.remove('inside');canvas.remove();for(const b of [...pins,billTag]){b.hidden=false;b.style.removeProperty('left');b.style.removeProperty('top')}removeEventListener('keydown',keyDown)});
tick(performance.now()+30)
}