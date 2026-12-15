function createWorld() {
  const T = THREE;
  const renderer = new T.WebGLRenderer({antialias:true,alpha:false});
  const canvas = renderer.domElement;
  byId('view').prepend(canvas);
  const camera = new T.PerspectiveCamera(54,1,.05,110);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const keys = new Set(), markers = [];
  let onLake=false;
  let meeting=false;
  const lakeObstacles=[[0,-8,2.45],[6,1,1.2],[7.6,1,.56]];
  for(let x=-8.5;x<=-3.5;x+=.5)lakeObstacles.push([x,2,.38],[x,4,.38]);
  let game, parade, returnPose, lightShow;
  const obstacles=[[0,0,4],[-4.65,5.25,.84],[4.2,5,.95],[5,-4.8,.85],[-3.15,8.35,.8],[-1.6,8.35,.74]];
  for(const s of [-1,1]){
    for (const z of [-6.5,6,15]) obstacles.push([10*s,z,1.3]);
    for(const z of [17,25,30,34])obstacles.push([s*(z===17?5:3.5),z,.54]);
    obstacles.push([s*2.32,34.8,.46]);
    for(const z of [18.5,26.8,31.9])for(const offset of [-.87,0,.87])obstacles.push([s*5.25,z+offset,.73]);
    obstacles.push([s*5.2,-7,1.27]);
    for(const z of [-4,4.4,12.5]) obstacles.push([s*(z===12.5?7:6.5),z,.54]);
  }
  const fixed=obstacles.length;
  const route=byId('routeHint');
  let destination=null;
  route.onclick=()=>{destination=null;route.hidden=true;};
  function guide(x,z,name){
    if(!state.firstPerson){state.firstPerson=true;save();showMode();load(locationId);}
    destination={x,z,name};
    const p=camera.position;
    yaw=Math.atan2(p.x-x,p.z-z);pitch=0;
    meeting=false;route.hidden=false;render();
  }
  function findFlake(i){
    const f=markers.find(m=>m.flake===i);
    if(f)guide(f.pos.x,f.pos.z,'Снежинка № '+(i+1));
  }
  function updateCount(){scene?.userData.redraw?.();}
  let scene, animate, outside, yaw=0, pitch=0, drag, last=0, time=0;
  const textureCanvas = document.createElement('canvas');
  textureCanvas.width=textureCanvas.height=96;
  const ctx=textureCanvas.getContext('2d');
  const gradient=ctx.createRadialGradient(48,48,0,48,48,48);
  for (const [stop,alpha] of [[0,1],[.12,.66],[.43,.17],[1,0]]) gradient.addColorStop(stop,'rgba(255,255,255,'+alpha+')');
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,96,96);
  const texture=new T.CanvasTexture(textureCanvas);
  function glow(parent,x,y,z,size,color,opacity) {
    const sprite=new T.Sprite(new T.SpriteMaterial({
      map:texture,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false
    }));
    sprite.position.set(x,y,z);
    sprite.scale.setScalar(size);
    parent.add(sprite);
    return sprite;
  }
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.35:1.55));
    renderer.setSize(innerWidth,innerHeight);
    camera.aspect=innerWidth/innerHeight;
    camera.fov=state.firstPerson&&!game?(camera.aspect<.8?81:69):(camera.aspect<.8?73:54);
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize',resize);
  function marker(label,coords,fn,range=32,style='') {
    const el=button(label,fn,byId('pins'),'pin '+style);
    el.hidden=true;
    markers.push({el,pos:new T.Vector3(...coords),range});
  }
  function flake(i,coords){
    marker(state.flakes.includes(i)?'✧':'❄',coords,() => {
      if(collect(i)===false)return;
      const item=markers.find(m=>m.pos.equals(new T.Vector3(...coords)));
      if(item) item.el.textContent='✧';
    },7,'flake');
    markers.at(-1).flake=i;
    markers.at(-1).el.setAttribute('aria-label','Снежинка '+(i+1));
  }
  function release() {
    if (!scene) return;
    const resources=new Set();
    scene.traverse(obj=>{
      if (obj.geometry && !obj.isSprite) resources.add(obj.geometry);
      if(obj.userData.sign)obj.material.map.dispose();
      if (obj.material) resources.add(obj.material);
      if (obj.isInstancedMesh) obj.dispose();
    });
    resources.forEach(item=>item.dispose());
    markers.length=0;
    byId('pins').replaceChildren();
  }
  let journalBody;
  function floatingJournal(){
    const book=new T.Group();
    journalBody=book;
    scene.add(book);
    const block=(w,h,d,x,z,color)=>{
      const part=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color}));
      part.position.set(x,0,z);
      book.add(part);
    };
    block(.94,1.37,.236,.015,0,0xe5ca9f);
    for(const z of [-.135,.135])block(1,1.44,.034,0,z,0x552032);
    block(.065,1.44,.31,-.48,0,0x491e30);
    const art=new Image();
    const faces=[];
    function face(start,width,w,angle,x,z){
      const cover=document.createElement('canvas');
      cover.width=width;cover.height=695;
      const pen=cover.getContext('2d');
      pen.fillStyle='#742939';pen.fillRect(0,0,width,695);
      const map=new T.CanvasTexture(cover);
      if(T.SRGBColorSpace)map.colorSpace=T.SRGBColorSpace;
      else if(T.sRGBEncoding)map.encoding=T.sRGBEncoding;
      map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
      const panel=new T.Mesh(new T.PlaneGeometry(w,1.44),new T.MeshBasicMaterial({map}));
      panel.position.set(x,0,z);panel.rotation.y=angle;
      panel.userData.sign=true;
      book.add(panel);
      faces.push(()=>{pen.drawImage(art,start,0,width,695,0,0,width,695);map.needsUpdate=true;});
    }
    face(586,438,1,0,0,.155);
    face(0,435,1,Math.PI,0,-.155);
    face(435,151,.31,-Math.PI/2,-.514,0);
    art.onload=()=>{if(journalBody===book)faces.forEach(draw=>draw());};
    art.src='shack/cover.webp';
    for(const [x,y,a] of [[.493,.49,-.28],[.487,.38,.15],[.488,-.52,.23]]){
      const slip=new T.Mesh(new T.BoxGeometry(.13,.14,.012),new T.MeshBasicMaterial({color:0xeed7b8}));
      slip.position.set(x,y,a*.22);slip.rotation.z=a;book.add(slip);
    }
    glow(book,0,0,-.23,3.8,0xffd877,.73);
    for(const [x,y] of [[-.61,.5],[.62,-.37],[.35,.8]])glow(book,x,y,.16,.28,0xffe6aa,.95);
    return t=>{
      book.position.set(-1.6,1.48+Math.sin(1.65*t)*.09,8.35);
      book.lookAt(camera.position);
      book.rotateZ(-.09+.045*Math.sin(1.3*t));
      book.rotateY(.21+.21*Math.cos(.92*t));
    };
  }
  function load(room){
    journalBody=null;
    meeting=false;
    route.onclick();
    target=null;prompt.hidden=true;lastStreet='';walking=false;
    keys.clear();drag=null;
    leaveActivity();
    keys.clear();
    release();
    scene=new T.Scene();
    outside=room===square;
    onLake=room===lake;
    yaw=0;
    pitch=outside ? -.085 : -.06;
    if(outside){
      camera.position.set(0,state.firstPerson?1.66:5.85,state.firstPerson?18.75:15.8);
      if(state.firstPerson)pitch=.105;
      const squareScene=buildSquare(scene,glow,state);
      const animateBook=floatingJournal();
      animate=(t,dt,c)=>{squareScene.update(t,dt,c);animateBook(t);};
      parade=squareScene.parade;
      lightShow=squareScene.lightShow;
      streetFair(scene,marker,glow);
      obstacles.length=fixed;
      for(const [,x,z,a,type] of stands){
        for(const offset of (type==='letter'?[0]:[-.81,0,.81]))obstacles.push([x+offset*Math.cos(a),z-offset*Math.sin(a),.68]);
      }
      parcels.forEach(([day,,,,,,[x,z]],i)=>{
        if(day<=cityDay()&&state.carry!==i&&!has('job'+i))obstacles.push([x,z,.64]);
      });
      let n=0;
      for(let tier=1;tier<=4;tier++){
        for(let j=0;j<tier;j++){
          const day=++n, a=(j-(tier-1)/2)*1.8/tier, r=.6+tier*.59;
          marker(String(day),[r*Math.sin(a),7.26-tier*1.29,r*Math.cos(a)],()=>showDay(day),22,
            'toy'+(availableDays(state.course).includes(day)?' unlocked':''));
          const toy=markers.at(-1).el;
          toy.title=agenda()[day-1]?.topic || 'Тема пока не назначена';
          toy.setAttribute('aria-label','День '+day+' · '+toy.title);
        }
      }
      marker('Максим Николаевич',[-3.15,2.64,8.35],talkToHost,7,'mentor');
      marker('Дневник № 3',[-1.6,2.4,8.35],openJournal,14,'inkPin');
      marker('Лис',[-4.65,2.59,5.25],()=>speak('fox'),16);
      marker('Сова',[5,2.87,-4.8],()=>speak('owl'),10);
      marker('Гирлянда',[-3.18,1.08,2.22],()=>play(7),9);
      marker('Снеговик',[4.2,state.done.includes(8)?3.21:1.55,5],()=>play(8),14);
      marker('Паровоз',[0,1.35,3.8],()=>play(9),16);
      for(const [key,p] of Object.entries(doors)){
        const i=Number(key);
        pointOfInterest(rooms[i],p,()=>cross(i),(lockedHouse(i)?'День '+houseDays[i]+' · ':'Войти · ')+rooms[i]);
      }
      flake(7,[-6.45,2,4.75]);
      flake(8,[6.55,2,-3.69]);
      flake(9,[-7.05,2.1,12.85]);
      pointOfInterest('К озеру',[0,1.7,34.85],()=>cross(lake),lockedHouse(lake)?'День 8 · Озеро':'Выйти к озеру');
    } else if(onLake){
      camera.position.set(0,state.firstPerson?1.66:2.4,13);
      pitch=.075;
      animate=buildLake(scene,glow,state);
      landmarks.forEach((place,i)=>marker(place.name,place.coords,()=>atLandmark(i),35,i===state.beacons.length?'primary':''));
      pointOfInterest('К площади',[0,1.65,15],goOut,'На Фонарную улицу');
    } else {
      camera.position.set(0,state.firstPerson?1.66:1.9,3.22);
      animate=buildRoom(scene,glow,room,state);
      pointOfInterest('На улицу',[0,1.56,4.52],goOut,'Выйти на улицу');
      if(room>lake)marker(room===9?'Сыграть мелодию':'Написать себе',[0,1.52,-1.91],()=>winterShop(room),15,'primary');
      else marker(chores[room][0],[0,1.42,-1.92],()=>play(room),15,'primary');
      if(inRoom(room).length)marker('Занятия',[3.4,1.45,-1.25],()=>{
        panel('Занятия',rooms[room],'');
        roomLinks(room);
      });
      if(room<square)flake(room,[-3.4,1.4,-1.3]);
    }
    mountSigns(scene,room);
    render();
  }
  function refreshCourse(){
    if(game||isGreeting())return;
    const position=camera.position.clone();
    const angles=[yaw,pitch];
    load(locationId);
    camera.position.copy(position);
    [yaw,pitch]=angles;
    render();
  }
  function focusLake(i){
    if(!onLake)return;
    markers.slice(0,3).forEach(({el},j)=>el.classList.toggle('primary',j===state.beacons.length));
    const [x,,z]=landmarks[i].coords;
    const distance=i===2?11:7;
    camera.position.set(x*.78,state.firstPerson?1.66:2.25,z+distance);
    yaw=Math.atan2(camera.position.x-x,distance);
    pitch=i===2?.31:.07;
    render();
  }
  function activity(id,finish){
    leaveActivity();
    keys.clear();
    drag=null;
    returnPose=camera.position.clone();
    freeMouse();
    game=id===10 ? celebration() : beginActivity(id,parade,camera,reduced.matches,finish);
    resize();render();
  }
  function celebration(){
    const controls=byId('controls');
    byId('activity').hidden=false;
    document.body.classList.add('playing','celebrating');
    byId('mission').textContent='Зимняя академия · Все десять искр';
    byId('instruction').textContent='С Новым годом!';
    controls.replaceChildren();
    const download=button('Сохранить открытку',postcard,controls,'primary');
    button('На площадь',leaveActivity,controls);
    download.focus({preventScroll:true});
    let elapsed=0;
    function postcard(){
      const card=document.createElement('canvas');
      card.width=1800;
      card.height=1200;
      const ctx=card.getContext('2d');
      const pos=camera.position.clone(), rotation=camera.quaternion.clone();
      const aspect=camera.aspect, fov=camera.fov, ratio=renderer.getPixelRatio();
      try{
        renderer.setPixelRatio(1);
        renderer.setSize(card.width,card.height,false);
        camera.aspect=1.5;
        camera.fov=55;
        camera.position.set(0,5.5,16);
        camera.lookAt(0,4.6,0);
        camera.updateProjectionMatrix();
        renderer.render(scene,camera);
        ctx.drawImage(canvas,0,0);
      }finally{
        camera.position.copy(pos);
        camera.quaternion.copy(rotation);
        camera.aspect=aspect;
        camera.fov=fov;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(ratio);
        renderer.setSize(innerWidth,innerHeight);
        renderer.render(scene,camera);
      }
      const shade=ctx.createLinearGradient(0,910,0,1200);
      shade.addColorStop(0,'#05122800');
      shade.addColorStop(1,'#051228f5');
      ctx.fillStyle=shade;
      ctx.fillRect(0,910,1800,290);
      ctx.strokeStyle='#ffdc96';
      ctx.lineWidth=3;
      ctx.strokeRect(24,24,1752,1152);
      ctx.fillStyle='#ffefc7';
      ctx.font='87px Marck Script, cursive';
      ctx.shadowBlur=10;
      ctx.shadowColor='#081327';
      ctx.textAlign='center';
      ctx.fillText('С Новым годом!',900,1080);
      ctx.font='30px Yeseva One, serif';
      ctx.fillText('Зимняя академия  ·  РПО  ·  2026–2027',900,1134);
      const link=document.createElement('a');
      link.download='zimnyaya-akademiya.png';
      link.href=card.toDataURL('image/png');
      link.click();
    }
    return {
      tick(dt){
        elapsed+=dt;
        const progress=reduced.matches?1:Math.min(1,elapsed/8);
        const u=(1-Math.cos(progress*Math.PI))*.5;
        camera.position.set(-5.4*(1-u),3.7+2.35*u,11.9+3.9*u);
        camera.lookAt(0,4.1+1.52*u,0);
        lightShow(reduced.matches?4:elapsed);
      },
      close(){
        lightShow(null);
        document.body.classList.remove('playing','celebrating');
        byId('activity').hidden=true;
        controls.replaceChildren();
      }
    };
  }
  function leaveActivity(){
    if(!game)return;
    game.close();
    game=null;
    resize();camera.position.copy(returnPose);
    render();
  }
  byId('leave').onclick=leaveActivity;
  const clamp=T.MathUtils.clamp;
  const mode=byId('perspective'), prompt=byId('nearby'),hud=byId('explore');
  const hands=winterHands(renderer),hints=byId('hints'),oldHints=hints.textContent;
  let target=null,walking=false,stepClock=0,lastStreet='';
  function freeMouse(){
    if(document.pointerLockElement===canvas)document.exitPointerLock();
    keys.clear();drag=null;
  }
  function showMode(){
    mode.hidden=false;
    mode.textContent=state.firstPerson?'Общий вид':'От первого лица';
    mode.setAttribute('aria-pressed',String(state.firstPerson));
    document.body.classList.toggle('first',state.firstPerson);
    hud.hidden=!state.firstPerson;
    hints.textContent=state.firstPerson?'WASD · идти   Shift · бег   E · действие   M · карта   Esc · курсор':oldHints;
    resize();
  }
  function toggleMode(){
    if(game||dialog.open||isGreeting())return;
    freeMouse();
    state.firstPerson=!state.firstPerson;
    save();showMode();load(locationId);
    if(state.firstPerson)notify(matchMedia('(pointer:coarse)').matches?
      'Ходите стрелками слева. Поворачивайтесь пальцем и нажимайте на подсказки.':
      'Щёлкните по улице для обзора мышью. Подойдите к двери и нажмите E.');
  }
  mode.onclick=toggleMode;
  function cross(id){
    freeMouse();
    clearTimeout(noticeTimer);
    byId('message').textContent='';
    if(!reduced.matches)byId('passage').animate([{opacity:.94},{opacity:0}],{duration:420,easing:'ease-out'});
    enter(id);
  }
  function threshold(id,leaving){
    const {x,z,yaw:angle,dx,dz}=doorstep(id);
    const distance=leaving?1.48:2.7;
    camera.position.set(x+dx*distance,1.66,z+dz*distance);
    yaw=angle+(leaving?Math.PI:0);
    pitch=leaving?0:.1;meeting=false;render();
  }
  function approach(id){
    if(lockedHouse(id))return waitForDay(houseDays[id],rooms[id]);
    if(!state.firstPerson)return enter(id);
    cross(square);
    threshold(id,false);
  }
  function goOut(){
    const id=locationId;
    cross(square);
    if(doors[id])threshold(id,true);
    else if(id===lake){
      camera.position.set(0,1.66,32.4);yaw=0;pitch=.025;render();
    }
  }
  function useTarget(){
    if(!state.firstPerson||dialog.open||game||!target||isGreeting())return;
    const fn=target.el.onclick;
    if(destination&&Math.hypot(destination.x-target.pos.x,destination.z-target.pos.z)<.1)route.onclick();
    freeMouse();fn();
  }
  prompt.onclick=useTarget;
  function findTarget(){
    const p=camera.position;
    if(destination){
      const dx=destination.x-p.x,dz=destination.z-p.z;
      const d=Math.hypot(dx,dz);
      route.firstElementChild.style.transform='rotate('+(Math.atan2(dx,-dz)+yaw)+'rad)';
      const text=destination.name+' · '+Math.ceil(d)+' м';
      if(route.lastElementChild.textContent!==text)route.lastElementChild.textContent=text;
    }
    let choice=null,score=Infinity;
    for(const item of markers){
      const {pos,el}=item;
      el.hidden=true;
      const dx=pos.x-p.x,dz=pos.z-p.z,dist=Math.hypot(dx,dz);
      const door=el.classList.contains('threshold'),toy=el.classList.contains('toy');
      const goal=destination&&Math.hypot(destination.x-pos.x,destination.z-pos.z)<.1;
      const limit=el.classList.contains('exhibit')?3.5:el.classList.contains('parcel')?2.45:door?3.35:toy?7.2:el.classList.contains('flake')?2.6:onLake?5.8:outside?4.7:5.5;
      if(dist>limit)continue;
      if(toy && p.z<2.2)continue;
      const dot=-(dx*Math.sin(yaw)+dz*Math.cos(yaw))/Math.max(.001,dist);
      if(dot<(door?.48:.35) && (door||dist>.65))continue;
      projected.copy(pos).project(camera);
      const delta=Math.hypot(projected.x*camera.aspect,projected.y);
      if(!goal && !door && dist>1.3 && (projected.z>1 || delta>(toy?.28:el.classList.contains('exhibit')?1.45:.9)))continue;
      const rank=goal?-10:door?-5+dist:(dist<1.3?1-dot:delta)+dist*.05;
      if(rank<score){score=rank;choice=item;}
    }
    const label=choice?.el;
    if(choice!==target){
      target=choice;
      prompt.hidden=!choice;
      if(choice)prompt.querySelector('span').textContent=label.dataset.action||
        (label.classList.contains('toy')?'День '+label.textContent:label.classList.contains('flake')?'Взять снежинку':label.textContent);
    }
    const street=outside?(p.z>19.2?'Фонарная улица':p.z< -4.7?'Часовой проезд':Math.abs(p.x)>6.9?(p.x<0?'Звёздная улица':'Пряничная улица'):'Еловая площадь'):rooms[locationId];
    if(street!==lastStreet){
      byId('place').firstChild.textContent=street;
      lastStreet=street;
    }
    const direction=(Math.round(-yaw*4/Math.PI)%8+8)%8;
    const bearing=['С','СВ','В','ЮВ','Ю','ЮЗ','З','СЗ'][direction];
    const compass=byId('compass').firstElementChild;
    if(compass.textContent!==bearing)compass.textContent=bearing;
  }
  function pointOfInterest(name,coords,fn,action){
    marker(name,coords,fn,20,'threshold');
    markers.at(-1).el.dataset.action=action;
  }
  document.addEventListener('pointerlockchange',()=>{
    const locked=document.pointerLockElement===canvas;
    document.body.classList.toggle('locked',locked);
    if(!locked){keys.clear();drag=null;}
  });
  document.addEventListener('mousemove',e=>{
    if(document.pointerLockElement!==canvas||dialog.open||game||isGreeting())return;
    meeting=false;
    yaw-=e.movementX*.00235;
    pitch=clamp(pitch-e.movementY*.00235,-1.23,1.18);
  });
  canvas.onpointerup=e=>{
    if(!drag||dialog.open||game||e.button!==0||Math.hypot(drag.x-e.clientX,drag.y-e.clientY)>5)return;
    if(journalBody){
      const ray=new T.Raycaster();
      ray.setFromCamera({x:e.clientX*2/innerWidth-1,y:1-e.clientY*2/innerHeight},camera);
      if(ray.intersectObjects(journalBody.children.filter(o=>o.isMesh),false).some(hit=>hit.distance<15)){
        openJournal();return;
      }
    }
    if(!state.firstPerson)return;
    if(target){useTarget();return;}
    if(e.pointerType==='mouse' && canvas.requestPointerLock && !document.pointerLockElement){
      try{canvas.requestPointerLock()?.catch(()=>notify('Потяните мышью, чтобы повернуться.'));}catch{}
    }
  };
  canvas.onclick=()=>{if(document.pointerLockElement===canvas)useTarget();};
  showMode();
  const axes=['ShiftLeft','ShiftRight','KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  window.addEventListener('keydown',e=>{
    if(!state.course||isGreeting())return;
    if(game){
      if(e.key==='Escape') leaveActivity();
      return;
    }
    if(dialog.open || e.altKey || e.ctrlKey || e.metaKey)return;
    if(!e.repeat && e.code==='KeyV'){toggleMode();return;}
    if(!e.repeat && state.firstPerson){
      if(e.code==='KeyE'){useTarget();return;}
      if(e.code==='KeyM'){byId('map').click();return;}
    }
    if(!axes.includes(e.code) || e.code.startsWith('Shift')&&!state.firstPerson)return;
    e.preventDefault();
    keys.add(e.code);
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',freeMouse);
  dialog.addEventListener('close',()=>keys.clear());
  document.querySelectorAll('[data-key]').forEach(el=>{
    el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys.add(el.dataset.key);};
    el.onlostpointercapture=()=>keys.delete(el.dataset.key);
  });
  canvas.onpointerdown=e=>{
    if(isGreeting()||document.pointerLockElement===canvas)return;
    if(game){
      game.pick?.(e.clientX*2/innerWidth-1,1-e.clientY*2/innerHeight);
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,yaw,pitch};
  };
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onpointermove=e=>{
    if(!drag || dialog.open) return;
    meeting=false;
    yaw=drag.yaw+(e.clientX-drag.x)*.006;
    pitch=clamp(drag.pitch+(e.clientY-drag.y)*.005,-1.23,1.18);
  };
  function move(dt){
    if (dialog.open) {keys.clear();return;}
    walking=false;
    const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
    if(keys.size)meeting=false;
    yaw+=axis('ArrowLeft','ArrowRight')*dt*1.7;
    const f=clamp(axis('KeyW','KeyS')+axis('ArrowUp','ArrowDown'),-1,1);
    const side=axis('KeyD','KeyA');
    if(!side && !f) return;
    const speed=state.firstPerson?(outside||onLake?3.5:2.4)*(keys.has('ShiftLeft')||keys.has('ShiftRight')?1.65:1):(outside?4:2.6);
    const step=dt*speed/Math.hypot(f,side),p=camera.position;
    const oldX=p.x,oldZ=p.z;
    const width=onLake?10:outside?10.9:2.7;
    const far=onLake?-10:outside?-8:-1.4;
    const near=onLake?14:outside?34.4:3.93;
    p.x=clamp(p.x+step*(side*Math.cos(yaw)-f*Math.sin(yaw)),-width,width);
    p.z=clamp(p.z-step*(side*Math.sin(yaw)+f*Math.cos(yaw)),far,near);
    if(outside||onLake) {
      for (const [x,z,r] of (onLake?lakeObstacles:obstacles)){
        const distance=Math.hypot(p.x-x,p.z-z);
        if(distance>=r||distance<.00001) continue;
        p.x=x+(p.x-x)*r/distance;
        p.z=z+(p.z-z)*r/distance;
      }
      p.x=clamp(p.x,-width,width);
      p.z=clamp(p.z,far,near);
      if(outside&&p.z>25.4){
        const edge=Math.max(2,10.9-(p.z-25.4)*1.32);
        p.x=clamp(p.x,-edge,edge);
      }
    }
    const distance=Math.hypot(p.x-oldX,p.z-oldZ);
    walking=distance>.0001;
    stepClock+=distance*3.1;
    if(state.firstPerson)p.y=1.66;
    if(outside||onLake){
      if(onLake){
        const alongBridge=(p.x+6)/2.75;
        const deck=Math.abs(alongBridge)<1 && Math.abs(p.z-3)<1.1;
        p.y=(state.firstPerson?1.66:1.86)+(deck?.16+.42*(1-alongBridge**2):0);
        return;
      }
      if(state.firstPerson)return;
      const previous=p.y;
      p.y=Math.max(1.86,p.y-step*1.35);
      pitch+=.03*(previous-p.y);
    }
  }
  const projected=new T.Vector3(), nearest=new T.Vector3();
  function render(dt=0){
    if(!game && camera.aspect<.8){
      const base=state.firstPerson?81:73;
      const fov=meeting?Math.max(base,Math.atan(.405/camera.aspect)*360/Math.PI):base;
      if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
    }
    const choosing=!state.course;
    if(choosing){
      const mobile=camera.aspect<1;
      camera.position.set(0,mobile?4.7:5.8,15.8);
      camera.rotation.set(mobile?-.27:-.095,mobile?0:Math.atan(camera.aspect*.21),0,'YXZ');
    }
    else if(game) game.tick(dt);
    else {
      const sway=state.firstPerson && walking && !reduced.matches && !meeting;
      camera.rotation.set(pitch+(sway?.003*Math.sin(stepClock*2):0),yaw,sway?.004*Math.sin(stepClock):0,'YXZ');
    }
    animate(time,reduced.matches?0:dt,camera);
    renderer.render(scene,camera);
    if(game||isGreeting()||choosing)return;
    if(state.firstPerson){
      findTarget();
      hands(camera.aspect,dt,walking,reduced.matches);
      return;
    }
    const used=[];
    for(const {pos,range,el} of markers) {
      if(meeting && !el.classList.contains('mentor') && !el.classList.contains('inkPin')){el.hidden=true;continue;}
      projected.copy(pos).project(camera);
      const x=(1+projected.x)*innerWidth/2, y=(1-projected.y)*innerHeight/2;
      const toy=el.classList.contains('toy');
      const half=toy||el.classList.contains('flake')?18:el.textContent.length*4+26;
      let hide = projected.z>1 || projected.z<0 || camera.position.distanceTo(pos)>range ||
        x<half || x>innerWidth-half || y<(meeting?28:86) || y>innerHeight-90;
      if(!hide && outside){
        nearest.copy(pos).sub(camera.position);
        const t=clamp(-(nearest.x*camera.position.x+nearest.z*camera.position.z)/(nearest.x**2+nearest.z**2||1),0,1);
        nearest.multiplyScalar(t).add(camera.position);
        hide=toy ? t<.96 : Math.hypot(nearest.x,nearest.z)<2.2;
      }
      if(!hide) hide=used.some(box=>Math.abs(box.y-y)<40 && Math.abs(box.x-x)<box.half+half);
      if(el.hidden!==hide) el.hidden=hide;
      if(!hide){
        used.push({x,y,half});
        el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)';
      }
    }
  }
  renderer.setAnimationLoop(ms=>{
    if (!scene || isGreeting() || dialog.open || ms-last<30) return;
    const dt=Math.min(.09,(ms-last)/1000);
    last=ms;
    if (!reduced.matches && !dialog.open) time+=dt;
    if(!game&&state.course)move(dt);
    render(dt);
  });
  function meetHost(){
    meeting=true;
    const distance=camera.aspect<.8?4.1:innerHeight<560?5.7:4.16;
    yaw=camera.aspect<.8?.11:.28;
    camera.position.set(-3.15+(camera.aspect<.8?.77:0)+distance*Math.sin(yaw),1.72,8.35+distance*Math.cos(yaw));
    pitch=-.085;
    render();
  }
  function journalPoint(){
    if(!journalBody)return;
    const p=journalBody.position.clone().project(camera);
    if(p.z>1||p.z<0||Math.abs(p.x)>1||Math.abs(p.y)>1)return;
    return {x:(1+p.x)*innerWidth/2,y:(1-p.y)*innerHeight/2};
  }
  function position(){return {x:camera.position.x,z:camera.position.z,yaw};}
  return {journalPoint,guide,findFlake,updateCount,load,activity,leaveActivity,refreshCourse,focusLake,meetHost,freeMouse,goOut,approach,position};
}
