// The lake story is optional and shared by both courses.
const landmarks=[
  {id:'bridge',name:'Мост звонарей',coords:[-6,4.55,3]},
  {id:'lake',name:'Звезда на льду',coords:[6,4.75,1]},
  {id:'tower',name:'Северный маяк',coords:[0,4.35,-6.25]}
];
function showStory(){
  if(cityDay()<8)return waitForDay(8,'Северный маяк');
  state.letter=true;
  save();
  const chapter=state.beacons.length;
  const story=[
    '«Я нашла на почте письмо, которое отправила себе прошлой зимой. Внутри всего одна строчка. “Если погаснет маяк, вспомни, как звенел мост”. А я не помню. Слетаете со мной к озеру?»',
    '«Звон отразился от льда, и под ним вспыхнула звезда! Лис прислал чертёж. Три зеркала должны направить свет к башне».',
    '«В свете звезды проступили буквы на двери. Похоже, моё письмо было только половиной послания. Вторая половина у смотрителя».',
    '«С башни я увидела весь обратный путь. В каждом окне горел свет. Теперь я знаю, зачем отправила то письмо. В новогоднюю ночь никто не должен потеряться по дороге домой».'
  ];
  panel('Почтовая сова · '+chapter+' из 3','Письмо из прошлой зимы','<p>'+story[chapter]+'</p>');
  landmarks.forEach((place,i)=>row(i<chapter?'✓':i+1,place.name,i<chapter?'Вспомнить':i===chapter?'Продолжить':'Позже',()=>{
    if(locationId!==lake)enter(lake);
    atLandmark(i);
  }));
  const bar=actions();
  button(chapter===3?'Увидеть свет маяка':'Гулять по озеру',()=>{
    enter(lake);
    if(chapter===3)world?.focusLake(2);
  },bar,'primary');
  button('К ёлке',()=>enter(square),bar);
  button('Повторить вступление',()=>{dialog.close();startMovie(true);},bar);
}
function atLandmark(i){
  if(cityDay()<8)return waitForDay(8,'Северный маяк');
  const step=state.beacons.length;
  if(i===0&&!state.letter){showStory();return;}
  if (step<i || !state.letter) {
    panel('Зеркальное озеро',landmarks[i].name,'<p>'+(state.letter?'Сначала отправляйтесь сюда — '+landmarks[step].name+'.':'На снегу лежит письмо. На конверте отпечаталось совиное перо.')+'</p>');
    button('Прочесть письмо',showStory,actions(),'primary');
    return;
  }
  if(step>i){
    panel('Из записной книжки Совы',landmarks[i].name,'<p>'+[
      'Крайние колокольчики отзываются друг другу, а средний звенит дважды. Теперь я помню мелодию.',
      'Мы повернули три зеркала. Луч звезды прошёл от берега к башне и отогрел замёрзшую замочную скважину.',
      'В старой почтовой книге нашлись имена всех, кому маяк помог вернуться. Последняя запись — «Сова и её друзья».'
    ][i]+'</p>');
    button('К письму',showStory,actions());
    return;
  }
  const done=()=>{
    if(state.beacons.length!==i)return;
    state.beacons.push(landmarks[i].id);
    save();
    dialog.close();
    if(world)world.focusLake(i);
    else flatView();
    notify(['Над озером зазвенел мост. Найдите звезду на льду.','Луч достиг маяка. Поднимитесь к башне.','Маяк зажёгся! Сова оставила последнее письмо.'][i]);
    if(i===2&&!world)showStory();
  };
  panel('Северный маяк · '+(i+1)+' из 3',landmarks[i].name,'');
  if(i===0)bellPuzzle(done);
  if(i===1)mirrorPuzzle(done);
  if(i===2)lightPuzzle(done);
}
function bellPuzzle(done){
  content.innerHTML='<p>На перилах сохранилась запись звонаря. Нажмите на колокола в указанном порядке. Чтобы услышать мелодию, включите музыку на площади.</p><div class="tune"></div>';
  const labels=['Низкий','Средний','Высокий'];
  const notes=[0,2,1,1,0];
  const tune=content.querySelector('.tune');
  const traces=notes.map(i=>{
    const span=document.createElement('span');
    span.textContent=['Ⅰ','Ⅱ','Ⅲ'][i];
    tune.append(span);
    return span;
  });
  const bar=actions();
  const feedback=document.createElement('p');
  feedback.setAttribute('role','status');
  content.append(feedback);
  let progress=0;
  labels.forEach((label,i)=>button(['Ⅰ','Ⅱ','Ⅲ'][i]+' · '+label,()=>{
    if(music?.state==='running'){
      const bell=music.createOscillator(), gain=music.createGain(), now=music.currentTime;
      bell.frequency.value=[392,494,587][i];
      gain.gain.setValueAtTime(.09,now);
      gain.gain.exponentialRampToValueAtTime(.001,now+1.1);
      bell.connect(gain).connect(music.destination);
      bell.start();bell.stop(now+1.1);
    }
    if(notes[progress]!==i){
      feedback.textContent='Эхо стихло. Попробуйте с первой ноты.';
      progress=0;
      traces.forEach(s=>s.className='');
      return;
    }
    traces[progress++].className='sounded';
    feedback.textContent='Нота '+progress+' из 5';
    if(progress===notes.length)done();
  },bar));
}
function mirrorPuzzle(done){
  content.innerHTML='<p>Лис развернул чертёж на льду. «Я случайно повернул все три зеркала, когда счищал снег. Нажимайте на стрелки, чтобы провести луч от звезды до башни».</p><div class="mirrors"><span>★</span><span>→</span></div>';
  const bar=content.querySelector('.mirrors');
  const angles=[2,3,1];
  const mirrors=angles.map((a,i)=>{
    const b=button('',()=>{angles[i]=(angles[i]+1)%4;update();},bar);
    return b;
  });
  bar.insertAdjacentHTML('beforeend','<span>♜</span>');
  const status=document.createElement('p');
  status.setAttribute('role','status');
  content.append(status);
  function update(){
    let powered=true, count=0;
    mirrors.forEach((b,i)=>{
      b.textContent=['→','↓','←','↑'][angles[i]];
      b.setAttribute('aria-label','Зеркало '+(i+1)+' · '+['вправо','вниз','влево','вверх'][angles[i]]);
      powered=powered&&angles[i]===0;
      b.classList.toggle('sounded',powered);
      if(powered)count++;
    });
    status.textContent='Свет проходит через '+count+' из 3 зеркал.';
    if(powered)done();
  }
  update();
}
function lightPuzzle(done){
  content.innerHTML='<p>«В метель ищи мой сигнал. Два коротких огонька, один длинный и ещё один короткий». Подпись знакомая — это почерк Совы.</p><div class="tune" aria-live="polite">Ждём сигнал</div>';
  const bar=actions();
  let signal='';
  function flash(key){
    signal+=key;
    const valid='··—·'.startsWith(signal);
    content.querySelector('.tune').textContent=valid ? signal.split('').join('  ') : 'Повторите сигнал';
    if(!valid)signal='';
    if(signal==='··—·')done();
  }
  button('Короткий ·',()=>flash('·'),bar);
  button('Длинный —',()=>flash('—'),bar);
}
