'use strict';
(()=>{
const el=id=>document.getElementById(id);
const make=(parent,tag,value,cls='')=>{
 const item=document.createElement(tag);
 item.textContent=value;item.className=cls;parent.append(item);return item;
};
const digits=(v,n=4)=>v.toFixed(n).replace('.',',').replace('-','−');
const num=n=>n.toLocaleString('ru-RU');
const glossary=el('glossary');
const terms=Array.from(glossary.querySelectorAll('article'));
const fold=s=>s.toLowerCase().replaceAll('ё','е').trim();
function filter(){
 const q=fold(el('termSearch').value);let hits=0;
 terms.forEach(t=>{
   const match=fold(t.querySelector('dt').textContent).includes(q);
   t.hidden=!match;if(match)hits++;
 });
 for(const group of glossary.querySelectorAll('.termGroup'))group.hidden=!group.querySelector('article:not([hidden])');
 el('matches').textContent=hits?'Найдено '+hits+' из '+terms.length:'Нет совпадений. Введите начало термина или сокращение.';
}
el('termSearch').oninput=filter;
el('termReset').onclick=()=>{el('termSearch').value='';filter();el('termSearch').focus()};
filter();
function anchor(){
 const hash=location.hash.slice(1);
 if(hash==='glossary'||hash.startsWith('term-')){
   glossary.hidden=false;
   if(hash!=='glossary'){el('termSearch').value='';filter()}
   el(hash)?.scrollIntoView();
 }
}


const vocab=[['Достав',41],['ьте',13],[' атлас',83],[' в',9],[' библиотеку',72],['.',5],[' ',7],['в',8],['атлас',82],['библиотеку',71],['7Б',93],['7',90],['Б',92]];
const vec={41:[0.2,-0.6,0.1],13:[0.3,0.7,-0.2],83:[0.4,-0.1,0.9],9:[0.1,0.2,0.1],72:[0.7,0.6,-0.2],5:[-0.1,0,0.7],7:[0.1,-0.5,0.8],8:[0.6,-0.7,0.1],82:[0.5,-0.1,0.8],71:[0.7,0.5,-0.1],93:[0.4,0.1,0.2],90:[0.3,0.2,0.1],92:[-0.3,0.1,0.5]};
function tokenize(){
 const body=el('tokenRows');body.replaceChildren();
 let rest=el('tokenLine').value,n=0,miss=0;
 while(rest){
   const found=vocab.find(([s])=>rest.startsWith(s));
   const [piece,id]=found||[String.fromCodePoint(rest.codePointAt(0)),null];
   const row=make(body,'tr','');
   make(row,'td',piece.replaceAll(' ','␣'));make(row,'td',id??'—');
   make(row,'td',id?'['+vec[id].map(v=>v.toFixed(1)).join(', ')+']':'вне словаря');
   if(id)n++;else miss++;
   rest=rest.slice(piece.length);
 }
 el('tokenCount').textContent='Распознано токенов — '+n+'. Символов вне словаря — '+miss+'.';
}
el('tokenLine').oninput=tokenize;
document.querySelectorAll('[data-phrase]').forEach(b=>b.onclick=()=>{el('tokenLine').value=b.dataset.phrase;tokenize()});
tokenize();
let pos=1;
const parts=['Везите','на','Снежную',','];
const table=el('maskGrid').querySelector('tbody');
parts.forEach((s,i)=>{
 const row=make(table,'tr',''),th=make(row,'th','');th.scope='row';
 const b=make(th,'button',s);b.setAttribute('aria-label','Позиция '+(i+1)+' · '+s);
 b.onclick=()=>{pos=i;mask()};
 parts.forEach(()=>make(row,'td',''));
});
function mask(){
 const causal=el('causal').checked;
 [...table.rows].forEach((row,i)=>{
  row.querySelector('button').setAttribute('aria-pressed',String(i===pos));
  row.classList.toggle('picked',i===pos);
  [...row.cells].slice(1).forEach((cell,j)=>{
   const blocked=causal&&j>i;
   cell.textContent=blocked?'×':digits(1/(causal?i+1:4),2);
   cell.className=blocked?'blocked':'';
  });
 });
 el('maskExplain').textContent=pos===3?'Последняя позиция видит весь префикс. Справа в этом примере уже ничего нет.':('Со строки «'+parts[pos]+'» предсказываем «'+parts[pos+1]+'». '+(causal?'Вес будущего ответа равен нулю.':'Утечка. В расчёт уже попал ответ с весом 0,25.'));
}
mask();el('causal').onchange=mask;
const a=Math.exp(-4/Math.sqrt(2)),h=[a/(1+a),1/(1+a)];
let W,losses;
function forward(){
 const z=W.map(r=>r[0]*h[0]+r[1]*h[1]),m=Math.max(...z),e=z.map(v=>Math.exp(v-m));
 return e.map(v=>v/(e[0]+e[1]));
}
function draw(){
 const p=forward(),loss=-Math.log(p[1]);losses.push(loss);
 el('rateVal').textContent=digits(+el('rate').value,1);
 const body=el('readout').querySelector('tbody');body.replaceChildren();
 W.forEach((r,i)=>{
   const tr=make(body,'tr','');make(tr,'th',i?'Снежная':'Лесная');
   r.forEach(x=>make(tr,'td',digits(x)));
 });
 el('lossText').textContent='Шаг '+(losses.length-1)+'. P(Снежная) = '+digits(p[1],6)+'. Потеря = '+digits(loss,6)+'. Выбрана '+(p[1]>p[0]?'Снежная, 9.':'Лесная, 2.');
 const plot=el('lossPlot');plot.replaceChildren();
 const dot=(tag,attrs,t='')=>{
   const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
   Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));e.textContent=t;plot.append(e);
 };
 for(let i=0;i<3;i++){dot('line',{x1:31,x2:296,y1:148-66*i,y2:148-66*i,stroke:'#cdbf9e'});dot('text',{x:10,y:153-66*i},i)}
 for(let i=0;i<=12;i+=2)dot('text',{x:31+22*i,y:168,'text-anchor':'middle'},i);
 dot('polyline',{points:losses.map((l,i)=>(31+i*22)+','+(148-l*66)).join(' '),fill:'none',stroke:'#206853','stroke-width':2.5});
 losses.forEach((l,i)=>dot('circle',{cx:31+i*22,cy:148-l*66,r:4,fill:'#983521'}));
 el('learn').disabled=losses.length>=13;
}
function reset(){W=[[-1,1],[1,-1]];losses=[];draw()}
el('learn').onclick=()=>{
 const p=forward(),eta=+el('rate').value;
 W=W.map((r,i)=>r.map((v,j)=>v-eta*(p[i]-i)*h[j]));draw();
};
el('rate').oninput=reset;el('learnReset').onclick=reset;reset();
let heads=8;
function memory(){
 const n=2**Number(el('lengthExp').value),b=+el('parallelN').value;
 el('parallelOut').textContent=b;el('contextT').textContent=num(n);
 const bytes=2*32*heads*128*2*n*b;
 el('memoryResult').textContent='KV-кэш — '+num(bytes/2**20)+' МиБ ('+num(bytes/2**30)+' ГиБ). В одной голове для одного префикса — '+num(n*(n+1)/2)+' доступных пар.';
}
const kv=[...document.querySelectorAll('[data-kv]')];
kv.forEach(b=>b.onclick=()=>{heads=+b.dataset.kv;kv.forEach(v=>v.setAttribute('aria-pressed',String(v===b)));memory()});
el('lengthExp').oninput=el('parallelN').oninput=memory;memory();
const scenarios=[
 [['Читает 4','',4],['','Читает 4',4],['Пишет 4 − 3 = 1','',1],['','Пишет 4 − 3 = 1',1]],
 [['4 ≥ 3. Списано 3','',1],['','1 < 3. Отказ',1]]
];
let strategy=0,raceStep=0;
function journal(){
 const body=el('events');body.replaceChildren();
 scenarios[strategy].slice(0,raceStep).forEach(ev=>{
   const row=make(body,'tr','');ev.forEach(value=>make(row,'td',value||'·'));
 });
 const done=raceStep===scenarios[strategy].length;
 el('raceNext').disabled=done;
 el('raceNote').textContent=done?(strategy?'Подтверждён один заказ. 1 + 3 = 4.':'Подтверждены оба заказа. 1 + 6 = 7 при начальном запасе 4.'):('Выполнено операций — '+raceStep+' из '+scenarios[strategy].length+'.');
}
toggle('race',i=>{strategy=i;raceStep=0;journal()});
el('raceNext').onclick=()=>{raceStep++;journal()};
el('raceReset').onclick=()=>{raceStep=0;journal()};
const python={"attention":"\"\"\"Два адреса. Python 3.10+, только стандартная библиотека.\"\"\"\nfrom math import exp, log, sqrt, isclose\n\nK = [[2., 0.], [0., 2.]]\nV = [[1., 0.], [0., 1.]]\nQ = [0., 2.]\nW = [[-1., 1.], [1., -1.]]\ntarget = 1  # 0 — Лесная, 1 — Снежная\neta = 1.0\n\ndef dot(a, b):\n    return sum(x * y for x, y in zip(a, b, strict=True))\n\ndef softmax(z):\n    top = max(z)\n    e = [exp(x - top) for x in z]\n    total = sum(e)\n    return [x / total for x in e]\n\ndef attention(q):\n    scores = [dot(q, k) / sqrt(len(q)) for k in K]\n    alpha = softmax(scores)\n    return [dot(alpha, column) for column in zip(*V)]\n\ndef forward(w, h):\n    z = [dot(row, h) for row in w]\n    p = softmax(z)\n    return p, -log(p[target])\n\ndef train(w, h, rate):\n    p, _ = forward(w, h)\n    return [[weight - rate * (p[i] - int(i == target)) * x\n             for weight, x in zip(row, h, strict=True)]\n            for i, row in enumerate(w)]\n\ndef run():\n    h = attention(Q)\n    w = [row[:] for row in W]\n    print(\"h =\", h)\n    for step in range(6):\n        p, loss = forward(w, h)\n        print(f\"{step}  P(Снежная)={p[1]:.6f}  loss={loss:.6f}\")\n        w = train(w, h, eta)\n\n    # Численная проверка производной в начальной точке.\n    eps = 1e-5\n    p, _ = forward(W, h)\n    def shifted(delta):\n        copy = [row[:] for row in W]\n        copy[1][1] += delta\n        return forward(copy, h)[1]\n\n    numeric = (shifted(eps) - shifted(-eps)) / (2 * eps)\n    analytic = (p[1] - int(target == 1)) * h[1]\n    print(f\"dL/dW[1][1] численно {numeric:.8f}, по формуле {analytic:.8f}\")\n    assert isclose(numeric, analytic, abs_tol=1e-7)\n    assert isclose(sum(p), 1.0)\n    assert train(W, h, 0) == W\n\nif __name__ == \"__main__\":\n    run()\n","reserve":"\"\"\"Проверка резервов. Запуск python reserve.py. База живёт в памяти.\"\"\"\nimport sqlite3\nimport unittest\n\ndef create_db():\n    db = sqlite3.connect(\":memory:\", isolation_level=None)\n    db.executescript(\"\"\"\n        CREATE TABLE stock (\n            sku TEXT PRIMARY KEY NOT NULL,\n            available INTEGER NOT NULL CHECK(available >= 0)\n        );\n        CREATE TABLE reservations (\n            request_id TEXT PRIMARY KEY NOT NULL,\n            sku TEXT NOT NULL,\n            qty INTEGER NOT NULL CHECK(qty > 0),\n            balance INTEGER NOT NULL\n        );\n        INSERT INTO stock VALUES ('LAMP', 4);\n    \"\"\")\n    return db\n\ndef reserve(db, request_id, sku, qty):\n    if type(qty) is not int or qty <= 0 or qty > 2**63 - 1:\n        raise ValueError(\"Некорректное количество\")\n    if not all(isinstance(s, str) and s.strip() for s in (sku, request_id)):\n        raise ValueError(\"Нужны артикул и ключ операции\")\n    db.execute(\"BEGIN IMMEDIATE\")\n    try:\n        old = db.execute(\n            \"SELECT sku, qty, balance FROM reservations WHERE request_id = ?\",\n            (request_id,)\n        ).fetchone()\n        if old is not None:\n            if old[:2] != (sku, qty):\n                raise ValueError(\"Ключ уже использован для другого запроса\")\n            result = old[2]\n        else:\n            changed = db.execute(\n                \"UPDATE stock SET available = available - ? \"\n                \"WHERE sku = ? AND available >= ?\", (qty, sku, qty)\n            )\n            if changed.rowcount != 1:\n                raise LookupError(\"Нет товара или не хватает остатка\")\n            result = db.execute(\n                \"SELECT available FROM stock WHERE sku = ?\", (sku,)\n            ).fetchone()[0]\n            db.execute(\"INSERT INTO reservations VALUES (?, ?, ?, ?)\",\n                       (request_id, sku, qty, result))\n        db.commit()\n        return result\n    except Exception:\n        db.rollback()\n        raise\n\nclass TestReserve(unittest.TestCase):\n    def setUp(self):\n        self.db = create_db()\n        self.addCleanup(self.db.close)\n\n    def stock(self):\n        return self.db.execute(\"SELECT available FROM stock\").fetchone()[0]\n\n    def test_repeat(self):\n        self.assertEqual(reserve(self.db, \"A\", \"LAMP\", 3), 1)\n        self.assertEqual(reserve(self.db, \"A\", \"LAMP\", 3), 1)\n        self.assertEqual(self.stock(), 1)\n\n    def test_shortage(self):\n        reserve(self.db, \"A\", \"LAMP\", 3)\n        with self.assertRaises(LookupError):\n            reserve(self.db, \"B\", \"LAMP\", 3)\n        self.assertEqual(self.stock(), 1)\n\n    def test_invalid_quantity(self):\n        for value in (True, 0, -1, \"3\", 1.2):\n            with self.assertRaises(ValueError):\n                reserve(self.db, \"A\", \"LAMP\", value)\n        self.assertEqual(self.stock(), 4)\n\n    def test_conflict(self):\n        reserve(self.db, \"A\", \"LAMP\", 1)\n        with self.assertRaises(ValueError):\n            reserve(self.db, \"A\", \"LAMP\", 2)\n        self.assertEqual(self.stock(), 3)\n\n    def test_rollback(self):\n        self.db.execute(\"\"\"\n            CREATE TRIGGER fail_log BEFORE INSERT ON reservations\n            BEGIN SELECT RAISE(ABORT, 'ошибка записи журнала'); END\n        \"\"\")\n        with self.assertRaises(sqlite3.IntegrityError):\n            reserve(self.db, \"A\", \"LAMP\", 1)\n        self.assertEqual(self.stock(), 4)\n\n    # Добавьте свой тест здесь. Имя метода должно начинаться с test_.\n\nif __name__ == \"__main__\":\n    unittest.main(verbosity=2)\n"};
document.querySelectorAll('[data-python]').forEach(b=>b.onclick=()=>download(b.dataset.python+'.py',python[b.dataset.python]));
const sections=[...document.querySelectorAll('main section')];
const sectionLinks=[...document.querySelectorAll('nav a:not(.return)')];
let reading=0,current=sections[0];
function showChapters(target){
 const sec=target?.closest('section');
 if(sec)current=sec;
 const directory=target?.closest('.directory20'),note=target?.closest('.reading20');
 document.querySelectorAll('.directory20,.reading20').forEach(node=>node.hidden=node!==directory&&node!==note);
 document.querySelectorAll('.directory20 .back20').forEach(a=>a.href='#'+current.id);
 document.querySelectorAll('.navChapter20').forEach(n=>n.classList.toggle('on20',n.dataset.part===current.dataset.part));
 document.querySelectorAll('section.noteView20').forEach(n=>n.classList.remove('noteView20'));
 if(note&&sec)sec.classList.add('noteView20');
 el('overview19').hidden=!!(directory||note);
 sections.forEach((s,i)=>{
   const active=s===current;
   s.hidden=!!directory||((note||reading===0)?!active:reading===1&&s.dataset.part!==current.dataset.part);
   sectionLinks[i].classList.toggle('here',active);
 });
 for(const a of document.querySelectorAll('.chapLinks a')){
   if(a.hash==='#'+current.id)a.setAttribute('aria-current','page');
   else a.removeAttribute('aria-current');
 }
 document.querySelectorAll('[data-read17]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.read17===reading)));
 track();
}
function jump16(){
 const id=location.hash.slice(1),target=el(id);
 if(!target){showChapters(sections[0]);return}
 showChapters(target);
 anchor();
 target.scrollIntoView({behavior:'instant'});
 track();
}
document.querySelectorAll('[data-read17]').forEach(b=>b.onclick=()=>{
 reading=+b.dataset.read17;history.replaceState(null,"","#"+current.id);showChapters(current);current.scrollIntoView({behavior:'instant'});
});
window.addEventListener('hashchange',jump16);
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const target=el(a.hash.slice(1));
 if(a.hash===location.hash){e.preventDefault();jump16()}
 else if(target)showChapters(target);
});
const steps=[
['План','Прочитать → подготовить → проверить','Зафиксируйте ограничение. Можно менять только draft.json. Тест должен отклонять заказ без улицы.',0],
['Чтение','read("letters.json")','№ 02. «Номер дома и улицу сообщу позже». Значение адреса пока неизвестно.',1],
['Черновик','write("draft.json",\n  {"id":"02","street":null,"status":"ready"})','Файл сохранён. Что произойдёт при запуске теста? Найдите два поля, которые противоречат друг другу.',2],
['Проверка','run("node check.mjs")\nexit 1 · #02 expected clarify, got ready','Код завершения 1. Если ещё раз запустить тест без изменений, причина ошибки останется. Нужна правка статуса.',3],
['Исправление','patch("draft.json")\n- "status": "ready"\n+ "status": "clarify"','Сравните изменения. Улица осталась пустой, в файле поменялся только статус. Остался один вызов.',4],
['Повторная проверка','run("node check.mjs")\nexit 0 · passed 1/1','Условие этого теста выполнено. Другие заказы тест не проверял. Пять вызовов из пяти, останавливаемся. Заказ курьеру не передан.',5]];
let pos16=0;
function session16(){
 const [name,payload,note,count]=steps[pos16];
 el('step16').textContent='Журнал · '+count+' из 5 вызовов';
 el('action16').textContent=name;el('payload16').textContent=payload;el('observe16').textContent=note;
 el('back16').disabled=pos16===0;el('next16').disabled=pos16===steps.length-1;
}
el('back16').onclick=()=>{pos16--;session16()};
el('next16').onclick=()=>{pos16++;session16()};
el('reset16').onclick=()=>{pos16=0;session16()};session16();
function estimate16(){
 const size=+el('size16').value,out=+el('length16').value,slots=+el('workers16').value;
 const workers=Array(slots).fill(0);
 let input=0;
 for(let j=0;j<1000;j+=size){
   const count=Math.min(size,1000-j),amount=120+80*count;
   input+=amount;workers[workers.indexOf(Math.min(...workers))]+=.3+amount/2000+out*count/50;
 }
 const money=input/1000+3*out, seconds=Math.max(...workers);
 el('group16').textContent=size;el('out16').textContent=out;el('streams16').textContent=slots;
 const table=el('stats16');table.replaceChildren();
 for(const data of [['Вход',num(200000),num(input)],['Выход',num(30000),num(out*1000)],['Время, с','1 000',digits(seconds,2)],['Цена, ₽','290',digits(money,2)]]){
   const row=make(table,'tr','');data.forEach((v,i)=>make(row,i?'td':'th',v));
 }
 const bars=el('bars16');bars.replaceChildren();
 for(const [name,v] of [['Время',seconds/1000],['Цена',money/290]]){
  const row=make(bars,'div',name+' · '+digits(v*100,1)+' %');
  const bar=make(row,'span','');bar.style.width=(100*v/Math.max(1,seconds/1000,money/290))+'%';
 }
 el('total16').textContent='Изменение к исходной смене — '+digits(seconds-1000,2)+' с, '+digits(money-290,2)+' ₽. Повтор полной группы затронет '+size+' писем.';
}
el('batch').addEventListener('input',()=>{el('size16').value=el('batch').value;estimate16()});
el('size16').oninput=()=>{el('batch').value=el('size16').value;el('batch').dispatchEvent(new Event('input'))};
el('workers16').oninput=el('length16').oninput=estimate16;el('size16').value=el('batch').value;estimate16();
const zoom=el('zoom16');
for(const a of document.querySelectorAll('.snap16 a')){
 a.onclick=e=>{
  if(!zoom.showModal||e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();const pic=a.querySelector('img');
  zoom.querySelector('img').src=a.href;zoom.querySelector('img').alt=pic.alt;
  zoom.querySelector('a').href=a.href;zoom.showModal();
 }
}
zoom.onclick=e=>{if(e.target===zoom)zoom.close()};

const softmax=(arr,t=1)=>{const ex=arr.map(v=>Math.exp((v-Math.max(...arr))/t)),sum=ex.reduce((a,b)=>a+b,0);return ex.map(v=>v/sum)};
// Объяснения используют те же значения и результаты, что и сами опыты.
function note17(id, controls, explain) {
 const base=el(id), note=document.createElement('p');
 note.className='explain17';note.id=id+'Why';note.setAttribute('role','status');
 base.after(note);
 function update(){note.textContent=explain()}
 controls.forEach(([event, selector])=>document.querySelectorAll(selector).forEach(item=>item.addEventListener(event,update)));
 update();
}
const pick17=attr=>+document.querySelector('[data-'+attr+'][aria-pressed=true]').dataset[attr];
note17('denoise',[['input','#denoise']],()=>{
 const t=+el('denoise').value;
 return t===0?'Сейчас каждый квадратик заполнен шумом. Попробуйте найти контур ели, затем сдвиньте ползунок до 5.':t<8?'Появилось слабое пятно. Пока трудно сказать, где заканчивается ветка и начинается фон. Доведите ползунок до 10.':t<16?'Сравните фон с центром. Силуэт уже читается, а у отдельных точек цвет ещё сильно отличается от соседних. Что останется на шаге 20?':t<20?'На снегу ещё заметна зернистость. Сравните с последним шагом.':'В учебной схеме доля шума упала до нуля. Верните ползунок к началу. Здесь готовая ель уже была задана в коде, настоящая сеть оценивает поправку на каждом шаге.';
});
note17('tokenCount',[['click','[data-phrase]'],['input','#tokenLine']],()=>{
 const s=el('tokenLine').value;
 return (new Map([['Доставьте атлас','Два слова заняли три позиции. Найдите пробел перед «атлас» в третьей строке, затем нажмите «атлас».'],['атлас','У слова без пробела номер 82. У «␣атлас» номер 83. Сравните и векторы в последней колонке.'],['7Б','Для дома 7Б есть целый фрагмент с номером 93. Как изменится таблица, если поставить пробел?'],['7 Б','Один пробел превратил одну позицию в три. В середине появился самостоятельный токен 7, это номер пробела.'],['','Введите «атлас», затем добавьте перед ним один пробел.']])).get(s)||'Посмотрите на границы фрагментов. Если символ не найден, это ограничение маленького учебного словаря. Сравните с одним из готовых примеров.';
});
note17('pieces',[['click','[data-unit]']],()=>['В строке четыре слова. Сколько фрагментов вы ожидаете увидеть вместе с точкой?','«Доставьте» заняло две позиции. Пробелы присоединились к следующим словам, а точка получила свою позицию. Какой у неё номер?','Последняя пятёрка обозначает точку. Сравните её позицию при переключении обратно на токены.'][pick17('unit')]);
note17('bars',[['click','#step,#restart,[data-mode]']],()=>mode?
 ['В письме ничего не поменялось. В новой инструкции разрешён пропуск, и самым вероятным продолжением стал прочерк.','Мы можем сохранить черновик. Для отправки ещё нужен ответ человека с адресом.'][step]:
 ['Улица в письме отсутствует. Обратите внимание, что среди вариантов уже есть два названия. Какое выберет программа?','В контексте уже есть Книжная. Теперь 84 % относятся к запятой после названия. Улица от этого не стала достовернее.','После запятой требуется номер дома. Значение 4 опережает остальные, хотя его доля ниже половины.','Готовая строка похожа на адрес. Выберите «Разрешить пропуски» и сравните самый первый шаг.'][step]);
note17('weighted',[['click','[data-focus]']],()=>['Почему результат так сильно сместился к Снежной? Вторая координата запроса равна двум и совпадает с ненулевой координатой её ключа.','Ключи обеих улиц остались прежними. Изменился запрос, поэтому для вопроса об отмене полезнее оказалась Лесная.','Оба скалярных произведения равны 2. После деления на одно и то же число оценки остались равными. Softmax даёт каждой улице половину веса.'][pick17('focus')]);
note17('chosen',[['click','[data-router]']],()=>['Запомните номера 1 и 4. Что останется общим, если перейти к следующему слову?','У «Новый» и «адрес» один общий эксперт, четвёртый. Второй участник изменился. Один эксперт может обрабатывать разные токены.','Для цифры в этой схеме выбрана другая пара. По одному примеру ещё нельзя заключить, что эксперты 2 и 6 всегда отвечают за числа.'][pick17('router')]);
note17('drawResult',[['input','#temp'],['click','#draw,#resetDraw']],()=>{
 const t=+el('temp').value,p=softmax([2,1,0],t);
 return (t<1?'Разница между оценками увеличилась. Лидер получает больше веса. ':t>1?'После деления на температуру оценки сблизились. Редкие варианты выпадают чаще. ':'При единичной температуре исходные оценки сохраняются. ')+'На 100 попыток ожидаем в среднем столько ответов «Уточнить» — '+digits(100*p[2],2)+'. '+(t<.3?'В одной серии легко получить ноль.':'Повторите серию. Меняется ли сама вероятность?');
});
note17('lossText',[['input','#rate'],['click','#learn,#learnReset']],()=>{
 const n=losses.length-1,eta=+el('rate').value;
 if(!eta)return 'При нулевом шаге поправка к весам равна нулю. Нажмите ещё раз и сравните числа. Для обучения верните шаг 1.';
 if(!n)return 'В начале обе улицы уже получили свои оценки. Посмотрите, какая выше. После первого обновления сравните и адрес, и потерю.';
 const change=digits(losses[n-1]-losses[n],5);
 return 'Потеря уменьшилась на '+change+'. '+(forward()[1]<=.5?'Снежная стала вероятнее, но пока не обошла Лесную. Для смены решения в этом примере нужно превысить 50 %.':losses[n-1]>=Math.log(2)?'Снежная впервые обошла Лесную. Пересекли границу решения для двух адресов. Что даст ещё один шаг?':'Адрес тот же. Изменились вероятности двух классов. Это результат для одного письма. Как сеть поведёт себя на другом, ещё предстоит проверить.');
});
note17('space',[['input','#historyN']],()=>{
 const free=6656-Number(el('historyN').value);
 return free<0?'История заняла часть места, отведённого для ответа. Попробуйте 6 600 токенов истории и проверьте остаток.':free<500?'Для ещё одного документа на 500 токенов места уже нет. Из истории придётся убрать минимум '+num(500-free)+' токенов, если сохранить резерв.':'Добавим найденную инструкцию на 500 токенов. После этого останется '+num(free-500)+'. А поместится ли она при истории в 6 600 токенов?';
});
note17('memoryResult',[['input','#lengthExp,#parallelN'],['click','[data-kv]']],()=>{
 const n=2**Number(el('lengthExp').value),b=+el('parallelN').value;
 return 'На один диалог уходит '+num(2*32*heads*128*2*n/2**20)+' МиБ. '+(b>1?'Мы храним '+b+' независимых копий. Число пар внутри одного диалога при этом не изменилось.':heads===8?'Перейдите от 8 к 1 голове KV. Проверьте, как изменилась память при той же длине текста.':'Длина текста прежняя при переключении голов. Меняется количество наборов ключей и значений на позицию.');
});
note17('raceNote',[['click','#raceNext,#raceReset,[data-race]']],()=>[
 ['Заказы А и Б требуют по три фонарика. Из четырёх выполнить можно только один. Кто успеет прочитать остаток?','А увидел четыре. Запись ещё не менялась. Сколько сейчас прочитает Б?','Оба заказа сохранили у себя число 4. Оба собираются записать единицу.','На складе уже один. Б всё ещё считает из прежних четырёх. Какой остаток он запишет?','Единица в последней строке выглядит правдоподобно. Сложите остаток с двумя обещанными резервами. В какой момент стоило повторно проверить количество?'],
 ['Теперь проверка и изменение выполняются одной командой. Посмотрите, что увидит Б после первого списания.','После заказа А доступен один фонарик. Условие «не меньше трёх» для Б уже ложно.','Второй запрос не изменил ни одной строки. Программа должна проверить число изменённых строк, прежде чем подтверждать заказ.']
][strategy][raceStep]);
note17('costRisk',[['input','#threshold']],()=>{
 const limit=+el('threshold').value;
 return limit>99?'Все письма ушли на проверку. Верните порог к 97. Какие две заявки теперь уйдут автоматически?':limit>96?'Опасная заявка с 96 баллами осталась у оператора. При пороге 97 он должен проверить восемь писем, а успевает пять.':limit>85?'Мы забрали у автоматики верные решения. Ошибка с баллом 96 всё ещё проходит. Проверьте границу между 96 и 97.':limit>68?'В списке всё ещё есть ошибочный адрес с баллом 96. Какой минимальный порог остановит именно его?':'Теперь проходят и ошибочные 68 баллов. Повысьте порог на один балл от 68 и посмотрите, как изменятся затраты.';
});
toggle('f17',i=>{
 const base=softmax([2,1,0]),k=[3,2,1,3][i],sum=base.slice(0,k).reduce((a,b)=>a+b,0);
 const table=el('probs17');table.replaceChildren();
 base.forEach((v,j)=>{const tr=make(table,'tr','');make(tr,'th',['Книжная','Лесная','Уточнить'][j]);make(tr,'td',digits(100*v,1)+' %');make(tr,'td',j<k?digits(100*v/sum,1)+' %':'исключён')});
 el('probNote17').textContent=['Оставили все три варианта. Сможет ли программа запросить уточнение при top-k = 2?','Суммарная вероятность первых двух вариантов около 91 %. Делим каждую на эту сумму. Теперь оба оставшихся варианта ведут к ошибке.','Первая улица одна набрала больше 65 %. Её достаточно для достижения порога. Результат станет одинаковым при каждом запуске.','Первые два варианта вместе набрали меньше 95 %. Чтобы достичь порога, пришлось вернуть и «Уточнить».'][i];
});

const project17=['dialog','bug','poster'], variants17=['A','B'];
toggle('case17',index=>project17.forEach((id,i)=>el('case-'+id).hidden=i!==index));
const value17=id=>el(id).value.trim();
function update17(id){
 const marks=[...document.querySelectorAll('[data-score17="'+id+'"]')];
 const dots=variants17.map((v,i)=>marks.filter((b,j)=>j%2===i&&b.checked).length);
 const [a,b]=dots;
 const names=variants17.map(v=>value17(id+v+'Name').toLowerCase());
 const same=names[0]&&names[0]===names[1];
 const ready=variants17.every(v=>value17(id+v+'Body'));
 let message=!ready?'Добавьте оба результата. Условия оцениваете вы.':!a&&!b?'Проверьте каждую строку. Если ни одно условие не выполнено, объясните, почему обе версии требуют правки.':a===b?(a===4?'Обе версии выполнили все условия. Где потребуется меньше ручного редактирования?':'Баллы равны. Сравните пропуски по строкам. Для запуска игры они одинаково важны?'):'По числу выполненных условий впереди '+(a>b?'A':'B')+'. Посмотрите, какое условие нарушено. Одно критическое упущение может перевесить весь счёт.';
 el(id+'Feedback').textContent='A — '+a+' из 4. B — '+b+' из 4. '+message+(same?' Подписи совпали. Здесь сравниваем два запуска.':'');
 variants17.forEach(v=>{
  const s=value17(id+v+'Body');
  el(id+v+'Count').textContent=!s||id==='poster'?'':id==='dialog'?'Слов по пробелам — '+s.split(/\s+/).length+'. Проверьте реплики и варианты отдельно.':'Строк с текстом — '+s.split('\n').filter(t=>t.trim()).length+'. Сверьте результат трёх вызовов.';
 });
}
project17.forEach(id=>{
 const marks=[...document.querySelectorAll('[data-score17="'+id+'"]')];
 marks.forEach((b,i)=>{
   b.checked=value17(id+'Scores')[i]==='1';
   b.onchange=()=>{el(id+'Scores').value=marks.map(o=>Number(o.checked)).join('');save();update17(id)};
 });
 el('case-'+id).addEventListener('input',()=>update17(id));
 document.querySelector('[data-copy17="'+id+'"]').onclick=async()=>{
  const text=el(id+'Prompt'),out=el(id+'Copied');
  try{await navigator.clipboard.writeText(text.textContent);out.textContent='Готово. Для обоих запусков используйте одну копию.'}
  catch{const selection=getSelection(),range=document.createRange();range.selectNodeContents(text);selection.removeAllRanges();selection.addRange(range);out.textContent='Текст выделен. Скопируйте его с помощью Ctrl + C или ⌘ + C.'}
 };
 update17(id);
});
const files17={};
function removeImg17(v){
 if(files17[v])URL.revokeObjectURL(files17[v]);delete files17[v];
 const img=el('poster'+v+'Img');img.hidden=true;img.removeAttribute('src');el('poster'+v+'Size').textContent='';
}
variants17.forEach(v=>{
 const inp=el('poster'+v+'File'),img=el('poster'+v+'Img'),out=el('poster'+v+'Size');
 inp.onchange=async()=>{
  const file=inp.files[0];removeImg17(v);if(!file)return;
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)){out.textContent='Выберите PNG, JPEG или WebP.';return}
  const url=files17[v]=URL.createObjectURL(file);img.src=url;
  try{await img.decode()}catch{if(files17[v]===url)out.textContent='Файл не открылся. Попробуйте другое изображение.';return}
  if(files17[v]!==url)return;
  img.hidden=false;
  out.textContent=file.name+' · '+img.naturalWidth+' × '+img.naturalHeight+(img.naturalWidth*9===img.naturalHeight*16?' · 16:9':' · пропорции отличаются от 16:9');
  const area=el('poster'+v+'Body');if(!area.value.trim())area.value=file.name+' — ';save();update17('poster');
 };
});
el('title17').onclick=()=>{
 const on=el('case-poster').classList.toggle('testTitle17');
 el('title17').setAttribute('aria-pressed',String(on));el('title17').textContent=on?'Убрать заголовок':'Примерить заголовок';
};
window.studioReport17=()=>{
 const lines=[];
 project17.forEach(id=>{
   const fields=variants17.map(v=>[value17(id+v+'Name'),value17(id+v+'Body')]);
   if(!fields.flat().some(Boolean)&&!value17(id+'Decision')&&!value17(id+'Scores').includes('1'))return;
   lines.push('## Сравнение · '+el('case-'+id).querySelector('h3').textContent,'### Общий запрос',el(id+'Prompt').textContent);
   fields.forEach(([name,body],i)=>lines.push('### '+variants17[i]+' · '+(name||'Модель не указана'),body||'Результат не добавлен'));
   for(const tr of el('case-'+id).querySelectorAll('tbody tr'))lines.push(tr.cells[0].textContent+' — '+[...tr.querySelectorAll('input')].map((b,i)=>variants17[i]+(b.checked?' ✓':' —')).join(', '));
   lines.push('### Решение',value17(id+'Decision')||'Пока без решения');
 });
 if(value17('again17'))lines.push('### Повторный запуск',value17('again17'));return lines;
};
el('download17').onclick=()=>{
 const result=window.studioReport17();if(result.length)download('winter-comparison.md',result.join('\n\n'));
 el('downloadHint17').textContent=result.length?'Сравнение сохранено в Markdown. Изображения приложите отдельно.':'Добавьте хотя бы один результат для сравнения.';
};
window.resetStudio17=()=>{
 document.querySelectorAll('[data-score17]').forEach(x=>x.checked=false);
 variants17.forEach(v=>{el('poster'+v+'File').value='';removeImg17(v)});
 project17.forEach(id=>{el(id+'Copied').textContent='';update17(id)});
 el('downloadHint17').textContent='';
};

jump16();
})();
