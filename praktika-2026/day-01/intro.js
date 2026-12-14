const $=s=>document.querySelector(s);
const dialog=$('dialog');
const cards=[...document.querySelectorAll('.card')];
let index=0;
function openPair(n){
  index=n;
  $('#number').textContent=n?n+'-я пара  ·  90 минут':'Зимняя почта  ·  День 1';
  $('#topic').textContent=n?cards[n-1].querySelector('strong').textContent:'С первым днём практики!';
  $('#cover').className='art '+(n?'a'+n:'welcome');
  $('#message').replaceChildren($(n?'#p'+n:'#welcome').content.cloneNode(true));
  $('#back').textContent=n>1?'← '+(n-1)+'-я пара':'К программе';
  $('#next').textContent=n===4?'Итог дня ↓':'К '+(n+1)+'-й паре →';
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('#exit').focus({preventScroll:true});
}
for(const button of document.querySelectorAll('[data-open]')){
  button.setAttribute('aria-haspopup','dialog');
  button.onclick=()=>openPair(Number(button.dataset.open));
}
$('#exit').onclick=()=>dialog.close();
$('#next').onclick=()=>{
  if(index<4)return openPair(index+1);
  dialog.close();
  $('#result').scrollIntoView();
};
$('#back').onclick=()=>{
  if(index>1)return openPair(index-1);
  dialog.close();
  $('#program').scrollIntoView();
};
dialog.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'&&index<4)openPair(index+1);
  if(e.key==='ArrowLeft'&&index>1)openPair(index-1);
});
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
const snow=$('.snow'),weather=$('#weather');
function setWeather(on){
  snow.replaceChildren();
  weather.setAttribute('aria-pressed',String(on));
  weather.title=on?'Остановить снегопад':'Включить снегопад';
  if(!on)return;
  for(let i=0;i<Math.min(78,Math.round(innerWidth/16));i++){
    const dot=document.createElement('i');
    dot.style.cssText='left:'+Math.random()*100+'%;--s:'+(1+Math.random()*2.9)+'px;--o:'+(Math.random()*.55+.22)+';--d:-'+Math.random()*20+'s;--t:'+(10+Math.random()*16)+'s';
    snow.append(dot);
  }
}
setWeather(!matchMedia('(prefers-reduced-motion: reduce)').matches);
weather.onclick=()=>setWeather(!snow.childElementCount);

