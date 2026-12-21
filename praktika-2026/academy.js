'use strict';
const byId = id => document.getElementById(id);
const dialog = document.querySelector('dialog');
const content = byId('content');
const rooms = ['Почта', 'Часовой зал', 'Мастерская', 'Библиотека', 'Кондитерская', 'Обсерватория', 'Оранжерея', 'Еловая площадь', 'Зеркальное озеро','Музыкальная лавка','Дом желаний'];
const square = 7;
const lake = 8;
const doors = {0:[-8,1.5,-8.55],1:[0,1.5,-8.55],2:[8,1.5,-8.55],3:[-11.55,1.5,2],4:[11.55,1.5,2],5:[-11.55,1.5,11],6:[11.55,1.5,11],9:[-11.55,1.5,22],10:[11.55,1.5,22]};
const storageKey = preview ? 'rpo.winter.preview.2026' : 'rpo.winter.2026';
let saved;
try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
const state = {
  done: Array.isArray(saved?.done) ? saved.done : [],
  tint: saved?.tint || 0,
  scarf: [0,1,2].includes(saved?.scarf) ? saved.scarf : 0,
  flakes: Array.isArray(saved?.flakes) ? saved.flakes : [],
  course: [3,4].includes(saved?.course) ? saved.course : null,
  beacons: Array.isArray(saved?.beacons) ? saved.beacons : [],
  letter: Boolean(saved?.letter),
  firstPerson: Boolean(saved?.firstPerson),
  found:Array.isArray(saved?.found)?saved.found:[],
  carry:Number.isInteger(saved?.carry)&&parcels[saved.carry]?saved.carry:null,
  visits: Object.keys(doors).map(Number).filter(n=>Array.isArray(saved?.visits)&&saved.visits.includes(n)),
  get count(){return availableDays(this.course).length;}
};
let locationId = square;
let world;
let noticeTimer;
function notify(text) {
  byId('message').textContent = text;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => byId('message').textContent = '', 4400);
}
function save() {
  const tasks=townList();
  byId('score').textContent=tasks.filter(t=>t.done).length+'/'+tasks.length;
  carryBar();
  world?.updateCount();
  byId('course').textContent = state.course ? state.course+' курс ⌄' : 'Курс';
  byId('storyButton').textContent = state.letter ? 'Северный маяк · '+state.beacons.length+'/3' : 'Письмо совы';
  try { localStorage.setItem(storageKey, JSON.stringify(state)); }
  catch { notify('В этом браузере находки сохранятся только до закрытия страницы.'); }
}
function panel(kicker, title, body) {
  disposeRift();
  dialog.classList.remove('inkGate');
  world?.freeMouse();
  world?.leaveActivity();
  byId('kicker').textContent = kicker;
  byId('title').textContent = title;
  content.innerHTML = body;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  byId('close').focus({preventScroll:true});
}
function button(label, fn, parent = content, style = '') {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = style;
  b.textContent = label;
  b.onclick = fn;
  parent.append(b);
  return b;
}
function actions() {
  const div = document.createElement('div');
  div.className = 'actions';
  content.append(div);
  return div;
}
function appendText(parent,tag,text,style=''){
  const el=document.createElement(tag);
  el.textContent=text;
  el.className=style;
  parent.append(el);
  return el;
}
function row(icon, text, hint, fn, subtitle) {
  const b = button('', fn, content, 'row');
  appendText(b,'strong',icon);
  const title=appendText(b,'span',text);
  if(subtitle)appendText(title,'span',subtitle,'variant');
  appendText(b,'em',hint);
}
function agenda(course=state.course){
  return (programs[course] || []).map((item,i)=>
    item?.draft && !availableDays(course).includes(i+1) ? null : item);
}
function inRoom(room){
  return agenda().flatMap((item,i)=>item?.room===room?[i+1]:[]);
}
function roomLinks(room){
  const list=agenda();
  for(const n of inRoom(room))row(n,list[n-1].topic,'К теме',()=>showDay(n));
}
function setDay(n) {
  history.replaceState(null, '', n ? '#day-' + n + '/course-' + state.course : location.pathname + location.search);
}
function selectCourse(course){
  if(course===state.course)return;
  state.course=course;
  save();
  world?.refreshCourse();
}
function switcher(onSelect){
  const bar=document.createElement('div');
  bar.className='courseTabs';
  bar.setAttribute('role','group');
  bar.setAttribute('aria-label','Выбор курса');
  for (const year of [3,4]){
    const b=button(year+' курс',()=>{
      if(state.course===year)return;
      selectCourse(year);
      onSelect();
      content.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    },bar);
    b.setAttribute('aria-pressed',String(state.course===year));
  }
  content.prepend(bar);
}
byId('course').onclick=()=>{
  panel('Учебная практика · РПО','Ваш курс','<p>При смене курса сохраняются все находки и праздничные дела.</p>');
  for(const year of [3,4]) row(year,'курс РПО',state.course===year?'Выбран':'Выбрать',()=>{
    selectCourse(year);
    dialog.close();
  });
};
function showCalendar() {
  setDay();
  const available=availableDays(state.course);
  panel('РПО · 10 дней · 4 пары в день', 'Календарь практики',
    '<p>'+(preview?'Предпросмотр программы. Выберите день, чтобы посмотреть занятие. Доступ для студентов настраивается отдельно.':'Золотыми игрушками отмечены занятия, которые открыл преподаватель.')+'</p>');
  switcher(showCalendar);
  if(preview && typeof configureRelease==='function')button('Настроить дни для студентов',configureRelease,content,'primary');
  if (available.length && !preview) {
    const latest=available.at(-1);
    button('Открыть день ' + latest, () => showDay(latest), content, 'primary');
  }
  agenda().forEach((item,i)=>{
    const open=available.includes(i+1);
    const status=!item?'Позже':preview&&item.draft?'Черновик':open?(preview?'Смотреть':'Открыто'):'Закрыто';
    row(String(i+1).padStart(2,'0'),item?.topic || 'Тема пока не назначена',status,()=>showDay(i+1),open?item.title:'');
  });
}
function link(text, url, parent=content) {
  const a=appendText(parent,'a',text,parent===content?'link primary':'');
  a.href = url;
  a.target='_blank';
  a.rel='noopener noreferrer';
}
function funnelCheck(parent,{steps,users}){
  const box=appendText(parent,'section','','funnel');
  const bars=appendText(box,'div','','bars');
  steps.forEach((name,i)=>{
    const line=appendText(bars,'div','');
    appendText(line,'span',name);
    appendText(line,'i','').style.width=100*users[i]/users[0]+'%';
    appendText(line,'b',users[i]);
  });
  const losses=users.slice(1).map((count,i)=>users[i]-count);
  const rates=losses.map((loss,i)=>100*loss/users[i]);
  const format=value=>value.toLocaleString('ru-RU',{maximumFractionDigits:1})+'%';
  const question=appendText(box,'p','На каком переходе ушла самая большая доля пользователей?');
  const choices=appendText(box,'div','','choices');
  const feedback=appendText(box,'p','','muted');
  feedback.setAttribute('aria-live','polite');
  losses.forEach((loss,i)=>{
    const choice=button(steps[i]+' → '+steps[i+1],()=>{
      for(const b of choices.children)b.setAttribute('aria-pressed',String(b===choice));
      const correct=rates[i]===Math.max(...rates);
      feedback.textContent=(correct?'Верно. ':'Проверьте соседние переходы. ')+
        'Ушло '+loss+' из '+users[i]+' ('+format(rates[i])+').';
      if(correct){
        const worst=losses.indexOf(Math.max(...losses));
        feedback.textContent+=' В людях больше всего потерь на переходе «'+steps[worst]+' → '+steps[worst+1]+'» — '+losses[worst]+' из '+users[worst]+' ('+format(rates[worst])+').';
      }
    },choices);
  });
}
let dayOneUrl;
function introUrl(){
  const embed=byId('dayOne');
  if(!embed)return 'day-01/index.html';
  if(!dayOneUrl){
    const bytes=Uint8Array.from(atob(embed.textContent.trim()),char=>char.charCodeAt(0));
    dayOneUrl=URL.createObjectURL(new Blob([bytes],{type:'text/html;charset=utf-8'}));
  }
  return dayOneUrl;
}
function showDay(n) {
  if (!state.course || !Number.isInteger(n) || n<1 || n>10) return;
  setDay(n);
  const item=agenda()[n-1];
  const room=item?.room;
  const place=rooms[room]?' · '+rooms[room]:'';
  const status=preview?(item?.draft?' · Черновик':' · Предпросмотр'):'';
  panel('День '+n+place+status, item?.topic || 'Тема пока не назначена', '');
  switcher(()=>showDay(n));
  if (!item) {
    appendText(content,'p',preview?'Назначьте тему или добавьте ссылку на материалы в настройках дней.':'Преподаватель добавит занятие для вашего курса позже. Пока можно прогуляться по академии.');
  } else if (availableDays(state.course).includes(n)) {
    if(item.story)appendText(content,'p',item.story);
    if(item.title)appendText(content,'h3',item.title);
    if(item.description)appendText(content,'p',item.description,'assignment');
    if(state.course===3 && n===1 && item.intro)link('Открыть программу дня ↗',introUrl());
    if(item.url)link('Открыть материалы',item.url);
    if(item.store)link('Магазин расширений ↗',item.store);
    if(n===1)button('Дневник № 3 · Итоги первого дня',openJournal);
    if(item.tools) appendText(content,'p',item.tools,'muted');
    if(item.pairs){
      appendText(content,'small',item.pairs.length===1?'Первая пара · 90 минут':'План дня · 4 пары по 90 минут');
      item.pairs.forEach(([name,task,links],i)=>{
        const pair=appendText(content,'details','','pair');
        pair.open=i===0;
        appendText(pair,'summary',(i+1)+' пара · '+name);
        appendText(pair,'p',task);
        if(item.funnel?.pair===i+1)funnelCheck(pair,item.funnel);
        links.forEach(([text,url])=>link(text,url,pair));
      });
    }
    if(item.result){
      appendText(content,'small','Что сдать · '+state.course+' курс');
      appendText(content,'p',item.result,'assignment');
    }
    if(n===10)exhibition.filter(work=>!work.course||work.course===state.course).forEach(work=>link(work.title,work.url));
  } else {
    appendText(content,'p','Материалы откроет преподаватель. Уже можно заглянуть в гости и выполнить праздничное поручение.','muted');
  }
  const bar=actions();
  button('В календарь',showCalendar,bar);
  if(rooms[room])button('Посетить локацию',()=>enter(room),bar);
  if(preview && typeof editDay==='function')button(item?'Изменить занятие':'Назначить тему',()=>editDay(state.course,n,()=>showDay(n)),bar);
}
const film=byId('film'), movie=byId('introMovie'), greeting=byId('welcome');
const main=document.querySelector('main');
function isGreeting(){return !greeting.hidden || !film.hidden;}
function hideIntro(){
  film.hidden=true;
  movie.pause();
  greeting.hidden=true;
  main.inert=false;
}
function showWelcome(){
  world?.freeMouse();
  movie.pause();
  film.hidden=true;
  main.inert=true;
  greeting.hidden=false;
  greeting.scrollTop=0;
  byId('welcomeTitle').setAttribute('tabindex','-1');
  byId('welcomeTitle').focus({preventScroll:true});
}
function startMovie(replay=false){
  world?.freeMouse();
  if(movie.error){
    showWelcome();
    return;
  }
  main.inert=true;
  greeting.hidden=true;
  film.hidden=false;
  movie.currentTime=0;
  movie.muted=!replay;
  byId('filmSound').textContent=movie.muted?'Включить звук':'Выключить звук';
  byId('filmToggle').textContent='Пауза';
  byId('filmSound').focus({preventScroll:true});
  movie.play().catch(()=>{if(!film.hidden)byId('filmToggle').textContent='Смотреть';});
}
movie.onended=showWelcome;
movie.onerror=()=>{
  byId('again').hidden=true;
  if(!film.hidden)showWelcome();
};
movie.ontimeupdate=()=>byId('timeline').style.transform='scaleX('+(movie.currentTime/(movie.duration||19))+')';
movie.onplay=()=>byId('filmToggle').textContent='Пауза';
movie.onpause=()=>byId('filmToggle').textContent='Продолжить';
byId('filmSound').onclick=()=>{
  movie.muted=!movie.muted;
  byId('filmSound').textContent=movie.muted?'Включить звук':'Выключить звук';
  if(movie.paused)movie.play().catch(showWelcome);
};
byId('filmToggle').onclick=()=>movie.paused?movie.play().catch(showWelcome):movie.pause();
byId('skip').onclick=showWelcome;
byId('again').onclick=()=>startMovie(true);
let riftSession=null;
function disposeRift(){
  if(!riftSession)return;
  riftSession.animation?.stop();
  riftSession.frame.remove();
  riftSession=null;
}
function returnToTree(){
  if(!riftSession)return;
  disposeRift();
  dialog.classList.remove('inkGate');
  if(location.hash.startsWith('#day-'))setDay();
  enter(square);
  byId('program').focus({preventScroll:true});
}
function openJournal(e){
  if(!state.course||riftSession)return;
  const rect=e?.currentTarget?.getBoundingClientRect?.();
  let origin=rect?.width?{x:rect.x+rect.width/2,y:rect.y+rect.height/2}:null;
  if(!origin||e?.currentTarget?.classList.contains('inkPin'))origin=world?.journalPoint?.()||origin;
  origin??={x:innerWidth/2,y:innerHeight/2};
  panel('Дневник № 3','Хижина Чудес','');
  dialog.classList.add('inkGate');
  const frame=document.createElement('iframe'),course=state.course;
  const session=riftSession={frame,flat:false};
  const fallback=()=>{
    if(session!==riftSession||session.flat)return;
    session.flat=true;
    frame.src='ink-lake.html?v=atlas4b&course='+course;
    frame.onload=()=>session.animation?.signal();
  };
  frame.title='Хижина Чудес · Итоги первого дня';
  frame.src='shack-3d.html?v=atlas4b&course='+course;
  content.append(frame);
  try{
    session.animation=journalRift({container:content,frame,origin,leave:returnToTree,fallback});
  }catch(err){
    content.querySelector('#rift')?.remove();frame.inert=false;frame.style.opacity=1;
  }
  if(!world)fallback();
}
byId('chronicle').onclick=openJournal;
window.addEventListener('message',e=>{
  if(!riftSession || e.origin!==location.origin || e.source!==riftSession.frame.contentWindow || !dialog.classList.contains('inkGate'))return;
  if(e.data==='ink:close')returnToTree();
  if(e.data==='rift:ready')riftSession.animation?.signal();
});
dialog.addEventListener('cancel',e=>{
  if(!riftSession)return;
  e.preventDefault();returnToTree();
});
dialog.addEventListener('close',()=>{
  if(dialog.open||!riftSession)return;
  returnToTree();
});
function talkToHost(){
  if(deliver('mentor'))return;
  const latest=availableDays(state.course).at(-1);
  panel('Кафедра РПО · '+state.course+' курс','Максим Николаевич','');
  if(latest){
    appendText(content,'p','Давайте посмотрим, что у нас с вами на сегодня. Последняя открытая тема — «'+agenda()[latest-1].topic+'».');
    button('Открыть день '+latest,()=>showDay(latest),content,'primary');
  }else{
    appendText(content,'p','Задание я открою чуть позже. А пока прогуляйтесь по площади. Вы уже видели, что я развесил по городу?)');
    button('Что есть в городе?',cityBoard,content,'primary');
  }
  const bar=actions();
  button('Дневник № 3 · Итоги первого дня',openJournal,bar);
  button('Моё приветствие',()=>{dialog.close();showWelcome();},bar);
  button('Календарь',showCalendar,bar);
}
byId('host').onclick=()=>{
  if(!world)return talkToHost();
  if(locationId!==square)enter(square);
  world.meetHost();
};
window.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !film.hidden)showWelcome();
  else if(e.key==='Escape' && !greeting.hidden && state.course)openRoute();
});
function openRoute(chosenCourse) {
  const match = /^#day-(10|[1-9])(?:\/course-([34]))?$/.exec(location.hash);
  hideIntro();
  if (chosenCourse || match?.[2]) selectCourse(chosenCourse || Number(match[2]));
  if(match && state.course)return showDay(Number(match[1]));
  if(!state.course)showWelcome();
}
document.querySelectorAll('[data-course]').forEach(b=>b.onclick=()=>{
  openRoute(Number(b.dataset.course));
  if(!dialog.open)byId('program').focus({preventScroll:true});
});
byId('program').onclick = showCalendar;
byId('storyButton').onclick=showStory;
byId('close').onclick = () => dialog.close();
dialog.onclose = () => { if (!dialog.open && location.hash.startsWith('#day-')) setDay(); };
dialog.onclick = e => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
};
function treeRoute(){
  const target=/^#tree-([34])$/.exec(location.hash);
  if(!target)return false;
  hideIntro();selectCourse(Number(target[1]));setDay();
  return true;
}
window.addEventListener('hashchange', () => {
  if(treeRoute()){
    if(riftSession)returnToTree();else enter(square);
    return;
  }
  if(!isGreeting())openRoute();
});
byId('map').onclick = () => {
  const walking=world && state.firstPerson;
  panel(walking?'Посещено домов · '+state.visits.length+' из 9':'Быстрый переход', 'Карта академии','');
  if(walking)townMap(world.position());
  rooms.forEach((name, i) => {
    const list = inRoom(i);
    const hint=i===locationId?'Вы здесь':i===lake?'Северный маяк':i===square?'К ёлке':
      list.length ? (list.length===1?'День ':'Дни ')+list.join(', ') : 'Войти';
    if(lockedHouse(i)){
      row('◷',name,'Позже',()=>waitForDay(houseDays[i],name),dayLabel(houseDays[i]));return;
    }
    const approach=walking && doors[i] && i!==locationId;
    row(i===square?'★':walking&&state.visits.includes(i)?'✓':'⌂',name,approach?'К двери':hint,()=>approach?world.approach(i):enter(i),approach&&list.length?(list.length===1?'День ':'Дни ')+list.join(', '):'');
  });
};
byId('help').onclick = () => panel('Зимняя академия · 2026', 'Письмо хранителя',
  '<p>«В декабре наши часы вдруг встали. Лис уже трижды переписал инструкцию, а я всё думаю, что им просто не хватает праздника. По всей академии осталось десять дел. Поможете?»</p>' +
  '<h3>Что попробовать</h3><p>Загляните на доску слева от ёлки или нажмите «Город». Там видно, что уже получилось и что откроется завтра. Справа от ёлки вас ждут мемы. За спиной — Фонарная улица, стол с посылками и викторина. На улицах спрятаны четыре моих открытки.</p>' +
  '<p>Выберите поручение на доске и идите по стрелке. Подойдите к свёртку и нажмите E. Стрелка повернётся к получателю. Если потерялись, нажмите на название посылки и выберите «Показать дорогу».</p>' +
  '<h3>Как гулять</h3><p>Нажмите «От первого лица» или V. Для ходьбы используйте WASD или стрелки. Shift ускорит шаг. Поворачивайтесь мышью или пальцем. Щелчок по улице включает свободный обзор мышью, Esc возвращает курсор.</p>' +
  '<p>Подойдите к двери, посмотрите на неё и нажмите E или кнопку входа. На выходе вас ждёт та же улица. В помещении кнопка «На улицу» сразу выведет из дома. M открывает карту, V возвращает обычный обзор. На телефоне идите стрелками слева, а правой рукой поворачивайте камеру.</p>' +
  '<p>От ёлки идите вдоль фонарей в сторону озера. В Музыкальной лавке можно сыграть мелодию, а в Доме желаний — оставить записку себе на следующий год.</p>' +
  '<p>Карта перенесёт в любое помещение. Кнопка «К ёлке» вернёт на площадь. Ищите серебряные снежинки и нажимайте на них.</p>' +
  '<p>В календаре собраны все занятия. Праздничные дела добровольные. Их результат сохраняется в этом браузере.</p>');
