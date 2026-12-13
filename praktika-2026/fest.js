const cardSheet='postcards-2027.webp';
const yearImages=["year-0.webp","year-1.webp","year-2.webp","year-3.webp","year-4.webp","year-5.webp"];
// The adventure schedule is independent from lesson releases.
const houseDays={0:1,1:9,2:2,3:3,4:4,5:7,6:6,7:0,8:8,9:5,10:1};
let demoDay=preview?1:0;
const dayMs=86400000;
function cityDates(config=cityConfig){
  const dates=[];
  let t=Date.parse(config.start+'T00:00:00Z');
  if(!Number.isFinite(t))t=Date.UTC(2026,11,14);
  for(;dates.length<10;t+=dayMs){
    if(!config.weekdays||![0,6].includes(new Date(t).getUTCDay()))dates.push(t);
  }
  return dates;
}
function cityDay(){
  return (preview&&demoDay)||cityDates().filter(t=>t<=Date.now()+10800000).length;
}
function dayLabel(day){
  if(!day)return 'Площадь';
  return 'День '+day+' · '+new Date(cityDates()[day-1]).toLocaleDateString('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'});
}
function lockedHouse(id){return houseDays[id]>cityDay();}
function watchCity(){
  let last=cityDay();
  function check(){
    const day=cityDay();
    if(day===last)return;
    last=day;
    if(lockedHouse(locationId))enter(square);
    else world?.refreshCourse();
    if(dialog.open && byId('title').textContent==='Доска города')cityBoard();
    notify(day?'В городе начался день '+day+'. Загляните на доску!':'Скоро начало практики!');
  }
  setInterval(check,30000);
  document.addEventListener('visibilitychange',check);
}
function waitForDay(day,name){
  panel('Зимняя академия · '+dayLabel(day),name,'');
  appendText(content,'p','Откроется '+dayLabel(day).split(' · ')[1]+' в 00:00 по Москве. А пока можно посмотреть, какие дела уже доступны.');
  button('К доске города',cityBoard,content,'primary');
  return false;
}
function markWinter(key){
  if(!state.found.includes(key)){
    state.found.push(key);save();
  }
}
function has(key){return state.found.includes(key);}
const letters=[
  ["Ну всё, заработало)","Напротив мастерской","Я очень хочу, чтобы в следующем году вы как-нибудь подошли ко мне на перемене со словами «Максим Николаевич, а можно я вам кое-что покажу?»\n\nИ я уже заранее понимаю, что перемена у меня на этом закончилась) Но вы даже не представляете, как мне приятно, когда вы сами что-то придумали, сидели, разбирались и теперь вам прям не терпится это кому-нибудь показать. Пусть у вас в 2027 году появится такой проект. Я посмотрю, подходите)","Максим Николаевич в мастерской с маленьким красным роботом"],
  ["У маяка","Перед аркой на озеро","Если вы сейчас на 3-м или 4-м курсе и до сих пор не понимаете, чем конкретно хотите заниматься, я вас очень прошу, не накручивайте себя.\n\nВы же знаете, я сам каждый год что-то новое пробую. В этот раз вот сел готовить вам практику и в итоге построил город) Желаю вам в следующем году найти то, за чем вы сами захотите засидеться до двух ночи. Ну и чтобы на следующий день занятия начинались со второй пары)","Максим Николаевич смотрит на северное сияние над озером"],
  ["Пока снег не растаял","Справа от ёлки","Вот интересно, когда вы последний раз всей компанией выходили во двор лепить снеговика?)\n\nЯ вам искренне желаю, чтобы через несколько лет вы всё так же могли написать в беседу группы «А пойдёмте куда-нибудь» и вечером уже сидели все вместе. Берегите тех, с кем вы сейчас на последней парте пытаетесь тихо смеяться. Вас, кстати, слышно)","Максим Николаевич и снеговик на заснеженной улице"],
  ["С наступающим!","Напротив Дома желаний","А тут я хотел вам ещё что-то написать про учёбу, работу, стажировки… В общем, хватит уже с вас на сегодня)\n\nЯ очень хочу, чтобы у вас дома все были здоровы. Чтобы за новогодним столом собрались те, по кому вы соскучились. И чтобы вам самим в следующем году было хорошо и спокойно.\n\nРебят, я правда очень рад, что мне довелось вас учить. С наступающим вас!","Максим Николаевич протягивает подарок у новогодней ёлки"]
];
const exhibits=[
  ['Пингвин-нигилист','У всех уже запустилось. Я иду выяснять, какой Python у меня стоит.','Кадр с пингвином, который уходит к горам, стал поводом шутить о своём пути и усталости.','https://t-j.ru/nihilist-penguin-meme/'],
  ['Панч и его игрушка','Я и резервная копия проекта за пять минут до защиты.','Маленькая макака Панч из японского зоопарка нашла утешение в плюшевой игрушке.','https://t-j.ru/explain-this-obizhaiut-obezianku-pancha-v-iaponskom-zooparke/'],
  ['Муся, это ты?','Открыл старый проект и понял, что это мой код.','Вместо домашней кошки из воды смотрит тигр. Очень знакомое имя и совершенно неожиданный ответ.'],
  ['Пиббл','Когда тесты наконец-то зелёные и можно идти на каникулы.','Весёлый щенок на доске для сёрфинга стал героем коротких шуточных роликов.','https://t-j.ru/pibble-serf/'],
  ['Вот такие дела, собачка','Я на четвёртой паре объясняю одногруппнику, почему пришлось откатить все изменения.','Фотография тигра и овчарки старше 2026 года. В этом году её снова стали пересылать с подписью про разговор по душам.'],
  ['Мозг мухи','Когда пытался вспомнить пароль и заодно забыл логин.','В интернете стали придумывать, чем будет заниматься виртуальная муха в самых неожиданных ситуациях.']
];
const memories=[
 ['Февраль','Где проходили зимние Олимпийские игры 2026 года?',['В Канаде','В Италии','В Норвегии'],1,'С 6 по 22 февраля Игры принимали Милан и Кортина-д’Ампеццо.','https://support.olympics.com/hc/en-gb/articles/43002165477267-Where-and-when-will-the-2026-Olympic-Winter-Games-take-place','Олимпийские игры'],
 ['Апрель','Что сделал экипаж «Артемиды-2»?',['Облетел Луну','Высадился на Марсе','Состыковался с МКС'],0,'Четыре астронавта облетели Луну и вернулись на Землю. Посадки на поверхность в этой миссии не было.','https://www.nasa.gov/mission/artemis-ii/','NASA'],
 ['Август','Что можно было наблюдать 12 августа в Исландии, Гренландии и части Испании?',['Прохождение Венеры','Лунное затмение','Полное солнечное затмение'],2,'Луна полностью закрыла Солнце на узкой полосе Земли. Откройте фотографии, чтобы увидеть солнечную корону.','https://science.nasa.gov/science-research/heliophysics/nasa-shares-views-of-august-solar-eclipse-from-ground-air-space/','Фотографии NASA']
];
const parcels=[
  [1,'Письмо для Максима Николаевича','Письмо','У почтового ящика','Максим Николаевич','mentor',[-6.58,-5.85],'Вот и первое письмо от студентов! Оставлю его себе на память)'],
  [2,'Запасная шестерёнка','Шестерёнка','Возле мастерской','Лис','fox',[7.85,-4.8],'Лис починил упаковочную линию. Теперь банты снаружи!'],
  [3,'Книга для Совы','Книга','Возле библиотеки','Сова','owl',[-8,2.4],'Сова нашла в книге карту звёздного неба.'],
  [4,'Пряники для Лиса','Пряники','Возле кондитерской','Лис','fox',[8,2.4],'Лис оставил вам последний пряник.'],
  [5,'Ноты для Совы','Ноты','У музыкальной лавки','Сова','owl',[-7.6,22],'Эту мелодию Сова сыграет на новогоднем концерте.'],
  [6,'Еловая ветка','Ветка','У оранжереи','Максим Николаевич','mentor',[8.15,10.5],'Отлично, теперь и на кафедре пахнет Новым годом)'],
  [7,'Карта созвездий','Карта','У обсерватории','Лис','fox',[-8.26,10.3],'Лис нашёл Полярную звезду. Дорогу домой он теперь запомнит.'],
  [8,'Фонарь для ночного рейса','Фонарь','У арки на озеро','Сова','owl',[2,31.7],'Сова взлетела с фонарём. Письма успеют к празднику.'],
  [9,'Ключ от башни','Ключ','На Часовом проезде','Максим Николаевич','mentor',[1.7,-6.47],'Спасибо! Теперь можем вместе завести часы.'],
  [10,'Последний подарок','Подарок','У Дома желаний','Максим Николаевич','mentor',[8.58,22.64],'Этот подарок я бы хотел оставить всей вашей группе. С наступающим!']
];
const people={mentor:[-3.15,8.35],fox:[-4.65,5.25],owl:[5,-4.8]};
const stands=[
 ['Доска города',-2.95,12.76,.29,'board'],['Мемы 2026',3.08,12.58,-.34,'memes'],
 ['Чем запомнился год',-3.68,19.7,1.08,'year'],['Почтовый стол',3.78,19.74,-1.23,'sort'],
 ...[[6.9,-1.5,-.63],[-2.4,28.6,2.3],[6.68,7.8,-1.1],[4.28,23.33,-1.85]].map(([x,z,a],i)=>['Открытка '+(i+1),x,z,a,'letter',i])
];
function openStand(i){
  if(cityDay()<1 && i!==0)return waitForDay(1,stands[i][0]);
  if(i===0)return cityBoard();
  if(i===1)return memeShelf();
  if(i===2)return yearQuiz();
  if(i===3)return sortMail();
  const n=i-4;
  markWinter('card'+n);
  panel('Пожелание на 2027 год · '+(n+1)+' из 4',letters[n][0],'');
  const pic=appendText(content,'div','','newCard');
  pic.style.backgroundImage='url("'+cardSheet+'")';
  pic.style.backgroundPosition=(n%2?'100%':'0')+' '+(n>1?'100%':'0');
  pic.setAttribute('role','img');pic.setAttribute('aria-label',letters[n][3]);
  for(const paragraph of letters[n][2].split('\n\n'))appendText(content,'p',paragraph);
  appendText(content,'div','Максим Макаров','signed');
  button('К доске города',cityBoard,actions());
}
function memeShelf(i=0){
  markWinter('meme'+i);
  const [name,caption,origin,url]=exhibits[i];
  panel('Мемы 2026 · '+(i+1)+' из '+exhibits.length,name,'');
  const img=appendText(content,'img','','memeImage');
  img.alt=name;
  img.onerror=()=>{
    img.onerror=null;
    const retry=button('Загрузить картинку ещё раз',()=>memeShelf(i),content);
    img.replaceWith(retry);
  };
  img.src=yearImages[i];
  appendText(content,'p',caption,'memeCaption');
  appendText(content,'p',origin,'muted');
  const bar=actions();
  button('← Назад',()=>memeShelf((i+exhibits.length-1)%exhibits.length),bar);
  button(i===exhibits.length-1?'К первому мему':'Дальше →',()=>memeShelf((i+1)%exhibits.length),bar,'primary');
  button('К доске',cityBoard,bar);
  const source=appendText(content,'p','','sources');
  link('Иллюстрация и история · Т—Ж',url||'https://t-j.ru/best-memes-2026/',source);
  if(i>=4)link('Рейтинг Brand Analytics','https://brandanalytics.ru/blog/top-memes-q3-2026',source);
}
function yearQuiz(i=0){
  const [month,question,options,right,fact,url,label]=memories[i];
  panel('Вспоминаем 2026 год · '+(i+1)+' из 3',month,'');
  appendText(content,'p',question);
  const answers=appendText(content,'div','','choices'),info=appendText(content,'p','');
  info.setAttribute('role','status');
  const bar=actions();
  function reveal(){
    info.textContent=fact;
    for(const b of answers.children)b.disabled=true;
    answers.children[right].classList.add('picked');
    link(label,url,bar);
    button(i===2?'К доске':'Следующий вопрос',i===2?cityBoard:()=>yearQuiz(i+1),bar,'primary');
  }
  options.forEach((value,k)=>button(value,()=>{
    if(k!==right){info.textContent='Попробуйте ещё раз.';return;}
    markWinter('fact'+i);reveal();
  },answers));
  if(has('fact'+i))reveal();
}
function sortMail(){
  panel('Почтовый стол · Фонарная улица','Помогите Сове','<p>Перетащите каждую посылку к получателю. Можно и просто нажать сначала на предмет, потом на адрес.</p>');
  const items=appendText(content,'div','','parcels'),targets=appendText(content,'div','','parcels');
  const status=appendText(content,'p','Доставлено 0 из 3','muted');
  status.setAttribute('role','status');
  let chosen=-1,done=0;
  function choose(i){
    chosen=i;
    [...items.children].forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
  }
  function drop(k){
    if(chosen<0)return status.textContent='Сначала выберите предмет.';
    if(k!==chosen)return status.textContent='Проверьте адрес. Кому пригодится этот предмет?';
    items.children[k].disabled=true;
    targets.querySelector('[data-index="'+k+'"]').disabled=true;
    choose(-1);
    status.textContent='Доставлено '+(++done)+' из 3';
    if(done===3){
      markWinter('sort');
      status.textContent='Все три посылки на месте! Сова успевает на вечерний рейс.';
      button('К доске города',cityBoard,actions(),'primary');
    }
  }
  ['✉ Письмо','♫ Ноты','✦ Линза'].forEach((name,i)=>{
    const b=button(name,()=>choose(i),items);
    b.onpointerdown=e=>{
      if(b.disabled)return;
      choose(i);b.setPointerCapture(e.pointerId);
      b.onpointermove=ev=>{
        b.style.transform='translate('+(ev.clientX-e.clientX)+'px,'+(ev.clientY-e.clientY)+'px)';
        b.style.zIndex=3;
      };
      b.onpointerup=ev=>{
        const target=[...targets.children].find(el=>{
          const r=el.getBoundingClientRect();
          return ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom;
        });
        if(target)drop(Number(target.dataset.index));
        reset();
      };
      function reset(){
        b.style.transform='';b.style.zIndex='';b.onpointermove=null;b.onpointerup=null;
      }
      b.onlostpointercapture=reset;b.onpointercancel=reset;
    };
  });
  for(const k of [1,2,0]){
    const b=button(['Почта','Лавка','Обсерватория'][k],()=>drop(k),targets);
    b.dataset.index=k;
  }
}
function carryBar(){
  if(state.carry!=null&&parcels[state.carry][0]>cityDay())state.carry=null;
  const slot=byId('carry');
  const job=parcels[state.carry];
  slot.hidden=!job;
  slot.textContent=job?job[2]+' → '+job[4]:'';
}
function takeParcel(i){
  const [day,name,object,from,to]=parcels[i];
  if(day>cityDay())return waitForDay(day,name);
  if(has('job'+i))return notify('Уже доставлено!');
  if(state.carry!=null)return deliveryPanel();
  if(dialog.open)dialog.close();
  state.carry=i;
  save();carryBar();
  world?.refreshCourse();
  if(world&&state.firstPerson)world.guide(...people[parcels[i][5]],to);
  notify('В руках — '+object.toLowerCase()+'. Получатель — '+to+'.');
}
function deliveryPanel(){
  const i=state.carry;
  if(i==null)return cityBoard();
  const [,name,,from,to,person]=parcels[i];
  panel('В руках',name,'');
  appendText(content,'p','Получатель — '+to+'. Подойдите к нему на площади и отдайте посылку.');
  button('Показать дорогу',()=>goToPoint(people[person],to),actions(),'primary');
  button('Вернуть на место',()=>{
    state.carry=null;save();carryBar();dialog.close();world?.refreshCourse();
    notify('Посылка снова ждёт вас. '+from+'.');
  },actions());
}
function deliver(person){
  const i=state.carry;
  if(i==null||parcels[i]?.[5]!==person)return false;
  const job=parcels[i];
  panel(job[4],job[1],'');
  appendText(content,'p','Вы принесли '+job[2].toLowerCase()+'. Передать?');
  button('Передать',()=>{
    state.carry=null;markWinter('job'+i);carryBar();world?.refreshCourse();
    panel('Доставка завершена',job[4],'');
    appendText(content,'p',job[7]);button('К доске города',cityBoard,actions());
  },actions(),'primary');
  return true;
}
function goToPoint([x,z],name){
  dialog.close();
  if(!world){deliver(parcels[state.carry]?.[5]);return;}
  if(locationId!==square)enter(square);
  world.guide(x,z,name);
}
function townList(){
  const list=[];
  function add(name,day,done,action,where){list.push({name,day,done,action,where});}
  const stand=(i)=>()=>world?goToPoint(stands[i].slice(1,3),stands[i][0]):openStand(i);
  exhibits.forEach(([name],i)=>add('Мем · '+name,1,has('meme'+i),()=>memeShelf(i),'Стенд у ёлки'));
  memories.forEach(([month],i)=>add('События года · '+month,1,has('fact'+i),()=>yearQuiz(i),'Фонарная улица'));
  add('Рассортировать посылки',1,has('sort'),stand(3),'Почтовый стол');
  letters.forEach(([title,where],i)=>add('Открытка · '+title,1,has('card'+i),has('card'+i)?()=>openStand(i+4):stand(i+4),where));
  parcels.forEach(([day,title,obj,from,to,person,point],i)=>add(title,day,has('job'+i),()=>{
    if(has('job'+i))return notify('Уже доставлено');
    if(state.carry!=null)return deliveryPanel();
    if(world)goToPoint(point,title);else takeParcel(i);
  },state.carry===i?'В пути → '+to:from));
  for(const k of Object.keys(doors)){
    const id=Number(k);
    add('Зайти · '+rooms[id],houseDays[id],state.visits.includes(id),()=>world?world.approach(id):enter(id),'Дом');
  }
  chores.forEach(([name],i)=>{
    const room=Math.min(7,i);
    add(name,houseDays[room]||1,state.done.includes(i),()=>{
      if(room!==locationId&&!enter(room))return;play(i);
    },rooms[room]);
  });
  add('Оставить записку на 2027 год',1,has('wish'),()=>{if(enter(10))winterShop(10);},rooms[10]);
  add('Сыграть на колокольчиках',5,has('music'),()=>{if(enter(9))winterShop(9);},rooms[9]);
  notes.forEach((text,i)=>{
    const room=Math.min(i,square);
    add('Снежинка № '+(i+1),houseDays[room]||1,state.flakes.includes(i),()=>{
      if(state.flakes.includes(i))return collect(i);
      if(!enter(room))return;
      if(world)world.findFlake(i);else collect(i);
    },rooms[room]);
  });
  landmarks.forEach(({name,id},i)=>add(name,8,state.beacons.includes(id),showStory,'Зеркальное озеро'));
  add('Запустить праздничные часы',10,has('final'),()=>{
    if(state.done.length===10)finale();else showChores();
  },'Нужны 10 искр');
  return list;
}
function cityBoard(filter='now'){
  if(typeof filter!=='string')filter='now';
  const day=cityDay(),list=townList().sort((a,b)=>a.day-b.day);
  const finished=list.filter(x=>x.done).length;
  const now=list.filter(x=>!x.done&&x.day<=day)
    .sort((a,b)=>b.day-a.day || Number(b.name===parcels[b.day-1]?.[1])-Number(a.name===parcels[a.day-1]?.[1]));
  const later=list.filter(x=>!x.done&&x.day>day);
  panel('Зимняя академия · '+(day?'День '+day+' из 10':'Старт '+dayLabel(1).split(' · ')[1]),'Доска города','');
  appendText(content,'p','Готово '+finished+' из '+list.length+' · Осталось '+(list.length-finished));
  const progress=appendText(content,'progress','','winterProgress');
  progress.max=list.length;progress.value=finished;progress.setAttribute('aria-label','Прогресс исследования города');
  if(state.carry!=null)button('В руках · '+parcels[state.carry][2],deliveryPanel,actions(),'primary');
  const tools=actions();
  button('10 праздничных дел',showChores,tools);
  button('Где стенды?',()=>{
    panel('Еловая площадь и Фонарная улица','Городские стенды','');
    stands.forEach(([name,x,z],i)=>row(i+1,i<4?name:letters[i-4][0],i<4?'Стенд':'Открытка',()=>world?goToPoint([x,z],name):openStand(i)));
    button('Назад',()=>cityBoard(filter),actions());
  },tools);
  if(preview&&typeof teacherCity==='function')button('Расписание города',teacherCity,tools);
  const tabs=appendText(content,'div','','boardTabs');
  for(const [key,name,total] of [['now','Доступно',now.length],['later','Позже',later.length],['done','Готово',finished]]){
    button(name+' '+total,()=>cityBoard(key),tabs).setAttribute('aria-pressed',String(filter===key));
  }
  const visible=filter==='now'?now:filter==='later'?later:list.filter(x=>x.done);
  if(!visible.length)appendText(content,'p',filter==='now'?(day?'Вы попробовали всё доступное на сегодня!':'Город откроется '+dayLabel(1).split(' · ')[1]+'.'):'Здесь пока пусто.','muted');
  let prev=0;
  for(const task of visible){
    if(task.day!==prev){
      appendText(content,'h3',dayLabel(task.day));prev=task.day;
    }
    const locked=task.day>day;
    row(task.done?'✓':locked?'◷':'✦',task.name,locked?'Позже':task.done?'Готово':'К делу',()=>locked?waitForDay(task.day,task.name):task.action(),task.where);
  }
}
// Image textures come from the same bundled files as the full-screen exhibits.
function streetFair(scene,marker,glow){
  const T=THREE;
  const wood=new T.MeshLambertMaterial({color:0x763b24}), brass=new T.MeshLambertMaterial({color:0xffbc53});
  const pine=new T.MeshLambertMaterial({color:0x165552}),snow=new T.MeshLambertMaterial({color:0xe8f4ff});
  const block=new T.BoxGeometry();
  function piece(parent,mat,x,y,z,w,h,d){
    const part=new T.Mesh(block,mat);
    part.position.set(x,y,z);part.scale.set(w,h,d);parent.add(part);return part;
  }
  function display(group,x,y,w,h,texture){
    texture.colorSpace=T.SRGBColorSpace;
    const art=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture}));
    art.userData.sign=true;art.position.set(x,y,.129);group.add(art);
  }
  const loader=new T.TextureLoader();
  stands.forEach(([name,x,z,angle,type,n],i)=>{
    const g=new T.Group();g.position.set(x,0,z);g.rotation.y=angle;scene.add(g);
    const small=type==='letter',w=small?1.06:2.32;
    piece(g,wood,0,1.58,0,w,1.52,.18);
    piece(g,pine,0,1.58,.1,w-.09,1.4,.035);
    piece(g,snow,0,2.38,0,w+.18,.115,.38);
    for(const s of [-1,1]){
      piece(g,wood,s*(w/2-.14),.54,0,.135,1.08,.14);
      piece(g,brass,s*(w/2-.14),.68,0,.155,.095,.17);
      glow(g,s*w*.42,2.32,.19,.68,0xffc635,.89);
    }
    const sheet=document.createElement('canvas');sheet.width=720;sheet.height=420;
    const c=sheet.getContext('2d');
    c.fillStyle=['#7b2030','#284858','#12574c','#914831'][i]||'#773127';c.fillRect(0,0,720,420);
    c.textAlign='center';c.fillStyle='#ffedb9';c.font='62px Yeseva One, serif';
    c.fillText(name,360,87,650);
    c.font='52px Marck Script, cursive';
    const signMap=new T.CanvasTexture(sheet);
    if(i===0){
      scene.userData.redraw=()=>{
      c.fillStyle='#7b2030';c.fillRect(0,112,720,308);
      c.fillStyle='#ffedb9';c.font='52px Marck Script, cursive';
      const tasks=townList(),done=tasks.filter(t=>t.done).length;
      c.fillText('Попробовано',360,194);
      c.font='88px Yeseva One, serif';c.fillText(done+' / '+tasks.length,360,292);
      c.fillStyle='#59232a';c.fillRect(65,345,590,26);c.fillStyle='#ffcf73';c.fillRect(65,345,590*done/tasks.length,26);
      signMap.needsUpdate=true;
      };
      scene.userData.redraw();
    }
    if(i===2){c.font='134px Yeseva One, serif';c.fillText('2026',360,256);c.font='55px Marck Script';c.fillText('Три вопроса на память',360,361);}
    if(i===3){c.font='170px serif';c.fillText('✉',360,270);c.font='56px Marck Script';c.fillText('Сове нужна помощь!',360,365);}
    if(small){
      const tex=loader.load(cardSheet);
      tex.repeat.set(.494,.494);tex.offset.set(n%2*.5+.003,n<2?.503:.003);
      display(g,0,1.71,.89,.89,tex);
      c.font='104px Marck Script';c.fillText('С 2027 годом!',360,330);
      display(g,0,1.06,.87,.31,signMap);
    }else{
      display(g,0,1.58,w-.16,1.32,signMap);
      if(i===1)[2,4].forEach((index,j)=>{
        const tex=loader.load(yearImages[index]);
        const picture=new T.Mesh(new T.PlaneGeometry(.96,.65),new T.MeshBasicMaterial({map:tex}));
        tex.colorSpace=T.SRGBColorSpace;picture.userData.sign=true;
        picture.rotation.z=j?-.048:.048;picture.position.set((j-.5)*1.03,1.43,.144);g.add(picture);
      });
    }
    marker(name,[x,2.61,z],()=>openStand(i),state.firstPerson?3.9:8,'exhibit');
  });
  parcels.forEach(([day,title,obj,from,to,who,[x,z]],i)=>{
    if(day>cityDay()||state.carry===i||has('job'+i))return;
    const g=new T.Group();g.position.set(x,0,z);scene.add(g);
    piece(g,wood,0,.29,0,.65,.58,.65);
    piece(g,snow,0,.61,0,.75,.084,.75);
    piece(g,i%2?pine:new T.MeshLambertMaterial({color:0xc52c41}),0,.93,0,.61,.54,.61);
    for(const a of [0,Math.PI/2])piece(g,brass,0,.93,0,.088,.552,.622).rotation.y=a;
    for(const s of [-1,1])piece(g,brass,s*.092,1.258,0,.19,.09,.13).rotation.z=s*.48;
    glow(g,0,1.37,0,1.15,0xffda73,.85);
    marker('Взять · '+obj,[x,1.63,z],()=>takeParcel(i),6,'parcel');
  });
}
