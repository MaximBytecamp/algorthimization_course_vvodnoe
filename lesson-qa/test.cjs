const fs=require('node:fs'),path=require('node:path');
const { _electron: electron, chromium }=require('playwright-core');
const root=path.resolve('winter-practice-2026/work/day-01'),cfg=path.resolve('obsidian');
const put=(file,text)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,text)};
const note=(name,body,dir='pair-02')=>put(path.join(root,dir,name+'.md'),body);
for(let id=1; id<5;id++)fs.mkdirSync(path.join(root,'pair-0'+id),{recursive:true});
note('winter-review-01','# Зимняя почта · Пара 1\n\nОтчёт\n\n## Самостоятельная работа · 07–18\n\nМоя инструкция В\n\nВыбери действующий адрес получателя.\n\n### Вариант Б\n\n### Исходный ответ\n\n07 | Пихтовая, 10 | Готово\n\n### Вариант В\n\n### Исходный ответ\n\n07 | Речная, 8 | Готово','pair-01');
note('Смена','');
put(cfg+'/obsidian.json',JSON.stringify({vaults:{'1234567890abcdef':{path:root,ts:Date.now(),open:true}}}));
async function shot(page,name){
 await page.waitForTimeout(380);let b=await page.screenshot({type:'jpeg',quality:84});
 for(const s of b.toString('base64').match(/.{1,6000}/g))console.log('FRAME_'+name+' '+s+' END_FRAME');
}
async function run(){
 const exec=require('child_process');
 const app=exec.spawn(path.resolve('obs/opt/Obsidian/obsidian'),['--no-sandbox','--user-data-dir='+cfg,'--lang=en-US','--remote-debugging-address=127.0.0.1','--remote-debugging-port=9333'],{stdio:'inherit',env:{...process.env,XDG_CONFIG_HOME:path.dirname(cfg) }});
 try{
 let browser;
 for(let a=0;a<15;a++){await new Promise(r=>setTimeout(r,500));try{browser=await chromium.connectOverCDP('http://127.0.0.1:9333');break}catch{}}
 if(!browser)throw Error('Missing window');
 await new Promise(r=>setTimeout(r,3300));
 let w=browser.contexts()[0].pages().at(-1);w.setDefaultTimeout(2600);
 console.log('WINDOW', (await w.locator('body').innerText()).slice(0,480));
 const press=k=>w.keyboard.press(k),type=s=>w.keyboard.insertText(s),wait=ms=>w.waitForTimeout(ms),btn=t=>w.getByText(t,{exact:true}).first();
const file=async name=>{await w.locator('.nav-file-title-content').filter({hasText:name}).first().click();await wait(250)};
const frame=async (n,ht=580)=>{if(![9,7,21,33,40,46,49,62].includes(n))return;await wait(470);let b=await w.screenshot({clip:{x:0,y:0,width:1024,height:ht},type:'jpeg',quality:88});for(const s of b.toString('base64').match(/.{1,6000}/g)) console.log('FRAME_s'+n+' '+s+' END_FRAME')};
const edit=async(name,s,n,ht)=>{note(name,s);await wait(670);await file(name);await frame(n,ht)};
await btn('pair-01').click();await frame(9,280);await file('winter-review-01');await frame(7,365);
await btn('pair-02').click();await edit('Смена','Отчёт за утро — [[winter-review-01]]',61,300);await press('Control+e');await wait(300);await frame(21,326);await press('Control+e');await wait(250);

const seven='> На Пихтовую, 10 отправляли вчера. Сегодня жду на Речной, 8.';
const answer=seven+'\n\nОтвет Б — 07 | Пихтовая, 10 | Готово\n\nМоё решение — 07 | Речная, 8 | Готово';
const complete=answer+'\n\nВчерашняя доставка завершена. Слово «сегодня» указывает на Речную.\n\nНовый адрес указан полностью. Уточнять улицу и дом не требуется.';
const rule='## Замена адреса\n\nЕсли автор назвал полный адрес для сегодняшней доставки, беру его. Вчерашний адрес остаётся в истории.\n\nГраница правила. Если автор только отменил старый адрес, ставлю «Уточнить».\n\nПример — [[Письмо 07]].';
const home='Отчёт за утро — [[winter-review-01]]\n\n## Разбор заявок\n\n- [[Письмо 07]] — новый адрес';
note('Письмо 07',complete+'\n\n[[Правила#Замена адреса]]');
const eight='> На Еловую, 7 больше не везите. Куда теперь, скажу завтра.\n\nОтвет Б — 08 | — | Уточнить';
const r8='## Отмена\n\nЕсли адрес отменён, а нового нет, ставлю прочерк и «Уточнить». Если есть подтверждённая замена, проверяю новый адрес.\n\nСлучай — [[Письмо 08]].';
const ten='> Две коробки на Озёрную, 4. Исправление — коробок будет пять.\n\nОтвет Б — 10 | Озёрная, 5 | Готово\n\nМоё решение — 10 | Озёрная, 4 | Готово\n\nКоличество меняется с двух до пяти. Номер дома остаётся прежним. Уточнять его не нужно.';
const r10='## Количество и адрес\n\nИзменение числа коробок не влияет на маршрут.\n\nДля сравнения — «Исправление, привезите в дом 5 на той же улице». В этом случае адрес меняется на Озёрную, 5.\n\nПример — [[Письмо 10]].';
const all3=home+'\n- [[Письмо 08]] — отмена\n- [[Письмо 10]] — количество коробок';
await edit('Письмо 08',eight,32,390);
await edit('Правила',rule+'\n\n'+r8,33,735);
await edit('Письмо 08',eight+'\n\nМоё решение — 08 | — | Уточнить\n\nЕловую клиент отменил. Какой адрес указать вместо прежнего?\n\n[[Правила#Отмена]]',34,475);
await edit('Письмо 10',ten,35,485);
await edit('Правила',r10,36,455);
note('Письмо 10',ten+'\n\n[[Правила#Количество и адрес]]');
await edit('Смена',all3,37,455);
const sample="Номер письма —\n\n## Источник\n\nДословная цитата —\n\n## Разбор\n\nОтвет Б —\n\nМоё решение —\n\nОбоснование —\n\nВопрос отправителю —\n\nСсылка на правило —\n\n## Повторная проверка\n\nЧто меняю в письме —\n\nОжидаемый результат —";
await edit('Шаблон письма',sample,38,773);
await edit('Письмо 12','',62,276);
await press('Control+p');await wait(300);await type('Templates: Insert template');await frame(40,430);await press('Escape');
const twelve='Номер письма — 12\n\n## Источник\n\n> Склад на Полевой, 2. Получатель ждёт посылку на Весенней, 9.\n\n## Разбор\n\nОтвет Б — 12 | Весенняя, 9 | Готово\n\nМоё решение — 12 | Весенняя, 9 | Готово\n\nПолевая — склад отправителя. Посылку ждут на Весенней. Уточнять адрес не нужно.';
await edit('Письмо 12',twelve,41,580);
const rev='## Повторная проверка\n\nПолучатель ждёт посылку на Весенней, 9. Склад на Полевой, 2.\n\nОжидаемый результат — 12 | Весенняя, 9 | Готово. Порядок предложений не меняет место доставки.';
await edit('Письмо 12',twelve+'\n\n'+rev,42,780);
const r12='## Склад и получатель\n\nОставляю адрес получателя. Если есть только адрес склада, запрашиваю уточнение.\n\nПроверка — [[Письмо 12]].';
await edit('Правила',r12,43,455);
note('Правила',[rule,r8,r10,r12].join('\n\n'));
note('Письмо 12',twelve+'\n\n[[Правила#Склад и получатель]]\n\n'+rev);
const first='## Исходная инструкция В\n\nВыбери действующий адрес получателя.';
const second=first+'\n\n## Наблюдение\n\n[[Письмо 12]] — склад и получатель\n\nОтвет В — 12 | Полевая, 2 | Готово\n\nОжидалось — 12 | Весенняя, 9 | Готово';
await edit('Журнал',first,44,380);
await edit('Журнал',second,45,470);
await edit('Журнал',second+'\n\n## Предложение\n\nВыбирай адрес получателя. Если назван только склад, ставь «Уточнить».\n\nОжидаю, что в 12 останется Весенняя, 9. Проверить оба порядка фраз и случай, где указан только склад.\n\nПовторить [[Письмо 07]]. Нельзя отбрасывать новый адрес, если в тексте нет слова «получатель».',46,700);
const fullHome=all3+'\n- [[Письмо 12]] — склад и получатель\n\n## Для следующей смены\n\n- [[Правила]]\n- [[Журнал]]';
await edit('Смена',fullHome,47,575);
await press('Control+p');await wait(300);await type('Graph view: Open graph view');await frame(48,420);await press('Enter');await w.mouse.move(62,23);await wait(3500);await frame(49,780);
await edit('Смена',fullHome+'\n\nДо правила — два перехода и для 08, и для 12. Агенту передам условие выбора адреса получателя. Если есть только склад, ставим «Уточнить».',50,690);
 await browser.close();
 }finally{app.kill()}
}
run().catch(e=>{console.error(e.message.slice(0,1300));process.exitCode=1});