byId('home').onclick = () => world && locationId!==square ? world.goOut() : enter(square);
const chores = [
  ['Разобрать почту','Сова летит сначала к самой низкой крыше. Расставьте адреса по высоте.',['Башня · 18 м','Киоск · 3 м','Мастерская · 8 м'], [1,2,0], 'Сова забрала письма. На конверте для Лиса остался отпечаток крыла.'],
  ['Завести часы','Часы остановились в 22:40. Выставьте полночь. При переходе через 60 минут часовая стрелка тоже сдвигается.',[],[], 'Стрелки на двенадцати. Когда соберёте десять искр, часы снова пойдут.'],
  ['Упаковать подарки','Лис умудрился завязать бант внутри коробки. Покажите порядок действий.',['Завязать бант','Положить игрушку','Закрыть крышку'],[1,2,0],'Первая посылка готова. Теперь Лис упаковывает даже пустые коробки.'],
  ['Найти тайник','На корешках книг буквы. Составьте название дерева, вокруг которого ходит поезд.',['Л','Ь','Е'],[2,0,1],'Между страницами нашлась старая открытка с видом площади.'],
  ['Сварить какао','В кружке уже есть какао и сахар. Удерживайте кнопку или нажмите её несколько раз, чтобы влить молоко.',[],[],'Лис забрал кружку и ждёт вас у ёлки.'],
  ['Поймать звезду','Совместите перекрестие телескопа с золотой звездой. Две ручки отвечают за поворот и высоту.',[],[], 'В окуляре вспыхнула звезда. Внизу ей ответил фонарь.'],
  ['Разбудить зимний сад','На табличке три следа. Сначала капля, затем солнце, в конце кисточка.',['Включить лампу','Опылить цветок','Полить землю'],[2,0,1],'Бутон раскрылся. Внутри светится крохотный огонёк.'],
  ['Нарядить ёлку','Выберите цвет гирлянды. Его можно поменять в любой момент.',['Мёд и корица','Северное сияние','Ягодный лёд'],null,'На ветвях зажглась ваша гирлянда.'],
  ['Собрать снеговика','Соберите снеговика снизу вверх.',['Шар с пуговицами','Голова в шапке','Большой снежный ком'],[2,0,1],'Снеговик готов. Он попросил оставить ему место у поезда.'],
  ['Запустить поезд','У паровоза три вагона. Поставьте их в порядке доставки от первой остановки до последней.',['2 · Какао','3 · Письма','1 · Игрушки'],[2,0,1],'Поезд отправился в первый круг под ёлкой.']
];
function showChores() {
  panel('Собрано искр · ' + state.done.length + ' из 10', 'К празднику',
    '<p>Десять искр запустят праздничные часы. Снежинки с историями можно искать по пути. Найдено ' + state.flakes.length + ' из 10.</p>');
  chores.forEach(([name],i) => row(state.done.includes(i) ? '✓' : '✧', name, rooms[Math.min(7,i)], () => {
    const room = Math.min(7,i);
    if (room !== locationId && !enter(room))return;
    play(i);
  }));
  button('К доске города',cityBoard,actions());
  button('История северного маяка',showStory,actions());
  if (state.done.length === 10) button('Посмотреть финал', finale, actions(), 'primary');
}
byId('chores').onclick=()=>cityBoard();
byId('carry').onclick=deliveryPanel;
function speak(who){
  if(deliver(who))return;
  const fox=who==='fox';
  const done=i=>state.done.includes(i);
  const lines=fox ? [
    done(4)?'Какао ещё горячее. Идеально. Теперь у меня есть уважительная причина держать обе лапы подальше от конвейера.':'Мой фонарь греет одну лапу. Если принесёте какао из кондитерской, попробую согреть обе.',
    done(2)?'С упаковкой порядок. Только подарки для Совы теперь нужно искать по звуку.':'Кстати, в мастерской опять завязали бант внутри коробки. Заглянете?'
  ] : [
    done(0)?'Все письма дошли. Даже то, где вместо адреса нарисовали ёлку.':'Почтовый рейс через пять минут. У меня три адреса, и только один шанс взлететь с полным мешком.',
    done(8)?'Снеговик попросил прислать ему лето. Пока отправила открытку с морем.':'На площади лежат два снежных кома и цилиндр. Вчера это был мой лучший собеседник.'
  ];
  panel('На Еловой площади',fox?'Лис · изобретатель':'Сова · почтальон','<p>«'+lines[0]+'»</p><p>«'+lines[1]+'»</p>');
  if(state.beacons.length===3){
    const reply=fox?'Сова уже вернулась. На этот раз я увидел её издалека, в луче маяка.':'Лететь над озером больше не страшно. Запишу мелодию моста на конверте, чтобы следующей зимой сразу вспомнить.';
    content.insertAdjacentHTML('beforeend','<p>«'+reply+'»</p>');
  }
  const bar=actions();
  button(fox?'Спросить о маяке':'Прочесть письмо', showStory,bar);
  if(fox&&!done(4))button('За какао',()=>enter(4),bar,'primary');
  if(!fox&&!done(8))button('Собрать снеговика',()=>play(8),bar,'primary');
  button(fox?'В мастерскую':'На почту',()=>enter(fox?2:0),bar);
}
function play(i) {
  const opening=houseDays[Math.min(i,square)]||1;
  if(cityDay()<opening)return waitForDay(opening,chores[i][0]);
  const [name, hint, labels, order, success] = chores[i];
  const done = state.done.includes(i);
  if (world && (i===8 || i===9)) {
    dialog.close();
    world.activity(i,finish);
    return;
  }
  panel(rooms[Math.min(i,7)], name, '<p>' + (done && order ? success : hint) + '</p>');
  function finish() {
    if (!done) state.done.push(i);
    save();
    if (!done && state.done.length === 10 && cityDay()>=10) finale();
    else {
      enter(locationId);
      notify(success);
    }
  }
  if (i===1 && !done) setClock(finish);
  else if (i===4 && !done) makeCocoa(content,finish);
  else if (i===5 && !done) telescope(finish);
  else if (!done || !order) {
    const choices = actions();
    choices.className = 'choices';
    const status = document.createElement('p');
    status.setAttribute('role','status');
    content.append(status);
    let step = 0;
    labels.forEach((label,index) => {
      const choice = button(label, () => {
        if (order && order[step] !== index) {
          status.textContent = 'Попробуйте другой порядок. Посмотрите на подсказку выше.';
          return;
        }
        choice.classList.add('picked');
        choice.disabled = true;
        status.textContent = 'Готово · ' + (++step) + ' из ' + labels.length;
        if (order && step < order.length) return;
        if (!order) state.tint = index;
        finish();
      }, choices);
    });
  }
  roomLinks(i);
}
function setClock(finish) {
  const clock=document.createElement('section');
  clock.className='mechanism';
  clock.innerHTML='<div class="dial" aria-hidden="true"><i></i><i></i></div><output></output>';
  content.append(clock);
  const face=clock.querySelector('.dial');
  for(let n=1;n<=12;n++){
    const digit=document.createElement('span');
    digit.textContent=n;
    const angle=n*Math.PI/6;
    digit.style.left=(50+40*Math.sin(angle))+'%';
    digit.style.top=(50-40*Math.cos(angle))+'%';
    face.append(digit);
  }
  const [hour,minute]=face.querySelectorAll('i');
  let total=22*60+40;
  const controls=actions();
  function turn(delta) {
    total+=delta;
    const time=(total%1440+1440)%1440;
    hour.style.transform='rotate('+total/2+'deg)';
    minute.style.transform='rotate('+total*6+'deg)';
    clock.querySelector('output').textContent=String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0');
    lock.disabled=time!==0;
  }
  button('−5 мин',()=>turn(-5),controls);
  button('+5 мин',()=>turn(5),controls);
  button('+1 час',()=>turn(60),controls);
  const lock=button('Завести часы',finish,controls,'primary');
  turn(0);
}
function telescope(finish) {
  const scope=document.createElement('section');
  scope.className='scope';
  scope.innerHTML='<div class="sky"><span>★</span><i></i></div>'+
    '<label>Поворот <input type="range" min="0" max="100" value="28"></label>'+
    '<label>Высота <input type="range" min="0" max="100" value="32"></label><p role="status"></p>';
  content.append(scope);
  const [x,y]=scope.querySelectorAll('input');
  const mark=scope.querySelector('i');
  const capture=button('Поймать звезду',finish,scope,'primary');
  function aim(){
    mark.style.left=x.value+'%';
    mark.style.bottom=y.value+'%';
    const dx=70-x.value, dy=68-y.value;
    capture.disabled=Math.hypot(dx,dy)>6;
    const hints=[Math.abs(dx)>4?(dx>0?'правее':'левее'):'',Math.abs(dy)>4?(dy>0?'выше':'ниже'):''];
    scope.querySelector('p').textContent=capture.disabled?'Сместите прицел '+hints.filter(Boolean).join(' и ')+'.':'Звезда в центре!';
  }
  scope.oninput=aim;
  aim();
}
function finale() {
  if(cityDay()<10)return waitForDay(10,'Финал');
  markWinter('final');
  enter(square);
  if(world){
    world.activity(10);
    return;
  }
  panel('Все десять искр на месте', 'Часы снова идут',
    '<p>С последним ударом часов по крышам пробежала золотая волна. Сова успела вернуться к какао, Лис наконец выключил конвейер. А на площади пошёл золотой снег.</p><p>С наступающим Новым годом!</p>');
  button('Выйти на площадь', () => dialog.close(), actions(), 'primary');
}
const notes = [
  'Самое короткое письмо в почтовом архиве состоит из одного слова. «Приезжай». На обороте приписано «Уже еду».',
  'Когда-то часы спешили на минуту. Часовщик оставлял её себе, чтобы успеть загадать желание.',
  'В первый год Лис автоматизировал упаковку. Наутро мастерская была аккуратно обёрнута бумагой.',
  'В старой книге кто-то засушил снежинку. Она до сих пор не растаяла.',
  'Каждый декабрь пекарь оставляет у окна лишнюю чашку. Утром рядом лежит совиное перо.',
  'В журнале наблюдений есть новая звезда. При ближайшем рассмотрении она оказалась фонарём на шапке снеговика.',
  'Зимние цветы раскрываются от смеха. Поэтому садовник держит на полке сборник историй Лиса.',
  'Под ёлкой сохранился билет на самый первый рейс. Путь занял двенадцать секунд.',
  'В прошлом году снеговик впервые увидел море. Сова принесла ему ракушку.',
  'Первая гирлянда академии всё ещё горит. Её видно с дальней стороны площади.'
];
function collect(i) {
  const opening=houseDays[Math.min(i,square)]||1;
  if(cityDay()<opening)return waitForDay(opening,'Снежинка');
  if (!state.flakes.includes(i)) state.flakes.push(i);
  save();
  panel('Снежинки · ' + state.flakes.length + ' из 10','Из архива академии','<p>' + notes[i] + '</p>');
}
function countdown() {
  const remaining = Date.parse('2027-01-01T00:00:00+03:00')-Date.now();
  const daysLeft = Math.floor(remaining/86400000);
  if (remaining<=0) return 'Зима 2026–2027';
  if (!daysLeft) return 'Сегодня новогодняя ночь';
  const ending = {one:'день',few:'дня',many:'дней'}[new Intl.PluralRules('ru').select(daysLeft)];
  return 'До Нового года ' + daysLeft + ' ' + ending;
}
function enter(id) {
  if(lockedHouse(id))return waitForDay(houseDays[id],rooms[id]);
  dialog.close();
  locationId = id;
  byId('chronicle').hidden=id!==square;
  if(doors[id] && !state.visits.includes(id)){
    state.visits.push(id);
    save();
    notify(state.visits.length===9?'Вы побывали во всех девяти домах академии!':rooms[id]+' · Посещено домов '+state.visits.length+' из 9');
  }
  byId('home').textContent=doors[id]?'На улицу':id===lake?'На площадь':'К ёлке';
  byId('place').innerHTML = rooms[id] + '<small>' + countdown() + '</small>';
  if (world) world.load(id);
  else if (document.body.classList.contains('flat')) flatView();
  return true;
}
function flatView() {
  document.body.classList.add('flat');
  byId('view').innerHTML = '<article><h2>' + rooms[locationId] + '</h2><p>Доступен текстовый режим прогулки.</p></article>';
  const article = document.querySelector('article');
  if(locationId===square)button('Дневник № 3 · Итоги первого дня',openJournal,article,'primary');
  if(locationId===lake)button('К маяку',showStory,article);
  if(locationId>lake)button('Заглянуть внутрь',()=>winterShop(locationId),article);
  chores.forEach(([name],i) => {
    if (Math.min(i,7) === locationId) button(name, () => play(i), article);
  });
  const next = notes.findIndex((_,i) => Math.min(i,7) === locationId && !state.flakes.includes(i));
  if (next >= 0) button('Найти снежинку', () => { collect(next); flatView(); }, article);
}
let music;
byId('sound').onclick = async () => {
  const sound = byId('sound');
  if (!music) {
    music = new AudioContext();
    const melody = [64,71,76,71,73,68,66,0,62,69,74,78,76,73,69,0,61,68,73,76,71,68,64,0,59,66,71,75,78,75,71,0];
    let index = 0;
    setInterval(() => {
      if (music.state !== 'running' || document.hidden) return;
      const note = melody[index++ % melody.length];
      if (!note) return;
      const bell = music.createOscillator(), gain = music.createGain(), now = music.currentTime;
      bell.frequency.value = 440 * Math.pow(2,(note-69)/12);
      gain.gain.setValueAtTime(0,now);
      gain.gain.linearRampToValueAtTime(.035,now+.03);
      gain.gain.exponentialRampToValueAtTime(.0001,now+2);
      bell.connect(gain).connect(music.destination);
      bell.start(); bell.stop(now+2);
    },430);
    await music.resume();
  } else if (music.state === 'running') await music.suspend();
  else await music.resume();
  const on = music.state === 'running';
  sound.setAttribute('aria-pressed',String(on));
  sound.setAttribute('aria-label',on ? 'Выключить музыку' : 'Включить музыку');
};
function script(src) {
  return new Promise((resolve,reject) => {
    const tag = document.createElement('script');
    tag.src = src;
    tag.onload = resolve;
    tag.onerror = reject;
    document.head.append(tag);
  });
}
async function start() {
  watchCity();
  if (location.protocol==='file:' || document.documentElement.hasAttribute('data-standalone')) byId('back').hidden=true;
  enter(square);
  save();
  if(!treeRoute())startMovie();
  try {
    await script('three.min.js');
    await Promise.all(['village.js','interior.js','square.js','walk.js?v=rift1','friends.js','parade.js','activities.js','lake.js','stroll.js'].map(script));
    world = createWorld();
    world.load(locationId);
  } catch (error) {
    console.warn('3D недоступно',error);
    world = null;
    flatView();
  }
}
start();
setInterval(() => { byId('place').querySelector('small').textContent=countdown(); },60000);
