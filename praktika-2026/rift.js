'use strict';
// A single overlay owns the transition, including cancellation during loading.
function journalRift({container, frame, origin, leave, fallback}){
  const host=document.createElement('div');
  host.id='rift';
  host.innerHTML=`<canvas aria-hidden="true"></canvas>
    <div id="riftBook" aria-hidden="true">
      <div class="leaf"><span class="seal">3</span></div>
      <div class="leaf scroll"></div><div class="leaf scroll"></div><div class="leaf scroll"></div>
      <div class="hinge"><div class="leaf verso"><span class="seal">☾</span></div><div class="face"></div></div>
      <div class="seam"></div>
    </div>
    <div id="riftMsg" role="status">Гравити Фолз</div>
    <div id="riftControls"><button type="button" id="riftBack">← К ёлке</button><button type="button" id="riftSkip">Пропустить →</button></div>`;
  frame.style.opacity='0';frame.inert=true;
  container.append(host);
  const el=id=>host.querySelector('#'+id),back=el('riftBack'),skip=el('riftSkip');
  const book=el('riftBook'),lid=book.querySelector('.hinge'),leaves=book.querySelectorAll('.scroll'),seam=book.querySelector('.seam'),msg=el('riftMsg');
  const canvas=host.querySelector('canvas'),c=canvas.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const {sin,cos,PI,pow,min,max}=Math,tau=2*PI;
  const clamp=x=>min(1,max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const specks=Array.from({length:220},(_,i)=>[i*2.39996,Math.random(),.28+Math.random()*.95]);
  let w,h,r,R,animation,start,ready=false,closed=false,skipping=reduced,exitTime=0;
  let timeout,slow;
  function fit(){
    w=host.clientWidth;h=host.clientHeight;
    const px=min(devicePixelRatio,1.4,1550/max(1,w,h));
    canvas.width=w*px;canvas.height=h*px;c.setTransform(px,0,0,px,0,0);
    r=min(w,h)*.327;R=Math.hypot(w,h)*.56;
  }
  function stop(){
    closed=true;cancelAnimationFrame(animation);clearTimeout(timeout);clearTimeout(slow);
    window.removeEventListener('resize',fit);host.remove()
  }
  function finish(){
    if(closed)return;
    stop();frame.style.opacity='1';frame.inert=false;
    if(frame.isConnected)frame.focus({preventScroll:true})
  }
  function signal(){
    if(closed||ready)return;
    ready=true;clearTimeout(timeout);
    if(skipping)finish();
  }
  function bypass(){
    skipping=true;
    if(ready)finish();
    else{
      skip.hidden=true;msg.textContent='Открываем Хижину Чудес…';msg.style.opacity=1;
      book.hidden=true;canvas.hidden=true;host.style.background='#151427'
    }
  }
  function rings(t,u,a){
    c.globalCompositeOperation='lighter';
    const z=r*(.43+.58*smooth(t/1.1))+u*1.03;
    c.lineWidth=1.2;
    for(let i=0;i<8;i++){
      const radius=z*(1+.033*sin(t*3+i)+.021*i),spin=t*(i%2?.74:-.66);
      c.strokeStyle=i%3?'#7c62ff':'#ffb74b';c.globalAlpha=a*(i%3?.53:.84);
      c.beginPath();
      for(let j=0;j<=168;j++){
        let angle=tau*j/168,v=radius*(1+.034*sin(3*angle+spin+i)+.027*sin(7*angle-spin*3)+.011*cos(15*angle+t*3));
        c.lineTo(v*cos(angle),v*sin(angle))
      }
      c.stroke()
    }
    const marks='✧ Ⅲ ⚝ △ ☽ ✦ ⚷ ✶ ϟ ⟡ Ⅲ ✷ ☉ ✶ ☽ △ ϟ ⟡'.split(' ');
    c.font='bold '+max(13,min(52,z*.092))+'px Georgia, serif';c.textAlign='center';c.textBaseline='middle';
    c.save();c.rotate(t*.49);c.fillStyle='#ffcb6b';
    for(let i=0;i<marks.length;i++){
      c.rotate(tau/marks.length);c.globalAlpha=a*(.78+.22*sin(t*4+i));c.fillText(marks[i],0,-z*.875)
    }
    c.restore();c.lineWidth=1;
    for(let j=0;j<3;j++){
      c.beginPath();c.arc(0,0,z*[.77,.973,1.18][j],0,tau);
      c.strokeStyle=['#a39bfe','#ffe6a5','#aa77ff'][j];c.globalAlpha=.65*a;c.stroke()
    }
  }
  function draw(now){
    if(closed||!host.isConnected)return stop();
    if(skipping)return;
    if(!start)start=now;
    let t=(now-start)/1000;
    if(t>=1.88 && ready && !exitTime)exitTime=now;
    const exit=exitTime?clamp((now-exitTime)/1080):0;
    const fade=smooth(t/.73),fly=1-pow(1-clamp(t/.83),3),open=smooth((t-.72)/.66),fold=smooth((t-1.42)/.55);
    const bw=book.offsetWidth,x=(origin.x-w*.5)*(1-fly)-bw*(1-open)*(.1+.4*fly),y=(origin.y-h*.5)*(1-fly);
    book.style.transform='translate3d('+x+'px,calc(-50% + '+y+'px),0) rotateZ('+(-18*(1-fly)+5*sin(t*3)*(1-open))+'deg) rotateY('+(53*(1-fly)-7*open)+'deg) scale('+((.19+.81*fly)*(1+fold*1.75))+')';
    book.style.opacity=clamp(t*9)*(1-fold);
    lid.style.transform='translateZ(2px) rotateY('+(-168*open)+'deg)';
    leaves.forEach((v,j)=>v.style.transform='rotateY('+(-160*smooth((t-.91-.1*j)/.55))+'deg)');
    seam.style.opacity=open*(1-fold);
    msg.style.opacity=smooth((t-1.39)/.44)*(1-smooth(exit/.38));
    let radius=R*pow(exit,2.14);
    if(exitTime)frame.style.opacity=1;
    c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);
    const sky=c.createRadialGradient(0,0,0,0,0,R);
    sky.addColorStop(0,'#30124c');sky.addColorStop(.38,'#190e39');sky.addColorStop(1,'#040a1c');
    c.globalAlpha=fade;c.fillStyle=sky;c.fillRect(-w/2,-h/2,w,h);
    const halo=c.createRadialGradient(0,0,0,0,0,r*1.82+radius);
    halo.addColorStop(0,'#fff5b4');halo.addColorStop(.13,'#dc77f4');halo.addColorStop(.45,'#7235e999');halo.addColorStop(1,'#27045600');
    c.globalAlpha=fade*(.37+.49*open);c.fillStyle=halo;c.fillRect(-w/2,-h/2,w,h);
    rings(t,radius*.85,fade*(1-exit));
    for(let i=0;i<specks.length;i++){
      const [a,k,s]=specks[i],q=(k+t*.21*s+exit*.51)%1,d=(.025+q*q)*R;
      const theta=a+sin(2*k+t)*.34+t*.58+exit*.78,p=1-(.017+exit*.13)*s;
      c.globalAlpha=fade*(.34+.65*sin(q*PI));c.lineWidth=1+s*q;
      c.strokeStyle=i%5?i%2?'#e3dbff':'#68caff':'#ffc655';c.beginPath();
      c.moveTo(cos(theta)*d,sin(theta)*d);c.lineTo(cos(theta-.032)*d*p,sin(theta-.032)*d*p);c.stroke()
    }
    if(fold>0){
      const size=radius+r*(.65+.08*sin(t*4));
      const vortex=c.createRadialGradient(0,0,radius,0,0,size);
      vortex.addColorStop(0,'#fffedf');vortex.addColorStop(.11,'#ffd56d');vortex.addColorStop(.34,'#d94effa0');vortex.addColorStop(1,'#933afe00');
      c.globalAlpha=fold;c.fillStyle=vortex;c.fillRect(-w/2,-h/2,w,h)
    }
    if(exitTime){
      c.globalAlpha=1;c.globalCompositeOperation='destination-out';c.beginPath();
      for(let j=0;j<=192;j++){
        let angle=tau*j/192,v=radius*(1+.022*sin(angle*7+t*6)+.02*sin(angle*3-t*4));
        c.lineTo(cos(angle)*v,sin(angle)*v)
      }
      c.closePath();c.fillStyle='#000';c.fill()
    }
    c.restore();
    if(exit>=1)return finish();
    animation=requestAnimationFrame(draw)
  }
  back.onclick=leave;skip.onclick=bypass;
  fit();window.addEventListener('resize',fit);
  timeout=setTimeout(()=>{if(!closed&&!ready)fallback()},12000);
  slow=setTimeout(()=>{if(!closed&&!ready){msg.textContent='Открываем Хижину Чудес…';msg.style.opacity=1}},3700);
  if(skipping)bypass();else animation=requestAnimationFrame(draw);
  (skipping?back:skip).focus({preventScroll:true});
  return {signal,stop}
}
