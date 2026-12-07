(() => {
  'use strict';
  const storageKey = 'op04.algorithm-choice.v1';
  const names = { linear: 'Линейный поиск', binary: 'Бинарный поиск', set: 'Множество · set', presence: 'Таблица присутствия' };
  const shortNames = { linear: 'Линейный', binary: 'Бинарный', set: 'set', presence: 'Таблица' };
  const keys = Object.keys(names);
  const stands = document.getElementById('profile-stands');
  const selectionStatus = document.getElementById('selection-status');
  const runStatus = document.getElementById('run-status');
  const changeButton = document.getElementById('change-request');
  const cards = [...document.querySelectorAll('[data-algorithm]')];
  const blankState = () => ({ changed: false, choices: [null, null, null, null], checked: [false, false, false, false] });
  let state = blankState();
  let storageAvailable = true;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && typeof saved.changed === 'boolean' && Array.isArray(saved.choices) && saved.choices.length === 4) {
      state.changed = saved.changed;
      state.choices = saved.choices.map(value => keys.includes(value) ? value : null);
      state.checked = state.choices.map((value, i) => Boolean(value && Array.isArray(saved.checked) && saved.checked[i] === true));
    }
  } catch { storageAvailable = false; }
  let selected = null;
  let drag = null;
  const number = value => value.toLocaleString('ru-RU');
  const profiles = () => [
    state.changed
      ? { title: 'Запросов стало больше', n: 10000, q: 20000, u: 10000, range: 1000000000, memory: 30000, sorted: false, context: 'Изменение требований: разовая проверка стала пакетной. Теперь 10 000 ID и 20 000 запросов к одному набору.' }
      : { title: 'Небольшой разовый список', n: 24, q: 1, u: 24, range: 1000000000, memory: 30000, sorted: false, context: 'Проверить один ID перед разовой отправкой. Набор не отсортирован; повторных запросов не будет.' },
    { title: 'Много повторных проверок', n: 10000, q: 20000, u: 10000, range: 1000000000, memory: 30000, sorted: false, context: 'Пакет запросов к неизменному списку разрешённых ID. Данные не отсортированы; подготовка выполняется один раз.' },
    { title: 'Порядок уже есть', n: 65536, q: 1000, u: 65536, range: 1000000000, memory: 64, sorted: true, context: 'ID уже отсортированы по возрастанию. Лимит дополнительной памяти равен 64 ячейкам; для копии набора требуется 65 536.' },
    { title: 'Компактный диапазон ID', n: 5000, q: 50000, u: 1024, range: 1024, memory: 1536, sorted: false, context: 'Все ID лежат в диапазоне 0–1023. В наборе есть повторы, но нужно проверять только наличие ID.' }
  ];
  function costs(p) {
    const levels = Math.ceil(Math.log2(p.n + 1));
    const result = {
      linear: { prep: 0, queries: p.n * p.q, memory: 1 },
      binary: { prep: p.sorted ? 0 : p.n * Math.ceil(Math.log2(p.n)), queries: p.q * levels, memory: p.sorted ? 1 : p.n },
      set: { prep: p.n, queries: p.q, memory: 2 * p.u },
      presence: { prep: p.range + p.n, queries: p.q, memory: p.range }
    };
    for (const cost of Object.values(result)) {
      cost.total = cost.prep + cost.queries;
      cost.feasible = cost.memory <= p.memory;
    }
    return result;
  }
  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { storageAvailable = false; }
  }
  function announceSelection(message) {
    selectionStatus.textContent = message + (storageAvailable ? '' : ' Сохранение в браузере недоступно; выбор действует до перезагрузки.');
  }
  function select(key) {
    selected = key;
    cards.forEach(card => card.setAttribute('aria-pressed', String(card.dataset.algorithm === key)));
    announceSelection(`Выбрано: ${names[key]}. Нажми кнопку назначения на нужном стенде.`);
  }
  function explanation(key, p) {
    switch (key) {
      case 'linear': return `Каждый запрос может просмотреть все ${number(p.n)} элементов. Стоимость подготовки равна нулю. Для ${number(p.q)} запросов верхняя оценка составляет ${number(p.n * p.q)} сравнений.`;
      case 'binary': return p.sorted
        ? `Данные уже упорядочены, поэтому стоимость подготовки равна нулю. Область поиска каждый раз делится пополам; на запрос достаточно до ${Math.ceil(Math.log2(p.n + 1))} сравнений. Дополнительная память постоянна.`
        : `Сначала нужна отсортированная копия: ${number(p.n)} ячеек и ${number(p.n * Math.ceil(Math.log2(p.n)))} модельных шагов подготовки. Затем каждый запрос требует до ${Math.ceil(Math.log2(p.n + 1))} сравнений. Стоимость сортировки включена в итог.`;
      case 'set': return `Нужно один раз обработать ${number(p.n)} элементов и сохранить ${number(p.u)} различных ID. В модели множество занимает ${number(2 * p.u)} ячеек, а все запросы — ${number(p.q)} шагов в среднем. Это средняя оценка хеш-поиска. Худший случай может иметь другую стоимость.`;
      case 'presence': return `Сначала обнуляются ${number(p.range)} флагов и отмечаются ${number(p.n)} элементов. После этого каждый запрос читает один флаг по индексу ID. Память зависит от всего диапазона, даже если многие ID в наборе отсутствуют.`;
      default: return '';
    }
  }
  function resultHTML(p, key) {
    const estimates = costs(p);
    const chosen = estimates[key];
    const min = Math.min(...Object.values(estimates).filter(cost => cost.feasible).map(cost => cost.total));
    const best = keys.filter(k => estimates[k].feasible && estimates[k].total === min);
    let verdict;
    let className = '';
    if (!chosen.feasible) {
      verdict = `Не помещается: нужно ${number(chosen.memory)} ячеек при лимите ${number(p.memory)}.`;
      className = 'is-invalid';
    } else if (chosen.total === min) {
      verdict = 'Подходит: наименьшая модельная стоимость среди вариантов, которые помещаются в память.';
      className = 'is-best';
    } else {
      verdict = `Вариант помещается в память. Меньшую модельную стоимость даёт: ${best.map(k => names[k]).join(', ')} (${number(min)} шагов).`;
    }
    return `<div class="stand-result"><h4>Разбор решения</h4><p class="verdict ${className}">${verdict}</p>
      <p>${explanation(key, p)}</p><p><strong>Выбрано:</strong> ${number(chosen.prep)} подготовка + ${number(chosen.queries)} запросы = ${number(chosen.total)} условных шагов.</p>
      <table class="cost-table"><caption>Модель всех вариантов · условные шаги</caption><thead><tr><th scope="col">Алгоритм</th><th scope="col">Подгот.</th><th scope="col">Запросы</th><th scope="col">Память</th></tr></thead><tbody>${keys.map(k => `<tr class="${k === key ? 'chosen' : ''}"><th scope="row">${shortNames[k]}${k === key ? ' ✓' : ''}</th><td>${number(estimates[k].prep)}</td><td>${number(estimates[k].queries)}</td><td class="${estimates[k].feasible ? '' : 'over-budget'}">${number(estimates[k].memory)}${estimates[k].feasible ? '' : ' ×'}</td></tr>`).join('')}</tbody></table><p>× — превышен лимит дополнительных ячеек. ✓ — твой выбор.</p></div>`;
  }
  function render() {
    stands.innerHTML = profiles().map((p, i) => `<article class="profile-stand" data-stand="${i}" aria-labelledby="stand-title-${i}">
      <div class="profile-stand__head">СТЕНД 0${i + 1}${i === 0 && state.changed ? ' · НОВЫЕ ТРЕБОВАНИЯ' : ''}</div>
      <div class="profile-stand__body"><h3 id="stand-title-${i}">${p.title}</h3><p class="profile-context">${p.context}</p>
      <dl class="profile-data"><div><dt>Элементы · n</dt><dd>${number(p.n)}</dd></div><div><dt>Запросы · q</dt><dd>${number(p.q)}</dd></div><div><dt>Различные ID · u</dt><dd>${number(p.u)}</dd></div><div><dt>Диапазон ID</dt><dd>0–${number(p.range - 1)}</dd></div><div><dt>Доп. память</dt><dd>${number(p.memory)} ячеек</dd></div><div><dt>Порядок</dt><dd>${p.sorted ? 'по возрастанию' : 'не отсортированы'}</dd></div></dl>
      <button type="button" class="stand-assignment ${state.choices[i] ? 'has-choice' : ''}" data-assign="${i}" aria-label="Стенд ${i + 1}: ${state.choices[i] ? names[state.choices[i]] + '. Заменить выбранной карточкой' : 'назначить выбранную карточку'}">${state.choices[i] ? names[state.choices[i]] : 'Назначить алгоритм'}<span>${state.choices[i] ? 'Выбери другую карточку, чтобы заменить' : 'Перетащи карточку сюда или выбери её и нажми'}</span></button>
      ${state.checked[i] && state.choices[i] ? resultHTML(p, state.choices[i]) : ''}</div></article>`).join('');
    changeButton.disabled = state.changed;
    changeButton.textContent = state.changed ? 'Требования изменены' : 'Изменить требования';
  }
  function assign(index, key, focus = false) {
    state.choices[index] = key;
    state.checked[index] = false;
    persist();
    render();
    if (focus) stands.querySelector(`[data-assign="${index}"]`).focus();
    announceSelection(`Стенд ${index + 1}: назначено «${names[key]}». Карточка доступна для других стендов.`);
    runStatus.textContent = 'Выбор изменён. Проверь решения, чтобы получить актуальный разбор.';
  }
  cards.forEach(card => {
    card.addEventListener('click', event => {
      select(card.dataset.algorithm);
    });
    card.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = { key: card.dataset.algorithm, pointerId: event.pointerId, x: event.clientX, y: event.clientY, preview: null, target: null, card };
      card.setPointerCapture(event.pointerId);
    });
  });
  document.addEventListener('pointermove', event => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (!drag.preview && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
    if (!drag.preview) {
      select(drag.key);
      drag.preview = document.createElement('div');
      drag.preview.className = 'drag-preview';
      drag.preview.setAttribute('aria-hidden', 'true');
      drag.preview.textContent = names[drag.key];
      document.body.append(drag.preview);
    }
    drag.preview.style.left = `${Math.max(6, Math.min(event.clientX + 14, window.innerWidth - 250))}px`;
    drag.preview.style.top = `${event.clientY + 18}px`;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-stand]');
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
    if (current.preview) {
      if (!cancelled && current.target) assign(Number(current.target.dataset.stand), current.key);
      else announceSelection(`Выбрано: ${names[current.key]}. Нажми кнопку назначения на стенде.`);
    }
  }
  document.addEventListener('pointerup', event => endDrag(event));
  document.addEventListener('pointercancel', event => endDrag(event, true));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && drag) endDrag({ pointerId: drag.pointerId }, true);
  });
  stands.addEventListener('click', event => {
    const button = event.target.closest('[data-assign]');
    if (!button) return;
    if (!selected) {
      announceSelection('Сначала выбери карточку алгоритма. Затем вернись к кнопке назначения на стенде.');
      cards[0].focus();
      return;
    }
    assign(Number(button.dataset.assign), selected, true);
  });
  document.getElementById('run').addEventListener('click', () => {
    state.checked = state.choices.map(Boolean);
    persist();
    render();
    const count = state.choices.filter(Boolean).length;
    runStatus.textContent = count === 4
      ? 'Проверены все четыре решения. Разборы и модельные оценки открыты под назначенными карточками.'
      : `Проверено стендов: ${count} из 4. Назначь карточки оставшимся стендам и повтори проверку.`;
  });
  changeButton.addEventListener('click', () => {
    state.changed = true;
    state.checked[0] = false;
    persist();
    render();
    runStatus.textContent = 'Первый профиль изменён: 10 000 элементов, 20 000 запросов. Прежняя карточка сохранена. Оцени её заново и при необходимости замени.';
  });
  document.getElementById('reset').addEventListener('click', () => {
    state = blankState();
    selected = null;
    cards.forEach(card => card.setAttribute('aria-pressed', 'false'));
    persist();
    render();
    announceSelection('Практикум сброшен. Выбери карточку, затем назначь её стенду.');
    runStatus.textContent = '';
  });
  render();
  if (!storageAvailable) announceSelection('Выбери карточку, затем назначь её стенду.');
})();
