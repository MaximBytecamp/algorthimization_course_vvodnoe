'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],n=+document.body.dataset.n,key='rpo2026.c3.d1.'+n;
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
 let choices=n===3&&i===0?['Свой поток GA4','Тренажёр']:n===3&&i===2?['Web','Android','iOS']:n===4&&i===0?['Подтверждено в Realtime','Проверка не завершена','Локальная проверка']:null;
 let input=choices?'<select><option value="">Выберите вариант</option>'+choices.map(s=>'<option>'+s+'</option>').join('')+'</select>':i===qs.length-1||n===4&&i>4?'<textarea rows="4"></textarea>':'<input autocomplete="off">';
 return '<label>'+qs[i]+input.replace(/^<(\w+)/,'<$1 id="q'+i+'"')+'</label>'
}
const urls='<div class="paperlab"><h3>Проверка разметки</h3>'+field(0)+field(1)+'<button id="checkURL">Проверить ссылки</button><p role="status" id="urlStatus"></p></div>';
if(n===2)$('#urlcheck').innerHTML=urls;
lab.innerHTML='<h3>'+['Сверка десяти визитов','Отчёт по разметке','Паспорт потока','Проверка GA4 Lab'][n-1]+'</h3>'+
(n===1?'<p>Введите пять количеств и процент без знака %. Укажите визит в формате V и номер. Сверьте результат по диаграмме.</p><div id="graph"></div>':n===2?'<a href="#urlcheck">Проверить обе ссылки выше ↑</a>':n===3?'<p>Для локальной работы выберите «Тренажёр». В последнюю строку с ID перенесите значение из stream.json. Для своего потока возьмите его из команды config.</p>':'<p>Для двух ссылок сохраните общие social и winter_post. Во второй замените telegram на vk. Укажите результаты до и после исправления.</p>')+
qs.map((q,i)=>n===2&&i<2?'':field(i)).join('')+
'<button id="check">Проверить поля</button><button class="primary" id="download">Скачать отчёт ↓</button><p role="status" id="feedback"></p>';
const inputs=qs.map((q,i)=>$('#q'+i)),values=()=>inputs.map(f=>f.value.trim());
function chart(){
 if(n!==1)return;
 $('#graph').replaceChildren();values().slice(0,5).forEach((v,i)=>{
 const r=document.createElement('div');r.style.width=10*Math.min(10,Math.max(0,+v||0))+'%';$('#graph').append(qs[i]+' · '+(v||'—'),r)})
}
inputs.forEach((f,i)=>{f.value=state['q'+i]||'';f.oninput=()=>{state['q'+i]=f.value;keep();chart();$('#feedback').textContent='';if(n===2)$('#urlStatus').textContent=''}});chart();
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
let log=[];
if(n===4){
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#stub').textContent);$('#copy').textContent='Скопировано'}catch{const sel=getSelection(),r=document.createRange();r.selectNodeContents($('#stub'));sel.removeAllRanges();sel.addRange(r);$('#copy').textContent='Нажмите Ctrl + C или ⌘ + C'}}
 $('#expected').oninput=()=>{$('#checkedFiles').textContent='Выберите файлы заново';$('#pages').value=''};
 $('#pages').onchange=async e=>{
 const files=[...e.target.files],id=$('#expected').value.trim(),out=$('#checkedFiles');e.target.value='';
 if(!/^G-[A-Z0-9]+$/.test(id))return out.textContent='Укажите идентификатор вида G-…';
 const rows=[];
 for(const name of ['index.html','about.html','contacts.html']){
 const file=files.find(f=>f.name===name);let msg='файл не выбран';
 if(file&&file.size>2000000)msg='выберите файл из проекта GA4 Lab';
 else if(file){
 const txt=(await file.text()).replace(/<!--[\s\S]*?-->/g,''),head=txt.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1]||'';
 const scripts=[...head.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
 const found=scripts.flatMap(s=>[...s[2].replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'').matchAll(/\bgtag\s*\(\s*['"]config['"]\s*,\s*['"]([^'"]+)['"]/g)]).map(m=>m[1]);
 const loads=scripts.filter(s=>s[1].includes('googletagmanager.com/gtag/js?id='));
 msg=!found.length?'нет config в head':found.length>1?'повтор config':found[0]!==id?'другой ID в config':id==='G-LOCALTEST1'?'локальный config найден':loads.length!==1||!loads[0][1].includes('gtag/js?id='+id)?'сверьте адрес загрузки gtag.js':'ID совпадает';
 }
 rows.push(name+' — '+msg)
 }
 log.push(rows.join('\n'));out.textContent=log.slice(-2).join('\n\n');log=log.slice(-2)
 }
}
function validate(v){
 const missing=v.findIndex(a=>!a);if(missing!==-1)return 'Заполните поле «'+qs[missing]+'».';
 if(n===1){
 const j=[10,8,6,3,4,40].findIndex((a,i)=>+v[i].replace(',','.')!==a);
 if(j>=0)return 'Пересчитайте поле «'+qs[j]+'». '+(j<4?'Сложите единицы в соответствующем столбце CSV.':j===4?'Считайте номера R в последнем столбце.':'Разделите количество принятых записей на число визитов и умножьте на 100.');
 if(v[6].toUpperCase()!=='V3')return 'Найдите запись R без единицы в столбце generate_lead.'
 }
 if(n===2){const err=urlError(v,'https://example.com');if(err)return err}
 if(n===3){
 if(v[2]!=='Web')return 'Нужна платформа сайта. Сверьте тип в stream.json.';
 if(!/^https:\/\/example\.com\/?$/.test(v[3]))return 'Проверьте временный адрес потока с протоколом https://.';
 if(!/^G-[A-Z0-9]+$/.test(v[4])||v[4]!==v[5])return 'Сверьте G-ID в двух местах. Уберите пробелы, кавычки и числовой номер потока.';
 if(v[0]==='Тренажёр'&&(v[4]!=='G-WINTER2026'||v[1]!=='Winter Post'))return 'Сверьте ресурс и id со stream.json.';
 if(v[0]!=='Тренажёр'&&v[4]==='G-WINTER2026')return 'Для данных из stream.json выберите тренажёр.'
 }
 if(n===4){
 let origin='https://example.com';
 if(v[0]!=='Локальная проверка'&&v[2].startsWith('https://')){
 try{const u=new URL(v[2]);origin=u.origin;if(u.pathname!=='/'||u.search||u.hash)return 'Укажите корневой адрес сайта.'}catch{return 'Проверьте Production URL.'}}
 if(v[0]==='Подтверждено в Realtime'&&(origin==='https://example.com'||!v[1].startsWith('https://github.com/')))return 'Для подтверждённой работы укажите адрес репозитория и рабочий Production URL.';
 const err=urlError(v.slice(3,5),origin);if(err)return err
 }
 if(v.at(-1).length<15)return 'Добавьте в вывод конкретное наблюдение и объяснение.';
 return ''
}
function report(save){
 const v=values(),error=validate(v),out=$('#feedback');if(error){out.textContent=error;return}
 out.textContent='Поля заполнены. Вывод и снимки сверьте по инструкции.';
 if(!save)return;
 const md='# Зимняя академия · 3 курс · День 01 · Пара 0'+n+'\n\n'+qs.map((q,i)=>'**'+q+'**  \n'+v[i]).join('\n\n')+(log.length?'\n\n## Проверка файлов\n\n'+log.join('\n\n'):'')+'\n';
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([md],{type:'text/markdown;charset=utf-8'}));a.download='report-0'+n+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);out.textContent='Проверьте '+a.download+' в загрузках. Убедитесь, что все строки читаются.'
}
$('#check').onclick=()=>report(false);$('#download').onclick=()=>report(true)

