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
 const kit=document.querySelector('main a[download]').cloneNode(true);
 kit.className='packLink';get('.kitIntro').append(kit);
 
 let index=0,large=false,old=-1,fromLink=false;
 const words=el=>el?.textContent.trim().replace(/\s+/g,' ')||'';
 const steps=[],first=[],slideTitles=[];
 const pair=Number(document.body.dataset.n);
 // Short transitions cover the actions that happen between two screenshots.
 const leads=({
  1:{
    2:'Откройте шаблон практики. Если копия уже есть, перейдите к проверке папок.',
    3:'Войдите на GitHub. Выберите Use this template → Create a new repository. В Owner укажите свой логин, назовите копию winter-practice-2026 и нажмите Create repository.',
    4:"Откройте 01-funnel/index.html. До заполнения формы нажмите F12 или ⌘ + ⌥ + I и отключите Preserve log. После обновления страницы пройдите V1–V3 без перезагрузок.",
    5:"До первого клика сопоставьте журнал стенда с запросом page_view в Network.",
    6:'Нажмите «Записаться» и остановитесь перед вводом. Так вы отделите открытие формы от начала заполнения.',
    7:"Не вводите данные. В Network сейчас две строки. Откройте вторую.",
    9:"После подтверждения найдите R1 в реестре и generate_lead в журнале.",
    10:"У V1 четыре запроса. Если список пуст, проверьте All и фильтр collect.gif.",
    11:"Перейдите к запросу generate_lead в той же таблице.",
    13:'Нажмите «Новый визит» в той же вкладке. При перезагрузке стенд потеряет первую запись.',
    14:'Нажмите «Записаться» и введите test-01. Повторите бронирование без свободных мест.',
    15:"Сверьте четыре запроса V2 с отказом в журнале. Повторно заполнять форму не нужно.",
    16:'Нажмите «Новый визит», откройте форму и снова введите test-01. Теперь имитируем потерю события после записи.',
    17:"Сохраните visits.png с обеими заявками и концом журнала. Теперь сравните последние запросы трёх визитов в Network.",
    18:'Откройте index.html в редакторе и найдите rows.push через Ctrl + F. Сравните условия записи в реестр и отправки события.',
    19:'Откройте visits.csv в текстовом редакторе. Это отдельная выборка из десяти визитов.',
    20:'Сначала посчитайте уникальные заявки по номерам R и конверсию по своей таблице. Затем заполните отчёт и сравните расчёт с примером.'
  },
  2:{
    2:'Откройте links.csv в редакторе и сохраните копию как fixed.csv. Правки вносите в копию.',
    3:"Исправьте строки A–F в fixed.csv, сохраните файл и выберите его один раз. Адреса A и B перенесутся в отчёт.",
    4:'Откройте учебную ссылку VK. В новой вкладке нажмите F12 или ⌘ + ⌥ + I. Выберите Network → Doc и обновите страницу.',
    6:"Сравните адрес и Request URL. Где находится символ #?",
    7:"Найдите два значения utm_source. Для каждой строки в fixed.csv оставьте один источник.",
    8:'Откройте 02-utm/index.html. Здесь переход имитирует JavaScript, поэтому новой строки документа в Network не будет.',
    9:'После открытия ссылки найдите раздел «Скрытые поля формы».',
    10:'После перехода к программе проверьте, сохранились ли метки в заявке.',
    11:'Оставьте программу открытой. Нажмите F12 или ⌘ + ⌥ + I, чтобы проверить значение прямо в разметке.',
    12:"Замените адрес Telegram ссылкой VK из B. Только на стенде замените utm_source на utm_sorce. Нажмите «Открыть ссылку» → «Перейти к программе», введите test-01 и сохраните заявку.",
    13:'Сохраните ошибочный результат как missing.png. Верните букву u, откройте исправленную ссылку и повторите тот же маршрут.'
  },
  3:{

    1:'Откройте Google Аналитику и проверьте профиль. Если видите отчёты, воспользуйтесь переходом ниже.',
    2:'Этот путь предназначен для тех, у кого сразу открылись отчёты. Сначала проверьте список доступных аккаунтов.',
    3:'Заполняйте форму только при создании нового учебного аккаунта. Настройки доступа рассмотрим на следующем снимке.',
    4:'Останьтесь в форме создания аккаунта. Просмотрите параметры перед переходом к ресурсу.',
    5:'В поле «Название ресурса» введите Winter Post. В списке стран для учебного примера выберите Россию.',
    6:'Откройте список валюты отчётов. Валюта и часовой пояс задаются независимо.',
    8:'После перехода к сведениям о компании заполните поля учебного проекта.',
    11:'В мастере сбора данных выберите платформу для трёх страниц сайта.',
    12:'До публикации сайта используйте временный адрес example.com. На четвёртой паре вы замените его постоянным доменом.',
    16:'Откройте сведения о созданном веб-потоке. Для отчёта используйте данные своего ресурса.',
    20:'Подготовьте редактор для сохранения кода. Убедитесь, что открыли именно поток GA4 Lab.',




  },
  4:{
    1:"Откройте шаблон сайта на GitHub. Если копия уже есть, перейдите к ней.",
    3:'Выберите Create a new repository и проверьте, где будет создана копия.',
    5:'В своей копии на GitHub выберите Code → HTTPS и скопируйте адрес. Перейдите в VS Code.',
    6:'Выберите папку на компьютере, дождитесь клонирования и откройте проект в редакторе.',
    7:'Откройте Vercel. Если уже видите список проектов, переходите к импорту.',
    9:'В панели Vercel нажмите Add New → Project. В Import Git Repository выберите свой аккаунт GitHub.',
    10:'После импорта сверьте параметры проекта.',
    12:'Откройте Root Directory. В опубликованной папке должен находиться index.html.',
    15:'Когда сборка завершится, откройте Overview и найдите блок Production Deployment.',
    16:'Скопируйте открытый адрес с https:// в черновик отчёта.',
    17:'Вернитесь в Google Аналитику. Выберите Winter Post и откройте отчёт предыдущей пары.',
    19:'Выберите веб-поток GA4 Lab. Проверьте идентификатор перед редактированием.',
    22:"В сохранённой карточке проверьте домен и прежний ID. Сохраните снимок 03.",
    23:"Скопируйте из редактора код тега с третьей пары от комментария Google tag до конца второго script. Отдельную строку ID над ним оставьте в редакторе.",
    24:'Найдите открывающий тег <head>. Поставьте курсор после >, нажмите Enter, вставьте код и сохраните файл.',
    25:'Повторите вставку в about.html и contacts.html. Поиск googletagmanager.com/gtag/js по проекту должен дать по одному совпадению в каждом файле.',
    27:'В Changes нажмите плюс у каждого из трёх HTML-файлов. Проверьте состав коммита.',
    28:"В Vercel откройте Deployments. Найдите сборку Add GA4 Google tag для ветки main.",
    29:'В Network выберите All, включите Keep log или Preserve log и очистите список. Откройте ссылку Telegram со своим доменом. На снимке журнал одной страницы, поэтому Keep log снят. Отправка в GA4 остановлена намеренно.',
    33:'Запишите результат для Home. Перейдите на About и откройте Payload нового запроса collect.',
    34:'Перейдите с About на Contacts. Оставьте форму пустой и выберите последний запрос collect.',
    35:'Сохраните время и статусы запросов. В GA4 закройте панели установки тега и выберите Winter Post. Далее показан отдельный запуск с работающим тегом.',
    37:'Прокрутите обзор до карточки просмотров по заголовкам страниц.',
    39:'Если в Realtime по-прежнему пусто, откройте проверку установки тега в GA4.'
  }
 })[pair];
 const refs={
  '1.2':['Открыть шаблон практики','https://github.com/MaximBytecamp/winter-practice-2026-template'],
  '1.20':['Заполнить отчёт','#lab'],
  '2.3':['Загрузить fixed.csv','#csv'],
  '2.4':['Открыть учебный переход VK','pair-02.html?utm_source=vk&utm_medium=social&utm_campaign=winter_post#evidence'],
  '2.13':['Заполнить отчёт','#lab'],
  '3.1':['Открыть Google Аналитику','https://analytics.google.com/'],

  '4.1':['Открыть шаблон сайта','https://github.com/MaximBytecamp/ga4-analytics-lab'],
  '4.7':['Открыть Vercel','https://vercel.com/'],'4.9':['Открыть New Project','https://vercel.com/new'],
  '4.17':['Открыть Google Аналитику','https://analytics.google.com/'],
  '4.23':['Где взять код тега','pair-03.html#screen-18'],
  '4.29':['Подготовить ссылку Telegram','#p4-realtime'],


 };
 const jumps={
   '1.2':['Копия уже есть → к папкам',3],
   '3.1':['У меня открылись отчёты →',2],
   '3.2':['У меня уже есть аккаунт → создать ресурс',5],
   '3.3':['Перейти к настройкам ресурса →',5],

   '4.1':['Копия уже есть → к клонированию',4],
   '4.7':['Панель уже открыта → к импорту',9],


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
   get('.kitIntro').hidden=pair>=3||index!==0;
   get('.number').textContent='Шаг '+(j+1)+' из '+count;
   get('.say p').textContent=text;
   const note=words(f.querySelector('.outcomeNote'));
   get('.meaning').textContent=j===count-1?note:'';
   get('.narration').scrollTop=0;
   get('.counts strong').textContent='Снимок '+(i+1)+' из '+slides.length;
   get('.counts span').textContent='Действие '+(index+1)+' из '+steps.length;
   get('#backSlide').disabled=index===begin&&!backPath.length;
   get('#forwardSlide').textContent=index===steps.length-1?'К отчёту →':'Дальше →';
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
   const skip={'3.1':3}[direct(i)];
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
