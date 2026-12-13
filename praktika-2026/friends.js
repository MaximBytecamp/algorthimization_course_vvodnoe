function buildFriends(scene, glow, state) {
  const T=THREE, {sin,cos,PI}=Math, clamp=T.MathUtils.clamp;
  const gold=0xffc15e, ink=0x201c33, snow=0xfff6df, red=0xd82343, teal=0x087577;
  const orange=0xf87324, boot=0x452236, oak=0x713741, cream=0xffdb9c;
  const ball=new T.SphereGeometry(1,16,11), small=new T.SphereGeometry(1,10,7);
  const box=new T.BoxGeometry(), drum=new T.CylinderGeometry(1,1,1,24);
  const rim=new T.TorusGeometry(1,.12,6,24), cone=new T.ConeGeometry(1,1,12);
  const material=new T.MeshLambertMaterial({vertexColors:true});
  const groups=new Map();
  function pivot(parent,x=0,y=0,z=0){
    const node=new T.Group();
    node.position.set(x,y,z);
    parent.add(node);
    return node;
  }
  // Bake the painted pieces of each rigid joint into one indexed mesh.
  function part(node,shape,color,x,y,z,w,h=w,d=w,roll=0,pitch=0,yaw=0) {
    if(!groups.has(node)) groups.set(node,{p:[],n:[],c:[],i:[]});
    const batch=groups.get(node), base=batch.p.length/3, tint=new T.Color(color);
    const g=shape.clone().scale(w,h,d).rotateX(pitch).rotateZ(roll).rotateY(yaw).translate(x,y,z);
    const {position,normal}=g.attributes;
    batch.p.push(...position.array);
    batch.n.push(...normal.array);
    for(let i=0;i<position.count;i++) batch.c.push(tint.r,tint.g,tint.b);
    if(g.index) for(const j of g.index.array) batch.i.push(base+j);
    else for(let j=0;j<position.count;j++) batch.i.push(base+j);
  }
  function oval(node,c,x,y,z,w,h=w,d=w,roll=0,pitch=0,yaw=0) {
    part(node,w<.09?small:ball,c,x,y,z,w,h,d,roll,pitch,yaw);
  }
  function line(node,c,r,...points){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    part(node,new T.TubeGeometry(curve,points.length*3,r,6,false),c,0,0,0,1);
  }
  function shade(parent,x,z,w,d) {
    const geometry=new T.PlaneGeometry(2,2,18,18), p=geometry.attributes.position, colors=[];
    for(let j=0;j<p.count;j++) {
      const falloff=Math.max(0,1-p.getX(j)**2-p.getY(j)**2);
      colors.push(.02,.036,.105,.62*falloff*falloff);
    }
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,4));
    const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false}));
    mesh.rotation.x=-PI/2;
    mesh.scale.set(w,d,1);
    mesh.position.set(x,.023,z);
    parent.add(mesh);
  }
  const fox=pivot(scene,-4.65,0,5.25), owl=pivot(scene,5,0,-4.8);
  shade(fox,-.12,-.05,1.14,.79);
  shade(owl,0,0,.92,.79);

  // Fox in a double-breasted wool coat.
  const tail=pivot(fox,-.16,.47,-.15);
  const spine=new T.CatmullRomCurve3([
    new T.Vector3(0,0,0),new T.Vector3(-.386,-.125,-.16),
    new T.Vector3(-.716,.095,-.205),new T.Vector3(-.833,.419,-.195),
    new T.Vector3(-.818,.712,-.161)
  ]);
  // Taper the white brush along the same curve as the russet fur.
  function brush(start,end,color) {
    const shape=new T.TubeGeometry(spine,18,1,16,false), p=shape.attributes.position;
    for(let i=0;i<=18;i++){
      const u=start+(end-start)*i/18, center=spine.getPointAt(u);
      const tangent=spine.getTangentAt(u), across=new T.Vector3(tangent.y,-tangent.x,0).normalize();
      const depth=new T.Vector3().crossVectors(tangent,across);
      const radius=.093*(1-u)+.215*sin(PI*u)**1.2;
      for(let j=0;j<=16;j++){
        const a=j*PI/8;
        const point=center.clone().addScaledVector(across,-radius*cos(a)).addScaledVector(depth,radius*sin(a));
        p.setXYZ(i*17+j,point.x,point.y,point.z);
      }
    }
    shape.computeVertexNormals();
    part(tail,shape,color,0,0,0,1);
  }
  brush(0,.704,orange);
  brush(.704,1,snow);
  for(const s of [-1,1]){
    const x=s*.175;
    oval(fox,ink,x,.3,0,.124,.24,.125);
    oval(fox,boot,x,.134,.05,.162,.13,.219);
    oval(fox,ink,x,.065,.053,.166,.057,.225);
    part(fox,drum,boot,x,.207,0,.145,.16);
    part(fox,drum,cream,x,.291,0,.152,.052);
    part(fox,box,gold,x,.206,.145,.081,.043,.018);
  }
  const coat=pivot(fox,0,.38);
  part(coat,new T.CylinderGeometry(.276,.394,.69,24),teal,0,.395,0,1);
  oval(coat,teal,0,.674,0,.323,.187,.295);
  part(coat,drum,0x11495e,0,.079,0,.398,.087);
  part(coat,drum,gold,0,.126,0,.389,.023);
  for(const s of [-1,1]){
    for(let i=0;i<3;i++) oval(coat,gold,s*.082,.229+.15*i,.362-.027*i,.035,.035,.022);
    part(coat,box,0x0d4b5c,s*.25,.263,.268,.142,.051,.056,s*.41,0,s*.71);
  }
  const arm=pivot(coat,-.25,.68,.01);
  oval(arm,teal,-.123,-.115,.046,.138,.237,.148,-.75);
  oval(arm,cream,-.237,-.242,.086,.14,.062,.141,-.75);
  oval(arm,boot,-.312,-.32,.1,.132,.16,.135,-.7);
  oval(arm,boot,-.26,-.304,.206,.073,.075,.073);
  const hand=pivot(coat,.263,.654,.01);
  oval(hand,teal,.15,-.06,.138,.143,.155,.259,.26,-.31,.72);
  oval(hand,cream,.272,-.09,.272,.144,.139,.076,0,0,.72);
  oval(hand,boot,.35,-.087,.37,.136,.128,.145);
  oval(hand,boot,.29,-.027,.435,.075);
  const lantern=pivot(hand,.393,-.057,.412);
  part(lantern,rim,boot,0,-.093,0,.107,.118,.115);
  for(const y of [-.207,-.518]) part(lantern,drum,ink,0,y,0,.159,.05);
  part(lantern,cone,gold,0,-.166,0,.171,.112);
  for(const s of [-1,1]) for(const q of [-1,1])
    part(lantern,drum,oak,s*.097,-.363,q*.097,.016,.3);
  const lamp=new T.Mesh(new T.CylinderGeometry(.129,.129,.29,8),new T.MeshBasicMaterial({color:0xffe985}));
  lamp.position.y=-.363;
  lantern.add(lamp);
  const light=glow(lantern,0,-.35,.108,1.54,0xffab42,.85);
  const mug=pivot(hand,.519,-.041,.435);
  part(mug,drum,red,0,0,0,.145,.255);
  part(mug,rim,red,-.14,.001,0,.087,.089,.15);
  part(mug,drum,cream,0,.119,0,.149,.032);
  part(mug,drum,boot,0,.136,0,.135,.008);
  for(let i=0;i<3;i++){
    part(mug,box,snow,0,0,.147,.021,.146,.012,i*PI/3);
    part(mug,box,snow,.069*cos(i*2.1),.16,.065*sin(i*2.1),.064,.053,.063,.18*i);
  }
  const steam=[];
  for(let i=0;i<3;i++){
    const puff=new T.Mesh(small,new T.MeshBasicMaterial({color:snow,transparent:true,depthWrite:false}));
    mug.add(puff);
    steam.push(puff);
  }
  // Knitted scarf with striped fringes.
  oval(coat,0x941535,0,.775,0,.399,.121,.364);
  oval(coat,red,0,.861,0,.405,.113,.366,-.092);
  const knot=pivot(coat,-.186,.773,.311);
  knot.rotation.z=-.23;
  part(knot,box,red,0,-.175,0,.154,.38,.081);
  for(const y of [-.328,-.275]) part(knot,box,gold,0,y,0,.159,.026,.084);
  for(let j=-2;j<=2;j++) oval(knot,red,j*.032,-.384,0,.015,.053,.024);
  oval(knot,red,0,0,0,.13,.112,.104);
  const head=pivot(coat,0,1.18,0), foxEyes=pivot(head,0,.005);
  for(const s of [-1,1]){
    part(head,cone,orange,s*.348,.377,-.042,.206,.636,.161,-s*.286);
    part(head,cone,boot,s*.409,.587,-.042,.078,.235,.061,-s*.286);
    part(head,cone,0xffac89,s*.36,.396,.044,.123,.405,.075,-s*.286,-.14);
  }
  oval(head,orange,0,0,0,.518,.398,.401);
  for(const s of [-1,1]){
    oval(head,orange,s*.348,-.092,.014,.254,.178,.225,s*.31);
    oval(head,snow,s*.261,-.157,.183,.284,.133,.182,s*.232);
    oval(head,snow,s*.074,-.134,.341,.151,.117,.127);
    oval(head,0xff906a,s*.34,-.099,.345,.056,.024,.016);
    oval(foxEyes,ink,s*.212,0,.362,.063,.084,.043);
    oval(foxEyes,snow,s*.212-.014,.031,.401,.02);
    oval(head,cream,s*.222,.119,.324,.069,.023,.023,-s*.25);
    line(head,boot,.008,[0,-.146,.453],[s*.049,-.177,.459],[s*.097,-.162,.464]);
  }
  oval(head,ink,0,-.098,.464,.083,.061,.052);
  oval(head,snow,-.024,-.077,.511,.014,.008,.007);
  // Brass goggles sit across the forehead.
  part(head,drum,boot,0,.202,-.003,.463,.078,.37);
  part(head,box,gold,0,.233,.361,.132,.033,.031);
  for(const s of [-1,1]){
    oval(head,boot,s*.165,.236,.297,.151,.151,.089);
    oval(head,0x16496a,s*.165,.237,.352,.125,.125,.054);
    part(head,rim,gold,s*.165,.237,.375,.128);
    oval(head,0xa0fffd,s*.165-.036,.278,.405,.043,.014,.01,.64);
  }

  // Pillar box, complete with mail slot and enamel envelope sign.
  part(owl,drum,ink,0,.083,0,.481,.161);
  part(owl,drum,red,0,.63,0,.411,1.01);
  for(const y of [.185,.975,1.124]) part(owl,drum,gold,0,y,0,.431,.039);
  part(owl,drum,0x982039,0,1.095,0,.471,.106);
  oval(owl,snow,0,1.162,0,.5,.084,.5);
  part(owl,box,oak,0,.789,.39,.518,.153,.071);
  part(owl,box,ink,0,.787,.426,.448,.081,.021);
  part(owl,box,gold,0,.871,.426,.554,.044,.116);
  function envelope(parent,x,y,z,color,seal) {
    const paper=pivot(parent,x,y,z);
    part(paper,box,color,0,0,0,.381,.237,.029);
    for(const s of [-1,1]) part(paper,box,oak,s*.093,.053,.017,.217,.015,.009,.564*s);
    oval(paper,seal,0,-.011,.023,.042,.042,.015);
    return paper;
  }
  envelope(owl,0,.464,.415,gold,red);
  const bird=pivot(owl,0,1.229,0);
  for(const s of [-1,1]) {
    for(let i=-1;i<=1;i++) oval(owl,gold,s*.166+i*.056,1.252,.184,.039,.049,.12);
  }
  oval(bird,oak,0,.332,0,.39,.357,.324);
  oval(bird,cream,0,.289,.144,.306,.264,.216);
  for(let j=-2;j<=2;j++){
    const x=j*.086;
    oval(bird,0xc97945,x,.222+.04*(j%2),.348-x*x*1.35,.029,.045,.017,.37);
  }
  const wings=[];
  for(const s of [-1,1]) {
    const wing=pivot(bird,s*.298,.467,0);
    wings.push(wing);
    oval(wing,boot,s*.065,-.124,-.023,.151,.219,.211,s*.32);
    for(let i=0;i<3;i++) oval(wing,i%2?oak:0x9d4e38,s*(.113+i*.02),-.245+i*.039,.109-i*.12,.079,.163,.082,s*.42);
  }
  line(bird,boot,.035,[-.29,.489,.119],[-.146,.392,.318],[.076,.277,.365],[.293,.174,.23]);
  const bag=pivot(bird,.323,.183,.245);
  bag.rotation.z=.123;
  part(bag,box,boot,0,0,0,.318,.24,.137);
  part(bag,box,0xaa5430,0,.046,.057,.327,.137,.062);
  part(bag,box,gold,0,-.019,.096,.073,.063,.027);
  const letter=envelope(bird,-.32,.243,.319,snow,red);
  letter.rotation.z=.282;
  const delivered=envelope(bird,-.274,.306,.348,0xffde89,teal);
  delivered.rotation.z=-.23;
  for(let i=0;i<3;i++) oval(delivered,teal,.079+i*.032,.045+i*.013,.023,.014,.042,.01,-.53);
  const crown=pivot(bird,0,.769,0), eyes=pivot(crown,0,-.016);
  oval(crown,oak,0,0,0,.495,.388,.369);
  for(const s of [-1,1]){
    part(crown,cone,oak,s*.391,.179,-.033,.132,.455,.12,-s*.431);
    oval(crown,cream,s*.18,-.034,.222,.246,.243,.131,-s*.207);
    oval(crown,snow,s*.18,-.034,.256,.213,.217,.121);
    oval(eyes,gold,s*.176,0,.358,.132,.139,.04);
    oval(eyes,ink,s*.163,0,.381,.102,.113,.044);
    oval(eyes,snow,s*.163-.032,.045,.421,.03);
    oval(eyes,snow,s*.163+.043,-.043,.42,.012);
    oval(crown,0xe68c62,s*.307,-.142,.333,.052,.025,.018);
  }
  part(crown,cone,gold,0,-.126,.399,.072,.155,.075,PI,.22);
  oval(crown,gold,0,-.068,.39,.072,.048,.077);
  const cap=pivot(crown,0,.267,-.006);
  cap.rotation.z=-.104;
  oval(cap,teal,0,.043,0,.413,.145,.36);
  part(cap,drum,0x153753,0,-.013,0,.355,.107,.316);
  part(cap,drum,gold,0,-.049,0,.357,.023,.319);
  oval(cap,ink,0,-.051,.235,.33,.041,.219);
  oval(cap,gold,0,.025,.34,.073,.073,.029);
  part(cap,box,red,0,.025,.37,.059,.059,.013,PI/4);

  // The host carries the same miniature fir as in the illustrated letter.
  const host=pivot(scene,-3.15,0,8.35), skin=0xffbea0, wool=0xfff1d7, hair=0x985732;
  shade(host,0,0,.78,.5);
  const torso=pivot(host,0,.64,0), face=pivot(torso,0,1.05,.02);
  const gaze=pivot(face,0,.016,0);
  for(const side of [-1,1]){
    const x=side*.144;
    part(host,drum,0x40516e,x,.45,0,.124,.63,.117);
    oval(host,boot,x,.133,.04,.143,.113,.21);
    oval(host,ink,x,.07,.045,.147,.05,.22);
    part(host,drum,boot,x,.206,0,.141,.15,.13);
    part(host,drum,cream,x,.252,0,.144,.043,.135);
    oval(face,skin,side*.365,-.017,0,.074,.108,.073);
    oval(face,0xf29981,side*.375,-.016,.053,.041,.067,.028);
  }
  oval(torso,wool,0,.367,0,.356,.465,.26);
  part(torso,drum,wool,0,.148,0,.329,.2,.24);
  for(let i=-5;i<=5;i++)line(torso,0xe8cfae,.009,[i*.055,.08,.24*Math.sqrt(1-(i/6)**2)],[i*.054,.14,.245*Math.sqrt(1-(i/6)**2)]);
  for(let i=0;i<3;i++)oval(torso,i===1?0xae182a:red,0,.636+i*.059,.03,.398-i*.013,.082,.314,-.06+i*.058);
  const fringe=pivot(torso,-.16,.65,.25);
  part(fringe,box,red,0,-.254,0,.163,.54,.072);
  for(const y of [-.42,-.467])part(fringe,box,gold,0,y,.04,.165,.018,.012);
  for(let i=-3;i<=3;i++)part(fringe,drum,red,.024*i,-.543,0,.009,.071,.016);
  oval(face,skin,0,0,0,.392,.427,.36);
  oval(face,0xffae93,0,-.06,.353,.055,.06,.053);
  for(const side of [-1,1]){
    const x=.151*side;
    oval(gaze,snow,x,0,.32,.073,.085,.031);
    oval(gaze,0x33637c,x,0,.342,.053,.07,.022);
    oval(gaze,ink,x,0,.354,.035,.051,.019);
    oval(gaze,0xffffff,x-.017,.03,.37,.015);
    oval(face,0xf4907e,.235*side,-.079,.282,.051,.025,.02,0,0,side*.61);
    line(face,0x763a22,.015,[x-side*.069,.133,.33],[x,.15,.305],[x+side*.061,.136,.268]);
  }
  line(face,0x843d39,.011,[-.108,-.126,.32],[-.045,-.157,.334],[.043,-.151,.333],[.107,-.116,.325]);
  oval(face,hair,0,.18,-.086,.425,.39,.395);
  for(let i=0;i<49;i++){
    const a=2.4*i,r=Math.sqrt(i/49),x=.423*r*sin(a),z=.395*r*cos(a);
    const y=.515-.317*r*r+.046*sin(i*8);
    const c=[0xc88449,0x995329,0xbf7541,0xa96236][i%4];
    oval(face,c,x,y,z,.105+.022*sin(i),.115,.11);
    part(face,rim,c,x,y,z+.064,.076,.078,.115,.22*sin(a),.38*cos(a));
  }
  for(let i=0;i<6;i++)oval(face,hair,-.25+i*.098,.256+.045*sin(i*1.3),.302,.083,.086,.073);
  const sleeve=pivot(torso,-.296,.52,0), waveHand=pivot(sleeve,0,-.32,0);
  oval(sleeve,wool,0,-.16,0,.111,.227,.119);
  oval(waveHand,wool,0,-.153,0,.117,.227,.12);
  part(waveHand,drum,0xecd8b7,0,-.317,0,.103,.08,.104);
  oval(waveHand,red,0,-.431,0,.101,.139,.084);
  oval(waveHand,red,.081,-.403,.02,.055,.085,.058,-.51);
  oval(torso,wool,.36,.33,.041,.13,.256,.124,.33);
  oval(torso,wool,.402,.224,.205,.117,.134,.217,0,.3);
  oval(torso,red,.36,.286,.405,.148,.096,.134);
  const globe=pivot(torso,.36,.545,.421);
  part(globe,drum,oak,0,-.193,0,.17,.078,.17);
  part(globe,drum,gold,0,-.164,0,.176,.027,.175);
  oval(globe,snow,0,-.135,0,.152,.04,.151);
  for(let i=0;i<3;i++)part(globe,cone,teal,0,-.045+i*.055,0,.1-.02*i,.14,.1-.02*i);
  oval(globe,gold,0,.145,0,.025);
  globe.add(new T.Mesh(new T.SphereGeometry(.21,24,16),new T.MeshPhongMaterial({
    color:0x9fe5ff,transparent:true,opacity:.27,depthWrite:false,shininess:55
  })));
  oval(globe,snow,-.103,.1,.152,.018,.037,.016,-.59);
  const glint=glow(globe,0,.14,.04,.42,0xffd268,.85);

  for(const [joint,{p,n,c,i}] of groups) {
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geometry.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(c,3));
    geometry.setIndex(i);
    joint.add(new T.Mesh(geometry,material));
  }
  groups.clear();
  function look(root,face,camera,height,limit,t){
    if(!camera) return;
    const dx=camera.position.x-root.position.x, dz=camera.position.z-root.position.z;
    const distance=Math.hypot(dx,dz), yaw=Math.atan2(dx,dz);
    const focus=clamp((3.11-Math.abs(yaw))*1.35,0,1)*clamp((24-distance)/12,.1,1);
    face.rotation.order='YXZ';
    face.rotation.y=focus*clamp(yaw,-limit,limit)+.059*sin(t*1.37);
    face.rotation.x=-focus*clamp(Math.atan2(camera.position.y-height,distance),-.23,.319)+.034*sin(t*2.2);
  }
  function blink(t,interval) {
    return .062+.938*clamp(Math.abs(t%interval-.15)/.102,0,1);
  }
  return function(t,camera) {
    torso.position.y=.64+.011*sin(2.4*t);
    look(host,face,camera,1.69,1.16,t);
    face.rotation.z=.052*sin(t*1.4);
    gaze.scale.y=blink(t+1,4.52);
    sleeve.rotation.z=-1.85-.15*sin(t*2.7);
    waveHand.rotation.z=-.97-.4*sin(t*5.2);
    fringe.rotation.z=-.18+.08*sin(t*1.84);
    glint.material.opacity=.76+.19*sin(4*t);
    const cocoa=state.done.includes(4), sent=state.done.includes(0);
    mug.visible=cocoa;
    lantern.visible=!cocoa;
    delivered.visible=sent;
    letter.visible=!sent;
    tail.rotation.y=.39*sin(2.1*t);
    tail.rotation.z=.124*sin(t*2.1+.73);
    coat.position.y=.38+.019*sin(2.42*t);
    head.rotation.z=.063*sin(t*1.54);
    foxEyes.scale.y=blink(t+1.6,4.24);
    look(fox,head,camera,1.56,1.08,t);
    const wave=clamp((cos(1.05*t)-.54)*3,0,1);
    arm.rotation.z=-wave*(1.404+.204*sin(t*10))+.05*sin(2.2*t);
    hand.rotation.x=-.058*sin(t*2.12);
    lantern.rotation.z=.091*sin(2.12*t+.46);
    light.material.opacity=.83+.066*sin(t*8.15);
    if(cocoa) steam.forEach((puff,i)=>{
      const age=(t*.78+i/3)%1;
      puff.position.set(.051*sin(t*3+age*5),.179+age*.378,.02*cos(age*6));
      puff.scale.setScalar(.034+age*.057);
      puff.material.opacity=.41*sin(PI*age);
    });
    bird.scale.y=1+.022*sin(2.81*t+.7);
    crown.rotation.z=.136*sin(1.29*t)**5;
    eyes.scale.y=blink(t+.6,3.54);
    look(owl,crown,camera,2,1.43,t+2);
    const flap=clamp((cos(1.21*t+2)-.49)*2,0,1);
    wings.forEach((wing,i)=>wing.rotation.z=(i*2-1)*(.113+.065*sin(t*3)+flap*(.79+.41*sin(12*t))));
    delivered.position.y=.306+.031*sin(3*t);
  };
}
