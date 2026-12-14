const fs=require('node:fs'),path=require('node:path');
const { _electron: electron, chromium }=require('playwright-core');
const root=path.resolve('winter-practice-2026/work/day-01'),cfg=path.resolve('obsidian');
const put=(file,text)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,text)};
const note=(name,body,dir='pair-02')=>put(path.join(root,dir,name+'.md'),body);
for(let id=1; id<5;id++)fs.mkdirSync(path.join(root,'pair-0'+id),{recursive:true});
note('winter-review-01','# Зимняя почта · Пара 1\n\nОтчёт\n\n## Самостоятельная работа · 07–18\n\nМоя инструкция В\n\nВыбери действующий адрес получателя.\n\n### Вариант Б\n\n### Исходный ответ\n\n07 | Пихтовая, 10 | Готово\n\n### Вариант В\n\n### Исходный ответ\n\n07 | Речная, 8 | Готово','pair-01');
note('Смена','Отчёт за утро — [[winter-review-01]]');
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
 await shot(w,'test');
 await browser.close();
 }finally{app.kill()}
}
run().catch(e=>{console.error(e.message.slice(0,1300));process.exitCode=1});