// A single set of thresholds drives signs, map destinations and return poses.
function doorstep(id){
  const [x,,z]=doors[id];
  const yaw=id<3?0:x<0?Math.PI/2:-Math.PI/2;
  return {x,z,yaw,dx:Math.sin(yaw),dz:Math.cos(yaw)};
}
function mountSigns(scene,id){
  const T=THREE;
  function plaque(text,x,y,z,yaw,w){
    const sheet=document.createElement('canvas');
    sheet.width=768;sheet.height=160;
    const c=sheet.getContext('2d');
    c.fillStyle='#153940';c.fillRect(0,0,768,160);
    c.strokeStyle='#edb962';c.lineWidth=7;c.strokeRect(6,6,756,148);
    c.lineWidth=2;c.strokeRect(17,17,734,126);
    c.fillStyle='#ffedbf';c.textAlign='center';c.textBaseline='middle';
    c.font='72px Yeseva One, serif';c.fillText(text,384,84,668);
    for(const i of [35,733]){c.beginPath();c.arc(i,80,7,0,2*Math.PI);c.fill();}
    const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;
    const sign=new T.Mesh(new T.PlaneGeometry(w,w/4.8),new T.MeshBasicMaterial({map}));
    sign.position.set(x,y,z);sign.rotation.y=yaw;sign.userData.sign=true;
    scene.add(sign);
  }
  if(id===square){
    for(const key of Object.keys(doors)){
      const n=Number(key),{x,z,yaw,dx,dz}=doorstep(n);
      plaque(rooms[n]+(lockedHouse(n)?' · День '+houseDays[n]:''),x+dx*.69,3.38,z+dz*.69,yaw,2.95);
    }
    plaque('К озеру',0,3.92,34.53,Math.PI,3);
    plaque('К площади',0,3.92,35.06,0,3);
  }else if(id===lake)plaque('К площади',0,3.89,15.46,Math.PI,2.9);
  else if(doors[id])plaque('На улицу',0,3.08,4.421,Math.PI,2.32);
}

// Render the mittens after clearing depth so they never pass through a wall.
function winterHands(renderer){
  const T=THREE, layer=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.01,4);
  const ball=new T.SphereGeometry(1,20,14),trim=new T.CylinderGeometry(1,1,1,24);
  const cloth=new Map(),hands=[];
  const light=new T.DirectionalLight(0xffdfae,2.3);
  light.position.set(-2,4,3);
  layer.add(light,new T.HemisphereLight(0xfffaff,0xacc7ff,1.58));
  for(const s of [-1,1]){
    const hand=new T.Group();
    layer.add(hand);hands.push(hand);
    function piece(shape,color,x,y,z,w,h,d){
      if(!cloth.has(color))cloth.set(color,new T.MeshLambertMaterial({color}));
      const mesh=new T.Mesh(shape,cloth.get(color));
      mesh.position.set(x,y,z);mesh.scale.set(w,h,d);hand.add(mesh);
      return mesh;
    }
    const red=0xad2039,white=0xffedd3;
    piece(ball,red,0,0,0,.094,.145,.082);
    piece(ball,red,-s*.079,-.027,-.004,.044,.079,.049).rotation.z=s*.48;
    piece(trim,0x175352,0,-.235,0,.099,.224,.098);
    piece(trim,white,0,-.105,0,.099,.064,.092);
    for(let i=0;i<18;i++)piece(ball,white,.089*Math.cos(i*.349),-.107,.081*Math.sin(i*.349),.017,.035,.017);
    for(let i=0;i<4;i++)piece(ball,white,0,.019,.082,.004,.039,.004).rotation.z=i*Math.PI/4;
    for(const y of [-.046,-.057])piece(trim,0xf6c980,0,y,0,.091,.005,.08);
    hand.rotation.z=s*.46;hand.rotation.x=-.48;
  }
  const parcel=new T.Group();layer.add(parcel);
  function gift(color,w,h,d){
    const block=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}));
    parcel.add(block);return block;
  }
  gift(0xa61e34,.39,.255,.29);
  gift(0xf4be54,.046,.258,.294);gift(0xf4be54,.394,.26,.049);
  for(const s of [-1,1]){
    const bow=gift(0xffda73,.082,.038,.06);
    bow.position.set(.042*s,.147,0);bow.rotation.z=s*.48;
  }
  let phase=0,amount=0;
  return (aspect,dt,walking,reduced)=>{
    camera.aspect=aspect;camera.updateProjectionMatrix();
    amount+=(Number(walking)-amount)*Math.min(1,dt*10);
    if(!reduced)phase+=dt*(2+amount*8);
    parcel.visible=state.carry!=null;
    const size=Math.min(1,aspect*1.05);
    parcel.scale.setScalar(size);
    parcel.position.set(0,-.485+.067*size+Math.sin(phase)*amount*.008,-1.035);
    hands.forEach((hand,i)=>{
      const s=i*2-1;
      const scale=Math.min(1,aspect*1.05);
      hand.scale.setScalar(scale);
      hand.position.set(s*aspect*.349,-.513+scale*((aspect<.8?.138:.046)+Math.sin(phase+s*1.57)*(.004+amount*.026)),-1);
      if(parcel.visible)hand.position.set(s*.23*size,parcel.position.y,-.92);
      hand.rotation.x=-.48+Math.sin(phase)*s*amount*.16;
    });
    renderer.autoClear=false;
    renderer.clearDepth();
    renderer.render(layer,camera);
    renderer.autoClear=true;
  };
}

