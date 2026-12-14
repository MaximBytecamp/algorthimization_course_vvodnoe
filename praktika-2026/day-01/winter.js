(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)],theatre=$('#theatre'),lecture=!!$('#chapters'),sections=$$('main>section'),frames=[];
let pos=0,mode='one',current=0;
$('#print').onclick=()=>window.print();
const movement=(id,focus=true)=>{
 const anchor=document.getElementById(id);
 if(lecture){
 const toc=id==='chapters';
 const found=sections.indexOf(anchor);
 if(found>=0)current=found;
 $('#chapters').hidden=!toc;
 $('#turn').hidden=toc;
 $('#turn').style.display=toc?'none':'flex';
 let active=sections.filter((s,i)=>!(s.hidden=toc||!(mode==='all'||mode==='group'&&s.dataset.part===sections[current].dataset.part||i===current)));
 if(!toc){
 const start=sections.indexOf(active[0]),end=sections.indexOf(active.at(-1)),[prev,next]=$$('#turn a');
 prev.href=start?'#'+sections[start-1].id:'#chapters';prev.textContent=start?'← Назад':'← Содержание';
 next.href=end===sections.length-1?'../02-obsidian/index.html':'#'+sections[end+1].id;next.textContent=end===sections.length-1?'К практике в Obsidian →':'Дальше →';
 }
 $$('[data-read]').forEach(b=>b.setAttribute('aria-pressed',mode===b.dataset.read))
 $$('.chapLinks a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+sections[current].id))
 }
 if(focus)(anchor||$('#top')).scrollIntoView({block:'start'})
}
function go(id){movement(id);if(window.parent!==window&&window.parent.__academy){window.parent.__anchor(id)}else if(location.hash!=='#'+id)location.hash=id}
window.__move=movement;
document.addEventListener('click',async e=>{
 const el=e.target.closest('button,a');if(!el)return;
 if(el.classList.contains('launchHere')){
 const target=el.closest('figure');theatre.showModal();show(frames.findIndex(f=>f.fig===target));return
 }
 if(el.classList.contains('shot')){
 e.preventDefault();const p=$('#photo');p.replaceChildren(...[...el.children].map(c=>c.cloneNode(true)));p.querySelector('img').loading='eager';$('#enlarge').showModal();$('#enlarge').scrollTop=0;$('#enlarge').scrollLeft=0;center(p,$('#enlarge'));return
 }
 if(el.classList.contains('copy')){
 const p=el.previousElementSibling;
 try{await navigator.clipboard.writeText(p.textContent);el.textContent='Скопировано'}catch{const r=document.createRange();r.selectNodeContents(p);getSelection().removeAllRanges();getSelection().addRange(r);el.textContent='Нажмите Ctrl+C'}
 setTimeout(()=>el.textContent='Копировать',2300);return
 }
 if(el.dataset.read){mode=el.dataset.read;movement('chapters',false);return}
 const href=el.getAttribute('href');if(href?.startsWith('#')){e.preventDefault();if(theatre.open)theatre.close();go(href.slice(1))}
})
$('#enlarge').onclick=()=>$('#enlarge').close()
if(!lecture){
 const observer=new IntersectionObserver(items=>items.forEach(e=>{if(e.isIntersecting)$$('nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+e.target.id))}),{rootMargin:'-10% 0px -65% 0px'});
 sections.forEach(s=>observer.observe(s))
}
const getPart=()=>location.hash.slice(1);
if(window.parent===window)window.addEventListener('hashchange',()=>movement(getPart()))
movement(getPart(),!!getPart());
if(lecture){
 for(const s of sections){
 const blocks=[...s.querySelector('.bodyText').children].filter(x=>x.tagName!=='FIGURE');
 let groups=[],group=[];
 for(const node of blocks){if(group.length&&group.map(e=>e.textContent).join('').length+node.textContent.length>430){groups.push(group);group=[]}group.push(node)}
 if(group.length)groups.push(group);
 groups.forEach((g,i)=>frames.push({node:s,title:s.querySelector('h2').textContent,tag:s.querySelector('.num22').textContent,part:(i+1)+' / '+groups.length,html:g.map(n=>n.outerHTML).join(''),caption:blocks.filter(b=>!g.includes(b)).map(b=>b.textContent).join(' ')}))
 const f=s.querySelector('figure');
 if(f)frames.push({node:s,title:s.querySelector('h2').textContent,tag:s.querySelector('.num22').textContent,part:'Пример',rect:f.querySelector('.mark')?.style.cssText,img:f.querySelector('img'),caption:f.querySelector('figcaption').textContent,html:'',check:''})
 }
}else{
 $$('.instructions').forEach((li,i)=>{
 const pics=[...li.querySelectorAll('figure.walk')];
 pics.forEach((f,j)=>frames.push({node:li,fig:f,title:li.querySelector('h3').textContent,tag:'Шаг '+(i+1)+'.'+(j+1)+' · '+li.querySelector('.time').textContent,part:'Действие '+(j+1)+' из '+pics.length,img:f.querySelector('img'),rect:f.querySelector('.mark').style.cssText,caption:f.querySelector('figcaption').innerHTML,html:f.querySelector('.do').outerHTML}))

 })
}
frames.forEach((f,j)=>$('#scene').add(new Option((lecture?(j+1)+'. ':f.tag.split(' · ')[0]+'　')+f.title,j)))
function center(container,viewport){
 const img=container.querySelector('img'),rect=container.querySelector('.mark,#spot')
 if(!rect||rect.hidden)return
 function align(){requestAnimationFrame(()=>{
 const v=viewport.getBoundingClientRect(),b=rect.getBoundingClientRect()
 viewport.scrollLeft+=b.left+b.width/2-v.left-v.width/2
 viewport.scrollTop+=b.top+b.height/2-v.top-v.height/2
 })}
 if(img.complete)align();else img.addEventListener('load',align,{once:true})
}
function show(j){
 pos=Math.max(0,Math.min(j,frames.length-1));const f=frames[pos];$('#scene').value=pos;$('#shift').textContent=f.tag;$('#frameTitle').textContent=f.title;$('#countStep').textContent=f.part;
 $('#counterSlide').textContent=(pos+1)+' / '+frames.length;$('#previousSlide').disabled=pos===0;$('#nextSlide').disabled=pos===frames.length-1;
 $('#sceneNotes').open=false;$('#stage').classList.remove('magnify');$('#grow').textContent='Крупнее';
 $('#reading').hidden=!!f.img;$('#projected').hidden=!f.img;$('#spot').hidden=!f.rect;
 if(!f.img){
 $('#reading').innerHTML=f.html;$('#detail').textContent=['Чтобы понять просьбу, достаточно текста. Чтобы заполнить адрес, нужен источник.','Разные формулировки могут означать одно и то же действие.','Классификатор выбирает метку. Языковая модель может ещё и составить ответ.','Обучение меняет параметры. При генерации модель использует уже полученные параметры.','Длина запроса измеряется в токенах.','Внимание помогает связать слова в контексте.','Вероятность продолжения и достоверность факта — разные вещи.','Видеть файл и получить его содержимое в запросе — разные возможности.','Поиск возвращает кандидатов. Принадлежность записи нужно подтвердить.','Порядок правил влияет на решение.','У корректного JSON может быть неверный смысл.','Агент выбирает следующий шаг по результату предыдущего.','Условия доступа задаёт среда.','Помимо числа ошибок важно знать их последствия.'][sections.indexOf(f.node)];$('#sceneNotes').hidden=!f.caption;$('#sceneCaption').textContent=f.caption;
 }else{
 $('#projected').src=f.img.src;$('#projected').alt=f.caption;$('#spot').style.cssText=f.rect||'';$('#detail').textContent=f.caption;
 $('#sceneNotes').hidden=true
 if(!lecture)$('#detail').innerHTML=f.html+'<div class="outcome">'+f.caption+'</div>'
 }
 $('#stage').scrollTop=0;$('#stage').scrollLeft=0;$('#explanation').scrollTop=0
}
function start(){theatre.showModal();show(0)}
$('#launch').onclick=start;$('#scene').onchange=e=>show(+e.target.value);
$('#grow').onclick=()=>{$('#grow').textContent=$('#stage').classList.toggle('magnify')?'Уместить':'Крупнее';center($('#stage'),$('#stage'))}
$('#previousSlide').onclick=()=>show(pos-1);$('#nextSlide').onclick=()=>show(pos+1);$('#quitSlide').onclick=()=>theatre.close();
theatre.addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();show(pos+(e.key==='ArrowRight'?1:-1))}})
if(location.search.includes('show=1')||window.__showNow)start()
})();
