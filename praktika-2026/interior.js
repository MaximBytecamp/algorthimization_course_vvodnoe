// All dimensions are in metres. Batch the fixed scenery by primitive and finish.
function buildRoom(scene, glow, address, state) {
  const room=address===9?1:address===10?0:address;
  const T = THREE, {sin, cos, PI} = Math, tau = PI * 2;
  const complete = address<7 && state.done.includes(room);
  const accent = [0xa02c39,0x235778,0x15756f,0x754668,0xc34054,0x383781,0x19735b][room];
  const plaster = [0x537170,0x394657,0x93654a,0x5d4749,0xa36b67,0x263458,0x427362][room];
  const oak=0x8e4829, dark=0x482621, gold=0xf5b54f, cream=0xffe6ab, pine=0x16634b,
        red=0xc22b3a, ink=0x201e32, sky=0x99ccff, snow=0xfffbec;
  const colors = [accent,red,pine,0x297492,0xe68c47,0x843454];
  const cube=new T.BoxGeometry(), ball=new T.SphereGeometry(1,16,10),
        tube=new T.CylinderGeometry(1,1,1,24), cone=new T.ConeGeometry(1,1,12),
        ring=new T.TorusGeometry(1,.055,6,40);
  const batches=new Map(), dummy=new T.Object3D(), animations=[];
  function put(shape,c,x,y,z,w,h,d,rz=0,rx=0,lit=false) {
    let b=batches.get(shape);
    if(!b) batches.set(shape,b=[[],[]]);
    dummy.position.set(x,y,z);
    dummy.scale.set(w,h,d);
    dummy.rotation.set(rx,0,rz);
    dummy.updateMatrix();
    b[+lit].push([dummy.matrix.clone(),new T.Color(c)]);
  }
  const box=(...args)=>put(cube,...args);
  const dot=(c,x,y,z,r,h=r,d=r,lit=false)=>put(ball,c,x,y,z,r,h,d,0,0,lit);
  const cyl=(c,x,y,z,r,h,rz=0,rx=0)=>put(tube,c,x,y,z,r,h,r,rz,rx);
  function spark(x,y,z,r,c=cream) {
    dot(c,x,y,z,r,r,r,true);
    glow(scene,x,y,z+.03,r*11,c,.46);
  }
  function star(x,y,z,r,c=gold) {
    for(let i=0;i<4;i++) box(c,x,y,z,.12*r,(i%2?1.3:2)*r,.05,i*PI/4,0,true);
    spark(x,y,z+.04,r*.19,cream);
  }
  function light(c,x,y,z,p,d) {
    const l=new T.PointLight(c,p,d,1.55);
    l.position.set(x,y,z);
    scene.add(l);
    return l;
  }
  scene.add(new T.HemisphereLight(0xffe3ce,0xeeb38d,1.24));
  light(0xffcf8a,0,3.55,-.65,11,9);
  light(0x86bfff,2.8,3.4,-4.4,6,6);
  const fire=light(0xff863b,-3.3,1.1,-.28,5,4.6);
  light(complete?0xffce65:0xffbb67,0,2.7,-2.36,complete?4:1.6,4);

  // Planks, wool runner and brass inlay
  box(dark,0,-.12,0,10,.2,10);
  for(let i=0;i<25;i++){
    const split=i*7%13-6;
    for(const s of [-1,1]){
      box([0x955339,0xa3613e,0x995738,0x84472d][(i+(s+1)/2)%4],
        i*.4-4.8,-.05,2.5*s+split*.22,.394,.1,4.99-s*split*.44);
    }
  }
  [accent,gold,accent,cream,accent].forEach((c,i)=>box(c,0,.01+i*.004,.9,4.7-i*.19,.016,7-i*.19));
  for(let i=-5;i<=5;i++) for(const s of [-1,1])
    box(cream,2.21*s,.04,.9+i*.56,.115,.115,.012,PI/4,PI/2);
  for(const z of [-1,1,3]) for(let i=0;i<8;i++){
    const a=i*PI/4;
    box(gold,.35*cos(a),.04,z+.35*sin(a),.42,.09,.009,a,PI/2);
  }
  // Timber frame and inset windows
  box(dark,0,5.25,0,10,.3,10);
  box(plaster,0,2.6,5,10,5.2,.2);
  // The door is behind the visitor when they step inside.
  box(dark,0,1.56,4.83,2.41,3.12,.17);
  for(let j=-4;j<=4;j++)box(accent,j*.218,1.48,4.706,.205,2.94,.09);
  for(const s of [-1,1]){
    box(oak,1.06*s,1.55,4.62,.16,3.1,.19);
    box(gold,s*.96,1.52,4.56,.028,2.95,.025);
    for(const y of [.24,1.08,2.74])box(oak,0,y,4.614,1.99,.115,.104);
    box(cream,s*1.52,2.18,4.47,.24,.47,.23,0,0,true);
    for(const y of [1.93,2.43])box(dark,s*1.52,y,4.48,.33,.079,.32);
    glow(scene,s*1.52,2.18,4.3,1.95,gold,.5);
    for(const x of [2.4,3.4,4.4])box(oak,x*s,2.44,4.83,.12,4.53,.1);
    box(oak,3*s,1.1,4.78,3.6,.18,.12);
  }
  for(let i=0;i<24;i++){
    const a=i*PI/12;
    dot(i%2?pine:0x217955,.41*cos(a),1.96+.41*sin(a),4.56,.128);
    if(i%4===0)dot(i%8?red:gold,.41*cos(a),1.96+.41*sin(a),4.426,.073);
  }
  dot(gold,-.7,1.23,4.51,.114);
  box(dark,0,3.14,4.61,2.55,.29,.32);
  light(0xffc475,0,2.85,3.25,8,6);
  box(plaster,0,2.6,-5,3.6,5.2,.2);
  box(oak,0,.63,-5,10,1.26,.2);
  box(plaster,0,4.83,-5,10,.76,.2);
  for(const s of [-1,1]){
    box(plaster,4.64*s,2.6,-5,.72,5.2,.2);
    box(plaster,5*s,2.6,0,.2,5.2,10);
    box(oak,4.88*s,.63,0,.12,1.26,10);
    for(let i=-4;i<=4;i+=2) box(dark,s*4.77,2.54,i,.24,5.1,.22);
    for(const y of [.14,1.26,4.48]){
      box(dark,4.78*s,y,0,.25,.18,10);
      box(dark,0,y,s*4.8,10,.18,.26);
    }
    for(const i of [-1,0,1]) {
      box(dark,3.05*s+i*1.25,2.6,-4.83,i?.21:.082,5.2,.2);
      box(oak,3.05*s,2.85+i,-4.86,2.5,.07,.17);
    }
    box(cream,3.05*s,1.36,-4.72,2.65,.09,.46);
    for(let i=0;i<7;i++){
      const z=-5.7-i*.6,x=s*(2+i*.52),h=1.5+(i*7%5)*.49;
      for(let j=0;j<3;j++){
        put(cone,0x24406a,x,h*(.45+.22*j),z,1-j*.21,h*.68,1-j*.21);
        put(cone,sky,x,h*(.52+.22*j),z,.92-j*.21,h*.58,.92-j*.21);
      }
    }
  }
  for(let i=-4;i<=4;i+=2) box(oak,0,4.95,i,10,.28,.22);
  box(0x1e3765,0,3,-11,48,26,.1,0,0,true);
  box(0xb3cffb,0,0,-8,40,.5,6);
  for(let i=0;i<160;i++) dot(sky,18*sin(i*31),3.7+3*sin(i),-10,.025,.025,.025,true);
  const flakes=new Float32Array(660);
  for(let i=0;i<flakes.length;i+=3){
    flakes[i]=sin(i*13.4)*7;
    flakes[i+2]=-5.1-(i%31)*.12;
  }
  const pos=new T.BufferAttribute(flakes,3);
  scene.add(new T.Points(new T.BufferGeometry().setAttribute('position',pos),
    new T.PointsMaterial({color:0xffffff,size:.048})));

  function tree(x,y,z,h){
    cyl(oak,x,y+.16*h,z,h*.06,h*.32);
    for(let j=0;j<4;j++) {
      const r=h*(.33-.055*j);
      put(cone,j%2?0x267451:pine,x,y+h*(.32+.16*j),z,r,h*.48,r);
      for(let k=0;k<8;k++){
        const a=k*tau/8+j;
        const q=h*.023;
        dot([red,cream,gold][(k+j)%3],x+r*.86*cos(a),y+h*(.135+.16*j),
          z+r*.86*sin(a),q,q,q,k%2===0);
      }
    }
    star(x,y+h*1.07,z,h*.1);
  }
  function gift(x,y,z,h,c){
    box(c,x,y+h/2,z,h,h,h);
    box(gold,x,y+h/2,z,h*.16,h*1.02,h*1.02);
    box(cream,x,y+h*.81,z,h*1.03,h*.12,h*1.03);
    for(const s of [-1,1]) put(ring,gold,x+s*h*.13,y+h*1.09,z,h*.16,h*.08,h*.12,s*.45);
  }
  tree(-2.95,0,-3.74,2.95);
  for(let i=0;i<5;i++) gift(-3.85+.43*i,0,-2.88+.24*sin(i),.38+.16*(i%2),colors[i]);
  // Festoons
  for(let i=0;i<=96;i++){
    const x=i*.1-4.8,y=4.47-.71*Math.abs(sin(x*PI/3.2));
    dot(i%2?pine:0x25503d,x,y,-4.47,.18,.14,.17);
    if(i%4===0) spark(x,y-.11,-4.34,.056,[cream,0xff784d,gold,sky][(i/4)%4]);
    if(i%8===0){
      cyl(gold,x,y-.25,-4.43,.012,.37);
      dot(i%16?red:gold,x,y-.49,-4.43,.138);
    }
  }
  // Enamel stove
  const X=-3.78;
  cyl(ink,X,3,-1.23,.18,4);
  for(const y of [2,3.4,4.7]) cyl(gold,X,y,-1.23,.196,.075);
  box(ink,X,.82,-1,1.18,1.4,.93);
  for(const y of [.21,1.46]) box(gold,X,y,-1,1.31,.1,1.05);
  box(oak,X,.8,-.52,.98,.89,.1);
  box(ink,X,.8,-.45,.88,.79,.07);
  for(let i=-3;i<=3;i++) {
    dot(i%2?gold:0xff7025,X+i*.108,.61,-.39,.11,.29+.1*cos(i*3),.07,true);
    box(dark,X+i*.126,.58,-.3,.034,.45,.04);
  }
  dot(red,X,1.73,-.84,.34,.23,.27);
  cyl(gold,X,1.93,-.84,.21,.05);
  cyl(red,X+.33,1.83,-.84,.067,.4,-.78);
  put(ring,ink,X,1.98,-.84,.25,.25,.25);
  glow(scene,X,.66,-.2,1.75,0xff7623,.65);

  function shelf(x,z,filled){
    box(dark,x,1.45,z-.26,1.67,2.9,.12);
    for(const s of [-1,1]) box(oak,x+s*.84,1.45,z,.1,2.9,.6);
    for(let i=0;i<5;i++){
      const y=.18+.67*i;
      box(oak,x,y,z,1.8,.1,.7);
      box(gold,x,y,z+.36,1.8,.024,.02);
      if(i===4)break;
      if(filled) for(let j=0;j<10;j++){
        const h=.36+((i*3+j*5)%8)*.026,q=x-.7+.155*j;
        box(colors[(i+j)%6],q,y+.05+h/2,z,.149,h,.45);
        box(gold,q,y+.13,z+.23,.145,.025,.02);
      } else for(let j=0;j<3;j++)
        gift(x-.51+j*.51,y+.05,z,.4,colors[(i*3+j)%6]);
    }
  }
  shelf(3.83,-3.98,room===3||room===5);
  if(room===2){
    box(accent,3.7,1.27,-1,1.32,2.54,.9);
    box(ink,3.7,1.81,-.53,1.15,.88,.12);
    box(red,3.7,1.19,-.43,1.4,.15,.61);
    dot(gold,3.7,1.27,-.28,.135,.089,.135);
    for(let i=0;i<6;i++) box(cream,3.35+i*.14,1.55+.08*(i%3),-.46,.1,.1,.03,0,0,true);
    star(3.7,2.01,-.4,.19);
    box(gold,3.7,2.49,-.54,1.4,.19,.3);
  } else shelf(3.77,-1,room===3||room===0);

  // The ten lamps along the front of the desk follow published days.
  const z=-2.8;
  for(const s of [-1,1]) {
    box(oak,s*1.22,.55,z,.56,1.1,1.26);
    for(let i=0;i<3;i++){
      box(dark,s*1.22,.25+i*.31,z+.64,.49,.25,.05);
      dot(gold,s*1.22,.25+i*.31,z+.69,.055);
    }
  }
  box(accent,0,.79,z,2.4,.62,1.14);
  box(room===2?ink:oak,0,1.13,z,3.42,.18,1.53);
  box(gold,0,1.1,z+.77,3.42,.037,.025);
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.19;
    if(i<state.count) spark(x,.81,z+.6,.054);
    else dot(gold,x,.81,z+.6,.054);
  }
  if(complete) for(const s of [-1,1]) star(s*1.32,2.9,-3.5,.28);

  if(address===9){
    box(dark,0,1.37,z,2.75,.4,1.26);
    for(let i=0;i<12;i++){
      box(cream,(i-5.5)*.212,1.61,z+.1,.205,.1,.95);
      if(![2,6,9,11].includes(i))box(ink,(i-5)*.212,1.71,z-.12,.105,.15,.49);
      const h=.55+1.65*(1-i/12);
      cyl(gold,(i-5.5)*.212,1.52+h/2,z-.48,.084,h);
      spark((i-5.5)*.212,1.53+h,z-.48,.054);
    }
  }else if(room===0){
    for(let j=0;j<3;j++) for(let i=0;i<4;i++){
      const x=-1.24+j*.53,y=1.5+i*.47;
      box(dark,x,y,-3.99,.53,.47,.45);
      box(oak,x,y,-3.74,.47,.4,.05);
      box(gold,x,y,-3.7,.19,.072,.03);
    }
    for(let i=0;i<7;i++) box(i%2?snow:cream,-.97,1.26+i*.052,z,.74,.05,.54);
    box(cream,-.83,1.7,z+.37,.85,.53,.05,-.13);
    for(const s of [-1,1]) box(oak,-.83+s*.2,1.83-s*.03,z+.41,.48,.015,.02,s*.52-.13);
    dot(red,-.83,1.7,z+.43,.092,.092,.03);
    dot(oak,.52,1.85,z,.54,.67,.44);
    dot(cream,.52,1.79,z+.21,.42,.49,.29);
    dot(oak,.52,2.42,z,.63,.47,.49);
    for(const s of [-1,1]){
      put(cone,oak,.52+.4*s,2.81,z,.21,.45,.2,-.38*s);
      dot(dark,.52+s*.48,1.84,z,.146,.4,.32);
      dot(gold,.52+s*.18,1.28,z+.21,.15,.08,.19);
      for(const [c,r,d] of [[cream,.28,.36],[gold,.19,.43],[ink,.125,.5],[snow,.043,.6]])
        dot(c,.52+s*.247-(c===snow?.04:0),2.43+(c===snow?.05:0),z+d,r,r,r*.75);
    }
    put(cone,gold,.52,2.24,z+.53,.1,.22,.11,PI);
    cyl(red,.52,2.08,z,.51,.155);
    box(red,.85,1.88,z+.38,.15,.48,.08,.14);
  } else if(room===1){
    box(dark,0,2.37,z,1.52,2.3,.76);
    box(accent,0,1.89,z+.38,1.15,1.2,.07);
    for(const s of [-1,1]) cyl(gold,.69*s,2.01,z+.36,.055,1.57);
    cyl(oak,0,3,z,.98,.89,0,PI/2);
    cyl(cream,0,3,z+.46,.817,.065,0,PI/2);
    put(ring,gold,0,3,z+.52,.86,.86,.86);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      box(ink,.677*sin(a),3+.677*cos(a),z+.51,.041,.14,.026,-a);
    }
    const minutes=complete?0:640;
    for (const [angle,length,depth] of [[minutes*PI/360,.45,.55],[minutes*PI/30,.62,.56]]){
      box(dark,sin(angle)*length/2,3+cos(angle)*length/2,z+depth,.062,length,.04,-angle);
    }
    dot(red,0,3,z+.58,.07);
    const pendulum=new T.Group();
    pendulum.position.set(0,2.17,z+.52);
    const weight=new T.Mesh(ball,new T.MeshStandardMaterial({color:gold}));
    weight.scale.set(.18,.18,.07);
    weight.position.y=-.58;
    const rod=new T.Mesh(cube,weight.material);
    rod.scale.set(.027,.6,.03);
    rod.position.y=-.29;
    pendulum.add(rod,weight);
    scene.add(pendulum);
    animations.push(t=>pendulum.rotation.z=.51*sin(t*3));
  } else if(room===2){
    for(let i=-6;i<=6;i++) cyl(gold,i*.25,1.24,z,.095,1.34,0,PI/2);
    for(const s of [-1,1]) gift(s*1.09,1.34,z,.63,s===1?red:pine);
    box(red,0,1.71,z,.65,.73,.47);
    box(gold,0,2.36,z,.79,.55,.57);
    for(const s of [-1,1]){
      dot(ink,s*.177,2.4,z+.28,.08);
      box(accent,s*.46,1.85,z,.16,.59,.22,.58*s);
    }
    cyl(ink,0,2.78,z,.022,.31);
    spark(0,2.96,z,.092);
    star(0,1.78,z+.24,.17);
  } else if(room===3){
    cyl(oak,0,1.37,z,.84,.3);
    cyl(gold,0,1.46,z,.88,.076);
    dot(snow,0,1.55,z,.78,.13,.78);
    tree(0,1.64,z,1.22);
    const glass=new T.Mesh(ball,new T.MeshPhongMaterial({
      color:sky,transparent:true,opacity:.18,depthWrite:false,shininess:25}));
    glass.position.set(0,2.19,z);
    glass.scale.setScalar(1.02);
    scene.add(glass);
    for(let i=0;i<65;i++)
      dot(snow,.77*sin(i)*cos(i*4),2.25+.68*sin(i*4),z+.77*cos(i)*cos(i*4),.026);
    for(const s of [-1,1]) for(let i=0;i<4;i++)
      box(colors[i],1.28*s,1.28+i*.13,z,.59,.117,.75);
  } else if(room===4){
    box(0xc17239,0,1.79,z,1.53,1.14,.91);
    for(const s of [-1,1]){
      box(snow,.49*s,2.57,z,1.43,.17,1.24,-s*.59);
      box(cream,.49*s,1.93,z+.47,.34,.36,.038,0,0,true);
      cyl(red,s*1.15,1.52,z+.28,.28,.6);
      cyl(dark,s*1.15,1.82,z+.28,.24,.02);
      put(ring,red,s*1.47,1.54,z+.28,.17,.17,.46);
      for(let j=0;j<3;j++) dot(snow,s*1.15+.09*sin(j*4),1.83,z+.19+.07*j,.07);
    }
    const peak=new T.Shape();
    peak.moveTo(-.77,2.35);
    peak.lineTo(.77,2.35);
    peak.lineTo(0,2.89);
    peak.closePath();
    put(new T.ExtrudeGeometry(peak,{depth:.91,bevelEnabled:false}),0xbb5c2d,0,0,z-.455,1,1,1);
    box(dark,0,1.65,z+.49,.36,.83,.08);
    star(0,2.5,z+.63,.24);
    for(let j=-5;j<=5;j++) dot(colors[(j+6)%6],.18*j,2.99-.119*Math.abs(j),z+.64,.078);
  } else if(room===5){
    for(const s of [-1,1]) cyl(oak,s*.35,1.88,z,.068,1.49,s*.48);
    cyl(accent,0,2.69,z,.275,2.58,-1.03);
    for(const i of [-1,-.72,0,.84,1]) cyl(gold,i*1.08,2.69+i*.648,z,.31,.094,-1.03);
    cyl(ink,-1.28,1.92,z,.123,.42,-1.03);
    box(cream,0,1.24,z+.24,1.94,.027,.75);
    for(let i=0;i<18;i++) {
      star(1.56*sin(i*5),2.96+cos(i*3),-4.39,.07+.05*(i%3),sky);
      dot(pine,.84*sin(i),1.265,z+.25+.23*cos(i*4),.125,.012,.09);
    }
  } else {
    for(const s of [-1,1]) for(let i=0;i<6;i++){
      const x=s*(.47+i*.18),y=1.85+.9*Math.abs(sin(i*7));
      cyl(pine,x,(y+1.23)/2,z,.028,y-1.23);
      cyl(oak,x,1.4,z,.134,.36);
      for(let j=0;j<6;j++){
        const a=j*PI/3;
        dot(i%2?0xff879a:gold,x+.125*sin(a),y+.125*cos(a),z,.09,.09,.08,true);
      }
      spark(x,y,z+.08,.087);
    }
    dot(snow,0,1.69,z+.31,.49);
    dot(snow,0,2.39,z+.31,.36);
    cyl(red,0,2.11,z+.31,.37,.11);
    for(const s of [-1,1]) dot(ink,s*.127,2.45,z+.629,.043);
    put(cone,0xff8334,0,2.34,z+.74,.068,.29,.068,0,PI/2);
    cyl(ink,0,2.89,z+.31,.25,.38);
    cyl(ink,0,2.71,z+.31,.38,.068);
  }
  for(const [shape,lists] of batches) lists.forEach((list,lit)=>{
    if(!list.length)return;
    const mat=lit?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.72});
    const m=new T.InstancedMesh(shape,mat,list.length);
    list.forEach(([matrix,color],i)=>{ m.setMatrixAt(i,matrix); m.setColorAt(i,color); });
    scene.add(m);
  });
  return t=>{
    for(let i=0;i<flakes.length;i+=3) flakes[i+1]=6-((i*.37+t*(.4+i%7*.06))%6);
    pos.needsUpdate=true;
    fire.intensity=4.8+.41*sin(11*t)+.21*cos(17*t);
    animations.forEach(fn=>fn(t));
  };
}
