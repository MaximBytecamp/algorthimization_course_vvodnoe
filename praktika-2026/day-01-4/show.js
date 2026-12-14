'use strict';
(()=>{
 const slides=[...document.querySelectorAll('main figure.walkthrough')];
 const dialog=document.createElement('dialog');
 dialog.id='slides';dialog.setAttribute('aria-label','Пошаговая презентация');
 dialog.innerHTML=`
 <div class="deckTop">
   <strong>Пара ${document.body.dataset.n}</strong>
   <select aria-label="Перейти к снимку"></select>
   <button id="enlarge" aria-pressed="false">Крупнее</button>
   <button id="full">На весь экран</button>
   <button id="quit" aria-label="Закрыть презентацию" title="Вернуться к текущему шагу (Esc)">×</button>
 </div>
 <div class="deckBody">
   <div class="stage"><div class="canvas"><img alt=""><i></i></div></div>
   <div class="narration">
    <div class="lessonLabel"></div>
    <h2></h2>
    <div class="kitIntro"><p class="prep">Распакуйте архив и откройте полученную папку.</p></div>
    <div class="say" aria-live="polite" aria-atomic="true"><div class="number"></div><p></p></div>
    <div class="meaning"></div>
    <details class="notes"><summary>Пояснения из лекции</summary><div></div></details>
   </div>
 </div>
 <div class="deckFoot"><button id="backSlide">← <span>Назад</span></button>
 <div class="counts"><strong></strong><span></span></div>
 <button id="forwardSlide">Дальше →</button></div>`;
 document.body.append(dialog);
 const get=s=>dialog.querySelector(s),stage=get('.stage'),canvas=get('.canvas'),img=get('img'),rect=get('i'),chooser=get('select');
 const kit=document.querySelector('#start a[download]').cloneNode(true);
 kit.className='packLink';get('.kitIntro').append(kit);
 if(document.body.dataset.n==='4')get('.prep').textContent='Распакуйте архив и откройте папку site.';
 let index=0,large=false,old=-1,fromLink=false;
 const words=el=>el?.textContent.trim().replace(/\s+/g,' ')||'';
 const steps=[],first=[],slideTitles=[];
 let lastSection=null,group;
 slides.forEach((f,i)=>{
   const section=f.closest('section'),title=words(f.querySelector('.frameHead strong'));
   if(section!==lastSection){
     group=document.createElement('optgroup');group.label=words(section.querySelector('h2'));chooser.append(group);lastSection=section;
   }
   first[i]=steps.length;
   slideTitles.push(title);
   group.append(new Option((i+1)+' · '+title,i));
   const markers=[...f.querySelectorAll('.mark')],actions=[...f.querySelectorAll('.instruction')];
   actions.forEach((a,j)=>steps.push({i,j,count:actions.length,text:words(a.querySelector('span')),mark:markers[j]}));
   f.querySelector('[data-play]').onclick=()=>open(i);
 });
 function place(){
   if(!dialog.open)return;
   const {i,mark}=steps[index],source=slides[i].querySelector('img');
   const w=source.naturalWidth||+source.getAttribute('width'),h=source.naturalHeight||+source.getAttribute('height');
   const W=stage.clientWidth,H=stage.clientHeight;
   const [x,y,a,b]=['left','top','width','height'].map(k=>parseFloat(mark.style[k])/100);
   const fit=Math.min((W-14)/w,(H-14)/h);
   const scale=large?Math.max(fit,Math.min(fit*3.1,(W-46)/(a*w),(H-46)/(b*h))):fit;
   const width=w*scale,height=h*scale;
   function shift(size,box,focus){
     return size<=box?(box-size)/2:Math.min(7,Math.max(box-size-7,box/2-focus*size));
   }
   const left=shift(width,W,x+a/2),top=shift(height,H,y+b/2);
   Object.assign(canvas.style,{width:width+'px',height:height+'px',left:left+'px',top:top+'px'});
   rect.style.cssText=mark.style.cssText;
   const space=[W-left-(x+a)*width,left+x*width,H-top-(y+b)*height,top+y*height];
   let side=mark.classList[1],sides=['r','l','b','t'];
   if(!(space[sides.indexOf(side)]>=52))side=sides[space.indexOf(Math.max(...space))];
   rect.className=space[sides.indexOf(side)]>=45?side:'';
   get('#enlarge').textContent=large?'Весь снимок':'Крупнее';
   get('#enlarge').setAttribute('aria-pressed',String(large));
 }
 function notesFor(f){
   const content=get('.notes div');content.replaceChildren();
   const section=f.closest('section');
   const before=[...section.querySelectorAll('figure,p,ol,pre,h3')];
   let k=before.indexOf(f)-1;
   while(k>=0&&before[k].tagName!=='FIGURE'){
     const el=before[k--];
     if(el.closest('.exercise,.drill,.paperlab,.turn,details,figure,.explain')||el.parentElement!==section)continue;
     const copy=el.cloneNode(true);
     copy.querySelectorAll('button').forEach(b=>b.remove());
     copy.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));copy.removeAttribute('id');
     copy.querySelectorAll('a').forEach(a=>{if(a.hash&&a.getAttribute('href').startsWith('#'))a.onclick=()=>close(false);else if(!a.hasAttribute('download')){a.target='_blank';a.rel='noopener'}});
     if(copy.tagName!=='OL'||copy.children.length)content.prepend(copy);
   }
   get('.notes').hidden=!content.children.length;get('.notes').open=false;
 }
 function draw(k){
   index=Math.max(0,Math.min(steps.length-1,k));
   const {i,j,count,text}=steps[index],f=slides[i];
   if(old!==i){
     old=i;chooser.value=String(i);
     img.src=f.querySelector('img').src;img.alt=slideTitles[i];
     get('h2').textContent=slideTitles[i];
     get('.lessonLabel').textContent=words(f.closest('section').querySelector('h2'));
     notesFor(f);
   }
   get('.kitIntro').hidden=index!==0;
   get('.number').textContent='Шаг '+(j+1)+' из '+count;
   get('.say p').textContent=text;
   const note=words(f.querySelector('.outcomeNote'));
   get('.meaning').textContent=j===count-1?note:'';
   get('.narration').scrollTop=0;
   get('.counts strong').textContent='Снимок '+(i+1)+' из '+slides.length;
   get('.counts span').textContent='Действие '+(index+1)+' из '+steps.length;
   get('#backSlide').disabled=index===0;
   get('#forwardSlide').textContent=index===steps.length-1?'К отчёту →':'Дальше →';
   place();
 }
 function open(i){
   if(dialog.open)return;
   old=-1;large=false;
   dialog.showModal();draw(first[i]);
   get('#forwardSlide').focus({preventScroll:true});
 }
 function close(returnToStep=true,end=false){
   if(!dialog.open)return;
   const target=end?'lab':slides[steps[index].i].id;
   if(document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});
   dialog.close();
   if(fromLink){const url=new URL(location.href);url.searchParams.delete('show');history.replaceState(null,'',url);fromLink=false}
   if(returnToStep){
     if(location.hash!=='#'+target)location.hash=target;
     else document.getElementById(target).scrollIntoView();
   }
 }
 function next(){if(index===steps.length-1)close(true,true);else draw(index+1)}
 get('#backSlide').onclick=()=>draw(index-1);get('#forwardSlide').onclick=next;
 chooser.onchange=()=>{draw(first[+chooser.value]);get('#forwardSlide').focus()};
 get('#quit').onclick=()=>close();
 dialog.oncancel=e=>{e.preventDefault();close()};
 get('#enlarge').onclick=stage.onclick=()=>{large=!large;place()};
 const full=get('#full');full.hidden=!document.fullscreenEnabled;
 full.onclick=async()=>{try{if(document.fullscreenElement===document.documentElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{full.hidden=true}};
 document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement===document.documentElement?'В окне':'На весь экран';place()});
 dialog.onkeydown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.target===chooser)return;
   if(['ArrowRight','PageDown','ArrowLeft','PageUp','Home','End'].includes(e.key)){
     e.preventDefault();
     if(e.key==='Home')draw(0);else if(e.key==='End')draw(steps.length-1);
     else if(['ArrowRight','PageDown'].includes(e.key))next();else draw(index-1);
   }
 };
 new ResizeObserver(place).observe(stage);
 document.querySelector('[data-play="1"]').onclick=()=>open(0);
 document.querySelector('[data-play="here"]').onclick=()=>{
   const visible=slides.filter(f=>f.offsetWidth);
   const target=visible.find(f=>f.getBoundingClientRect().bottom>90)||visible.at(-1);
   const section=document.querySelector('section.reading');
   const upcoming=section&&slides.find(f=>section.compareDocumentPosition(f)&Node.DOCUMENT_POSITION_FOLLOWING);
   open(Math.max(0,slides.indexOf(target||upcoming||slides[0])));
 };
 const requested=Number(new URLSearchParams(location.search).get('show'));
 if(requested>0&&first[requested-1]!==undefined){fromLink=true;open(requested-1)}
})();