function townMap({x,z,yaw}){
  const map=appendText(content,'div','','townMap');
  const player=locationId===square;
  const posX=180+x*8,posY=113+z*7.4;
  map.innerHTML='<svg viewBox="0 0 360 412" aria-hidden="true">'+
    '<defs><linearGradient id="forest" x2="0" y2="1"><stop stop-color="#153d48"/><stop offset="1" stop-color="#081f36"/></linearGradient>'+
    '<g id="firIcon"><path fill="#144d45" stroke="#88c9bc" d="M0 -10 L-5 0 H-3 L-8 7 H8 L3 0 H5 Z"/><path fill="#e2f5ee" d="M0 -10 L-4 -1 L0 -3 L4 -1Z"/></g></defs>'+
    '<rect width="360" height="412" rx="14" fill="url(#forest)"/>'+
    '<g fill="none" stroke="#c1d9e3" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".66">'+
    '<path d="M116 46V69H244V46 M180 46V69 M113 69V276H247V69 M86 128H113 M247 128H274 M86 194H274 M86 276H274 M180 158V376"/>'+
    '<circle cx="180" cy="113" r="44"/></g>'+
    '<path d="M180 91 L166 109 H171 L159 124 H165 L153 137 H207 L195 124 H201 L189 109 H194Z" fill="#41846a" stroke="#bee6d4" stroke-width="2"/>'+
    '<path d="M180 82L183 89L191 90L185 95L187 103L180 99L173 103L175 95L169 90L177 89Z" fill="#ffcc5e"/>'+
    '<ellipse cx="180" cy="407" rx="135" ry="38" fill="#377b9c" stroke="#89c9e6" stroke-width="3"/>'+
    [61,99,124,145,215,236,261,299].map((a,i)=>'<use href="#firIcon" x="'+a+'" y="'+(323+i%3*13)+'"/>').join('')+
    '<g fill="#ffc76d">'+[229,272,312,348].map(b=>'<circle cx="166" cy="'+b+'" r="3"/><circle cx="194" cy="'+b+'" r="3"/>').join('')+'</g>'+
    '</svg>';
  const spots=[[24,6],[50,6],[76,6],[14,31],[86,31],[14,47],[86,47],[50,40],[50,94],[14,67],[86,67]];
  spots.forEach(([left,top],i)=>{
    const here=i===locationId;
    const b=button(rooms[i],()=>{
      if(lockedHouse(i))return waitForDay(houseDays[i],rooms[i]);
      if(here && !player)return dialog.close();
      if(doors[i])world.approach(i);else enter(i);
    },map,here&&!player?'here':'');
    b.style.left=left+'%';b.style.top=top+'%';
    if(lockedHouse(i)){b.classList.add('later');b.dataset.day=houseDays[i];}
    if(state.visits.includes(i))b.classList.add('stamped');
    b.setAttribute('aria-label',(here&&!player?'Вы здесь · ':doors[i]?'К двери · ':'Перейти · ')+rooms[i]);
  });
  if(player){
    const arrow=appendText(map,'span','➤','youAreHere');
    arrow.setAttribute('aria-hidden','true');
    arrow.style.left=(posX/3.6)+'%';
    arrow.style.top=(posY/4.12)+'%';
    arrow.style.transform='translate(-50%,-50%) rotate('+(-yaw-Math.PI/2)+'rad)';
  }
  appendText(content,'p',(player?'Стрелка показывает, куда вы смотрите. ':'')+'Выберите дом, чтобы оказаться у двери. Галочкой отмечены дома, где вы уже побывали.','muted');
}

