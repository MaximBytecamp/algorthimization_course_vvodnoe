const sections=[...document.querySelectorAll('.lesson')],allSteps=[...document.querySelectorAll('.lesson .stage')],ctrl=document.querySelector('.controls'),box=document.querySelector('dialog'),form=document.querySelector('form');
const baseSteps=allSteps.filter(step=>!step.closest('#extension')),extraSteps=allSteps.filter(step=>step.closest('#extension'));
let steps=baseSteps,pos=0;
function launchDeck(item){
 steps=item?.closest('#extension')?extraSteps:baseSteps;
 allSteps.forEach(s=>s.classList.remove('current'));
 present(Math.max(0,steps.indexOf(item)));
}
function present(i){
pos=Math.max(0,Math.min(i,steps.length-1));
const item=steps[pos],sec=item.closest('.lesson');
document.body.classList.add('deck');ctrl.hidden=false;
sections.forEach(s=>s.classList.toggle('active',s===sec));
steps.forEach(l=>l.classList.toggle('current',l===item));
ctrl.querySelector('span').textContent=(pos+1)+' / '+steps.length;
ctrl.firstElementChild.disabled=!pos;
ctrl.querySelector('.next').textContent=pos===steps.length-1?'К отчёту':'Далее →';
window.scrollTo(0,0);
}
function closeDeck(finish=false){ctrl.hidden=true;document.body.classList.remove('deck');history.replaceState(null,'',location.pathname+'#'+(finish?'report':steps[pos].id));document.querySelector(location.hash).scrollIntoView()}
function next(){if(pos===steps.length-1)closeDeck(true);else present(pos+1)}
ctrl.firstElementChild.onclick=()=>present(pos-1);ctrl.querySelector('.next').onclick=next;ctrl.lastElementChild.onclick=()=>closeDeck();
document.querySelector('.launch').onclick=()=>launchDeck();document.querySelectorAll('.fromHere').forEach(b=>b.onclick=()=>launchDeck(b.closest('.stage')));
const switcher=document.querySelector('.markSwitch');
switcher.onclick=()=>{
 const hidden=document.body.classList.toggle('noMarks');
 switcher.textContent=hidden?'Показать выделения':'Скрыть выделения';
 switcher.setAttribute('aria-pressed',String(!hidden));
};
const photo=box.querySelector('.lightPhoto');
document.querySelectorAll('figure a').forEach(a=>a.onclick=e=>{
 e.preventDefault();
 const img=a.querySelector('img');
 photo.setAttribute('style',a.getAttribute('style')||'');
 photo.style.setProperty('--ratio',img.width/img.height||1.6);
 photo.style.setProperty('--full',img.getAttribute('width')+'px');
 photo.replaceChildren(...Array.from(a.children,node=>node.cloneNode(true)));
 photo.querySelector('img').loading='eager';
 box.querySelector('.mapKey').innerHTML=a.parentElement.querySelector('.mapKey')?.innerHTML||'';
 box.showModal();box.scrollTo(0,0);
});
box.querySelector('.exit').onclick=()=>box.close();
box.querySelector('.enlarge').onclick=()=>photo.click();
photo.onclick=e=>{
 const before=photo.getBoundingClientRect();
 const x=e.clientX?(e.clientX-before.x)/before.width:.5,y=e.clientY?(e.clientY-before.y)/before.height:.5;
 const zoom=box.classList.toggle('zoom');
 box.querySelector('.enlarge').textContent=zoom?'Вписать':'Увеличить';
 box.scrollTo(zoom?x*photo.clientWidth-box.clientWidth/2:0,zoom?y*photo.clientHeight-box.clientHeight/2:0)
};
box.onclose=()=>{box.classList.remove('zoom');box.querySelector('.enlarge').textContent='Увеличить'};
box.onclick=e=>{if(e.target===box)box.close()};
document.querySelectorAll('.sample').forEach(block=>{
 const pre=block.querySelector('pre'),a=block.querySelector('a'),btn=block.querySelector('button');
 a.href=URL.createObjectURL(new Blob([pre.textContent+'\n'],{type:'text/plain;charset=utf-8'}));
 btn.onclick=async()=>{try{await navigator.clipboard.writeText(pre.textContent);btn.textContent='Скопировано'}catch{const sel=getSelection();sel.removeAllRanges();sel.selectAllChildren(pre);btn.textContent='Нажмите Ctrl+C / Cmd+C'}};
});
const probe=document.querySelector('.tryEvent');
if(probe){
 let count=0;
 const log=probe.querySelector('pre'),result=probe.querySelector('p');
 probe.querySelector('.try').onclick=()=>{count++;result.hidden=false;log.textContent='Кликов: '+count+' · Событий: '+count+'\ncta_click   button_name = program   page_section = hero'};
 probe.querySelector('.reset').onclick=()=>{count=0;result.hidden=true;log.textContent='Кликов: 0 · Событий: 0'};
}
document.addEventListener('keydown',e=>{if(ctrl.hidden||box.open)return;if(e.key==='ArrowRight')next();if(e.key==='ArrowLeft')present(pos-1);if(e.key==='Escape')closeDeck()});
document.querySelectorAll('.snippet button').forEach(btn=>btn.onclick=async()=>{try{await navigator.clipboard.writeText(btn.nextElementSibling.textContent);btn.textContent='Скопировано'}catch{btn.textContent='Выделите текст ниже'}});
if(new URLSearchParams(location.search).has('show'))present(0);
const inputs=[...form.querySelectorAll('textarea')];
inputs.forEach((f,i)=>{const k=location.pathname+'#answer'+i;try{f.value=localStorage.getItem(k)||''}catch{}f.oninput=()=>{try{localStorage.setItem(k,f.value)}catch{}}});
form.onsubmit=e=>{e.preventDefault();for(const f of inputs){if(!f.value.trim()){f.focus();return}}
const md='# День 2 · '+document.title+'\n\n'+inputs.map(f=>'## '+f.labels[0].textContent+'\n\n'+f.value.trim()).join('\n\n');
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([md],{type:'text/markdown;charset=utf-8'}));a.download='report-0'+document.body.dataset.n+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};
// Supplementary examples stay with their section and load only when opened.
document.querySelectorAll('.labReel').forEach(reel=>{
 const select=reel.querySelector('select'),[prev,next]=reel.querySelectorAll('button'),pic=reel.querySelector('.photo'),img=pic.querySelector('img');
 const change=i=>{
  select.selectedIndex=Math.min(select.length-1,Math.max(0,i));
  const opt=select.selectedOptions[0],root='../../op03-informacionnye-tehnologii/lessons/';
  prev.disabled=select.selectedIndex===0;next.disabled=select.selectedIndex===select.length-1;
  img.alt=opt.textContent;reel.querySelector('figcaption').textContent=opt.textContent;
  img.onload=()=>{img.width=img.naturalWidth;img.height=img.naturalHeight;pic.style.setProperty('--ratio',img.width/img.height)};
  pic.href=root+opt.value;img.src=pic.href;
  reel.querySelector('.labSource').href=root+opt.value.split('/')[0]+'/index.html#'+opt.dataset.id;
 };
 reel.ontoggle=()=>{if(reel.open&&!img.hasAttribute('src'))change(0)};
 prev.onclick=()=>change(select.selectedIndex-1);next.onclick=()=>change(select.selectedIndex+1);select.onchange=()=>change(select.selectedIndex);
 reel.onkeydown=e=>{if(e.key.startsWith('Arrow'))e.stopPropagation()}
});
