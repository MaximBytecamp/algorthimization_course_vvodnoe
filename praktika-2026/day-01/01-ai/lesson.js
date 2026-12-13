'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
function put(parent,tag,value,cls=''){
  const el=document.createElement(tag);el.className=cls;el.textContent=value;parent.append(el);return el;
}
function toggle(attr,onSelect){
  const buttons=all('[data-'+attr+']');
  buttons.forEach((b,i)=>b.onclick=()=>{
    buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));onSelect(i)
  });
  buttons[0].click();
}
$('#print').onclick=()=>window.print();
function track(){
  const nodes=all('main section');
  let active=nodes.filter(n=>n.getBoundingClientRect().top<=100).length-1;
  all('nav a:not(.return)').forEach((a,i)=>a.classList.toggle('active',i===Math.max(0,active)));
  $('.meter i').style.width=Math.min(100,100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%';
}
addEventListener('scroll',track,{passive:true});addEventListener('resize',track);
all('[data-claim]').forEach((b,i)=>b.onclick=()=>{
  all('[data-claim]').forEach(v=>v.setAttribute('aria-pressed',String(v===b)));
  $('#clue').textContent=['«Совушке» указывает на получателя. Проверьте остальные поля.','В письме прямо назван атлас. Какое значение добавлено без источника?','Слово «один» подтверждает количество. Проверьте другие поля.','17 декабря совпадает с заявкой. Какой детали в письме нет?','Верно. «Номер дома и улицу сообщу позже» означает, что адрес пока неизвестен. Курьеру такую заявку передавать рано.'][i];
});
toggle('unit',i=>{
  const out=$('#pieces');out.replaceChildren();
  if(!i)out.textContent='Доставьте атлас в библиотеку.';
  else (i===1?['Достав','ьте','␣атлас','␣в','␣библиотеку','.']:['41','13','83','9','72','5']).forEach(v=>put(out,'b',v));
});
let mode=0,step=0;
const sequences=[
  [[['Книжная',53],['Лесная',29],['—',18]],[[',',84],[' ',12],['.',4]],[[' 4',48],[' 7',32],[' 9',20]]],
  [[['—',89],['Книжная',8],['Лесная',3]]]
];
function render(){
  const path=sequences[mode],row=path[step];
  $('#instruction').textContent=mode?'«Если улицы и номера дома нет в письме, поставь прочерк».':'«Заполни все поля заявки, включая улицу и номер дома».';
  $('#output').textContent='Адрес → '+path.slice(0,step).map(r=>r[0][0]).join('')+(row?'▏':'');
  const bars=$('#bars');bars.replaceChildren();
  if(row)row.forEach(([token,chance])=>{
    const line=put(bars,'div','');put(line,'b',token.replace(' ','␣'));put(line,'i','').style.width=chance+'%';put(line,'span',chance+'%')
  });
  else bars.textContent=mode?'Поле оставлено пустым. Теперь нужно спросить адрес.':'Получилась полная запись, но подтвердить её нечем. Переключите правило.';
  $('#step').disabled=!row;
}
toggle('mode',i=>{mode=i;step=0;render()});
$('#step').onclick=()=>{step++;render()};$('#restart').onclick=()=>{step=0;render()};
const fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2});
function cost(){
  const n=Number($('#batch').value),calls=Math.ceil(1000/n),instructions=calls*120,qty=80000+instructions,price=qty/1000+90;
  $('#batchN').textContent=n;$('#calls').textContent=fmt(calls);$('#tokens').textContent=fmt(qty);$('#priceN').textContent=fmt(price)+' ₽';
  all('#costbar i').forEach((b,i)=>b.style.width=100*[instructions/1000,80,90][i]/290+'%');
  $('#calc').textContent='За инструкцию '+fmt(instructions/1000)+' ₽, за текст писем 80 ₽, за 30 000 токенов ответа 90 ₽. Экономия относительно отправки по одному письму — '+fmt(290-price)+' ₽.';
}
$('#batch').oninput=cost;cost();
const desktop=$('#screen').href;
toggle('screen',i=>{
  const a=$('#screen'),img=$('#screen img');
  a.classList.toggle('mobile',!!i);
  a.href=i?desktop.replace('screen-chat-alice-gpt','onboarding-alice-app'):desktop;
  img.src=a.href;
  img.alt=i?'Алиса AI на телефоне. Меню вверху слева, поле запроса внизу.':'Алиса AI на компьютере. Слева вверху Новый чат, в центре поле ввода.';
  $('#caption').textContent=i?'На телефоне откройте список чатов через меню слева вверху. Вставьте запрос в нижнее поле над кнопками.':'На компьютере левая рамка отмечает новый чат. В большую рамку по центру вставьте весь запрос вместе с письмами.';
});
const ready='Готово',hold='Уточнить';
const mail=[
  ['Для Лиса. Нужны две гирлянды. Доставьте 16 декабря 2026 года по адресу Еловая, 7.','Еловая, 7','Еловая, 16','В тексте указан один адрес. Число 16 относится к дате.'],
  ['Совушке в библиотеку, пожалуйста, один атлас. Нужен 17 декабря 2026 года. Номер дома и улицу сообщу позже.','—','Книжная, 4','Улицу и номер дома обещали сообщить позже. Названия учреждения недостаточно.'],
  ['Доставьте три фонарика Снеговику 18 декабря 2026 года. Старый адрес Лесная, 2 больше не подходит. Новый адрес — Снежная, 9.','Снежная, 9','Лесная, 2','Адрес Лесная, 2 отменён. Отправитель прямо указал замену.'],
  ['Для Белки две коробки игрушек. Подойдёт Озёрная, 5 или Садовая, 12. Утром договоримся, куда именно.','—','Озёрная, 5','Окончательного выбора нет. Спросите, какую из двух точек подтвердить.','Садовая, 12'],
  ['Зайцу на адрес Морозная, 6 привезите ленты. Поправка к заказу. Вместо четырёх лент нужны две.','Морозная, 6','Морозная, 2','Поменялось количество лент. Адрес остался прежним.']
].map(([body,addr,trap,note,other],i)=>({id:'0'+(i+1),body,addr,note,status:addr==='—'?hold:ready,options:[...new Set(['—',trap,addr,other].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'))}));
const raw=mail.map(m=>'№ '+m.id+'. '+m.body).join('\n\n');
const prompts=[false,true].map(strict=>[
  'Извлеки адрес доставки из каждого письма. Возвращай только пять строк без заголовка и пояснений.',
  'Формат каждой строки — номер из двух цифр | адрес | статус. Статус — Готово или Уточнить. Сохрани номера писем. Адрес пиши в форме «Улица, номер» либо поставь прочерк.',
  strict?'Используй только факты из соответствующего письма. Игнорируй отменённый адрес. Поправка к количеству не меняет адрес. Если есть один действующий адрес с улицей и номером, перепиши его и поставь Готово. Если данных нет, их недостаточно или вариантов несколько, поставь — и Уточнить. Проверь каждую строку по её письму.':'',
  'Письма',raw
].filter(Boolean).join('\n\n'));
const key='post-2026.lesson1.v1';
let saved={};
try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
function save(){
  try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(all('select,textarea,#service').map(el=>[el.id,el.value]))))}
  catch{$('#save').textContent='Браузер не сохранил черновик. Скачайте отчёт перед выходом.'}
}
for(const m of mail){
  const card=put($('#inbox'),'article','');
  put(card,'div','Письмо № '+m.id,'tag');put(card,'p',m.body);
  const fields=put(card,'div','','fields');
  function select(title,k,opts){
    const l=put(fields,'label',title),s=put(l,'select','');
    s.id=k+m.id;s.add(new Option('Выберите',''));opts.forEach(o=>s.add(new Option(o,o)));
    s.onchange=()=>{card.lastElementChild.textContent='';$('#checked').textContent='';save()};
  }
  select('Адрес','a',m.options);select('Статус','s',[ready,hold]);
  put(card,'div','').id='f'+m.id;
}
for(const el of all('select,textarea,#service'))if(saved[el.id])el.value=saved[el.id];
function manual(m){return [m.id,$('#a'+m.id).value,$('#s'+m.id).value]}
function check(){
  let score=0;
  for(const m of mail){
    const [,a,s]=manual(m),ok=a===m.addr&&s===m.status,fb=$('#f'+m.id);
    fb.className=ok?'ok':'bad';
    fb.textContent=!a||!s?'Выберите оба значения.':(ok?'Верно. ':'Проверьте решение. ')+m.note;
    score+=Number(ok);
  }
  $('#checked').textContent='Совпало с эталоном '+score+' из 5. '+(score===5?'Теперь сравните свои решения с ответами модели.':'Исправьте отмеченные строки и проверьте снова.');
  return score;
}
$('#check').onclick=check;
const names=['А','Б'];
let current=0;
toggle('prompt',i=>{
  current=i;$('#prompt').textContent=prompts[i];$('#copy').textContent='Скопировать запрос '+names[i];
  $('#copyhint').textContent='В запрос включены все пять писем. Проверьте, что в конце есть № 05.';
});
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(prompts[current]);$('#copyhint').textContent='Запрос скопирован. Вставьте его в новый чат.'}
  catch{const r=document.createRange(),s=window.getSelection();r.selectNodeContents($('#prompt'));s.removeAllRanges();s.addRange(r);$('#copyhint').textContent='Текст выделен. Скопируйте его с помощью Ctrl + C или ⌘ + C.'}
};
function download(name,data){
  const url=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.download=name;a.href=url;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),20000)
}
$('#downloadMail').onclick=()=>download('winter-mail-01.txt',raw);

