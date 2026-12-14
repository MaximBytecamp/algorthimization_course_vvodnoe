'use strict';
(()=>{
const glossary=[
['Визит','Один проход по стенду. Номер V2 появляется после нажатия «Новый визит».'],
['Цифровая воронка','Последовательность шагов и число дошедших до каждого из них. Просмотр → клик → ввод → принятая заявка.'],
['Конверсия','Доля тех, кто достиг цели. Из 20 визитов получено 5 заявок, значит, конверсия равна 25 %.'],
['Реестр','Список принятых записей. По номеру R2 можно найти визит, в котором заняли второе место.'],
['Событие','Запись о действии или результате. form_start появляется при начале ввода.'],
['page_view','Просмотр страницы. При полном переходе с Home на About ожидаем ещё один просмотр.'],
['cta_click','В нашем стенде это нажатие кнопки «Записаться». Форма только открылась.'],
['generate_lead','Событие успешного обращения. На стенде оно отправляется после получения номера заявки.'],
['Network','Вкладка «Сеть» в инструментах разработчика. В имени запроса collect.gif после en= видно событие.'],
['CSV','Таблица в текстовом файле. В visits.csv значения одной строки разделены запятыми.'],
['URL','Полный адрес ресурса. В https://example.com/?a=1 часть после ? задаёт параметры запроса.'],
['UTM-метки','Параметры адреса для сравнения публикаций. Сохраняются в самой ссылке при её пересылке.'],
['utm_source','Площадка, для которой подготовили приглашение. В задании допустимы telegram и vk.'],
['utm_medium','Тип канала привлечения. У обеих публикаций значение social.'],
['utm_campaign','Общее имя кампании. Две публикации объединяет winter_post.'],
['Фрагмент URL','Часть после #. Например, #form ведёт к форме. Параметры, записанные после #, не попадут в searchParams.'],
['sessionStorage','Хранилище вкладки для конкретного источника сайта. Стенд берёт оттуда метки при переходе к программе.'],
['(not set)','На стенде так обозначено значение, которое не удалось извлечь. Сначала проверьте написание имени поля.'],
['GA4','Google Analytics 4. Здесь мы смотрим просмотры страниц и сравниваем их с маршрутом посетителя.'],
['Аккаунт Analytics','Объединяет ресурсы владельца. В примере это «Зимняя академия».'],
['Ресурс / Property','Проект со своими настройками и отчётами. Для катка он называется Winter Post.'],
['Поток / Data Stream','Источник данных ресурса. Для трёх страниц одного сайта на практике достаточно одного веб-потока.'],
['Measurement ID','Идентификатор измерения вида G-… из карточки веб-потока. Его сверяют со значением в config.'],
['Google Tag','Код, который подключают к страницам сайта для передачи событий. Для лаборатории нужен на всех трёх страницах.'],
['config','Команда настройки тега. Второй аргумент в нашем примере задаёт идентификатор назначения.'],
['Realtime','Отчёт за недавний интервал. Сопоставьте время перехода и название страницы с событием page_view.'],
['Репозиторий','Проект с историей изменений. У вас две копии — для сдачи практики и для сайта GA4 Lab.'],
['Коммит / Commit','Сохранённое изменение в истории Git. Сравните его номер на GitHub и в Vercel.'],
['Push','Передача локальных коммитов в удалённый репозиторий. После неё проверьте последнюю версию на GitHub.'],
['Deployment','Конкретная сборка проекта. В Vercel найдите статус Ready и проверьте связанный коммит.'],
['Production URL','Основной адрес опубликованного сайта. Его вписывают в поток и добавляют к нему параметры приглашения.'],
['head','Служебная часть HTML перед body. Здесь размещается код тега.']
];
const list=$('#terms'),search=$('#glossary input');
function filterTerms(){
 const q=search.value.toLowerCase().trim(),items=glossary.filter(t=>t.join(' ').toLowerCase().includes(q));
 list.innerHTML=items.map(([t,d])=>'<p><b>'+t+'</b><br>'+d+'</p>').join('')||'<p>Совпадений нет. Попробуйте часть слова.</p>';
}
filterTerms();search.oninput=filterTerms;
const ex=$('#exercise'),example=$('#example');
const demos=[
['Два журнала одного визита','Кнопки меняют пример на экране. Запросов в сеть здесь нет. Нажмите «Места есть», запомните номер справа, затем «Сбой счётчика». Заявка R1 осталась в реестре, а слева исчезло событие generate_lead.',['Места есть','Мест нет','Сбой счётчика'],[
['generate_lead','R1 · принято','Место занято. Запись и событие подтверждают один результат.'],
['form_error','Пусто','Запрос отклонён. В журнале появилась ошибка, место осталось свободным.'],
['form_start','R1 · принято','Место уже занято. Потеряна отметка об успехе. Найдите эту ситуацию в выгрузке по номеру визита.']],['Конец журнала','Реестр заявок']],
['Что прочитает браузер?','Нажмите «Верная ссылка», затем «Опечатка». Сравните написание utm_source в адресе и значение под ним. Надпись (not set) означает, что ожидаемый параметр не найден. Нажмите «После #» и посмотрите, какие ещё данные исчезли.',['Верная ссылка','Опечатка','После #'],[],['Источник','Кампания']],
['Куда уйдёт просмотр?','Кнопки переключают примеры кода, не меняя ваш аккаунт. Сверьте учебный паспорт G-WINTER2026 с тремя вариантами настройки. Выберите вариант, который можно передать на проверку.',['Вариант А','Вариант Б','Вариант В'],[
['G-WINTER2026','G-WINTER2025','В конце кода другая цифра. При такой настройке в выбранном потоке просмотр можно не найти.'],
['G-WINTER2026','123456789','Это числовой номер потока. Откройте его карточку и скопируйте поле с префиксом G-.'],
['G-WINTER2026','G-WINTER2026','Идентификаторы совпали. Чтобы подтвердить получение события, ещё нужен тестовый переход. Здесь используются учебные данные.']],['В паспорте','В команде config']],
['Где остановилась публикация?','Кнопки переключают заранее подготовленные результаты диагностики. Сравните версии в двух местах и определите, какую проверку сделать следующей.',['Старая сборка','Пропуск тега','Пустой отчёт'],[
['Коммит b4e21','Коммит f6a39','Сверьте ветку и статус последней сборки в Deployments. Если сборка завершилась ошибкой, откройте Build Logs и найдите первую ошибку.'],
['3 страницы','Тег на 2 из 3','Откройте исходный код Contacts. Проверьте блок в head, затем сохраните исправление, отправьте коммит и дождитесь Ready.'],
['Коммит b4e21','b4e21 · тег везде','Сверьте G-ID в исходном коде и карточке потока. Откройте Realtime в этом ресурсе. Запишите время теста и результат, даже если на экране ноль.']],['GitHub','На сайте']]
];
const [title,hint,options,states,headers]=demos[n-1];
ex.innerHTML='<div class="tag">Демонстрация · '+n+' / 4</div><h3>'+title+'</h3><p>'+hint+'</p><div class="switches">'+options.map(t=>'<button>'+t+'</button>').join('')+'</div><div class="case" aria-live="polite"><code></code><div class="compare">'+headers.map(t=>'<div>'+t+'<strong></strong></div>').join('')+'</div><p></p></div>';
function run(i){
 let row=states[i],url='';
 if(n===2){
  const u=new URL('https://example.com/'+['?utm_source','?utm_sorce','#utm_source'][i]+'=vk&utm_medium=social&utm_campaign=winter_post');
  url=u.href;
  row=['utm_source','utm_campaign'].map(k=>u.searchParams.get(k)||'(not set)');
  row.push(['Оба поля прочитаны. Сохраните эти значения перед переходом к программе.','В ключе utm_source пропущена буква u. Кампания видна, источник потерян.','После решётки браузер видит фрагмент. Все метки оказались за пределами строки запроса.'][i])
 }
 all('.switches button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 $('.case code').textContent=url;all('.compare strong').forEach((s,j)=>s.textContent=row[j]);$('.case p').textContent=row[2];
}
all('.switches button').forEach((b,i)=>b.onclick=()=>run(i));run(0);
if(n===2){
 const box=document.createElement('div');box.className='paperlab';
 box.innerHTML='<h3>Проверка всех шести строк</h3><p>Сохраните исправления. Выберите свой <b>fixed.csv</b> с заголовком id,source,url. Если найдена ошибка, исправьте строку в редакторе и выберите файл ещё раз. Проверка выполняется в браузере.</p><input type="file" id="csv" accept=".csv,text/csv" aria-label="Выбрать fixed.csv"><p role="status" id="csvResult"></p>';
 document.querySelector('figure img[src$="fixed-ok.jpg"]').closest('figure').before(box);
 $('#csv').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value='';
 const out=$('#csvResult');if(f.size>100000)return out.textContent='Выберите таблицу из архива второй пары.';
 const [h,...rows]=(await f.text()).trim().split(/\r?\n/).map(x=>x.replaceAll('"','').trim());
 if(h!=='id,source,url'||rows.length!==6)return out.textContent='Проверьте заголовок id,source,url и шесть строк A–F с разделителем-запятой.';
 const problems=[];
 rows.forEach((s,i)=>{
 const [k,src,url,...extra]=s.split(','),letter='ABCDEF'[i],channel=i%2?'vk':'telegram';
 if(k!==letter||src!==channel||extra.length)problems.push(letter+' — проверьте первые два столбца и разделители.');
 else{
 const other='https://example.com/?utm_source='+(i%2?'telegram':'vk')+'&utm_medium=social&utm_campaign=winter_post';
 const error=urlError(i%2?[other,url]:[url,other],'https://example.com');if(error)problems.push(letter+' · '+error);
 }
 });
 out.textContent=problems.join('\n')||'Все шесть строк верны. Приложите fixed.csv к отчёту.';
 };
}
const topics=all('main>section'),modes=all('[data-mode]');
let mode=[0,1,2].includes(state.viewShow9)?state.viewShow9:0,current=topics[0];
function show(el,scroll){
 if(el.id==='screens')el.open=true;
 if(el.closest('details'))el.closest('details').open=true;
 current=el.closest('main>section')||current;
 const directory=el.closest('.directory');
 $('#plan').hidden=!el.closest('#plan');
 $('.schedule').hidden=el.id!=='plan';
 $('#screens').hidden=el.id!=='screens';
 
 if(el.id!=='screens'&&!el.closest('#plan'))$('#screens').open=false;
 document.querySelectorAll('main>section').forEach(t=>t.classList.toggle('reading',t===current));
 if(el.id==='plan')document.querySelector('.schedule').open=true;
 all('.directory').forEach(x=>x.hidden=x!==directory);
 all('.returnTo').forEach(a=>a.href='#'+current.id);
 for(const topic of topics)topic.hidden=!!directory||(mode===0?topic!==current:mode===1&&topic.dataset.ch!==current.dataset.ch);
 modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
 
 if(scroll)el.scrollIntoView({behavior:'instant',block:'start'});
 update();
}
function locate(){const el=document.getElementById(location.hash.slice(1));show(el||topics[0],!!el)}
modes.forEach((b,i)=>b.onclick=()=>{mode=state.viewShow9=i;keep();show($('#chapters'),false)});
window.addEventListener('hashchange',locate);
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');if(!a)return;
 const el=document.getElementById(a.hash.slice(1));if(!el)return;
 
 if(a.hash===location.hash){e.preventDefault();show(el,true)}
});
locate();
window.addEventListener('load',locate,{once:true});
})();

