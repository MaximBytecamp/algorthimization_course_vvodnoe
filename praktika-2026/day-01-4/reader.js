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
 if(!problems.length){
   rows.slice(0,2).forEach((row,i)=>{inputs[i].value=row.split(',')[2];inputs[i].dispatchEvent(new Event('input'))})
 }
 out.textContent=problems.join('\n')||'Все шесть строк верны. Ссылки A и B добавлены в отчёт. Приложите fixed.csv.';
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

