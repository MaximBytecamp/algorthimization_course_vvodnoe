'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],n=+document.body.dataset.n,key='rpo2026.c4.d1.'+n;
let state={};
try{state=JSON.parse(localStorage.getItem(key))||{}}catch{}
function keep(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}

const dial=$('dialog'),viewer=$('#viewer'),frames=all('figure.walkthrough');
let position=0;
function zoomFrame(){
 const wide=viewer.classList.toggle('wide');
 $('#zoom').textContent=wide?'Уместить':'Увеличить';
}
function renderScreen(i){
 position=Math.max(0,Math.min(frames.length-1,i));
 const copy=frames[position].cloneNode(true);copy.removeAttribute('id');
 copy.querySelector('.expand').remove();copy.querySelector('.frameLinks').remove();
 const img=copy.querySelector('img');img.removeAttribute('tabindex');img.removeAttribute('role');img.removeAttribute('title');
 viewer.className='';$('#zoom').textContent='Увеличить';$('#toggle').setAttribute('aria-pressed','true');
 const area=document.createElement('div');area.className='zoomArea';
 const picture=copy.querySelector('.picture');picture.replaceWith(area);area.append(picture);picture.onclick=zoomFrame;
 viewer.replaceChildren(copy);
 $('#counter').textContent=(position+1)+' / '+frames.length;
 $('#prev').disabled=!position;$('#after').disabled=position===frames.length-1;
 if(!dial.open)dial.showModal();
 dial.scrollTop=0;
}
frames.forEach((f,i)=>{
 const img=f.querySelector('img');img.tabIndex=0;img.setAttribute('role','button');img.title='Открыть с подсказками';
 img.onclick=f.querySelector('.expand').onclick=()=>renderScreen(i);
 img.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();img.click()}};
});
$('#zoom').onclick=zoomFrame;
$('#toggle').onclick=()=>$('#toggle').setAttribute('aria-pressed',String(!viewer.classList.toggle('plain')));
$('#prev').onclick=()=>renderScreen(position-1);$('#after').onclick=()=>renderScreen(position+1);
$('#close').onclick=()=>dial.close();
dial.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();renderScreen(position+(e.key==='ArrowRight'?1:-1))}};
dial.onclick=e=>{if(e.target===dial)dial.close()};

