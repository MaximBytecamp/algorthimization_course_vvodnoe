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
})();