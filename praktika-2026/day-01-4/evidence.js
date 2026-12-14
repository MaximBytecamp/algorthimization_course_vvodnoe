'use strict';
(function practiceLab(){
 const root=document.getElementById('evidence');
 if(!root)return;
 const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
 const act=(buttons,cb)=>buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));cb(i)});
 const show=(cols,rows)=>{let table=q('table');table.replaceChildren();let top=table.createTHead().insertRow();for(let x of cols){let th=document.createElement('th');th.textContent=x;top.append(th)}let body=table.createTBody();for(let item of rows){let row=body.insertRow();for(let cell of item)row.insertCell().textContent=cell}};
 const msg=q('output'),n=+document.body.dataset.n;
 if(n===1){
 let visit=0,sequence=0,records=0,rows=[],pending=false;
 const buttons=all('button');
 async function fire(mode){
 if(pending)return;
 if(mode===4){visit=0;sequence=0;records=0;rows=[];q('table').replaceChildren();msg.textContent='Стенд сброшен. Очистите список в Network кнопкой ⊘.';return}
 pending=true;buttons.forEach(b=>b.disabled=true);
 const id=++visit,events=['page_view','cta_click','form_start'];
 if(mode===1)events.push('form_error');
 if(mode===0||mode===3)events.push('generate_lead');
 if(mode===3)events.push('generate_lead');
 const record=mode===1?'—':'R'+(++records);
 let failed=0;
 for(let event of events){
 const path='../day-01-4/collect.gif?visit='+id+'&en='+event+'&n='+(++sequence);
 msg.textContent='V'+id+' · отправляем '+event;
 const loaded=await new Promise(resolve=>{let img=new Image(),timer=setTimeout(()=>resolve(false),4500);img.onload=()=>{clearTimeout(timer);resolve(true)};img.onerror=()=>{clearTimeout(timer);resolve(false)};img.src=path});
 if(!loaded)failed++;
 await new Promise(resolve=>setTimeout(resolve,130));
 }
 rows.push(['V'+id,record,events.length,events.filter(e=>e==='generate_lead').length,failed]);
 show(['Визит','Заявка','Запросов всего','Вызовов generate_lead','Ошибок загрузки'],rows.slice(-8));
 msg.textContent=(failed?'Часть запросов не загрузилась. Смотрите статус в Network. Таблица считает вызовы в коде, доставка не подтверждена. ':'')+['Сверьте номер заявки с визитом и проверьте четвёртый запрос.','При отказе новой записи нет. В последней строке найдите form_error.','Заявка принята. Код пропустил вызов счётчика. Запроса generate_lead в этом визите нет.','Одна заявка, две отметки об успехе. Посмотрите на разные n у одинаковых en.'][mode];
 pending=false;buttons.forEach(b=>b.disabled=false)
 }
 buttons.forEach((b,i)=>b.onclick=()=>fire(i))
 }
 if(n===2){
 const input=q('input'),url=new URL(location.href);
 function inspect(){
 let u;try{u=new URL(input.value)}catch{msg.textContent='Введите полный адрес, включая https://.';q('table').replaceChildren();return}
 let keys=['utm_source','utm_medium','utm_campaign'],rows=keys.map(k=>[k,u.searchParams.get(k)??'нет',JSON.stringify(u.searchParams.getAll(k))]);
 show(['Параметр','Первое значение · get()','Все значения · getAll()'],rows);
 msg.textContent=u.hash.includes('utm_')?'Метки оказались после #. Перенесите их в строку запроса перед фрагментом.':rows.some(a=>a[1]==='нет')?'Один из ключей отсутствует. Сверьте написание посимвольно.':keys.some(k=>u.searchParams.getAll(k).length!==1)?'Ключ повторяется. Первый результат get() скрывает второе значение. Уточните источник в реестре.':(rows[0][1]==='vk'&&rows[1][1]==='social'&&rows[2][1]==='winter_post')?'Все три значения соответствуют публикации VK. Проверьте перенос в форму.':'Ключи на месте. Сверьте точные значения с эталоном VK, включая регистр.'
 }
 let variants=['?utm_source=vk','?utm_sorce=vk','#utm_source=vk','?utm_source=vk&utm_source=telegram'];
 act(all('button'),i=>{input.value='https://example.com/'+variants[i]+'&utm_medium=social&utm_campaign=winter_post';inspect()});
 input.oninput=inspect;
 if(url.searchParams.has('utm_medium')||url.hash.startsWith('#utm_')){input.value=url.href;inspect()}else q('button').click()
 }
 if(n===3){
 const fields=all('input'),id='G-WINTER2026';
 function audit(){
 const vals=fields.map(f=>f.value.trim());
 show(['Где смотрим','Найдено','Проверка'],vals.map((x,i)=>[['Паспорт','Загрузка js','Вызов config','Запрос tid'][i],x||'—',!x?'Нет наблюдения':!/^G-[A-Z0-9]+$/.test(x)?'Проверьте формат':x!==vals[0]?'Другой ID':'Совпадает с паспортом']));
 msg.textContent=!vals.every(Boolean)?'Есть пробел в доказательствах. Укажите, чего не удалось увидеть.':vals.some(x=>!/^G-[A-Z0-9]+$/.test(x))?'Числовой Stream ID не подходит для config. Скопируйте Measurement ID.':vals.some(x=>x!==vals[0])?'В этой задаче тег отправляет данные в один поток. Найдите первое несовпадение и проверьте опубликованную версию.':'Все четыре значения совпали. Теперь нужны имя события, адрес страницы и подтверждение приёма.'
 }
 act(all('button'),i=>{let values=[[id,id,id,id],[id,id,'G-WINTER2025','G-WINTER2025'],[id,id,'123456789',''],[id,id,id,'']][i];fields.forEach((x,j)=>x.value=values[j]);audit()});
 fields.forEach(x=>x.oninput=audit);q('button').click()
 }
 if(n===4){
 const cases=[
 [['200','нет','—','нет'],'Проверьте исходный код опубликованной Contacts и версию сборки. Наличие файла на компьютере ничего не говорит о версии на домене.'],
 [['200','200','другой ID','нет'],'Сравните tid и config с паспортом. После исправления дождитесь новой сборки и проверьте тот же URL.'],
 [['200','200','blocked','нет'],'Библиотека загрузилась. Событие не доставлено. Зафиксируйте причину блокировки, среду и режим согласия.'],
 [['200','200','204 × 2','2 события'],'Сравните dl и время. При одной загрузке документа проверьте повтор config и ручной page_view. Исключите повторную навигацию.'],
 [['200','200','204','пока нет'],'Получен HTTP-ответ. Сверьте время, ресурс и страницу в отчёте. Пока приём события в нужном ресурсе не подтверждён.']];
 act(all('button'),i=>{show(['Страница','HTML','Тег','Отправка','Realtime'],[['Home','200','200','204','видно'],['About','200','200','204','видно'],['Contacts',...cases[i][0]]]);msg.textContent=cases[i][1]});q('button').click()
 }
})();