for(const [i,li] of all('ol>li').entries()){
 const b=document.createElement('button'),v=li.parentElement.start+[...li.parentElement.children].indexOf(li),k='task8-'+i;
 b.className='step';b.setAttribute('aria-label','Отметить шаг '+v);
 function draw(){b.textContent=state[k]?'✓':v;b.setAttribute('aria-pressed',String(!!state[k]))}
 b.onclick=()=>{state[k]=!state[k];keep();draw()};draw();li.prepend(b)
}
const nav=all('nav a[href^="#"]');
function update(){
 $('.meter i').style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%';
 const current=nav.filter(a=>!$(a.hash).closest("[hidden]")&&$(a.hash).getBoundingClientRect().top<120).sort((a,b)=>$(b.hash).getBoundingClientRect().top-$(a.hash).getBoundingClientRect().top)[0];
 nav.forEach(a=>a.classList.toggle('active',a===current||a.hash==='#chapters'&&!!document.querySelector('.directory:not([hidden])')))
}
addEventListener('scroll',update,{passive:true});update();
const lab=$('#lab'),qs=questions[n-1];
function field(i){
 let choices=n===3&&i===2?['Web','Android','iOS']:n===4&&i===0?['Подтверждено в Realtime','Проверка не завершена']:null;
 let input=choices?'<select><option value="">Выберите вариант</option>'+choices.map(s=>'<option>'+s+'</option>').join('')+'</select>':i===qs.length-1||n===4&&i>4?'<textarea rows="4"></textarea>':'<input autocomplete="off">';
 return '<label>'+qs[i]+input.replace(/^<(\w+)/,'<$1 id="q'+i+'"')+'</label>'
}
const urls='<div class="paperlab"><h3>Проверка разметки</h3>'+field(0)+field(1)+'<button id="checkURL">Проверить ссылки</button><p role="status" id="urlStatus"></p></div>';
if(n===2)$('#urlcheck').innerHTML=urls;
lab.innerHTML='<h3>'+['Сверка десяти визитов','Отчёт по разметке','Настройки веб-потока','Проверка GA4 Lab'][n-1]+'</h3>'+
(n===1?'<p>Введите пять количеств и процент без знака %. Укажите визит в формате V и номер. Сверьте результат по диаграмме.</p><div id="graph"></div>':n===2?'<a href="#urlcheck">Проверить обе ссылки выше ↑</a>':n===3?'<p>Возьмите данные своего веб-потока из GA4 и сравните Measurement ID с идентификатором в коде тега.</p>':'<p>Для двух ссылок сохраните общие social и winter_post. Во второй замените telegram на vk. Укажите результаты до и после исправления.</p>')+
qs.map((q,i)=>n===2&&i<2?'':field(i)).join('')+
'<button id="check">Проверить поля</button><button class="primary" id="download">Скачать отчёт ↓</button><p role="status" id="feedback"></p>';
const inputs=qs.map((q,i)=>$('#q'+i)),values=()=>inputs.map(f=>f.value.trim());
function chart(){
 if(n!==1)return;
 $('#graph').replaceChildren();values().slice(0,5).forEach((v,i)=>{
 const r=document.createElement('div');r.style.width=10*Math.min(10,Math.max(0,+v||0))+'%';$('#graph').append(qs[i]+' · '+(v||'—'),r)})
}
inputs.forEach((f,i)=>{f.value=state['q'+i]||'';if(n===3&&i===0&&['Свой поток GA4','Тренажёр'].includes(f.value))f.value='';f.oninput=()=>{state['q'+i]=f.value;keep();chart();$('#feedback').textContent='';if(n===2)$('#urlStatus').textContent=''}});chart();
function urlError(arr,origin){
 for(let i=0;i<2;i++){
 const src=['telegram','vk'][i],problem=src+' — ';
 let u;try{u=new URL(arr[i])}catch{return problem+'проверьте полный адрес с https://'}
 if(u.origin!==origin||u.pathname!=='/'||u.hash||u.username||u.password)return problem+'оставьте домен '+origin+' и поставьте параметры после /?';
 for(const [k,v] of Object.entries({utm_source:src,utm_medium:'social',utm_campaign:'winter_post'})){
 const a=u.searchParams.getAll(k);if(a.length!==1)return problem+'параметр '+k+' должен встретиться один раз. Проверьте разделители и имя.';
 if(a[0]!==v)return problem+'проверьте значение '+k+' по справочнику.'
 }
 if([...u.searchParams].length!==3)return problem+'оставьте три поля из справочника.'
 }return ''
}
if(n===2)$('#checkURL').onclick=()=>$('#urlStatus').textContent=urlError(values(),'https://example.com')||'Обе ссылки размечены верно. Проверьте их на стенде.';
function validate(v){
 const missing=v.findIndex(a=>!a);if(missing!==-1)return 'Заполните поле «'+qs[missing]+'».';
 if(n===1){
 const j=[10,8,6,3,4,40].findIndex((a,i)=>+v[i].replace(',','.')!==a);
 if(j>=0)return 'Пересчитайте поле «'+qs[j]+'». '+(j<4?'Сложите единицы в соответствующем столбце CSV.':j===4?'Считайте номера R в последнем столбце.':'Разделите количество принятых записей на число визитов и умножьте на 100.');
 if(v[6].toUpperCase()!=='V3')return 'Найдите запись R без единицы в столбце generate_lead.'
 }
 if(n===2){const err=urlError(v,'https://example.com');if(err)return err}
 if(n===3){
 if(v[2]!=='Web')return 'Нужна платформа сайта. Откройте веб-поток GA4.';
 try{if(new URL(v[3]).protocol!=='https:')throw Error()}catch{return 'Проверьте адрес потока с протоколом https://.'}
 if(!/^G-[A-Z0-9]+$/.test(v[4])||v[4]!==v[5])return 'Сверьте G-ID в двух местах. Уберите пробелы, кавычки и числовой номер потока.';
 if(/^G-(WINTER202[56]|LOCALTEST1)$/.test(v[4]))return 'Скопируйте идентификатор своего потока из GA4.';
 }
 if(n===4){
 let origin;
 try{const u=new URL(v[2]);origin=u.origin;if(u.protocol!=='https:'||u.hostname==='example.com'||u.pathname!=='/'||u.search||u.hash)return 'Укажите корневой HTTPS-адрес опубликованного сайта.'}catch{return 'Проверьте Production URL.'}
 if(!v[1].startsWith('https://github.com/'))return 'Укажите ссылку на репозиторий сайта на GitHub.';
 const err=urlError(v.slice(3,5),origin);if(err)return err
 }
 if(v.at(-1).length<15)return 'Добавьте в вывод конкретное наблюдение и объяснение.';
 return ''
}
function report(save){
 const v=values(),error=validate(v),out=$('#feedback');if(error){out.textContent=error;return}
 out.textContent='Поля заполнены. Вывод и снимки сверьте по инструкции.';
 if(!save)return;
 const md='# Зимняя академия · 4 курс · День 01 · Пара 0'+n+'\n\n'+qs.map((q,i)=>'**'+q+'**  \n'+v[i]).join('\n\n')+'\n';
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([md],{type:'text/markdown;charset=utf-8'}));a.download='report-0'+n+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);out.textContent='Проверьте '+a.download+' в загрузках. Убедитесь, что все строки читаются.'
}
$('#check').onclick=()=>report(false);$('#download').onclick=()=>report(true)