let chimes;
function winterShop(id){
  if(lockedHouse(id))return waitForDay(houseDays[id],rooms[id]);
  if(id===9){
    panel('Фонарная улица','Музыкальная лавка','<p>Сыграйте мелодию на колокольчиках. Попробуйте начать так.</p><p class="melody">Ми · Ми · Ми   Ми · Ми · Ми   Ми · Соль · До · Ре · Ми</p>');
    const keys=appendText(content,'div','','chimes');
    const score=appendText(content,'p','','melody');
    const notes=[];
    function strike(i){
      if(!window.AudioContext){score.textContent='Браузер не поддерживает звук.';return;}
      chimes ||= new AudioContext();
      chimes.resume();
      const t=chimes.currentTime;
      for(const mul of [1,2.003,3.98]){
        const wave=chimes.createOscillator(),gain=chimes.createGain();
        wave.frequency.value=523.25*2**([0,2,4,5,7,9,11,12][i]/12)*mul;
        gain.gain.setValueAtTime(.15/mul,t);
        gain.gain.exponentialRampToValueAtTime(.0001,t+1.6/mul);
        wave.connect(gain);gain.connect(chimes.destination);wave.start();wave.stop(t+1.7);
      }
    }
    ['До','Ре','Ми','Фа','Соль','Ля','Си','До́'].forEach((name,i)=>{
      button(name,()=>{
        strike(i);markWinter('music');
        notes.push(name);
        score.textContent=notes.slice(-14).join(' · ');
      },keys);
    });
  }else{
    panel('Фонарная улица','Дом желаний','<p>Представьте, что уже декабрь 2027-го. Чему вы за год научились? Оставьте себе записку. Она останется в этом браузере и будет видна тем, кто им пользуется.</p>');
    const key=storageKey+'.wish.'+state.course;
    const box=appendText(content,'textarea','','wish');
    box.setAttribute('aria-label','Письмо себе');box.maxLength=800;
    box.placeholder='За этот год я…';
    try{box.value=localStorage.getItem(key)||'';}catch{}
    const status=appendText(content,'p','','muted');
    status.setAttribute('role','status');
    button('Сохранить записку',()=>{
      try{
        if(box.value.trim()){localStorage.setItem(key,box.value);markWinter('wish');}
        else localStorage.removeItem(key);
        status.textContent=box.value.trim()?'Записка сохранена.':'Записка удалена.';
      }catch{status.textContent='Не удалось сохранить записку в браузере.';}
    },content,'primary');
  }
  button('Вернуться в дом',()=>dialog.close(),actions());
}
