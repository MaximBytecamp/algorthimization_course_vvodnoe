'use strict';
function readFieldbook(course,first){
 const spreads=[
 ['Воронка и конверсия','Что именно считаем?',
 'Визит — один сеанс на сайте. За визит человек может открыть несколько страниц и дважды нажать кнопку. Событие фиксирует действие. Подтверждённая бронь появляется в реестре сервиса.','Чтобы измерить конверсию визитов в бронь, посчитайте разные visit_id с принятой бронью и разделите на число всех визитов за тот же период. Умножьте на 100%.',
 'Две разные конверсии','Визиты　 80\nОткрыли форму　 48\nНачали ввод　 32\nЕсть бронь　 12',
 'От входа до брони дошли 12 / 80 = 15%. Среди начавших ввод результат другой — 12 / 32 = 37,5%. Оба вычисления верны, если назвать базу расчёта.',
 'Если начать делить на 48, какой вопрос мы зададим?','Какая доля открывших форму получила бронь? 12 / 48 = 25%. Для этого примера все 12 прошли через форму.'],
 ['Визит, событие и запись','Когда счётчики согласны только на вид',
 'Сначала сверьте период, часовой пояс и фильтры. Свяжите события с визитом по visit_id, а записи об одном результате — по booking_id. В полной выгрузке одного периода найдите и повторы, и пропуски.','Откройте DevTools → Network до действия. Сохраните журнал при переходе между страницами. Проверьте адрес запроса, данные формы в Payload и ответ в Response. Один статус 200 ещё не доказывает принятие брони.',
 'Два сигнала, две брони','Реестр　 A → B7, C → B9\nУспех　 A → B7, A → B7\nВизит D　 отказ формы',
 'В журнале дважды записана B7. Для B9 нет сигнала. Ошибка формы в D — отдельный случай. Чтобы воспроизвести дефект, повторите действие по одному разу и сравните ID.',
 'Сколько броней имеют хотя бы один сигнал?','Только B7. Покрытие — 1 из 2, или 50%. Разность итогов равна нулю, но журнал содержит две проблемы.'],
 ['Устройство ссылки','Как отличить две публикации',
 'В адресе знак ? открывает параметры, & отделяет пары, = связывает ключ со значением. Фрагмент после # браузер не отправляет в HTTP-запросе документа.','utm_source — площадка, utm_medium — канал, utm_campaign — кампания. utm_content различает варианты публикации, utm_term обычно хранит ключевое слово. Согласуйте регистр и названия заранее.',
 'Один пост, две кнопки','/tickets?utm_source=vk\n&utm_medium=social\n&utm_campaign=ice_show\n&utm_content=top#form',
 'В реальной ссылке эти строки соединены без пробелов. Для нижней кнопки меняем top на bottom. Остальные метки остаются прежними, поэтому оба перехода относятся к одной кампании.',
 'Как добавить метки, если в адресе уже есть «?city=spb»?','Продолжите строку через &utm_source=vk. Если есть #form, добавьте параметры перед ним.'],
 ['От перехода до формы','Где исчез источник?',
 'В Network выберите первый запрос типа Doc. В Headers проверьте Request URL, затем параметры запроса. После перехода проверьте скрытое поле формы, тело запроса в Payload и строку реестра с тем же ID.','Проведите две отдельные проверки, чтобы данные первого перехода не попали во второй. Например, используйте два чистых сеанса. Для контрольного опыта меняйте по одному условию.',
 'Чистый адрес формы','Вход　 utm_source=telegram\nАдрес　 /contacts.html\nСкрытое поле　 telegram\nPayload　 telegram\nРеестр　 пусто',
 'Значение пережило смену страницы. В этом примере сбой находится между отправкой и сохранением. Проверьте имя поля в обработчике и запись в таблицу.',
 'А если уже в первом запросе стоит utm_sorce?','При чтении точного ключа utm_source сайт его не найдёт. Исправьте имя в публикации и повторите путь в новом сеансе.'],
 ['Структура Google Analytics 4','Чем поток отличается от канала?',
 'Аккаунт объединяет ресурсы. Ресурс GA4 задаёт границы отчётов. Веб-поток связывает сайт с ресурсом. Его Measurement ID указывает, куда тег направляет измерения.','В нашей практике Home, About и Contacts — страницы одного сайта. Им достаточно одного веб-потока. Публикации из Telegram и VK различаются метками в ссылках.',
 'Один сайт, два источника','Аккаунт　 Практика\nРесурс　 Winter Post\nВеб-поток　 Сайт катка\nMeasurement ID　 G-ICE2026',
 'В администрировании выбранного ресурса откройте «Потоки данных» и карточку веб-потока. Проверьте домен опубликованного сайта и скопируйте идентификатор измерения целиком.',
 'Адрес публикации сменился. Нужен ли новый ID?','Если тот же проект продолжает использовать прежний поток, обновите адрес в его карточке и проверьте установленный тег на новом домене.'],
 ['Google Tag в коде','Как проверить получателя',
 'Возьмите полный код установки из карточки потока. Для этого учебного сайта он размещён один раз в head каждой HTML-страницы. Поиск по G- покажет обе ссылки на ID в одном фрагменте.','Сверьте ID в адресе загрузки gtag.js и в команде config с карточкой. В Network проверьте фактический запрос collect. Совпадение имени потока ничего не гарантирует.',
 'Два фрагмента одного тега','…/gtag/js?id=G-ICE2026\ngtag("config", "G-ICE2026")',
 'Первая строка показывает адрес загрузки библиотеки. Вторая задаёт конфигурацию. Это выдержки для сверки. Для установки нужен весь блок из GA4.',
 'В коде два вхождения ID. Событие уходит дважды?','По двум вхождениям это определить нельзя. Выполните один контролируемый просмотр и посчитайте соответствующие события page_view с нужными tid и dl.'],
 ['Публикация сайта','Какую версию видит пользователь?',
 'Сохраните файлы в VS Code. Проверьте список изменений, создайте коммит и отправьте его в GitHub. В Vercel откройте развёртывание нужной ветки и сравните короткий хеш коммита.','Статус Ready относится к конкретной сборке. Проверьте окружение Production и адрес, который получили студенты. Откройте его с отключённым кешем при открытых DevTools.',
 'Три версии рядом','GitHub　 f42e\nPreview　 f42e · Ready\nProduction　 b17c · Ready',
 'На основном адресе активна старая сборка. Проверка Preview показывает готовность изменений на тестовом адресе. Для приёмки дождитесь нужной версии в Production.',
 'Что делать после обновления Production?','Откройте опубликованный адрес и проверьте Home, About и Contacts по отдельности. Запишите версию, время, URL и результат для каждой страницы.'],
 ['Network и Realtime','Какие доказательства нужны?',
 'Загрузка gtag.js показывает, что доступна библиотека. В запросе collect поле tid указывает получателя, en — событие, dl — адрес страницы. Сверьте все три значения и статус.','В Realtime нужного ресурса сопоставьте время, страницу и событие. Статус blocked означает блокировку запроса. При отсутствии события проверьте согласие, доступность тега, блокировки, фильтры и задержку отчёта.',
 'Запись в протоколе','14:06 · /about.html\ntid=G-ICE2026\nen=page_view · статус 204\nRealtime　 пока нет совпадения',
 'Запрос получил HTTP-ответ. Просмотр в отчёте пока не подтверждён. Повторите изолированный тест, сохраните наблюдения и укажите, какой этап остался непроверенным.',
 'Подтверждает ли page_view успешную отправку формы?','Нет. Для неё нужны запись сервиса и отдельное событие результата. На втором дне отдельно проверим и клик cta_click, когда адрес страницы не меняется.']
 ];
 let book=document.getElementById('atlas3');
 if(book?.open)return;
 if(book)book.remove();
 if(!document.getElementById('atlasStyle')){
  const css=document.createElement('style');css.id='atlasStyle';
  css.textContent=`
#atlas3{width:min(1120px,96vw);max-width:96vw;height:fit-content;max-height:94dvh;padding:0;border:6px solid #591f2b;border-radius:12px;background:#57232c;color:#402422;font:500 clamp(15px,1.22vw,18px)/1.44 system-ui;box-shadow:0 12px #291726,0 30px 100px #110816ad;user-select:text;overscroll-behavior:contain}
#atlas3::backdrop{background:#070e20b8;backdrop-filter:blur(4px)}
#atlas3 .spreads{display:grid;grid-template-columns:1fr 1fr}
#atlas3 article{min-width:0;background:linear-gradient(90deg,#ebcb94,#fff1ce 9%,#f8e6bf 92%,#ceae7b);padding:clamp(18px,3vw,42px);border-radius:8px;box-shadow:inset 0 0 12px #66301966}
#atlas3 article+article{background:linear-gradient(90deg,#bf975f,#fae8c1 7%,#fff0c8 92%,#e0bd85)}
#atlas3 h2{color:#672331;font:700 clamp(24px,2.4vw,36px)/1.12 Georgia,serif;text-shadow:none;margin:12px 0}
#atlas3 h3{font:700 21px Georgia;margin:15px 0;color:#7a4226}
#atlas3 p{margin:12px 0}#atlas3 small{font:bold 12px system-ui;letter-spacing:1.6px;color:#763f29;text-shadow:none}
#atlas3 pre{white-space:pre-wrap;overflow-wrap:anywhere;border:1px dashed #905531;padding:14px;background:#ebd1a1;font:600 .92em/1.65 monospace}
#atlas3 summary{color:#15554d;font-weight:800;cursor:pointer;line-height:1.35}
#atlas3 details{padding:10px 0;border-top:1px solid #9a6f45}
#atlas3 button,#atlas3 a{font:700 14px system-ui;padding:8px 13px;border:1px solid #ba9567;box-shadow:none;background:#421e25;color:#ffe9bc;border-radius:6px;text-decoration:none}
#atlas3 button:disabled{opacity:.42;cursor:default}
#atlas3 .edges{position:sticky;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;background:#57232c;padding:8px;color:#ffe2ae}
#atlas3 .edges:first-child{top:0}#atlas3 .edges:last-child{bottom:0}
#atlas3 select{color:#ffebbe;background:#441d26;font:700 15px system-ui;border:1px solid #bb8b66;width:min(61vw,470px);padding:7px}
#atlas3 .turn{animation:turnPage .32s ease-out;transform-origin:left}
@keyframes turnPage{from{transform:perspective(900px) rotateY(-26deg);filter:brightness(.75)}to{transform:none}}
@media(max-width:730px){#atlas3 .spreads{display:block}#atlas3 article{padding:16px}#atlas3 .edges{font-size:13px;padding:5px}#atlas3 button{padding:8px}#atlas3 select{font-size:13px}}
@media(prefers-reduced-motion:reduce){#atlas3 .turn{animation:none}}`;
  document.head.append(css)
 }
 book=document.createElement('dialog');book.id='atlas3';book.setAttribute('aria-label','Большая книга первого дня');
 book.innerHTML='<div class="edges"><select aria-label="Оглавление"></select><button type="button">Закрыть ×</button></div><div class="spreads"></div><div class="edges"><button type="button">← Назад</button><span aria-live="polite"></span><button type="button">Вперёд →</button></div>';
 document.body.append(book);
 const [close,prev,next]=book.querySelectorAll('button'),select=book.querySelector('select'),paper=book.querySelector('.spreads'),key='rpo.atlas.1.'+course;
 spreads.forEach(([name],i)=>select.add(new Option((i+1)+'. '+name,i)));
 let index=0;
 try{index=Number(localStorage.getItem(key))||0}catch{}
 function turn(n){
  index=Math.max(0,Math.min(7,n));select.value=index;prev.disabled=index===0;next.disabled=index===7;
  let [topic,title,a,b,ex,data,c,q,d]=spreads[index],pair=1+Math.floor(index/2);
  paper.innerHTML='<article><small>ПАРА 0'+pair+'　/　'+topic+'</small><h2>'+title+'</h2><p>'+a+'</p><p>'+b+'</p><a target="_blank" rel="noopener" href="day-01'+(course===4?'-4':'')+'/pair-0'+pair+'.html">К лекции ↗</a></article><article class="turn"><small>ИЗ ЗАПИСЕЙ ДИППЕРА</small><h3>'+ex+'</h3><pre></pre><p>'+c+'</p><details><summary>'+q+'</summary><p>'+d+'</p></details></article>';
  paper.querySelector('pre').textContent=data;book.querySelector('span').textContent='Разворот '+(index+1)+' / 8';book.scrollTop=0;
  try{localStorage.setItem(key,String(index))}catch{}
 }
 close.onclick=()=>book.close();prev.onclick=()=>turn(index-1);next.onclick=()=>turn(index+1);
 select.onchange=()=>turn(Number(select.value));
 book.onkeydown=e=>{e.stopPropagation();if(e.target===select)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(index+(e.key==='ArrowRight'?1:-1))}};
 book.onclose=()=>book.remove();
 book.showModal();turn(first??index);close.focus({preventScroll:true})
}
