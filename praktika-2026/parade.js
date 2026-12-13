// Moving models on the square. Coordinates are local to the snowman or carriage.
function buildParade(scene, glow, state) {
  const T=THREE;
  const {sin,cos,PI}=Math;
  const gold=0xffcc66, red=0xac1736, white=0xf5fbff, ink=0x172136, teal=0x11615b;
  const shapes={
    round:new T.SphereGeometry(1,20,14), box:new T.BoxGeometry(),
    tube:new T.CylinderGeometry(1,1,1,20), cone:new T.ConeGeometry(1,1,16)
  };
  const finishes=new Map();
  function group(parent,x,y,z) {
    const obj=new T.Group();
    obj.position.set(x,y,z);
    parent.add(obj);
    return obj;
  }
  function part(parent,shape,color,x,y,z,w,h=w,d=w){
    if(!finishes.has(color)){
      finishes.set(color,new T.MeshPhongMaterial({color,shininess:24}));
    }
    const mesh=new T.Mesh(shapes[shape],finishes.get(color));
    mesh.scale.set(w,h,d);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  const man=group(scene,4.2,0,5);
  part(man,'round',0x8397bf,0,.01,0,.85,.025,.66);
  part(man,'round',white,0,.54,0,.66,.61,.65);
  const mid=group(man,0,1.31,0);
  part(mid,'round',white,0,0,0,.53,.52,.52);
  for(const y of [-.21,0,.2]) part(mid,'round',ink,0,y,Math.sqrt(.52**2-y*y),.061);
  const wave=group(mid,.39,.02,0);
  for(const s of [-1,1]){
    const arm=s===1?wave:group(mid,-.39,.02,0);
    part(arm,'tube',0x603028,.28*s,.09,0,.035,.68,.035).rotation.z=-1.24*s;
    part(arm,'tube',0x603028,.49*s,.26,0,.026,.29,.026).rotation.z=.34*s;
    part(arm,'round',red,.66*s,.22,0,.16,.12,.13).rotation.z=s*.52;
    part(arm,'round',red,.59*s,.33,0,.067);
  }
  const head=group(man,0,2.04,0);
  part(head,'round',white,0,0,0,.426);
  for(const s of [-1,1]){
    part(head,'round',ink,.151*s,.061,.398,.046,.062,.032);
    part(head,'round',white,.151*s-.011,.085,.425,.014);
    part(head,'round',0xf3a4a8,.245*s,-.056,.34,.06,.035,.023);
  }
  for(let i=-2;i<=2;i++) part(head,'round',ink,i*.066,-.15+i*i*.012,.4-i*i*.004,.02);
  part(head,'cone',0xff7514,0,-.015,.554,.078,.35,.078).rotation.x=PI/2;
  const hat=group(man,0,2.36,0);
  part(hat,'tube',ink,0,.23,0,.318,.47,.318);
  part(hat,'tube',ink,0,0,0,.49,.068,.49);
  part(hat,'tube',red,0,.107,0,.324,.117,.324);
  part(hat,'round',white,0,.46,0,.319,.048,.319);
  for(let i=0;i<3;i++) part(hat,'round',gold,.14+i*.055,.08+i%2*.055,.29-i*.038,.042);
  const scarf=group(man,0,1.678,0);
  const band=part(scarf,'round',red,0,0,0,.455,.14,.455);
  const tail=part(scarf,'box',red,.23,-.216,.45,.18,.51,.077);
  tail.rotation.z=.14;
  for(let j=0;j<2;j++)part(scarf,'box',gold,.256,-.404+j*.058,.492,.18,.024,.01).rotation.z=.14;
  const fabrics=[red,teal,0x743c99];
  function dress(index) {
    band.material.color.setHex(fabrics[index]);
  }
  // Give fabric its own material so changing the scarf leaves the train red.
  band.material=tail.material=band.material.clone();
  dress(state.scarf);
  const pieces=[mid,head,hat];
  const targets=pieces.map(p=>p.position.clone());
  const starts=[[-1.28,.5,.04],[1.29,.42,.04],[.67,.06,.65]];
  let moving=null;
  function arrange(step) {
    moving=null;
    pieces.forEach((p,i)=>{
      if(i<step) p.position.copy(targets[i]);
      else p.position.set(...starts[i]);
    });
    scarf.visible=step===3;
  }
  arrange(state.done.includes(8)?3:0);
  function stack(step,reduced) {
    if(reduced){arrange(step+1);return;}
    moving={step,elapsed:0,from:pieces[step].position.clone()};
  }
  const train=group(scene,0,0,0), wheels=[];
  for(let i=0;i<4;i++){
    const a=-i*.34;
    const carriage=group(train,3.55*sin(a),0,3.55*cos(a));
    carriage.rotation.y=a;
    const body=i%2?teal:red;
    part(carriage,'box',ink,0,.328,0,1.07,.116,.61);
    part(carriage,'box',gold,0,.394,0,1.03,.041,.622);
    for(const x of [-.314,.314]){
      const axle=group(carriage,x,.207,0);
      wheels.push(axle);
      for(const s of [-1,1]){
        part(axle,'tube',ink,0,0,s*.22,.143,.09,.143).rotation.x=PI/2;
        part(axle,'tube',red,0,0,s*.27,.106,.017,.106).rotation.x=PI/2;
        part(axle,'round',gold,0,.056,s*.286,.031);
      }
    }
    if(i===0){
      part(carriage,'box',red,-.285,.67,0,.47,.53,.56);
      part(carriage,'box',gold,-.285,.779,0,.31,.22,.571);
      part(carriage,'box',red,-.285,.779,0,.034,.22,.584);
      part(carriage,'box',teal,-.285,.978,0,.67,.092,.73);
      part(carriage,'tube',teal,.197,.604,0,.229,.565,.229).rotation.z=PI/2;
      for(const x of [.018,.424]) part(carriage,'tube',gold,x,.604,0,.238,.055,.238).rotation.z=PI/2;
      part(carriage,'tube',ink,.284,.92,0,.086,.284,.086);
      part(carriage,'tube',gold,.284,1.065,0,.127,.068,.127);
      part(carriage,'round',0xfff6af,.497,.626,0,.103);
      glow(carriage,.57,.63,0,.92,0xffcf63,.94);
    }else{
      part(carriage,'box',body,0,.508,0,1,.21,.56);
      for(let j=0;j<2;j++){
        const x=j?.216:-.216, h=.25+.053*((i+j)%3);
        part(carriage,'box',[red,gold,teal,white][i-j],x,.61+h/2,0,.38,h,.39);
        part(carriage,'box',i===1?white:gold,x,.61+h/2,0,.056,h+.009,.4);
        part(carriage,'round',red,x,.62+h,0,.089,.047,.048);
      }
    }
  }
  const steam=[];
  for(let i=0;i<9;i++){
    const puff=part(scene,'round',white,0,0,0,.1);
    puff.material=new T.MeshBasicMaterial({transparent:true,opacity:.32,depthWrite:false});
    steam.push(puff);
  }
  const drive={angle:0,speed:state.done.includes(9)?.47:0};
  function update(t,dt,camera){
    if(moving){
      const {step,from}=moving;
      moving.elapsed+=dt;
      const u=Math.min(1,moving.elapsed/.52);
      const obj=pieces[step];
      obj.position.lerpVectors(from,targets[step],u*u*(3-2*u));
      obj.position.y+=sin(PI*u)*.64;
      if(u===1)arrange(step+1);
    }
    if(scarf.visible){
      head.rotation.y=T.MathUtils.clamp(Math.atan2(camera.position.x-4.2,camera.position.z-5),-.7,.7);
      wave.rotation.z=.53+.32*sin(t*3);
      hat.rotation.z=.08+.054*sin(t*2);
    }
    drive.angle+=drive.speed*dt;
    train.rotation.y=drive.angle;
    for(const wheel of wheels)wheel.rotation.z=-drive.angle*24;
    steam.forEach((puff,i)=>{
      const life=(t*.86+i/steam.length)%1;
      const a=drive.angle+.08-life*.29;
      puff.visible=drive.speed>0;
      puff.scale.setScalar(.046+.143*life);
      puff.material.opacity=.5*(1-life);
      puff.position.set(3.55*sin(a),1.116+life*.862,3.55*cos(a));
    });
  }
  return {update,drive,arrange,stack,dress,pieces};
}
