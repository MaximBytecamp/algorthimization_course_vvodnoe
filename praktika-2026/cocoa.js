function makeCocoa(content, finish) {
  const game = document.createElement('section');
  game.className = 'cocoa';
  game.innerHTML = `
    <style>
      .cocoa{text-align:center;margin:0 auto 20px}
      .cocoa svg{display:block;width:min(100%,330px);margin:auto}
      .cocoa button{touch-action:none;user-select:none;-webkit-touch-callout:none;min-width:190px}
      .cocoa button:active{transform:translateY(2px)}
      .cocoa output{display:block;margin:4px 0 12px;color:var(--gold)}
      .cocoa .steam{animation:cocoa-rise 2s ease-out infinite}
      .cocoa .spoon{transform-origin:151px 102px}
      .cocoa .spoon.stir{animation:cocoa-stir .42s ease-in-out}
      .cocoa .sweet{animation:cocoa-drop .52s ease-out}
      @keyframes cocoa-rise{from{opacity:0;transform:translateY(5px)}45%{opacity:.65}to{opacity:0;transform:translate(6px,-25px)}}
      @keyframes cocoa-stir{25%{transform:translateX(-22px) rotate(-18deg)}75%{transform:translateX(26px) rotate(22deg)}}
      @keyframes cocoa-drop{from{transform:translateY(-85px)}70%{transform:translateY(4px)}}
      @media(prefers-reduced-motion:reduce){.cocoa svg *{animation:none!important}}
    </style>
    <svg viewBox="0 0 340 234" aria-hidden="true">
      <defs>
        <linearGradient id="cup-glass">
          <stop stop-color="#f8ffff" stop-opacity=".5"/><stop offset=".13" stop-color="#eaffff" stop-opacity=".12"/>
          <stop offset=".7" stop-color="#a8e7ff" stop-opacity=".07"/><stop offset="1" stop-color="#f9feff" stop-opacity=".48"/>
        </linearGradient>
        <linearGradient id="cup-gold">
          <stop stop-color="#ab6931"/><stop offset=".35" stop-color="#fff5c3"/><stop offset="1" stop-color="#da9444"/>
        </linearGradient>
        <clipPath id="cup-mask"><path d="M66 79H234L223 190C220 214 80 214 77 190Z"/></clipPath>
        <path id="cup-branch" d="M0 0V-24M-7-17L0-10 7-17"/>
        <g id="cup-sugar"><rect x="-14" y="-11" width="28" height="22" rx="6" fill="#ffcfbb"/><rect x="-14" y="-13" width="28" height="19" rx="6" fill="#fff6e3"/></g>
      </defs>
      <ellipse cx="153" cy="205" rx="128" ry="20" fill="#020716" opacity=".44"/>
      <ellipse cx="153" cy="201" rx="111" ry="17" fill="#345865" stroke="url(#cup-gold)" stroke-width="2"/>
      <path d="M233 109C313 69 307 170 228 171" fill="none" stroke="url(#cup-gold)" stroke-width="15"/>
      <ellipse cx="150" cy="79" rx="84" ry="17" fill="#253544" stroke="#fff1d2" stroke-width="3"/>
      <g clip-path="url(#cup-mask)">
        <g class="drink" transform="translate(0 178)">
          <rect x="65" width="170" height="150" fill="#532313"/>
          <ellipse cx="150" rx="85" ry="16" fill="#864329"/>
          <ellipse cx="150" rx="66" ry="10" stroke="#ffe0ad" stroke-width="3" fill="none" opacity=".5"/>
        </g>
      </g>
      <path class="milk" d="M150 0V178" stroke="#fff2d6" stroke-width="12" stroke-linecap="round" display="none"/>
      <g class="vapour" fill="none" stroke="#ffedd1" stroke-width="4" stroke-linecap="round" display="none">
        <path class="steam" d="M128 79q-12-12 0-23t0-22"/>
        <path class="steam" style="animation-delay:-1s" d="M169 76q-12-12 0-23t0-22"/>
      </g>
      <path class="spoon" d="M151 102L112 17" stroke="url(#cup-gold)" stroke-width="11" stroke-linecap="round" display="none"/>
      <g class="sweet" display="none">
        <use href="#cup-sugar" transform="translate(115 96) rotate(-16)"/>
        <use href="#cup-sugar" transform="translate(150 90) rotate(15)"/>
        <use href="#cup-sugar" transform="translate(181 99) rotate(-6)"/>
      </g>
      <path d="M66 79C67 102 233 102 234 79L223 190C220 214 80 214 77 190Z" fill="url(#cup-glass)" stroke="#ffefd6" stroke-width="2"/>
      <path d="M81 105L86 162" stroke="white" opacity=".45" stroke-width="5" stroke-linecap="round"/>
      <g transform="translate(150 149)" fill="none" stroke="#fff4cc" stroke-width="3" stroke-linecap="round">
        ${Array.from({length:6},(_,i)=>'<use href="#cup-branch" transform="rotate('+60*i+')"/>').join('')}
      </g>
    </svg>
    <output>Молоко · 0 из 200 мл</output>
    <button class="primary" type="button">Влить молоко</button>`;
  content.append(game);
  const find = selector => game.querySelector(selector);
  const action = find('button'), status = find('output'), spoon = find('.spoon');
  let milk = 0, turns = 0, timer, pressed = false, served = false;
  function stop() {
    clearInterval(timer);
    find('.milk').style.display = 'none';
  }
  function pour(amount) {
    milk = Math.min(200, milk + amount);
    const level = 178 - milk * .38;
    find('.drink').setAttribute('transform', 'translate(0 '+level+')');
    find('.milk').setAttribute('d','M150 0V'+level);
    find('.drink rect').setAttribute('fill','#ffe6bc');
    find('.drink ellipse').setAttribute('fill','#fff2d6');
    status.textContent = 'Молоко · '+milk+' из 200 мл';
    if (milk === 200) {
      stop();
      find('.vapour').style.display = 'inline';
      spoon.style.display = 'inline';
      action.textContent = 'Помешать ложкой';
      status.textContent = 'Молоко · 200 мл. Осталось 3 оборота';
    }
  }
  function start() {
    stop();
    pressed = false;
    if (milk === 200) return;
    pressed = true;
    find('.milk').style.display = 'inline';
    pour(40);
    if (milk < 200) timer = setInterval(() => {
      if (!game.isConnected || game.closest('dialog:not([open])')) return stop();
      pour(10);
    }, 100);
  }
  action.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    action.setPointerCapture(e.pointerId);
    start();
  };
  action.onpointerup = action.onpointercancel = action.onlostpointercapture = action.onblur = stop;
  action.onkeydown = e => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (!e.repeat) start();
  };
  action.onkeyup = e => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    stop();
    action.click();
  };
  action.onclick = () => {
    if (pressed) { pressed = false; return; }
    if (milk < 200) return pour(40);
    if (turns < 3) {
      const shade = ['#daab7e','#ae6941','#753718'][turns++];
      find('.drink rect').setAttribute('fill',shade);
      find('.drink ellipse').setAttribute('fill',shade);
      spoon.classList.remove('stir');
      spoon.getBoundingClientRect();
      spoon.classList.add('stir');
      status.textContent = 'Обороты ложки · '+turns+' из 3';
      if (turns === 3) action.textContent = 'Добавить зефир';
    } else if (turns === 3) {
      turns++;
      spoon.style.display = 'none';
      find('.sweet').style.display = 'inline';
      status.textContent = 'Какао готово';
      action.textContent = 'Подать какао';
    } else if (!served) {
      served = true;
      finish();
    }
  };
}
