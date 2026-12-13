function buildLake(scene,glow,state) {
  const T=THREE,{PI,sin,cos}=Math, tau=2*PI;
  const snow=0xeaf5ff, gold=0xffb33e, cream=0xffefce, red=0xce1d39;
  const iron=0x182744, wood=0x783635, mint=0x69ffef;
  let seed=8731;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  scene.fog=new T.FogExp2(0x465882,.028);
  scene.background=new T.Color(0x465882);
  const moonlight=new T.DirectionalLight(0xc5deff,1.8);
  moonlight.position.set(-7,10,5);
  scene.add(moonlight,new T.HemisphereLight(0xffeeff,0xa783b5,1.65));
  const clock={value:0}, lit={value:new T.Vector3()};
  // The sky and its rippled reflection share a moving curtain of light.
  const shader=(geo,fragmentShader,side=T.FrontSide)=>{
    const m=new T.Mesh(geo,new T.ShaderMaterial({
      uniforms:{time:clock,lit},side,
      vertexShader:`varying vec3 v;
        void main(){v=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
      fragmentShader:`varying vec3 v; uniform float time; uniform vec3 lit;
      vec3 sky(vec3 d){
        float u=d.x*4.+d.z*2.+time*.13;
        float wave=sin(u*2.)*.065+.025*sin(5.*u);
        float h=d.y-.24-wave;
        float ribbon=smoothstep(-.04,.02,h)*exp(-max(h,0.)*9.);
        float ray=.8+.15*sin(u*15.+d.y*3.)+.08*cos(u*63.);
        vec3 c=mix(vec3(.48,.47,.77),vec3(.033,.055,.20),smoothstep(.0,.48,d.y));
        return c+ribbon*ray*mix(vec3(.02,.63,.45),vec3(.47,.13,.61),.5+.5*sin(u+2.+h*9.));
      }`+fragmentShader
    }));
    scene.add(m);
    return m;
  };
  const sky=shader(new T.SphereGeometry(80,48,32),`
    void main(){gl_FragColor=vec4(sky(normalize(v-cameraPosition)),1.);}`,T.BackSide);
  const ice=shader(new T.PlaneGeometry(120,120),`
    vec3 gleam(vec3 d,vec3 source,vec3 color,float strength){
      vec3 q=normalize(source-cameraPosition)-d;
      return strength*color*exp(-length(q*vec3(13.,4.,13.)));
    }
    void main(){
      vec3 d=normalize(v-cameraPosition); d.y=-d.y;
      float ripple=sin(28.*v.z+sin(7.*v.x))+sin(v.x*8.+v.z*71.);
      d.x+=.018*ripple;
      vec3 c=sky(d)*.48+vec3(.03,.13,.23)+.013*ripple;
      c+=gleam(d,vec3(6.,2.,1.),vec3(.19,1.,.98),.75+lit.y);
      c+=gleam(d,vec3(-6.,2.8,3.),vec3(1.,.53,.1),.6+lit.x);
      c+=gleam(d,vec3(0.,8.5,-8.),vec3(1.,.68,.22),.63+lit.z);
      c+=vec3(.05,.4,.5)*exp(-.65*length(v.xz-vec2(6.,1.)));
      gl_FragColor=vec4(mix(c,vec3(.28,.35,.51),smoothstep(13.,36.,distance(v,cameraPosition))),1.);
    }`);
  ice.rotation.x=-PI/2;
  const moon=new T.Mesh(new T.SphereGeometry(2.4,40,28),new T.MeshBasicMaterial({color:cream,fog:false}));
  moon.position.set(-15,19,-42);
  scene.add(moon);
  glow(scene,-15,19,-42,21,0xffe6c6,.7);
  function dust(count,stars){
    const coords=[];
    for(let i=0;i<count;i++){
      const a=rand()*tau,r=stars?49:rand()*25;
      coords.push(r*cos(a),stars?7+rand()*43:rand()*17,r*sin(a));
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    const mesh=new T.Points(geo,new T.PointsMaterial({size:stars?.11:.055,fog:false,
      transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}));
    mesh.material.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
      'diffuseColor.a*=1.-smoothstep(.18,.5,length(gl_PointCoord-.5));\n#include <opaque_fragment>');
    scene.add(mesh);
    return mesh;
  }
  dust(1700,true);
  const flakes=dust(1750,false);
  const shapes={
    box:new T.BoxGeometry(),ball:new T.SphereGeometry(1,10,7),fir:new T.ConeGeometry(1,1,9),
    pole:new T.CylinderGeometry(1,1,1,32),roof:new T.ConeGeometry(1,1,24),
    bell:new T.LatheGeometry([[0,.5],[.55,.4],[.65,.24],[.75,-.21],[1,-.38],[1,-.5],[.82,-.5],[.6,-.23],[0,.2]].map(p=>new T.Vector2(...p)),24)
  };
  const batches={},part=new T.Object3D();
  function add(shape,c,x,y,z,w,h=w,d=w,on=false,roll=0,yaw=0,pitch=0){
    part.position.set(x,y,z);
    part.scale.set(w,h,d);
    part.rotation.set(pitch,yaw,roll,'YXZ');
    part.updateMatrix();
    const batch=batches[shape+on]??={shape,on,data:[]};
    batch.data.push([part.matrix.clone(),new T.Color(c)]);
  }
  const ball=(...args)=>add('ball',...args), box=(...args)=>add('box',...args);
  const pole=(...args)=>add('pole',...args);
  for(const s of [-1,1]){
    box(wood,s*2.35,2.1,15.7,.32,4.2,.34);
    box(gold,s*2.35,3.35,15.7,.42,.13,.44);
    box(cream,s*2.35,2.63,15.44,.24,.46,.24,true);
    glow(scene,s*2.35,2.63,15.28,2.7,gold,.75);
  }
  box(wood,0,3.89,15.7,5.5,.65,.38);
  box(snow,0,4.25,15.7,5.65,.18,.48);
  function fir(x,z,h){
    pole(wood,x,h*.17,z,h*.026,h*.32,h*.026);
    for(let i=0;i<5;i++){
      const r=h*(.24-.033*i),y=h*(.28+.132*i);
      add('fir',0x114353,x,y,z,r,h*.4,r,false,0,i);
      add('fir',snow,x,y+.05*h,z,.92*r,h*.36,.92*r,false,0,i);
    }
  }
  for(let i=0;i<105;i++){
    const a=tau*i/105,r=16+rand()*8,x=r*sin(a),z=2+r*cos(a);
    if(i%3===0){
      const h=7+rand()*8;
      add('fir',0x546399,2*x,h/2,2*z,9,h,9);
      add('fir',snow,2*x,h*.8,2*z,3.8,h*.43,3.8);
    }
    ball(snow,x,0,z,5,rand()*2+1,5);
    fir(x,z,4+rand()*6);
  }
  for(const s of [-1,1]){
    fir(5*s,-11.8,6);
    fir(11.9*s,5,8);
    for(let j=0;j<20;j++)ball(snow,s*(11.7+rand()),0,14-j*1.3,1.9,.45+rand(),2);
  }
  // Inlaid frost around the star and hairline fractures across the ice.
  const lines=[];
  function line(x,z,a,b){lines.push(x,.012,z,a,.012,b);}
  for(let i=0;i<120;i++){
    let x=rand()*25-12,z=rand()*27-11,a=rand()*tau;
    for(let j=0;j<8;j++){
      a+=rand()-.5;
      const u=x+cos(a)*rand()*.65,v=z+sin(a)*rand()*.65;
      line(x,z,u,v);
      if(j===4)line(x,z,x+cos(a+1),z+sin(a+1));
      x=u; z=v;
    }
  }
  const cracks=new T.BufferGeometry();
  cracks.setAttribute('position',new T.Float32BufferAttribute(lines,3));
  scene.add(new T.LineSegments(cracks,new T.LineBasicMaterial({color:0xbcecff,transparent:true,opacity:.32})));
  for(let i=0;i<96;i++){
    const a=i*tau/96;
    for(const r of [2.4,2.65])box(mint,6+sin(a)*r,.019,1+cos(a)*r,.155,.01,.024,true,0,a);
    if(i%8===0){
      box(mint,6+sin(a)*1.46,.019,1+cos(a)*1.46,.025,.01,1.53,true,0,a);
      for(const s of [-1,1])box(mint,6+sin(a+s*.14)*1.67,.019,1+cos(a+s*.14)*1.67,.027,.01,.62,true,0,a+s*.86);
    }
  }
  // Curved timber deck, garlands and three cast bells.
  for(let i=-12;i<=12;i++){
    const x=-6+i*.22,y=.16+.42*(1-(i/12)**2),tilt=-i*.026;
    box(i%2?wood:0x9f4b35,x,y-.12,3,.218,.2,2.24,false,tilt);
    box(snow,x,y,3,.216,.07,2.2,false,tilt);
    for(const z of [2,4]){
      box(red,x,y+.81,z,.237,.16,.17,false,tilt);
      box(snow,x,y+.92,z,.233,.08,.2,false,tilt);
      if(i%3===0)box(wood,x,y+.38,z,.13,.81,.13);
      ball(i%2?0xffdc72:0xff8353,x,y+.62+.1*cos(i),z+.11,.052,.052,.052,true);
    }
  }
  for(const x of [-7.55,-4.45]){
    box(wood,x,2,2,.23,4,.28);
    for(const y of [.65,2.8,3.68])box(gold,x,y,2,.3,.11,.35);
    box(wood,x+.36*Math.sign(-6-x),3.49,2,.16,1.14,.18,false,.8*Math.sign(x+6));
  }
  box(wood,-6,3.96,2,4,.27,.39);
  box(snow,-6,4.14,2,4.11,.16,.47);
  for(let i=-1;i<=1;i++){
    const x=-6+i*.84,y=2.92+.19*Math.abs(i);
    pole(iron,x,3.58,2,.025,.61,.025);
    add('bell',gold,x,y,2,.37,.59,.37);
    pole(cream,x,y-.21,2,.353,.045,.353,true);
    ball(gold,x,y-.33,2,.085);
    for(const s of [-1,1])ball(red,x+s*.126,y+.36,2.1,.16,.11,.1);
  }
  // Carved lantern arm and eight-point faceted crystal.
  pole(wood,7.6,2.1,1,.142,4.2,.142);
  for(const y of [.12,.4,.52,2.95,3.21,3.86,4.22])pole(gold,7.6,y,1,.21,.11,.21);
  ball(snow,7.6,4.32,1,.24);
  box(wood,6.6,4,1,2.46,.19,.19);
  box(snow,6.6,4.12,1,2.51,.1,.24);
  box(wood,7.15,3.56,1,.13,1.23,.13,false,.78);
  pole(gold,6,3.59,1,.024,.72,.024);
  const vertices=[],crystal=new T.Group();
  for(let i=0;i<16;i++){
    const point=j=>{
      const r=j%2?.44:j%4?.87:1.13;
      return [r*sin(j*PI/8),r*cos(j*PI/8),0];
    };
    for(const s of [-1,1])vertices.push(...point(i),...point(i+1),0,0,s*.49);
  }
  const gem=new T.BufferGeometry();
  gem.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  gem.computeVertexNormals();
  crystal.add(new T.Mesh(gem,new T.MeshPhongMaterial({color:mint,emissive:0x167da2,
    shininess:32,transparent:true,opacity:.78,side:T.DoubleSide})),
    new T.LineSegments(new T.EdgesGeometry(gem),new T.LineBasicMaterial({color:cream})));
  crystal.position.set(6,2.19,1);
  scene.add(crystal);
  // Lantern gallery, gallery rail and striped canvas porch.
  const ring=(y,r,h,c,on=false)=>pole(c,0,y,-8,r,h,r,on);
  ring(.22,2,.44,iron);
  for(let i=0;i<5;i++){
    const r=1.81-i*.11;
    ring(1.11+i*1.34,r,1.34,i%2?cream:red);
    ring(1.79+i*1.34,r+.04,.07,snow);
    if(i>0){
      pole(iron,0,1.11+i*1.34,r-8,.34,.15,.34,false,0,0,PI/2);
      pole(0xffca60,0,1.11+i*1.34,r-7.91,.263,.04,.263,true,0,0,PI/2);
      box(iron,0,1.11+i*1.34,r-7.86,.05,.54,.04);
    }
  }
  box(wood,0,1.14,-6.18,1.29,2.28,.19);
  box(0xffcf84,0,1.57,-6.06,.77,.71,.05,true);
  for(const x of [-.89,.89]){
    box(iron,x,1.75,-6.22,.31,.51,.31);
    box(cream,x,1.75,-6.2,.26,.41,.35,true);
    glow(scene,x,1.75,-5.99,2,0xff9e36,.82);
  }
  for(let i=-5;i<=5;i++){
    box(i%2?red:cream,i*.235,2.47,-6.02,.237,.15,1.18,false,0,0,.33);
    ball(i%2?red:cream,i*.235,2.19,-5.48,.13,.17,.078);
    ball(snow,i*.235,2.35,-5.48,.18,.095,.15);
  }
  ring(7.21,1.85,.27,iron);
  ring(7.37,1.86,.09,snow);
  ring(7.64,1.06,.5,red);
  const lamp=new T.Mesh(new T.CylinderGeometry(.79,.79,1.39,24),new T.MeshBasicMaterial({color:0x345074}));
  lamp.position.set(0,8.57,-8);
  scene.add(lamp);
  ring(9.27,1.34,.19,iron);
  for(let i=0;i<32;i++){
    const a=i*tau/32,x=sin(a),z=cos(a);
    pole(iron,x*1.72,7.76,-8+z*1.72,.035,.78,.035);
    box(gold,x*1.72,8.15,-8+z*1.72,.36,.065,.067,false,0,a);
    ball(cream,x*1.85,7.17,-8+z*1.85,.065,.065,.065,true);
    if(i%4===2)pole(iron,x,8.57,z-8,.063,1.53,.063);
  }
  add('roof',red,0,10,-8,1.55,1.41,1.55);
  add('roof',snow,0,10.17,-8,1.48,1.36,1.48);
  ring(10.98,.042,.65,gold);
  ball(gold,0,11.38,-8,.17);
  const beam=new T.Mesh(new T.ConeGeometry(3,27,32,1,true).translate(0,-13.5,0).rotateX(-PI/2),
    new T.MeshBasicMaterial({color:0xffcc66,transparent:true,opacity:.075,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));
  beam.position.set(0,8.56,-8);
  scene.add(beam);
  for(const {shape,on,data} of Object.values(batches)){
    const mat=on?new T.MeshBasicMaterial():new T.MeshPhongMaterial({shininess:12});
    const mesh=new T.InstancedMesh(shapes[shape],mat,data.length);
    data.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,c);});
    scene.add(mesh);
  }
  const sources=[
    ['bridge',-6,2.86,2.55,0xffb544],['lake',6,2.19,1,0x68fff9],['tower',0,8.56,-8,0xffcb62]
  ].map(([name,x,y,z,c])=>{
    const light=new T.PointLight(c,3,9);
    light.position.set(x,y,z);
    scene.add(light);
    const sparks=new T.Group();
    sparks.position.set(x,y,z);
    scene.add(sparks);
    const dots=[];
    for(let i=0;i<85;i++)dots.push(sin(i)*1.43,rand()*2.9-1.6,cos(i)*1.43);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(dots,3));
    sparks.add(new T.Points(geo,new T.PointsMaterial({color:c,size:.062})));
    return {name,light,sparks,halo:glow(scene,x,y,z+(name==='tower'?1.04:.46),5,c,.67)};
  });
  return function(t,dt,camera){
    sky.position.copy(camera.position);
    clock.value=t;
    crystal.rotation.y=-.41+sin(t*.7)*.32;
    beam.rotation.y=t*.37;
    sources.forEach(({name,light,sparks,halo},i)=>{
      const active=state.beacons.includes(name);
      lit.value.setComponent(i,+active);
      sparks.visible=active;
      sparks.rotation.y=t*.55;
      light.intensity=active?21:i===2?0:3;
      halo.visible=active||i!==2;
      halo.material.opacity=(active?1:.55)+.09*sin(t*2+i);
      halo.scale.setScalar((active?8:4)+(i===2?2:0));
    });
    beam.visible=Boolean(lit.value.z);
    lamp.material.color.setHex(beam.visible?0xffdb83:0x345074);
    beam.material.opacity=.21;
    const p=flakes.geometry.attributes.position;
    for(let i=0;i<p.count;i++)p.setY(i,(17+p.getY(i)-dt*(.53+i%6*.1))%17);
    p.needsUpdate=true;
    flakes.position.x=sin(t*.45)*.75;
  };
}
