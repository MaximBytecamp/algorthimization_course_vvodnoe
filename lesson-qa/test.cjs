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
const frame=async (n,ht=580)=>{await wait(470);let b=await w.screenshot({clip:{x:0,y:0,width:1024,height:ht},type:'jpeg',quality:88});for(const s of b.toString('base64').match(/.{1,6000}/g)) console.log('FRAME_s'+n+' '+s+' END_FRAME')};
const edit=async(name,s,n,ht)=>{note(name,s);await wait(670);await file(name);await frame(n,ht)};
await frame(16,246);
await btn('pair-01').click();await file('winter-review-01');await frame(17,570);
await btn('pair-02').click({button:'right'});await frame(18,530);await press('Escape');
await btn('pair-02').click();await file('Смена');await frame(19,320);
await press('Control+e');await wait(300);await frame(21,300);await press('Control+e');await wait(260);
await w.locator('.cm-content').last().click();await press('Control+End');await press('Enter');await type('[[winter');await frame(20,382);await press('Escape');await press('Control+z');await wait(250);
await edit('Смена','Отчёт за утро — [[pair-01/winter-review-01]]',22,325);
const seven='> На Пихтовую, 10 отправляли вчера. Сегодня жду на Речной, 8.';
const answer=seven+'\n\nОтвет Б — 07 | Пихтовая, 10 | Готово\n\nМоё решение — 07 | Речная, 8 | Готово';
const complete=answer+'\n\nВчерашняя доставка завершена. Слово «сегодня» указывает на Речную.\n\nНовый адрес указан полностью. Уточнять улицу и дом не требуется.';
const rule='## Замена адреса\n\nЕсли автор назвал полный адрес для сегодняшней доставки, беру его. Вчерашний адрес остаётся в истории.\n\nГраница правила. Если автор только отменил старый адрес, ставлю «Уточнить».\n\nПример — [[Письмо 07]].';
await edit('Письмо 07',seven,24,325);
await edit('Письмо 07',answer,25,400);
await edit('Письмо 07',complete,26,510);
await edit('Правила','## Замена адреса\n\n',27,330);
await edit('Правила',rule,28,495);
await file('Письмо 07');await w.locator('.cm-content').last().click();await press('Control+End');await press('Enter');await press('Enter');await type('[[Правила#');await frame(29,600);await press('Escape');await press('Control+z');await wait(330);
await edit('Письмо 07',complete+'\n\n[[Правила#Замена адреса]]',30,570);
const home='Отчёт за утро — [[winter-review-01]]\n\n## Разбор заявок\n\n- [[Письмо 07]] — новый адрес';
await edit('Смена',home,31,420);
 await browser.close();
 }finally{app.kill()}
}
run().catch(e=>{console.error(e.message.slice(0,1300));process.exitCode=1});