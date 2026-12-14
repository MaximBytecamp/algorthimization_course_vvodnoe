const fs=require('node:fs'),path=require('node:path');
const { _electron: electron, chromium }=require('playwright-core');
const root=path.resolve('winter-practice-2026/work/day-01'),cfg=path.resolve('profile');
const put=(file,text)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,text)};
const note=(name,body,dir='pair-02')=>put(path.join(root,dir,name+'.md'),body);
for(let id=1; id<5;id++)fs.mkdirSync(path.join(root,'pair-0'+id),{recursive:true});
note('winter-review-01','# Зимняя почта · Пара 1\n\nОтчёт\n\n## Самостоятельная работа · 07–18\n\nМоя инструкция В\n\nВыбери действующий адрес получателя.\n\n### Вариант Б\n\n### Исходный ответ\n\n07 | Пихтовая, 10 | Готово\n\n### Вариант В\n\n### Исходный ответ\n\n07 | Речная, 8 | Готово','pair-01');
note('Смена','Отчёт за утро — [[winter-review-01]]');
put(cfg+'/obsidian.json',JSON.stringify({vaults:{'1234567890abcdef':{path:root,ts:Date.now(),open:true}}}));
async function shot(page,name){
 await page.waitForTimeout(380);let b=await page.screenshot({type:'jpeg',quality:84});
 console.log('FRAME_'+name+' '+b.toString('base64')+' END_FRAME');
}
async function run(){
 const app=await electron.launch({executablePath:path.resolve('obs/opt/Obsidian/obsidian'),args:['--user-data-dir='+cfg,'--lang=en-US'],timeout:18000});
 try{
 const w=await app.firstWindow({timeout:15000});
 await w.waitForTimeout(3600);
 for(const p of app.windows()){
  console.log((await p.locator('body').innerText()).slice(0,480));
  await shot(p,'test');
 }
 }finally{await app.close()}
}
run().catch(e=>{console.error(e.message.slice(0,1800));process.exitCode=1});