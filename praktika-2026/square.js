function buildSquare(scene, glow, state) {
  const T = THREE, {sin,cos,PI} = Math, tau = PI*2;
  const complete = state.done.length === 10;
  const snow = 0xe7f5ff, gold = 0xffc15e, pine = 0x104e47, coal = 0x172039, red = 0xc92244;
  const palette = [[0xffbc47,0xffedac,0xff704a],[0x5dffee,0x78baff,0xddaaff],[0xff78a4,0xffecdf,0xe04473]][state.tint];
  let seed = 59;
  function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  scene.background = new T.Color(0x101c43);
  scene.fog = new T.FogExp2(0x233666,.024);
  scene.add(new T.HemisphereLight(0xfff1ff,0x927caa,1.55));
  const moonlight = new T.DirectionalLight(0xb7d4ff,1.8);
  moonlight.position.set(-7,12,6);
  scene.add(moonlight);
  const shapes = {
    ball:new T.SphereGeometry(1,10,7), box:new T.BoxGeometry(),
    cone:new T.ConeGeometry(1,1,9), pole:new T.CylinderGeometry(1,1,1,10)
  };
  const batches = new Map(), part = new T.Object3D();
  function add(shape,c,x,y,z,w,h=w,d=w,lit=false,ry=0,rx=0,rz=0) {
    const key = shape + lit;
    if (!batches.has(key)) batches.set(key,{shape,lit,parts:[]});
    part.position.set(x,y,z);
    part.scale.set(w,h,d);
    part.rotation.set(rx,ry,rz,'YXZ');
    part.updateMatrix();
    batches.get(key).parts.push([part.matrix.clone(),new T.Color(c)]);
  }
  const ball = (...args) => add('ball',...args);
  const box = (...args) => add('box',...args);
  const cone = (...args) => add('cone',...args);
  function bulb(x,y,z,c,r=.06) { ball(c,x,y,z,r,r,r,true); }
  const sky = new T.Mesh(new T.SphereGeometry(80,48,32),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 dir;
      void main(){
        vec3 p=normalize(dir);
        float belt=.46+.12*sin(p.x*5.+p.z*2.)+.04*sin(p.x*13.);
        float aurora=exp(-abs(p.y-belt)*11.)*(.6+.3*sin(47.*p.x)+.1*sin(179.*p.x));
        vec3 sky=mix(vec3(.43,.48,.75),vec3(.028,.054,.19),smoothstep(.0,.68,p.y));
        gl_FragColor=vec4(sky+vec3(.012,.28,.22)*aurora,1.);
      }`
  }));
  scene.add(sky);
  const moon = new T.Mesh(new T.SphereGeometry(2.4,32,20),new T.MeshBasicMaterial({color:0xfff5cc,fog:false}));
  moon.position.set(-11,18.3,-34);
  scene.add(moon);
  glow(scene,-11,18.3,-34,19,0xffedcb,.6);
  const stars=[];
  for(let i=0;i<1200;i++) stars.push((rand()-.5)*95,rand()*44+6,(rand()-.5)*95);
  const points = a => new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(a,3));
  scene.add(new T.Points(points(stars),new T.PointsMaterial({color:0xfff9d8,size:.085,fog:false})));
  const ground = new T.Mesh(new T.PlaneGeometry(130,130),new T.MeshLambertMaterial({color:0x9caed4}));
  ground.rotation.x = -PI/2;
  scene.add(ground);
  // Concentric paths and blue contact shadows in the snow.
  for(let i=0;i<57;i++) {
    const a=i*tau/57;
    box(0x8c9fbf,4.6*sin(a),.007,4.6*cos(a),.46,.018,.8,false,a);
  }
  for(let i=0;i<30;i++) {
    const a = i*tau/30, r = (cos(a)>.42?52:30)+rand()*12, h=10+rand()*12;
    cone(0x536298,sin(a)*r,h/2,cos(a)*r,9,h,9);
    cone(0xa6c7f5,sin(a)*r,h*.8,cos(a)*r,3.8,h*.43,3.8);
  }
  function fir(x,z,h) {
    add('pole',0x513034,x,h*.24,z,.18,h*.48,.18);
    for(let i=0;i<5;i++) {
      const r=h*(.26-i*.037), y=h*(.32+i*.13);
      cone(pine,x,y,z,r,h*.4,r);
      cone(snow,x,y+h*.047,z,r*.91,h*.36,r*.91);
    }
    ball(0xc8dbff,x,0,z,h*.23,.32,h*.24);
  }
  for(let s of [-1,1]){
    for(let i=0;i<19;i++)fir(s*(8.4+rand()*9),27+rand()*12,3+rand()*7);
    for(let i=0;i<9;i++)fir(s*(2+rand()*8),38+rand()*5,4+rand()*5);
  }
  for(const s of [-1,1]){
    for (const z of [-6.5,6,15]) fir(10*s,z,4+rand()*2);
    fir(s*5.2,-7,4.3);
    for(const z of [-4,4.4,12.5,17,25,30,34]) {
      const x = s*(z>=25?3.5:z===17?5:z===12.5?7:6.5);
      ball(0x7d8eb2,x,.005,z,.69,.038,.51);
      add('pole',coal,x,1.5,z,.085,3,.085);
      add('pole',coal,x,.35,z,.21,.7,.21);
      for(const y of [.7,2.1,2.63,3.32]) add('pole',gold,x,y,z,.16,.09,.16);
      box(0xffdc83,x,2.98,z,.42,.67,.42,true);
      for(const i of [-.21,.21]) for(const j of [-.21,.21]) box(coal,x+i,2.98,z+j,.04,.7,.04);
      cone(coal,x,3.51,z,.49,.42,.49);
      cone(snow,x,3.58,z,.42,.35,.42);
      glow(scene,x,3,z,3.3,0xffbc48,.74);
      for(let j=0;j<12;j++) ball(pine,x+cos(j*tau/12)*.29,1.98+sin(j*tau/12)*.29,z+.14,.12);
      for(const side of [-1,1]) ball(red,x+.12*side,2.29,z+.27,.15,.1,.07);
    }
  }
  ball(0x667ca4,0,0,0,3.3,.055,3.3);
  add('pole',0x593237,0,2,0,.4,4,.4);
  // Sloping boughs with individual tufts and uneven snow caps.
  for (let layer=0;layer<12;layer++) {
    const y=1.05+layer*.49, radius=2.83-layer*.205;
    cone(layer%2 ? 0x0b443d : 0x10554e,0,y+.54,0,radius,1.65,radius);
    const n=32-layer*2;
    for(let j=0;j<n;j++){
      const a = j*tau/n+layer*1.1, r = radius*(.72+rand()*.1);
      const x=r*sin(a),z=r*cos(a), width=radius*PI/n*1.6;
      const b = y+rand()*.23;
      ball([0x146052,0x12675b,0x19725a][j%3],x,b,z,width,.29,radius*.32,false,a,.32);
      if (rand()<.72) ball(0xd8f0ff,x,b+.19,z,width*.91,.165,radius*.31,false,a,.32);
    }
  }
  for(let i=0;i<255;i++){
    const u=i/254,a=u*6*tau, y=1.13+5.68*u+.13*sin(a*3);
    const r=3.12-2.74*u,x=sin(a)*r,z=cos(a)*r;
    const c=palette[i%3];
    bulb(x,y,z,c,i%4?.055:.085);
    if(i%5===0) glow(scene,x,y,z,.88,c,.84);
    if(i%4===0){
      const size=.12+rand()*.075;
      ball([red,gold,0x52cfcd,0xb02c5a][(i/4)%4],x,y-.22,z,size);
      bulb(x+.04,y-.17,z+size*.87,0xffe6c1,.029);
    }
  }
  const starShape = new T.Shape();
  for(let i=0;i<10;i++){
    const r=i%2?.33:.74, a=i*PI/5;
    starShape[i?'lineTo':'moveTo'](r*sin(a),r*cos(a));
  }
  starShape.closePath();
  const star = new T.Mesh(new T.ExtrudeGeometry(starShape,{depth:.12,bevelThickness:.05,bevelSize:.04,bevelSegments:1}),new T.MeshBasicMaterial({color:0xffdf77}));
  star.position.y=7.43;
  scene.add(star);
  glow(scene,0,7.44,.2,4.8,0xffc140,.88);
  for(let i=0;i<18+state.done.length;i++) {
    const a=i*2.4, r=1.8+rand()*.92,x=r*sin(a),z=r*cos(a),w=.35+rand()*.5;
    box([red,0x139689,0x704180,gold][i%4],x,w/2,z,w,w,w,false,a);
    for (const j of [0,PI/2]) box(0xffd989,x,w/2,z,.085,w+.02,w+.02,false,a+j);
    ball(red,x,w+.07,z,.17,.09,.1);
  }
  // The train consists of independent carriages following the circular track.
  for(const r of [3.38,3.72]) {
    const rail = new T.Mesh(new T.TorusGeometry(r,.037,5,96),new T.MeshLambertMaterial({color:0x53333a}));
    rail.rotation.x=PI/2; rail.position.y=.07; scene.add(rail);
  }
  for(let i=0;i<74;i++) box(0x664644,3.55*sin(i*tau/74),.036,3.55*cos(i*tau/74),.11,.06,.61,false,i*tau/74);
  const parade=buildParade(scene,glow,state);
  const friends=buildFriends(scene,glow,state);
  for (const {shape,parts,lit} of batches.values()){
    const mesh=new T.InstancedMesh(shapes[shape],lit?new T.MeshBasicMaterial():new T.MeshLambertMaterial(),parts.length);
    parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);});
    scene.add(mesh);
  }
  const flakes=[];
  for(let i=0;i<2120;i++) flakes.push(rand()*30-15,rand()*19,rand()*52-14);
  const snowflakes=new T.Points(points(flakes),new T.PointsMaterial({color:complete?0xffdb72:0xffffff,size:.058,transparent:true,opacity:.87,depthWrite:false}));
  snowflakes.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
      'diffuseColor.a *= 1.0 - smoothstep(.19,.5,length(gl_PointCoord-.5));\n#include <opaque_fragment>');
  };
  scene.add(snowflakes);
  const village = buildVillage(scene,glow,state.count);
  const sparks=new T.Group();
  sparks.visible=false;
  scene.add(sparks);
  let sparklePositions;
  const trails=[];
  if(complete){
    for(let i=0;i<10;i++){
      const orbit=new T.Group();
      sparks.add(orbit);
      const gem=new T.Mesh(star.geometry,new T.MeshBasicMaterial({color:palette[i%3]}));
      gem.scale.setScalar(.23);
      orbit.add(gem);
      glow(orbit,0,0,.1,1.9,palette[i%3],.93);
      trails.push(orbit);
    }
    const data=new T.BufferGeometry();
    const positions=[], colors=[];
    for(let i=0;i<540;i++){
      const a=i*2.39996, r=4+rand()*12;
      positions.push(r*sin(a),rand()*16,r*cos(a)-4);
      colors.push(...new T.Color(palette[i%3]).toArray());
    }
    data.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    sparklePositions=data.attributes.position;
    data.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const glitter=new T.Points(data,new T.PointsMaterial({vertexColors:true,size:.11,transparent:true,opacity:.94,depthWrite:false,blending:T.AdditiveBlending}));
    glitter.material.onBeforeCompile=snowflakes.material.onBeforeCompile;
    sparks.add(glitter);
    const shine=new T.PointLight(0xffcc66,14,9);
    sparks.add(shine);
    shine.position.set(0,6.45,3.8);
  }
  function lightShow(elapsed){
    sparks.visible=elapsed!==null;
    if(!sparks.visible)return;
    const data=sparklePositions;
    for(let i=0;i<data.count;i++)data.setY(i,(i*2.357+elapsed*(.62+i%6*.09))%16);
    trails.forEach((orbit,i)=>{
      const a=i*tau/10+elapsed*.56;
      const lift=(elapsed*.138+i/10)%1;
      const r=4.4-2.7*lift;
      orbit.position.set(r*sin(a),lift*9+.5,r*cos(a));
      orbit.rotation.z=elapsed*.82+i;
      orbit.scale.setScalar(Math.sin(lift*PI));
    });
    data.needsUpdate=true;
  }
  function update(t,dt,camera){
    village(complete?t*2:(state.done.includes(1)?0:640));
    star.rotation.y=sin(t)*.5;
    parade.update(t,dt,camera);
    friends(t,camera);
    const positions=snowflakes.geometry.attributes.position;
    for(let i=0;i<positions.count;i++){
      positions.setY(i,(flakes[i*3+1]+19-(t*(.55+(i%7)*.09))%19)%19);
    }
    positions.needsUpdate=true;
    snowflakes.position.x=sin(t*.7)*.51;
  }
  return {update,parade,lightShow};
}
