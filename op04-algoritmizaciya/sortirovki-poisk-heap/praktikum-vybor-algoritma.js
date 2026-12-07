(() => {
  'use strict';

  const storageKey = 'op04.operations-center.v2';
  const letters = ['A', 'B', 'C', 'D'];
  const cases = [
    {
      id: 'payments', tab: 'Повторные оплаты', system: 'Платёжный шлюз · антидубль', title: 'Не списать деньги дважды',
      description: 'Шлюз получает ID платежей в произвольном порядке. Если ID уже встречался за смену, повтор нужно остановить до списания. Хранить сумму и число повторов не требуется.',
      volumeLabel: 'поток за смену', volume: '120 000 ID',
      question: 'Как проверять каждый новый ID, когда история постоянно растёт?', best: 2,
      options: [
        { name: 'Просматривать список', code: 'if payment_id in processed_list:\n    block()\nelse:\n    processed_list.append(payment_id)', answer: 'верно', time: 'до O(n) на ID', memory: 'O(n)', note: 'Результат верный. К концу смены каждая проверка может пройти почти всю историю.' },
        { name: 'Сравнивать с последним', code: 'if payment_id == last_id:\n    block()\nlast_id = payment_id', answer: 'ошибка', time: 'O(1)', memory: 'O(1)', note: 'Повтор может прийти не сразу. Между двумя одинаковыми ID пройдут другие платежи.' },
        { name: 'Хранить множество ID', code: 'if payment_id in processed:\n    block()\nelse:\n    processed.add(payment_id)', answer: 'верно', time: 'O(1) в среднем', memory: 'O(n)', note: 'Множество хранит факт появления ID. Проверка не просматривает всю историю.' },
        { name: 'Считать все повторы', code: 'if attempts.get(payment_id, 0):\n    block()\nattempts[payment_id] = (\n    attempts.get(payment_id, 0) + 1\n)', answer: 'избыточно', time: 'O(1) в среднем', memory: 'O(n) + счётчики', note: 'Словарь решит задачу. Число попыток хранится без применения в заданном условии.' }
      ],
      lesson: 'В условии нужен факт принадлежности. Поэтому set хранит ID без дополнительных значений.',
      visual: () => `<div class="stream-line">${['P-104','P-207','P-310','P-104','P-418','P-207'].map((value, i) => `<span class="stream-token ${i === 3 || i === 5 ? 'is-duplicate' : 'is-seen'}" style="--i:${i}">${value}</span>`).join('')}</div><div class="stage-ledger">реестр принятых → {P-104, P-207, P-310, P-418}</div>`
    },
    {
      id: 'support', tab: 'Очередь обращений', system: 'Служба поддержки · распределение', title: 'Отдать оператору самое раннее обращение',
      description: 'Новые обращения добавляются в конец. Свободный оператор забирает обращение, которое ждёт дольше остальных. Порядок выдачи совпадает с порядком прихода.',
      volumeLabel: 'час пик', volume: '8 000 заявок',
      question: 'Какая реализация сохраняет FIFO и не сдвигает весь список при выдаче заявки?', best: 1,
      options: [
        { name: 'Забирать с конца списка', code: 'ticket = tickets.pop()', answer: 'ошибка', time: 'O(1)', memory: 'O(n)', note: 'Получится LIFO: новая заявка уйдёт оператору раньше старой.' },
        { name: 'Использовать deque', code: 'tickets.append(new_ticket)\nticket = tickets.popleft()', answer: 'верно', time: 'O(1) с двух концов', memory: 'O(n)', note: 'Добавление справа и снятие слева прямо соответствуют очереди FIFO.' },
        { name: 'Удалять нулевой элемент', code: 'tickets.append(new_ticket)\nticket = tickets.pop(0)', answer: 'верно, но медленно', time: 'O(n) на выдачу', memory: 'O(n)', note: 'Порядок верный, но после pop(0) остальные ссылки списка сдвигаются.' },
        { name: 'Хранить номера в set', code: 'tickets.add(new_ticket)\nticket = tickets.pop()', answer: 'ошибка', time: 'O(1) в среднем', memory: 'O(n)', note: 'Множество не хранит очередь прихода. Выбранная заявка может быть любой.' }
      ],
      lesson: 'Условие задаёт порядок FIFO. deque хранит его явно: добавление справа, выдача слева.',
      visual: () => `<div class="queue-lane">${['T-81','T-82','T-83','T-84','T-85'].map((value, i) => `<span class="ticket ${i === 0 ? 'is-first' : ''}" style="--i:${i}">${value}</span>`).join('')}</div><div class="queue-agent">ОПЕРАТОР ← первым уходит T-81</div>`
    },
    {
      id: 'config', tab: 'Проверка конфига', system: 'Сервис развёртывания · валидация', title: 'Не запустить повреждённую конфигурацию',
      description: 'Перед развёртыванием сервис проверяет круглые, квадратные и фигурные скобки. Каждая закрывающая скобка должна завершать последнюю незакрытую конструкцию своего типа.',
      volumeLabel: 'размер файла', volume: 'до 2 МБ',
      question: 'Как проверить и количество, и правильный порядок вложенности за один проход?', best: 1,
      options: [
        { name: 'Сравнить количества', code: "text.count('(') == text.count(')')", answer: 'ошибка', time: 'O(n)', memory: 'O(1)', note: 'Одинаковое количество не доказывает порядок. Строка ")(" пройдёт такую проверку.' },
        { name: 'Снимать со стека', code: 'if char in opening:\n    stack.append(char)\nelif char in closing:\n    if not stack or pairs[char] != stack.pop():\n        return False\nreturn not stack', answer: 'верно', time: 'O(n)', memory: 'O(глубина)', note: 'Вершина стека хранит последнюю незакрытую конструкцию. С ней сравнивается текущая закрывающая скобка.' },
        { name: 'Удалять пары в цикле', code: "while '()' in text:\n    text = text.replace('()', '')", answer: 'неполно и медленно', time: 'до O(n²)', memory: 'новые строки', note: 'Нужно повторять обработку и отдельно учитывать три типа скобок. Строка создаётся заново.' },
        { name: 'Собрать разные символы', code: "brackets = set(ch for ch in text\n               if ch in '()[]{}')", answer: 'ошибка', time: 'O(n)', memory: 'O(1)', note: 'Множество теряет порядок и число повторений. Для вложенности эти данные обязательны.' }
      ],
      lesson: 'Вложенность закрывается в обратном порядке открытия. Это модель LIFO, поэтому стек отражает условие без дополнительных обходов.',
      visual: () => `<pre class="config-code">service {\n  routes: [ api(v2) ]\n}</pre><div class="bracket-tray" aria-label="Стек открывающих скобок"><span style="--i:0">{</span><span style="--i:1">[</span><span style="--i:2">(</span><span style="--i:3">)</span></div>`
    },
    {
      id: 'load', tab: 'Поток нагрузки', system: 'Мониторинг · планировщик работ', title: 'Найти первое более свободное окно',
      description: 'Для каждой минуты нужно определить, через сколько минут нагрузка впервые станет ниже текущей. История содержит десятки тысяч значений, ответ нужен для каждой позиции.',
      volumeLabel: 'один график', volume: '60 000 точек',
      question: 'Как не просматривать один и тот же хвост графика заново для каждой минуты?', best: 1,
      options: [
        { name: 'Искать справа для каждой точки', code: 'for i in range(n):\n    for j in range(i + 1, n):\n        if load[j] < load[i]:\n            wait[i] = j - i\n            break', answer: 'верно', time: 'O(n²)', memory: 'O(1)', note: 'На длинном участке без снижения внутренний цикл многократно проходит те же точки.' },
        { name: 'Держать монотонный стек', code: 'while stack and load[i] < load[stack[-1]]:\n    j = stack.pop()\n    wait[j] = i - j\nstack.append(i)', answer: 'верно', time: 'O(n)', memory: 'O(n)', note: 'Каждый индекс добавляется и снимается не более одного раза. Текущая точка закрывает все подходящие ожидания сверху стека.' },
        { name: 'Сравнивать только соседей', code: 'wait[i] = 1 if load[i + 1] < load[i] else 0', answer: 'ошибка', time: 'O(n)', memory: 'O(n)', note: 'Более низкая нагрузка может появиться через несколько минут. Сравнение соседей такие случаи пропускает.' },
        { name: 'Взять минимум хвоста', code: 'future = min(load[i + 1:])', answer: 'другой результат', time: 'O(n²)', memory: 'срезы списка', note: 'Минимум хвоста не сообщает позицию первого снижения и создаёт новый срез на каждом шаге.' }
      ],
      lesson: 'Нужен первый подходящий элемент справа для каждой позиции. Монотонный стек хранит только ещё не закрытые ожидания и обрабатывает индекс один раз.',
      visual: () => `<div class="load-chart">${[78,72,81,76,69,74,63,67].map((value, i) => `<span class="load-bar ${i === 1 || i === 4 || i === 6 ? 'is-answer' : ''}" style="--level:${value};--i:${i}" data-value="${value}"></span>`).join('')}</div><p class="stage-caption">зелёные столбцы впервые закрывают ожидание одной или нескольких предыдущих минут</p>`
    }
  ];

  const tabs = document.getElementById('case-tabs');
  const panel = document.getElementById('case-panel');
  const kicker = document.getElementById('case-kicker');
  const status = document.getElementById('case-status');
  const result = document.getElementById('shift-result');
  const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const blankState = () => ({ active: 0, choices: [null, null, null, null], checked: [false, false, false, false] });
  let state = blankState();
  let storageAvailable = true;
  let drag = null;

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Number.isInteger(saved.active) && saved.active >= 0 && saved.active < cases.length && Array.isArray(saved.choices) && Array.isArray(saved.checked)) {
      state.active = saved.active;
      state.choices = cases.map((item, index) => Number.isInteger(saved.choices[index]) && saved.choices[index] >= 0 && saved.choices[index] < item.options.length ? saved.choices[index] : null);
      state.checked = cases.map((item, index) => Boolean(saved.checked[index] && state.choices[index] !== null));
    }
  } catch { storageAvailable = false; }

  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { storageAvailable = false; }
  }

  function isCorrect(index) { return state.checked[index] && state.choices[index] === cases[index].best; }
  function correctCount() { return cases.filter((item, index) => isCorrect(index)).length; }

  function renderTabs() {
    tabs.innerHTML = cases.map((item, index) => {
      const stateLabel = isCorrect(index) ? 'принято' : state.checked[index] ? 'нужна доработка' : state.choices[index] !== null ? 'решение выбрано' : 'новая';
      return `<button type="button" class="case-tab ${isCorrect(index) ? 'is-correct' : ''}" data-case="${index}" aria-selected="${index === state.active}"><span class="case-tab__num">0${index + 1}</span><span class="case-tab__text"><strong>${esc(item.tab)}</strong><small>${stateLabel}</small></span><i class="case-tab__light" aria-hidden="true"></i></button>`;
    }).join('');
  }

  function feedbackHTML(item, index) {
    if (!state.checked[index] || state.choices[index] === null) return '';
    const chosen = item.options[state.choices[index]];
    const correct = state.choices[index] === item.best;
    return `<section class="case-feedback ${correct ? 'is-correct' : 'is-wrong'}" aria-live="polite"><h3 class="feedback-title">${correct ? 'Решение принято' : 'Заявка возвращена на доработку'}</h3><p><strong>${esc(chosen.name)}.</strong> ${esc(chosen.note)}</p><p>${correct ? esc(item.lesson) : 'Сверь требуемый порядок, объём данных и то, какую информацию хранит структура. Затем выбери другой вариант.'}</p><div class="feedback-metrics"><div><span>РЕЗУЛЬТАТ</span><strong>${esc(chosen.answer)}</strong></div><div><span>ВРЕМЯ</span><strong>${esc(chosen.time)}</strong></div><div><span>ПАМЯТЬ</span><strong>${esc(chosen.memory)}</strong></div></div></section>`;
  }

  function renderPanel() {
    const item = cases[state.active];
    const choice = state.choices[state.active];
    const chosen = choice === null ? null : item.options[choice];
    kicker.textContent = `ЗАЯВКА 0${state.active + 1} · ${item.id.toUpperCase()}`;
    status.textContent = isCorrect(state.active) ? 'решение принято' : state.checked[state.active] ? 'нужна доработка' : choice !== null ? 'готово к проверке' : 'ожидает решения';
    panel.innerHTML = `<header class="case-header"><div><p class="case-header__system">${esc(item.system)}</p><h2>${esc(item.title)}</h2><p>${esc(item.description)}</p></div><div class="case-volume"><span>${esc(item.volumeLabel)}</span><strong>${esc(item.volume)}</strong></div></header><div class="case-grid"><section class="data-console"><div class="console-head"><span>LIVE DATA</span><span>входной поток</span></div><div class="data-console__body"><p class="case-question">${esc(item.question)}</p><div class="data-stage">${item.visual()}</div><p class="stage-caption">Сначала определи требуемый порядок и данные, которые требуется сохранить.</p></div></section><section class="solution-rack"><div class="solution-rack__head"><h3>Варианты реализации</h3><p>нажми карточку или перетащи её в слот</p></div><div class="code-options">${item.options.map((option, optionIndex) => `<button type="button" class="code-option" data-option="${optionIndex}" aria-pressed="${optionIndex === choice}"><span class="code-option__letter">${letters[optionIndex]}</span><span><strong>${esc(option.name)}</strong><code>${esc(option.code)}</code></span></button>`).join('')}</div><div class="deploy-zone ${chosen ? 'has-choice' : ''}" data-dropzone tabindex="0"><strong>${chosen ? `Установлено: ${esc(chosen.name)}` : 'РАБОЧИЙ СЛОТ · пусто'}</strong><span>${chosen ? 'Выбор можно заменить до или после проверки' : 'перетащи сюда вариант A–D'}</span></div></section></div><div class="case-actions"><button type="button" class="btn btn--main" data-check ${choice === null ? 'disabled' : ''}>Запустить на данных</button><button type="button" class="btn" data-next>${state.active === cases.length - 1 ? 'К первой заявке' : 'Следующая заявка →'}</button></div>${feedbackHTML(item, state.active)}`;
  }

  function updateProgress() {
    const count = correctCount();
    document.getElementById('hero-progress').textContent = `${count} / 4`;
    document.querySelectorAll('.shift-lights i').forEach((light, index) => light.classList.toggle('is-on', index < count));
    result.hidden = count !== cases.length;
  }

  function render() {
    renderTabs();
    renderPanel();
    updateProgress();
  }

  function install(optionIndex, announce = true) {
    state.choices[state.active] = optionIndex;
    state.checked[state.active] = false;
    persist();
    render();
    if (announce) status.textContent = `установлено решение ${letters[optionIndex]}`;
  }

  tabs.addEventListener('click', event => {
    const button = event.target.closest('[data-case]');
    if (!button) return;
    state.active = Number(button.dataset.case);
    persist();
    render();
  });

  panel.addEventListener('click', event => {
    const option = event.target.closest('[data-option]');
    if (option) { install(Number(option.dataset.option)); return; }
    if (event.target.closest('[data-check]')) {
      if (state.choices[state.active] === null) return;
      state.checked[state.active] = true;
      persist();
      render();
      const stage = panel.querySelector('.data-stage');
      stage?.classList.add('is-running');
      setTimeout(() => stage?.classList.remove('is-running'), 1000);
      return;
    }
    if (event.target.closest('[data-next]')) {
      state.active = (state.active + 1) % cases.length;
      persist();
      render();
    }
  });

  panel.addEventListener('keydown', event => {
    if (event.target.matches('[data-dropzone]') && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      panel.querySelector('[data-option]')?.focus();
    }
  });

  panel.addEventListener('pointerdown', event => {
    const card = event.target.closest('[data-option]');
    if (!card || !event.isPrimary || event.button !== 0) return;
    drag = { pointerId: event.pointerId, option: Number(card.dataset.option), card, startX: event.clientX, startY: event.clientY, preview: null, target: null };
    card.setPointerCapture(event.pointerId);
  });

  document.addEventListener('pointermove', event => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (!drag.preview && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 8) return;
    if (!drag.preview) {
      drag.preview = document.createElement('div');
      drag.preview.className = 'drag-preview';
      drag.preview.textContent = `${letters[drag.option]} · ${cases[state.active].options[drag.option].name}`;
      document.body.appendChild(drag.preview);
    }
    drag.preview.style.left = `${Math.max(6, Math.min(event.clientX + 14, window.innerWidth - 285))}px`;
    drag.preview.style.top = `${Math.max(6, event.clientY + 16)}px`;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-dropzone]');
    if (drag.target !== target) {
      drag.target?.classList.remove('is-drop-target');
      drag.target = target;
      drag.target?.classList.add('is-drop-target');
    }
  });

  function endDrag(event, cancelled = false) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const current = drag;
    drag = null;
    current.target?.classList.remove('is-drop-target');
    current.preview?.remove();
    if (current.card.hasPointerCapture(event.pointerId)) current.card.releasePointerCapture(event.pointerId);
    if (!cancelled && current.preview && current.target) install(current.option);
  }

  document.addEventListener('pointerup', event => endDrag(event));
  document.addEventListener('pointercancel', event => endDrag(event, true));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && drag) endDrag({ pointerId: drag.pointerId }, true);
  });

  document.getElementById('reset').addEventListener('click', () => {
    state = blankState();
    persist();
    render();
    status.textContent = storageAvailable ? 'смена начата заново' : 'смена начата заново · сохранение недоступно';
  });

  render();
})();
