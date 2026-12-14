'use strict';
const one=s=>document.querySelector(s),many=s=>Array.from(document.querySelectorAll(s));
one('#print').onclick=()=>window.print();
const preview={
 'Смена': ['pair-02','Отчёт за утро — [[winter-review-01]]','Курьер сменил маршрут. Откройте [[Письмо 07]].','Перед выездом проверьте [[Правила#Замена адреса]].'],
 'winter-review-01': ['pair-01','## Самостоятельная работа · 07–18','Моя инструкция В','Выбери действующий адрес получателя. Если его нет, оставь прочерк и запроси уточнение.','## Вариант Б · Исходный ответ','07 | Пихтовая, 10 | Готово\n08 | — | Уточнить\n10 | Озёрная, 5 | Готово','## Вариант В · Исходный ответ','07 | Речная, 8 | Готово'],
 'Письмо 07':['pair-02','> На Пихтовую, 10 отправляли вчера. Сегодня жду на Речной, 8.','Ответ Б в примере — 07 | Пихтовая, 10 | Готово','Моё решение — 07 | Речная, 8 | Готово','«Вчера» относится к Пихтовой. Для сегодняшней доставки указан другой дом.','При сомнении спрошу, к какому подъезду на Речной, 8 подойти.','[[Правила#Замена адреса]]'],
 'Правила':['pair-02','## Замена адреса','Если автор назвал полный адрес для сегодняшней доставки, беру его. Вчерашний адрес остаётся в истории.','Граница правила. Если автор только отменил старый адрес, ставлю «Уточнить».','Пример — [[Письмо 07]].'],
 'Журнал':['pair-02','## Проверка правки','Было в В — «Бери последний полный адрес».','Предполагаемая ошибка — в письме 15 оба адреса отменены. Последним был дом 6.','Изменение — сначала проверить отмену, затем искать действующий адрес.','Повторная проверка — в письме 07 новый адрес остался действующим. Ожидаю Речную, 8.']
};
let opened='Смена', source=false;
const desk=one('#desk');
function showNote(name,raw=false){
 const [folder,...lines]=preview[name];opened=name;source=raw;
 one('#where').textContent=folder+' / '+name+'.md';
 one('#mode').textContent=raw?'Читать':'Разметка';
 const paper=one('#paper');paper.replaceChildren();
 const add=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;paper.append(e);return e};
 add('h4',name);
 if(raw)add('pre',lines.join('\n\n'));
 else for(let line of lines){
   if(line.startsWith('## ')){add('h5',line.slice(3));continue}
   if(line.startsWith('> ')){add('blockquote',line.slice(2));continue}
   const p=add('p','');
   for(const chunk of line.split(/(\[\[.*?\]\])/g)){
    if(!chunk.startsWith('[[')){p.append(chunk);continue}
    const link=document.createElement('button'),title=chunk.slice(2,-2);
    link.textContent=title.replace('#',' › ');link.onclick=()=>showNote(title.split('#')[0]);p.append(link)
   }
 }
 many('#files button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===name)));
}
for(const name of ['winter-review-01','Смена','Письмо 07','Правила','Журнал']){
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>showNote(name);one('#files').append(b)
}
one('#mode').onclick=()=>showNote(opened,!source);
showNote(opened);
for(const pre of many('pre[data-copy]')){
 const b=document.createElement('button');b.className='copy';b.textContent='Скопировать';pre.after(b);
 b.onclick=async()=>{try{await navigator.clipboard.writeText(pre.textContent);b.textContent='Скопировано'}catch{
 const r=document.createRange();r.selectNodeContents(pre);const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Текст выделен · Ctrl+C или ⌘C'
 }}
}
const zoom=one('dialog');
for(const a of many('figure a.shot'))a.onclick=ev=>{
 if(!zoom.showModal||ev.ctrlKey||ev.metaKey)return;
 ev.preventDefault();const pic=a.firstElementChild.cloneNode();pic.loading='eager';
 one('#photo').replaceChildren(pic);zoom.showModal();zoom.scrollTop=0;zoom.scrollLeft=0;
};
zoom.onclick=()=>zoom.close();
const nav=many('nav a[href^="#"]');
function point(){
 const active=nav.filter(a=>one(a.hash).getBoundingClientRect().top<innerHeight*.32).pop()||nav[0];
 for(const a of nav){if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
}
addEventListener('scroll',point,{passive:true});point();

const letters=['07','08','10','12'].map(id=>'Письмо '+id);
const expected=['Смена','Правила','Журнал','Шаблон письма',...letters];
function inspect(notes){
 const issues=[];
 const get=n=>notes.get(n)||'';
 const refs=n=>Array.from(get(n).matchAll(/\[\[([^\]\n]+)\]\]/g),m=>{
 const [path,head]=m[1].split('|')[0].split('#');
 return [path.split('/').pop().replace(/\.md$/i,'').trim(),head?.trim()]
 });
 const headings=get('Правила').split('\n').filter(l=>/^##\s+/.test(l)).map(l=>l.slice(2).trim());
 for(const key of expected)if(!get(key).trim())issues.push('Проверьте файл «'+key+'.md». Он пуст или не выбран.');
 if(get('Смена'))for(const key of ['winter-review-01','Правила','Журнал',...letters]){
  if(!refs('Смена').some(([n])=>n===key))issues.push('В «Смене» не нашлась ссылка [['+key+']].');
 }
 for(const n of letters)if(get(n)){
 const links=refs(n).filter(([name,h])=>name==='Правила'&&h);
 if(!links.length)issues.push(n+' — добавьте ссылку на раздел вида [[Правила#Название]].');
 for(const [,h] of links)if(!headings.includes(h))issues.push(n+' — в «Правилах» нет заголовка «## '+h+'». Сверьте слова и пробелы.');
 }
 return issues;
}
let run=0;
one('#select').onchange=async e=>{
 const serial=++run, files=Array.from(e.target.files), report=one('#result');report.replaceChildren();
 if(!files.length)return;
 const notes=new Map(),other=[];
 try{
 for(const f of files){
 const name=f.name.normalize('NFC').replace(/\.md$/i,'');
 if(!/\.md$/i.test(f.name)||!expected.includes(name)||notes.has(name)||f.size>512000){other.push(f.name);continue}
 notes.set(name,(await f.text()).normalize('NFC').replace(/\r/g,''));
 }
 }catch{report.textContent='Не удалось прочитать файл. Выберите сохранённые заметки ещё раз.';return}
 if(serial!==run)return;
 const problems=inspect(notes);
 const title=document.createElement('strong');title.textContent=problems.length?'Что поправить в заметках':'Все восемь заметок и основные ссылки на месте';report.append(title);
 if(other.length)report.append(document.createElement('br'),'Пропущены лишние, повторяющиеся или слишком большие файлы — '+other.join(', ')+'.');
 if(!problems.length){report.append(document.createElement('br'),'Теперь пройдите по ссылкам в Obsidian и сверьте решения с письмами.');return}
 const list=document.createElement('ul');for(const issue of problems){let li=document.createElement('li');li.textContent=issue;list.append(li)}report.append(list)
};

// Rows are hand-annotated. The last column holds an independent expected value.
const tests=[
 ['07',[['Пихтовая, 10','вчера'],['Речная, 8','получатель']],'Речная, 8'],
 ['08',[['Еловая, 7','отменён']],null],
 ['10',[['Озёрная, 4','получатель']],'Озёрная, 4'],
 ['12',[['Полевая, 2','склад'],['Весенняя, 9','получатель']],'Весенняя, 9'],
 ['12а',[['Весенняя, 9','получатель'],['Полевая, 2','склад']],'Весенняя, 9'],
 ['15',[['Школьная, 4','отменён'],['Школьная, 6','отменён']],null]
];
function showTests(){
 const method=one('#strategy').selectedIndex;
 const rows=one('#cases');rows.replaceChildren();let correct=0;
 for(const [id,addresses,expectedAddress] of tests){
 const current=addresses.filter(a=>a[1]==='получатель');
 const value=method===0?addresses[0][0]:method===1?addresses.at(-1)[0]:current.length===1?current[0][0]:null;
 const equal=value===expectedAddress;
 if(equal)correct++;
 const tr=rows.insertRow();tr.insertCell().textContent=id;
 let td=tr.insertCell();td.textContent=value||'Уточнить';
 if(!equal){td.className='error';td.append(' ×');td.setAttribute('aria-label',(value||'Уточнить')+' — ошибка')}
 tr.insertCell().textContent=expectedAddress||'Уточнить'
 }
 one('#summary').textContent='Совпадений '+correct+' из '+tests.length+'. '+[
 'В 12а адрес получателя оказался первым. В исходном письме 12 программа выбрала склад.',
 'Исправились 07 и 12, зато в 12а программа теперь выбирает склад. В 08 и 15 остались отменённые адреса.',
 'Отменённые адреса исключены. Обе версии письма 12 приводят к одному результату.'
 ][method];
}
one('#strategy').onchange=showTests;showTests();
one('#select').addEventListener('click',e=>{e.target.value=''});
const source07='На Пихтовую, 10 отправляли вчера. Сегодня жду на Речной, 8.';
function evidence(){
 const index=one('#evidence').selectedIndex;
 const record={id:'07',address:'Речная, 8',status:'Готово',evidence:['Сегодня жду на Речной, 8.','Речная, 8','На Пихтовую, 10 отправляли вчера.'][index]};
 one('#record').textContent=JSON.stringify(record,null,2);
 const found=source07.includes(record.evidence);
 one('#evidenceResult').textContent='text.includes(evidence) → '+found+'. '+['Цитата подтверждает новый адрес.','Цитата не найдена. Проверьте форму слова «Речной».','Цитата найдена, но относится к другой доставке.'][index]
}
one('#evidence').onchange=evidence;evidence();
const ids=['07','08','10','12'];
function parseTrial(s,letter){
 const split=s.split(new RegExp('^### Вариант '+letter+'[ \\t]*$','m'));
 if(split.length!==2)return null;
 const raw=split[1].split(/^### Исходный ответ[ \t]*$/m)[1]?.split(/^(?:#{1,3} |Совпало \d+\/12)/m)[0];
 if(!raw?.trim())return null;
 const rows=new Map();
 for(const line of raw.split('\n')){
   let [id,address,status,...rest]=line.trim().replace(/^\||\|$/g,'').split('|').map(v=>v.trim());
   if(!ids.includes(id))continue;
   if(rows.has(id))rows.set(id,'Повтор номера');
   else rows.set(id,address&&['Готово','Уточнить'].includes(status)&&!rest.length?address+' · '+status:'Ошибка формата')
 }
 return ids.map(i=>rows.get(i)||'Нет строки');
}
function compareTrials(a,b,caption){
 one('#origin').textContent=caption;
 const body=one('#versions');body.replaceChildren();
 const changed=[],invalid=[];
 ids.forEach((id,i)=>{
   let tr=body.insertRow();tr.insertCell().textContent=id;
   tr.insertCell().textContent=a[i];tr.insertCell().textContent=b[i];
   if([a[i],b[i]].some(v=>!v.includes(' · ')))invalid.push(id);
   else if(a[i]!==b[i])changed.push(id);
 });
 one('#changes').textContent=(changed.length?'Различаются ответы по письмам '+changed.join(', ')+'.':'Среди распознанных пар расхождений нет.')+(invalid.length?' Проверьте исходные строки '+invalid.join(', ')+'.':'')+' Сверьте каждую строку с письмом.';
}
let revision=0;
function resetTrial(){
 revision++;one('#review').value='';
 compareTrials(['Пихтовая, 10 · Готово','— · Уточнить','Озёрная, 5 · Готово','Весенняя, 9 · Готово'],['Речная, 8 · Готово','— · Уточнить','Озёрная, 5 · Готово','Полевая, 2 · Готово'],'Учебный пример · два запуска');
}
one('#resetDemo').onclick=resetTrial;resetTrial();
one('#review').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 const token=++revision;
 one('#versions').replaceChildren();one('#origin').textContent='Чтение отчёта';one('#changes').textContent='';
 try{
   if(file.size>2e6||!file.name.toLowerCase().endsWith('.md'))throw Error();
   const s=(await file.text()).replace(/\r/g,'');if(token!==revision)return;
   const a=parseTrial(s,'Б'),b=parseTrial(s,'В');
   if(!a||!b)throw Error();
   compareTrials(a,b,'Ваш отчёт · '+file.name);
 }catch{
 if(token!==revision)return;
 one('#origin').textContent='Не удалось разобрать отчёт';
 one('#changes').textContent='Выберите winter-review-01.md до 2 МБ с разделами «Вариант Б» и «Вариант В» и исходными ответами. Если меняли формат, сравните строки вручную.';
 }
};
