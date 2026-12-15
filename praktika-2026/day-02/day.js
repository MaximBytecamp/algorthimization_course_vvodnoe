const sections=[...document.querySelectorAll('.lesson')],steps=[...document.querySelectorAll('.lesson li')],ctrl=document.querySelector('.controls'),box=document.querySelector('dialog'),form=document.querySelector('form');
let pos=0;
function present(i){
pos=Math.max(0,Math.min(i,steps.length-1));
const item=steps[pos],sec=item.closest('.lesson');
document.body.classList.add('deck');ctrl.hidden=false;
sections.forEach(s=>s.classList.toggle('active',s===sec));
steps.forEach(l=>l.classList.toggle('current',l===item));
ctrl.querySelector('span').textContent=(pos+1)+' / '+steps.length;
ctrl.firstElementChild.disabled=!pos;
ctrl.querySelector('.next').textContent=pos===steps.length-1?'К отчёту':'Далее →';
window.scrollTo(0,0);if(item.getBoundingClientRect().bottom>innerHeight-90)item.scrollIntoView({block:'center'});
}
function closeDeck(finish=false){ctrl.hidden=true;document.body.classList.remove('deck');history.replaceState(null,'',location.pathname+'#'+(finish?'report':steps[pos].closest('section').id));document.querySelector(location.hash).scrollIntoView()}
function next(){if(pos===steps.length-1)closeDeck(true);else present(pos+1)}
ctrl.firstElementChild.onclick=()=>present(pos-1);ctrl.querySelector('.next').onclick=next;ctrl.lastElementChild.onclick=()=>closeDeck();
document.querySelector('.launch').onclick=()=>present(0);
document.querySelectorAll('figure a').forEach(a=>a.onclick=e=>{e.preventDefault();box.querySelector('img').src=a.href;box.showModal()});
box.onclick=()=>box.close();
document.addEventListener('keydown',e=>{if(ctrl.hidden||box.open)return;if(e.key==='ArrowRight')next();if(e.key==='ArrowLeft')present(pos-1);if(e.key==='Escape')closeDeck()});
if(new URLSearchParams(location.search).has('show'))present(0);
const inputs=[...form.querySelectorAll('textarea')];
inputs.forEach((f,i)=>{const k=location.pathname+'#answer'+i;try{f.value=localStorage.getItem(k)||''}catch{}f.oninput=()=>{try{localStorage.setItem(k,f.value)}catch{}}});
form.onsubmit=e=>{e.preventDefault();for(const f of inputs){if(!f.value.trim()){f.focus();return}}
const md='# День 2 · '+document.title+'\n\n'+inputs.map(f=>'## '+f.labels[0].textContent+'\n\n'+f.value.trim()).join('\n\n');
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([md],{type:'text/markdown;charset=utf-8'}));a.download='report-0'+document.body.dataset.n+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};