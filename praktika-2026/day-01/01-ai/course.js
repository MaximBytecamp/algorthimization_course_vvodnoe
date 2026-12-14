'use strict';
(()=>{
 const get=id=>document.getElementById(id);
 const nodes=[
 ['Программа решает задачу','Мы задаём карту города, длины дорог и точку назначения. Поиск по графу может подобрать маршрут без обучения на прошлых поездках. У ИИ есть и другие методы. Откройте ML.'],
 ['Программа учится по примерам','Для прогноза времени в пути собираем завершённые поездки. В каждой известны расстояние, погода и минуты до вручения. По этим примерам программа учится предсказывать время новой поездки.'],
 ['Вычисления идут через несколько слоёв','Для чтения конверта подойдёт глубокая нейронная сеть. Один слой преобразует исходные числа в признаки, следующие комбинируют их. Например, из отдельных штрихов на фотографии можно распознать целую букву.'],
 ['Модель обрабатывает язык','Большая языковая модель (LLM) получает текст и оценивает возможные продолжения. Например, после «Вчера забирали на Маячной, 7. Сегодня туда не везите» уместен вопрос о новом адресе. Дальше проверим, почему иногда вместо вопроса получается выдуманная улица.']
 ];
 toggle('tree19',i=>{get('treeTitle19').textContent=nodes[i][0];get('treeText19').textContent=nodes[i][1]});
 const fn=`def send(number):
    if number in sent:
        return False
    sent.add(number)
    return True`;
 const file=`# delivery.py
sent = set()

`+fn+`

def submit(form):
    return send(form["number"].strip())`;
 const project=file+`

# terminal.py
from delivery import submit

submit({"number": "А-17"})
submit({"number": "а-17"})

# theme.py
snow = True
title = "Зимняя почта"`;
 const inputs=[project,file,fn];
 let scope=0,brief=0;
 const units=s=>(s.match(/[\p{L}_]+|\d+|[^\s]/gu)||[]).length;
 function measure(){
 const q='Для одного заказа при повторной отправке дважды вернулось True. По правилам регистр букв в номере не важен. Найди причину. '+(brief?'Верни только изменения кода.':'Объясни причину, предложи минимальную правку и проверку.')+'\n\n'+inputs[scope];
 const patch=' def send(number):\n+    number = number.casefold()\n     if number in sent:';
 const answer=brief?patch:(scope===0?'В двух вызовах буква А записана в разных регистрах.':'Проверьте гипотезу о разных регистрах букв. Значения из двух запусков не показаны.')+' Множество Python различает такие строки. Приведём обе к одной форме перед проверкой и записью.\n\n'+patch+'\n\n# В отдельном тесте с пустым множеством\nassert send("А-17") is True\nassert send("а-17") is False';
 get('snippet19').textContent=q;get('reply19').textContent=answer;
 get('measurement19').textContent='Вход — '+units(q)+' ед. Образец ответа — '+units(answer)+' ед. Всего — '+(units(q)+units(answer))+' ед.';
 get('observe19').textContent=['Видны оба вызова с разным регистром буквы. Настройки снега тоже попали в запрос, хотя не влияют на номер.','Настройки исчезли вместе с примерами двух вызовов. Осталось видно, что программа убирает пробелы, но не приводит буквы к одному регистру.','Из фрагмента уже нельзя понять, как создаётся sent и что поступило в двух вызовах. Если множество пересоздаётся каждый раз, замены регистра недостаточно.'][scope]+' '+(brief?'Короткий ответ удобно применить, но проверку придётся написать самому.':'В длинном образце есть способ проверить исправление.');
 get('effect19').textContent=scope===0?'Уберите из запроса только theme.py и повторите опыт. Оба значения номера сохранятся, а лишний код исчезнет.':'Верните две строки с вызовами и определение множества. Тогда разницу в регистре можно показать на входных данных.';
 get('copied19').textContent='';
 Array.from(get('load19').children).forEach((el,i)=>el.style.width=(100*units(i?answer:q)/300)+'%');
 }
 toggle('scope19',i=>{scope=i;measure()});toggle('length19',i=>{brief=i;measure()});
 get('copy19').onclick=async()=>{try{await navigator.clipboard.writeText(get('snippet19').textContent);get('copied19').textContent='Готово. Вставьте в новый чат.'}catch{getSelection().selectAllChildren(get('snippet19'));get('copied19').textContent='Скопируйте выделенный текст с помощью Ctrl + C или ⌘ + C.'}};
 function bill(){
 const fields=[get('in19'),get('out19')],a=fields[0].valueAsNumber,b=fields[1].valueAsNumber;
 get('sum19').textContent=fields.every(x=>x.value!==''&&x.validity.valid)?'При учебных тарифах ('+a+' × 1 + '+b+' × 3) / 1 000 = '+((a+3*b)/1000).toLocaleString('ru-RU',{maximumFractionDigits:3})+' ₽.':'Укажите два целых числа от 0 до 10 000 000.';
 }
 get('in19').oninput=get('out19').oninput=bill;bill();
})();
'use strict';
(()=>{
 const root=document.getElementById('walk19');
 const tabs=[...root.querySelectorAll('[data-walk19]')],steps=[...root.querySelectorAll('article')];
 const prev=document.getElementById('prevWalk19'),next=document.getElementById('nextWalk19');
 let step=0;
 function page19(i,scroll){
  step=Math.min(steps.length-1,Math.max(0,i));
  tabs.forEach((b,k)=>b.setAttribute('aria-pressed',String(step===k)));
  steps.forEach((s,k)=>s.hidden=step!==k);
  prev.disabled=step===0;next.disabled=step===steps.length-1;
  document.getElementById('stepWalk19').textContent=(step+1)+' / '+steps.length;
  if(scroll)root.querySelector('.walk19steps').scrollIntoView({block:'start',behavior:'instant'});
 }
 tabs.forEach((b,k)=>b.onclick=()=>page19(k,false));
 prev.onclick=()=>page19(step-1,true);next.onclick=()=>page19(step+1,true);
 page19(0,false);
 function valid(street,house,fixed){
   return Boolean(fixed?(street.trim()&&house.trim()):(street.trim()||house.trim()));
 }
 for(const trial of root.querySelectorAll('[data-form19]')){
  const fixed=trial.dataset.form19==='1',inputs=trial.querySelectorAll('input'),out=trial.querySelector('output');
  trial.querySelector('button').onclick=()=>{
   const street=inputs[0].value,house=inputs[1].value,ok=valid(street,house,fixed);
   out.textContent=(ok?'Адрес заполнен. ':'Уточните адрес. ')+(!street.trim()||!house.trim()?(ok?'Ошибка. Одно поле пустое, а проверка уже пройдена.':'Хотя бы одно поле пустое после удаления пробелов.'):'Обе строки содержат текст. Существование дома ещё не проверяли.');
  };
  inputs.forEach(input=>input.oninput=()=>out.textContent='Нажмите «Проверить» для новых значений.');
 }
 for(const body of root.querySelectorAll('[data-runs19]')){
  for(const [street,house,expected] of [['Снежная','9',true],['Снежная','',false],['','9',false],['','',false]]){
   const ok=valid(street,house,body.dataset.runs19==='1'),row=body.insertRow();
   for(const value of [street||'—',house||'—',ok?'Заполнен':'Уточнить',ok===expected?'Верно':'Ошибка'])row.insertCell().textContent=value;
   row.className=ok===expected?'passed19':'failed19';
  }
 }
 const verdicts=[...root.querySelectorAll('[data-verdict19]')];
 verdicts.forEach((btn,i)=>btn.onclick=()=>{
  verdicts.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  document.getElementById('verdictNote19').textContent=['Попробуйте написать «позже» вместо номера. Код пропустит эту строку. Справочник мы не открывали.','Да. В исправленном варианте оба поля содержат хотя бы один символ после удаления пробелов по краям.','В коде нет вызова системы доставки. Ищите номер операции, прежде чем обещать клиенту отправку.'][i];
 });
})();
