'use strict';
(()=>{
 const slides=[...document.querySelectorAll('main figure.walkthrough')];
 const dialog=document.createElement('dialog');
 dialog.id='slides';dialog.setAttribute('aria-label','Пошаговая презентация');
 dialog.innerHTML=`
 <div class="deckTop">
   <strong>Пара ${document.body.dataset.n}</strong>
   <select aria-label="Перейти к снимку"></select>
   <button id="enlarge" aria-pressed="false">Крупнее</button>
   <button id="full">На весь экран</button>
   <button id="quit" aria-label="Закрыть презентацию" title="Вернуться к текущему шагу (Esc)">×</button>
 </div>
 <div class="deckBody">
   <div class="stage"><div class="canvas"><img alt=""><i></i></div></div>
   <div class="narration">
    <div class="lessonLabel"></div>
    <h2></h2>
    <div class="kitIntro"><p class="prep">Распакуйте архив и откройте полученную папку.</p></div>
    <p class="lead"></p><div class="routes"><a class="tryNow" rel="noopener"></a><button type="button" class="branch"></button></div>
    <div class="say" aria-live="polite" aria-atomic="true"><div class="number"></div><p></p></div>
    <div class="meaning"></div>
    <details class="notes"><summary>Пояснения из лекции</summary><div></div></details>
   </div>
 </div>
 <div class="deckFoot"><button id="backSlide">← <span>Назад</span></button>
 <div class="counts"><strong></strong><span></span></div>
 <button id="forwardSlide">Дальше →</button></div>`;
 document.body.append(dialog);
 const get=s=>dialog.querySelector(s),stage=get('.stage'),canvas=get('.canvas'),img=get('img'),rect=get('i'),chooser=get('select');
 const kit=document.querySelector('#start a[download]').cloneNode(true);
 kit.className='packLink';get('.kitIntro').append(kit);
 if(document.body.dataset.n==='4')get('.prep').textContent='Распакуйте архив и откройте папку site.';
 let index=0,large=false,old=-1,fromLink=false;
 const words=el=>el?.textContent.trim().replace(/\s+/g,' ')||'';
 const steps=[],first=[],slideTitles=[];
 const pair=Number(document.body.dataset.n);
 // Short transitions cover the actions that happen between two screenshots.
 const leads=({
  1:{
    2:'Откройте шаблон практики. Если копия уже есть, перейдите к проверке папок.',
    3:'Войдите на GitHub. Выберите Use this template → Create a new repository. В Owner укажите свой логин, назовите копию winter-practice-2026 и нажмите Create repository.',
    4:'Откройте 01-funnel/index.html в браузере. До первого клика сопоставьте журнал справа и реестр.',
    5:'Нажмите «Записаться» и остановитесь перед вводом. Так вы отделите открытие формы от начала заполнения.',
    7:'Оставьте «Места есть». Нажмите «Подтвердить» и сравните результат с концом журнала.',
    8:'Нажмите «Новый визит» в той же вкладке. При перезагрузке стенд потеряет первую запись.',
    9:'Нажмите «Записаться» и введите test-01. Повторите бронирование без свободных мест.',
    10:'Нажмите «Новый визит», откройте форму и снова введите test-01. Теперь имитируем потерю события после записи.',
    11:'Сохраните обе строки реестра и конец журнала в visits.png. В примере ниже можно сравнить исходы без перезапуска стенда.',
    12:'Вернитесь в 01-funnel/index.html. Сохраните результат предыдущего опыта до перезагрузки. Нажмите F12 или ⌘ + ⌥ + I и отключите Preserve log.',
    13:'На стенде нажмите «Записаться». Ничего не вводите. В журнале должны остаться два запроса.',
    14:'Закройте карточку запроса. Введите test-01, оставьте «Места есть» и подтвердите запись.',
    16:'Верните фильтр All. Следующая проверка относится к событию успешного бронирования.',
    19:'Начните V3 кнопкой «Новый визит». Введите test-01 и подтвердите запись в режиме «Сбой счётчика».',
    20:'Откройте index.html в редакторе и найдите rows.push через Ctrl + F. Сравните условия записи в реестр и отправки события.',
    21:'Вернитесь к практикуму в лекции. В Network очистите список и задайте фильтр collect.gif. Здесь четыре опыта, включая повторную отправку.',
    22:'Откройте visits.csv в текстовом редакторе. Это отдельная выборка из десяти визитов.',
    23:'Сначала посчитайте уникальные заявки по номерам R и конверсию по своей таблице. Затем заполните отчёт и сравните расчёт с примером.'
  },
  2:{
    2:'Откройте links.csv в редакторе и сохраните копию как fixed.csv. Правки вносите в копию.',
    3:'Исправьте регистр в A. В B оставьте опечатку, чтобы увидеть, как её обнаруживает проверка.',
    4:'В fixed.csv восстановите пропущенную букву в строке B. Повторно вставьте адрес VK и нажмите «Проверить ссылки».',
    5:'Проверьте строки C–F по эталону своего канала. Сохраните заголовок id,source,url и порядок строк A–F.',
    6:'Теперь проверим, как браузер читает имя параметра. Используйте демонстрацию в лекции.',
    7:'Откройте учебную ссылку VK. В новой вкладке нажмите F12 или ⌘ + ⌥ + I. Выберите Network → Doc и обновите страницу.',
    9:'Дальше три контрольных адреса. Сначала найдите ошибку в названии параметра. Успешная загрузка страницы её не исключает.',
    10:'Во втором случае сравните строку адреса и Request URL. Обратите внимание на положение символа #.',
    11:'В третьем случае ключ utm_source повторяется. Посчитайте, сколько значений получает браузер.',
    12:'В практикуме сравните результаты get() и getAll() для одной строки запроса.',
    13:'Откройте 02-utm/index.html. Здесь переход имитирует JavaScript, поэтому новой строки документа в Network не будет.',
    14:'После открытия ссылки найдите раздел «Скрытые поля формы».',
    15:'После перехода к программе проверьте, сохранились ли метки в заявке.',
    16:'Оставьте программу открытой. Нажмите F12 или ⌘ + ⌥ + I, чтобы проверить значение прямо в разметке.',
    17:'Скопируйте адрес VK из B. Только в поле стенда замените utm_source на utm_sorce. Повторите переход и сохраните заявку.',
    18:'Сохраните ошибочный результат как missing.png. Верните букву u, откройте исправленную ссылку и повторите тот же маршрут.',
    19:'Перед сдачей убедитесь, что в проверяющей форме остались два исправленных адреса.'
  },
  3:{
    2:'Откройте stream.json в редакторе. Если у вас нет доступа к GA4, используйте эти данные для тренировки и укажите это в отчёте.',
    3:'Откройте Google Аналитику и проверьте профиль. Если видите отчёты, воспользуйтесь переходом ниже.',
    4:'Этот путь предназначен для тех, у кого сразу открылись отчёты. Сначала проверьте список доступных аккаунтов.',
    5:'Заполняйте форму только при создании нового учебного аккаунта. Настройки доступа рассмотрим на следующем снимке.',
    6:'Останьтесь в форме создания аккаунта. Просмотрите параметры перед переходом к ресурсу.',
    7:'В поле «Название ресурса» введите Winter Post. В списке стран для учебного примера выберите Россию.',
    8:'Откройте список валюты отчётов. Валюта и часовой пояс задаются независимо.',
    10:'После перехода к сведениям о компании заполните поля учебного проекта.',
    13:'В мастере сбора данных выберите платформу для трёх страниц сайта.',
    14:'До публикации сайта используйте временный адрес example.com. На четвёртой паре вы замените его постоянным доменом.',
    18:'Откройте сведения о созданном веб-потоке. Для отчёта используйте данные своего ресурса.',
    22:'Подготовьте редактор для сохранения кода. Убедитесь, что открыли именно поток GA4 Lab.',
    23:'В демонстрации сопоставьте адресата из паспорта потока со значением в config.',
    24:'Сейчас разбираем пример запроса. Свой опубликованный сайт проверите после установки тега на четвёртой паре.',
    25:'В практикуме найдите первое место, где идентификатор перестаёт совпадать с паспортом.',
    26:'Откройте отчёт. Запишите свой источник данных и сохраните паспорт для следующей пары.'
  },
  4:{
    2:'Откройте шаблон сайта. Репозиторий для отчётов останется отдельным.',
    4:'Выберите Create a new repository и проверьте, где будет создана копия.',
    6:'В своей копии на GitHub выберите Code → HTTPS и скопируйте адрес. Перейдите в VS Code.',
    7:'Выберите папку на компьютере, дождитесь клонирования и откройте проект в редакторе.',
    8:'В папке проекта дважды щёлкните по index.html. При работе через браузер используйте site/index.html из архива.',
    10:'После перехода на About сверьте адрес и активный пункт меню.',
    11:'Перейдите на Contacts. Здесь проверяем поведение формы до установки аналитики.',
    12:'Откройте Vercel. Если уже видите список проектов, переходите к импорту.',
    14:'В панели Vercel нажмите Add New → Project. В Import Git Repository выберите свой аккаунт GitHub.',
    15:'После импорта сверьте параметры проекта.',
    17:'Откройте Root Directory. В опубликованной папке должен находиться index.html.',
    20:'Когда сборка завершится, откройте Overview и найдите блок Production Deployment.',
    21:'Скопируйте открытый адрес с https:// в черновик отчёта.',
    22:'Вернитесь в Google Аналитику. Выберите Winter Post и откройте паспорт с предыдущей пары.',
    24:'Выберите веб-поток GA4 Lab. Проверьте идентификатор перед редактированием.',
    27:'Снова откройте сохранённый поток. Менялся только адрес сайта.',
    28:'Оставьте открытой карточку GA4 Lab и перейдите к установке тега.',
    31:'Вернитесь в VS Code. Сначала установите тег на главной странице.',
    32:'Найдите открывающий тег <head>. Поставьте курсор после >, нажмите Enter, вставьте код и сохраните файл.',
    33:'Повторите вставку в about.html и contacts.html. Поиск googletagmanager.com/gtag/js по проекту должен дать по одному совпадению в каждом файле.',
    35:'В Changes нажмите плюс у каждого из трёх HTML-файлов. Проверьте состав коммита.',
    36:'Обновите вкладку Code на GitHub. Затем в Vercel откройте Deployments и найдите сборку того же коммита.',
    37:'В Network выберите All, включите Keep log или Preserve log и очистите список. Откройте ссылку Telegram со своим доменом. На снимке журнал одной страницы, поэтому Keep log снят. Отправка в GA4 остановлена намеренно.',
    41:'Запишите результат для Home. Перейдите на About и откройте Payload нового запроса collect.',
    42:'Перейдите с About на Contacts. Оставьте форму пустой и выберите последний запрос collect.',
    43:'Сохраните время и статусы запросов. В GA4 закройте панели установки тега и выберите Winter Post. Далее показан отдельный запуск с работающим тегом.',
    45:'Прокрутите обзор до карточки просмотров по заголовкам страниц.',
    47:'Сохраните собственные наблюдения. Дальше разберите отдельный учебный случай в практикуме.',
    48:'Если в Realtime по-прежнему пусто, откройте проверку установки тега в GA4.',
    49:'В демонстрации проверьте, как один пропущенный тег влияет на результат всего сайта.',
    50:'Для локальной проверки откройте папку site из архива. Вставьте учебный блок после <head> только в index.html и about.html. Сохраните оба файла.',
    51:'Вставьте тот же блок в contacts.html и сохраните файл. Теперь комплект должен быть полным.',
    52:'Для опубликованного проекта запишите свой домен и результат в Realtime. Пример на снимке относится к локальному варианту.'
  }
 })[pair];
 const refs={
  '1.2':['Открыть шаблон практики','https://github.com/MaximBytecamp/winter-practice-2026-template'],
  '1.11':['Сравнить исходы','#exercise'],'1.21':['Запустить четыре опыта','#evidence'],'1.23':['Заполнить отчёт','#lab'],
  '2.3':['Проверить адреса','#urlcheck'],'2.4':['Повторить проверку','#urlcheck'],'2.5':['Загрузить fixed.csv','#csv'],
  '2.6':['Попробовать в лекции','#exercise'],'2.7':['Открыть учебный переход VK','pair-02.html?utm_source=vk&utm_medium=social&utm_campaign=winter_post#evidence'],
  '2.12':['Разобрать ссылку','#evidence'],'2.19':['Заполнить отчёт','#lab'],
  '3.3':['Открыть Google Аналитику','https://analytics.google.com/'],
  '3.23':['Сравнить три конфигурации','#exercise'],'3.25':['Проверить идентификаторы','#evidence'],'3.26':['Открыть паспорт для заполнения','#lab'],
  '4.2':['Открыть шаблон сайта','https://github.com/MaximBytecamp/ga4-analytics-lab'],
  '4.12':['Открыть Vercel','https://vercel.com/'],'4.14':['Открыть New Project','https://vercel.com/new'],
  '4.22':['Открыть Google Аналитику','https://analytics.google.com/'],
  '4.37':['Подготовить ссылку Telegram','#p4-realtime'],
  '4.47':['Разобрать результаты проверки','#evidence'],'4.49':['Найти пропуск в примере','#exercise'],
  '4.50':['Открыть код и проверку файлов','#stub'],'4.51':['Проверить три файла','#pages'],'4.52':['Заполнить протокол','#lab']
 };
 const jumps={
   '1.2':['Копия уже есть → к папкам',3],
   '3.3':['У меня открылись отчёты →',4],
   '3.4':['У меня уже есть аккаунт → создать ресурс',7],
   '3.5':['Перейти к настройкам ресурса →',7],
   '4.1':['Работаю без аккаунтов →',50],
   '4.12':['Панель уже открыта → к импорту',14],
   '4.22':['У меня только stream.json →',50],
   '4.49':['Проверить файлы локально →',50]
 };
 const units=[...document.querySelectorAll('#start .theoryUnit')],begin=-units.length;
 const board=document.createElement('div');board.className='theoryStage';board.hidden=true;
 get('.deckBody').after(board);
 if(units.length){
   const menu=document.createElement('optgroup');menu.label='Вступительная лекция';
   units.forEach((unit,m)=>menu.append(new Option('Лекция · '+unit.querySelector('h3').textContent,begin+m)));chooser.prepend(menu);
 }
 function theory(k){
   index=Math.max(begin,k);old=-1;chooser.value=String(index);
   const item=units[index-begin].cloneNode(true);item.removeAttribute('id');
   board.replaceChildren(item);board.scrollTop=0;
   get('.counts strong').textContent='Лекция '+(index-begin+1)+' из '+units.length;
   get('.counts span').textContent='Введение';
   get('#backSlide').disabled=index===begin;
   get('#forwardSlide').textContent=index===-1?'К практике →':'Дальше →';
 }
 const backPath=[];
 function move(to){
   if(to===index||to<0||to>=steps.length)return;
   backPath.push(index);draw(to);
 }
 function previous(){draw(backPath.length?backPath.pop():index-1)}
 function direct(i){return pair+'.'+(i+1)}
 function guide(i,j){
   const id=direct(i),lead=get('.lead'),action=get('.tryNow'),branch=get('.branch');
   lead.hidden=j!==0||!leads[i+1];lead.textContent=leads[i+1]||'';
   action.hidden=!refs[id];branch.hidden=!jumps[id];
   if(refs[id]){
     const [label,href]=refs[id];action.textContent=label;action.href=href;
     const local=href.startsWith('#');action.target=local?'_self':'_blank';
     action.onclick=local?e=>{
       e.preventDefault();const node=document.querySelector(href);
       if(!node)return;
       const block=node.closest('.paperlab,.exercise,.drill')||node;
       handoff.textContent='Вернуться к показу · снимок '+(i+1);
       const saved=index;
       handoff.onclick=()=>open(i,saved-first[i]);
       if(block.matches('section'))block.prepend(handoff);else block.before(handoff);handoff.hidden=false;
       close(false);
       if(location.hash!==href)location.hash=href;else window.dispatchEvent(new Event('hashchange'));
       requestAnimationFrame(()=>handoff.scrollIntoView({block:'start'}));
     }:null;
   }
   if(jumps[id]){
     branch.textContent=jumps[id][0];
     branch.onclick=()=>{move(first[jumps[id][1]-1]);get('#forwardSlide').focus()};
   }
   const url=new URL(location.href);
   if(url.protocol==='file:')return;
   url.searchParams.set('show',i+1);url.searchParams.set('step',j+1);
   url.hash='';
   try{history.replaceState(null,'',url);fromLink=true}catch{}
 }
 const handoff=document.createElement('button');
 handoff.type='button';handoff.className='launch handoff';handoff.hidden=true;
 let lastSection=null,group;
 slides.forEach((f,i)=>{
   const section=f.closest('section'),title=words(f.querySelector('.frameHead strong'));
   if(section!==lastSection){
     group=document.createElement('optgroup');group.label=words(section.querySelector('h2'));chooser.append(group);lastSection=section;
   }
   first[i]=steps.length;
   slideTitles.push(title);
   group.append(new Option((i+1)+' · '+title,i));
   const markers=[...f.querySelectorAll('.mark')],actions=[...f.querySelectorAll('.instruction')];
   actions.forEach((a,j)=>steps.push({i,j,count:actions.length,text:words(a.querySelector('span')),mark:markers[j]}));
   actions.forEach((action,j)=>{
     const number=action.querySelector('b');
     number.setAttribute('role','button');number.tabIndex=0;
     number.title='Показать действие на снимке';
     number.setAttribute('aria-label','Показать шаг '+(j+1)+' на снимке '+(i+1));
     number.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();number.click()}};
     number.onclick=markers[j].onclick=()=>open(i,j);
     markers[j].title=number.title;
   });
   f.querySelector('[data-play]').onclick=()=>open(i);
 });
 function place(){
   if(!dialog.open||index<0)return;
   const {i,mark}=steps[index],source=slides[i].querySelector('img');
   const w=source.naturalWidth||+source.getAttribute('width'),h=source.naturalHeight||+source.getAttribute('height');
   const W=stage.clientWidth,H=stage.clientHeight;
   const [x,y,a,b]=['left','top','width','height'].map(k=>parseFloat(mark.style[k])/100);
   const fit=Math.min((W-14)/w,(H-14)/h);
   const scale=large?Math.max(fit,Math.min(fit*3.1,(W-46)/(a*w),(H-46)/(b*h))):fit;
   const width=w*scale,height=h*scale;
   function shift(size,box,focus){
     return size<=box?(box-size)/2:Math.min(7,Math.max(box-size-7,box/2-focus*size));
   }
   const left=shift(width,W,x+a/2),top=shift(height,H,y+b/2);
   Object.assign(canvas.style,{width:width+'px',height:height+'px',left:left+'px',top:top+'px'});
   rect.style.cssText=mark.style.cssText;
   const space=[W-left-(x+a)*width,left+x*width,H-top-(y+b)*height,top+y*height];
   let side=mark.classList[1],sides=['r','l','b','t'];
   if(!(space[sides.indexOf(side)]>=52))side=sides[space.indexOf(Math.max(...space))];
   rect.className=space[sides.indexOf(side)]>=45?side:'';
   get('#enlarge').textContent=large?'Весь снимок':'Крупнее';
   get('#enlarge').setAttribute('aria-pressed',String(large));
 }
 function notesFor(f){
   const content=get('.notes div');content.replaceChildren();
   const section=f.closest('section');
   const before=[...section.querySelectorAll('figure,p,ol,pre,h3')];
   let k=before.indexOf(f)-1;
   while(k>=0&&before[k].tagName!=='FIGURE'){
     const el=before[k--];
     if(el.closest('.exercise,.drill,.paperlab,.turn,details,figure,.explain')||el.parentElement!==section)continue;
     const copy=el.cloneNode(true);
     copy.querySelectorAll('button').forEach(b=>b.remove());
     copy.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));copy.removeAttribute('id');
     copy.querySelectorAll('a').forEach(a=>{if(a.hash&&a.getAttribute('href').startsWith('#'))a.onclick=()=>close(false);else if(!a.hasAttribute('download')){a.target='_blank';a.rel='noopener'}});
     if(copy.tagName!=='OL'||copy.children.length)content.prepend(copy);
   }
   get('.notes').hidden=!content.children.length;get('.notes').open=false;
 }
 function draw(k){
   const intro=k<0&&units.length>0;
   dialog.classList.toggle('introMode',intro);board.hidden=!intro;
   if(intro)return theory(k);
   index=Math.max(0,Math.min(steps.length-1,k));
   const {i,j,count,text}=steps[index],f=slides[i];
   if(old!==i){
     old=i;chooser.value=String(i);
     img.src=f.querySelector('img').src;img.alt=slideTitles[i];
     get('h2').textContent=slideTitles[i];
     get('.lessonLabel').textContent=words(f.closest('section').querySelector('h2'));
     notesFor(f);
   }
   guide(i,j);
   get('.kitIntro').hidden=index!==0;
   get('.number').textContent='Шаг '+(j+1)+' из '+count;
   get('.say p').textContent=text;
   const note=words(f.querySelector('.outcomeNote'));
   get('.meaning').textContent=j===count-1?note:'';
   get('.narration').scrollTop=0;
   get('.counts strong').textContent='Снимок '+(i+1)+' из '+slides.length;
   get('.counts span').textContent='Действие '+(index+1)+' из '+steps.length;
   get('#backSlide').disabled=index===begin&&!backPath.length;
   get('#forwardSlide').textContent=index===steps.length-1?'К отчёту →':direct(i)==='4.49'&&j===count-1?'К протоколу →':'Дальше →';
   place();
 }
 function open(i,j=0){
   if(dialog.open)return;
   old=-1;large=false;
   handoff.hidden=true;backPath.length=0;
   dialog.showModal();draw(i<0?begin:first[i]+j);
   get('#forwardSlide').focus({preventScroll:true});
 }
 function close(returnToStep=true,end=false){
   if(!dialog.open)return;
   const target=end?'lab':index<0?units[index-begin].id:slides[steps[index].i].id;
   if(document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});
   dialog.close();
   if(fromLink){const url=new URL(location.href);url.searchParams.delete('show');url.searchParams.delete('step');try{history.replaceState(null,'',url)}catch{}fromLink=false}
   document.querySelectorAll('main .instruction.currentAction').forEach(e=>e.classList.remove('currentAction'));
   if(returnToStep&&!end&&index>=0){
     const {i,j}=steps[index];
     slides[i].querySelectorAll('.instruction')[j].classList.add('currentAction');
   }
   if(returnToStep){
     if(location.hash!=='#'+target)location.hash=target;
     else document.getElementById(target).scrollIntoView();
   }
 }
 function next(){
   if(index<0){draw(index+1);return}
   if(index===steps.length-1){close(true,true);return}
   const {i,j,count}=steps[index];
   const skip={'3.3':5,'4.49':52}[direct(i)];
   move(skip&&j===count-1?first[skip-1]:index+1);
 }
 get('#backSlide').onclick=previous;get('#forwardSlide').onclick=next;
 chooser.onchange=()=>{backPath.length=0;draw(+chooser.value<0?+chooser.value:first[+chooser.value]);get('#forwardSlide').focus()};
 get('#quit').onclick=()=>close();
 dialog.oncancel=e=>{e.preventDefault();close()};
 get('#enlarge').onclick=stage.onclick=()=>{large=!large;place()};
 const full=get('#full');full.hidden=!document.fullscreenEnabled;
 full.onclick=async()=>{try{if(document.fullscreenElement===document.documentElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{full.hidden=true}};
 document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement===document.documentElement?'В окне':'На весь экран';place()});
 dialog.onkeydown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.target===chooser)return;
   if(['ArrowRight','PageDown','ArrowLeft','PageUp','Home','End'].includes(e.key)){
     e.preventDefault();
     if(e.key==='Home'){backPath.length=0;draw(begin)}else if(e.key==='End'){backPath.length=0;draw(steps.length-1)}
     else if(['ArrowRight','PageDown'].includes(e.key))next();else previous();
   }
 };
 new ResizeObserver(place).observe(stage);
 document.querySelector('[data-play="1"]').onclick=()=>open(begin);
 const requested=Number(new URLSearchParams(location.search).get('show'));
 if(requested>0&&first[requested-1]!==undefined){
   const sub=Number(new URLSearchParams(location.search).get('step'));
   const total=steps[first[requested-1]].count;
   fromLink=true;open(requested===1&&!sub?begin:requested-1,Number.isInteger(sub)&&sub>0&&sub<=total?sub-1:0);
 }
})();
