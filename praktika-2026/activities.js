function beginActivity(id, parade, camera, reduced, finish){
  const T=THREE;
  const panel=byId('activity'), controls=byId('controls'), instruction=byId('instruction');
  const drive=parade.drive;
  panel.hidden=false;
  document.body.classList.add('playing');
  controls.replaceChildren();
  byId('mission').textContent=id===8?'Снеговик · Еловая площадь':'Полярный экспресс · Еловая площадь';
  let tick;
  let pick;
  function snowman(){
    let step=state.done.includes(8)?3:0;
    let elapsed=0;
    const names=['Шар с пуговицами','Голова','Цилиндр'];
    const instructions=['Установите средний шар на большой ком.','Теперь добавьте голову с морковкой.','Осталось надеть цилиндр.'];
    const ray=new T.Raycaster();
    function wardrobe(){
      instruction.textContent='Выберите шарф. Снеговик будет встречать вас у ёлки.';
      controls.replaceChildren();
      const colors=['Клюква','Хвоя','Слива'];
      let selected=state.scarf;
      const swatches=colors.map((label,j)=>button(label,()=>{
        selected=j;
        parade.dress(j);
        mark();
      },controls,'swatch'));
      function mark(){
        swatches.forEach((b,j)=>b.setAttribute('aria-pressed',String(selected===j)));
      }
      mark();
      button('Готово',()=>{state.scarf=selected;finish();},controls,'primary');
      swatches[selected].focus({preventScroll:true});
    }
    function choose(i){
      if(elapsed>0||step===3||i<step)return;
      if(i!==step){
        instruction.textContent='Сначала '+names[step].toLowerCase()+'.';
        return;
      }
      parade.stack(step,reduced);
      step++;
      elapsed=reduced?.01:.53;
      controls.querySelectorAll('button').forEach(b=>b.disabled=true);
    }
    function options(){
      if(step===3) return wardrobe();
      instruction.textContent=instructions[step];
      controls.replaceChildren();
      for(const i of [2,0,1]){
        if(i>=step) button(names[i],()=>choose(i),controls);
      }
      controls.firstChild.focus({preventScroll:true});
    }
    parade.arrange(step);
    options();
    pick=(x,y)=>{
      ray.setFromCamera({x,y},camera);
      const hit=ray.intersectObjects(parade.pieces.slice(step),true)[0];
      if(!hit)return;
      let p=hit.object;
      while(p&&!parade.pieces.includes(p)) p=p.parent;
      if(p)choose(parade.pieces.indexOf(p));
    };
    tick=dt=>{
      const distance=T.MathUtils.clamp(3.8/(camera.aspect*Math.tan(camera.fov*Math.PI/360)*2),4.95,7.8);
      camera.position.set(4.2,2.1,5+distance);
      camera.lookAt(4.2,innerHeight<520?.44:.97,5);
      if(elapsed>0){
        elapsed-=dt;
        if(elapsed<=0)options();
      }
    };
  }
  function railway(){
    const stops=['Мастерская','Почта','Кондитерская'];
    const angles=[1.84,3.98,6.12];
    const radius=3.55;
    let station=0;
    drive.speed=0;
    drive.angle=0;
    const gauge=document.createElement('progress');
    gauge.value=0;
    gauge.max=1;
    gauge.setAttribute('aria-label','Путь до станции');
    controls.append(gauge);
    const lever=button('Поехали',operate,controls,'primary');
    const brake=button('Тихий ход',()=>{
      slow=!slow;
      brake.setAttribute('aria-pressed',String(slow));
      if(drive.speed) drive.speed=slow?.22:.54;
    },controls);
    brake.hidden=reduced;
    let slow=false;
    let previous=0;
    let lastLabel='';
    function updateText(){
      const remaining=angles[station]-drive.angle;
      const distance=Math.max(0,remaining*radius);
      gauge.value=1-Math.max(0,remaining)/(angles[station]-previous);
      const label='«'+stops[station]+'» · '+(station+1)+' из 3 · '+(remaining<=.35?'Останавливайтесь!':distance.toFixed(1)+' м');
      if(lastLabel!==label){
        instruction.textContent=label;
        lastLabel=label;
      }
    }
    function operate(){
      if(station===3){finish();return;}
      if(!drive.speed){
        drive.speed=slow?.22:.54;
        if(reduced)drive.angle=angles[station];
        lever.textContent='Стоп';
        updateText();
        return;
      }
      drive.speed=0;
      if(angles[station]-drive.angle>.35){
        lever.textContent='Продолжить';
        instruction.textContent='Рановато. Дождитесь сигнала «Останавливайтесь».';
        return;
      }
      previous=angles[station++];
      if(station===3){
        brake.hidden=true;
        lever.textContent='Завершить рейс';
        instruction.textContent='Все посылки доставлены. Поезд готов к праздничным рейсам!';
        gauge.value=1;
      }else{
        instruction.textContent='Посылка доставлена. Следующая остановка — «'+stops[station]+'».';
        lever.textContent='Отправиться';
        gauge.value=0;
      }
    }
    lever.focus({preventScroll:true});
    instruction.textContent='Доставьте три посылки. Нажмите «Стоп» у каждой станции по сигналу.';
    tick=()=>{
      if(drive.speed && station<3){
        if(!reduced && drive.angle>angles[station]+.22){
          drive.angle=angles[station]-.84;
          drive.speed=0;
          lever.textContent='Попробовать ещё';
          instruction.textContent='Проехали мимо. Вернулись на подъезд к станции.';
        }else updateText();
      }
      const a=drive.angle-.48;
      const portrait=camera.aspect<.82;
      const r=radius+(portrait?4.1:3.1);
      const height=portrait?5.75:3.42;
      camera.position.set(r*Math.sin(a-.125),height,r*Math.cos(a-.125));
      camera.lookAt(3.38*Math.sin(a),.32,3.38*Math.cos(a));
    };
  }
  if(id===8)snowman();else railway();
  return {tick,pick,close(){
    panel.hidden=true;
    document.body.classList.remove('playing');
    controls.replaceChildren();
    parade.arrange(state.done.includes(8)?3:0);
    parade.dress(state.scarf);
    drive.speed=state.done.includes(9)?.47:0;
    if(!drive.speed)drive.angle=0;
  }};
}