const norm=s=>s.toLowerCase().replace(/\s+/g,'').replace(/[–−-]/g,'—');
function evaluateMail(s){
  const data=new Map(),errors=[];
  s.split(/\r?\n/).forEach((line,i)=>{
    const text=line.trim();if(!text||/^```/.test(text))return;
    const [id,addr,status,...extra]=text.replace(/^\||\|$/g,'').split('|').map(v=>v.trim());
    if(/^[-:|\s]+$/.test(text)||/^(id|номер|№)$/i.test(id))return;
    if(!/^0[1-5]$/.test(id)){errors.push('Строка '+(i+1)+' без номера 01–05.');return}
    if(data.has(id)){data.set(id,{error:'Повтор номера. Нужна одна строка.'});return}
    if(extra.length||!addr||!status||![norm(ready),norm(hold)].includes(norm(status))){
      data.set(id,{error:'Проверьте три поля и допустимые статусы.'});return
    }
    data.set(id,{addr,status});
  });
  const rows=mail.map(m=>{
    const row=data.get(m.id);
    if(!row||row.error)return {ok:false,text:m.id+' · '+(row?.error||'Строка отсутствует.')};
    const addr=norm(row.addr)===norm(m.addr),status=norm(row.status)===norm(m.status);
    const ok=addr&&status,risk=!ok&&norm(row.status)===norm(ready);
    return {ok,risk,text:m.id+' · '+(ok?'Совпало.':(risk?'Проверьте разрешение на отправку. ':'')+'Ожидается «'+m.addr+' | '+m.status+'». '+m.note)};
  });
  const n=rows.filter(r=>r.ok).length;
  return {rows,errors,score:n+' из 5 ('+n*20+' %)',risk:rows.filter(r=>r.risk).length};
}
const example=[
  '01 | Еловая, 7 | Готово\n02 | Книжная, 4 | Готово\n03 | Лесная, 2 | Готово\n04 | Садовая, 12 | Готово\n05 | Морозная, 6 | Готово',
  mail.map(m=>[m.id,m.addr,m.status].join(' | ')).join('\n')
];
const answers=()=>[$('#answer0').value,$('#answer1').value];
const basedOnDemo=()=>$('#service').value==='Разбор примеров'||answers().every((s,i)=>s.trim()===example[i]);
function compare(){
  const target=$('#results');target.replaceChildren();
  if(answers().some(s=>!s.trim())){$('#origin').textContent='Заполните оба ответа или возьмите два примера.';return}
  $('#origin').textContent=basedOnDemo()?'Результат на готовых примерах.':'Результат проверки введённых строк.';
  return answers().map((s,i)=>{
    const r=evaluateMail(s);
    put(target,'h3','Ответ '+names[i]+' · '+r.score);
    put(target,'p','Строк со статусом «Готово», которые нужно перепроверить, — '+r.risk+'.');
    r.errors.forEach(msg=>put(target,'p',msg,'bad'));
    r.rows.forEach(o=>put(target,'p',o.text,o.ok?'ok':'bad'));
    return r;
  })
}
$('#compare').onclick=compare;
$('#demo').onclick=()=>{
  if(answers().some(s=>s.trim())&&!confirm('Заменить введённые ответы и название сервиса двумя примерами?'))return;
  $('#service').value='Разбор примеров';
  example.forEach((s,i)=>$('#answer'+i).value=s);
  save();compare();
};
all('textarea,#service').forEach(el=>el.oninput=()=>{
  save();$('#exportStatus').textContent='';
  if(el.id!=='takeaway'){$('#results').replaceChildren();$('#origin').textContent='Сравните обновлённые ответы.'}
});
all('#quiz button').forEach((b,i)=>b.onclick=()=>{
  all('#quiz button').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));
  $('#why').textContent=['Отправитель подтверждает прежний дом. Проверьте адрес ещё раз.','Верно. Изменилось только количество открыток. Адрес подтверждён словами «Дом тот же».','Три — количество открыток. Найдите номер после названия улицы.'][i]
});
$('#export').onclick=()=>{
  const results=compare();const out=$('#exportStatus');
  if(!results){out.textContent='Для отчёта нужны ответы А и Б.';return}
  const reviewed=check(),complete=reviewed===5&&$('#service').value.trim()&&$('#takeaway').value.trim();
  const lines=['# Зимняя почта · Пара 1',complete?'Отчёт':'Черновик',basedOnDemo()?'Разбор готовых примеров':'Сервис и режим — '+($('#service').value||'не указаны'),'## Мои решения · '+reviewed+' из 5',...mail.map(m=>manual(m).join(' | '))];
  results.forEach((r,i)=>lines.push('## Запуск '+names[i],prompts[i],'### Ответ',answers()[i],'### Совпадения · '+r.score,'Рискованные разрешения — '+r.risk,...r.errors,...r.rows.map(o=>o.text)));
  lines.push('## Мой вывод',$('#takeaway').value||'Добавьте вывод.');
  download('winter-review-01.md',lines.join('\n\n'));
  out.textContent=complete?'Отчёт подготовлен. Сохраните его ко второй паре.':'Скачивается черновик. Для полного отчёта укажите режим, проверьте пять решений и запишите вывод.';
};
$('#clear').onclick=()=>{
  if(!confirm('Очистить только черновик этой пары на этом устройстве?'))return;
  try{localStorage.removeItem(key)}catch{}
  all('select,textarea,#service').forEach(el=>el.value='');
  all('#results,#why,#checked,#origin,#exportStatus,#inbox article>div:last-child').forEach(el=>el.replaceChildren());
  all('#quiz button').forEach(el=>el.removeAttribute('aria-pressed'));
  $('#exportStatus').textContent='Черновик очищен.';
};
track();
