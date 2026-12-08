(() => {
  'use strict';

  const storageKey = 'op04.algorithm-research-workbook.v1';
  const groups = [
    { name: 'Численные алгоритмы', items: [
      'Алгоритм Евклида', 'Расширенный алгоритм Евклида', 'Решето Эратосфена',
      'Проверка простоты перебором делителей', 'Разложение числа на простые множители',
      'Быстрое возведение в степень', 'Умножение русским крестьянским способом',
      'Схема Горнера', 'Метод Ньютона для квадратного корня', 'Алгоритм Луна'
    ] },
    { name: 'Сортировка и поиск', items: [
      'Сортировка пузырьком', 'Шейкерная сортировка', 'Сортировка выбором',
      'Сортировка вставками', 'Сортировка Шелла', 'Сортировка расчёской',
      'Сортировка подсчётом', 'Поразрядная сортировка', 'Сортировка слиянием',
      'Быстрая сортировка', 'Двоичный поиск', 'Тернарный поиск',
      'Быстрый выбор — Quickselect', 'Поиск нижней и верхней границы',
      'Перемешивание Фишера — Йетса'
    ] },
    { name: 'Последовательности и оптимизация', items: [
      'Алгоритм Кадана', 'Голосование Бойера — Мура', 'Задача о голландском флаге',
      'Наибольшая возрастающая подпоследовательность', 'Наибольшая общая подпоследовательность',
      'Минимальное число монет для размена', 'Количество способов размена монет',
      'Задача о рюкзаке 0/1', 'Подсчёт способов подъёма по лестнице',
      'Задача Иосифа Флавия'
    ] },
    { name: 'Строки, кодирование и данные', items: [
      'Кодирование длин серий — RLE', 'Шифр Цезаря', 'Шифр Виженера',
      'Поиск подстроки Рабина — Карпа', 'Алгоритм Кнута — Морриса — Пратта',
      'Расстояние Левенштейна', 'Фонетический алгоритм Soundex',
      'Перевод числа между системами счисления', 'Преобразование римских чисел',
      'Шифр железнодорожной изгороди — Rail Fence'
    ] },
    { name: 'Геометрия и изображения', items: [
      'Алгоритм Брезенхема для построения линии',
      'Алгоритм средней точки для построения окружности',
      'Формула шнуровки для площади многоугольника',
      'Проверка точки внутри многоугольника методом луча',
      'Дизеринг Флойда — Стейнберга'
    ] }
  ];
  const algorithms = groups.flatMap(group => group.items.map((name, offset) => ({
    id: `algorithm-${groups.slice(0, groups.indexOf(group)).reduce((sum, item) => sum + item.items.length, 0) + offset + 1}`,
    number: groups.slice(0, groups.indexOf(group)).reduce((sum, item) => sum + item.items.length, 0) + offset + 1,
    name,
    category: group.name
  })));
  const requiredFields = ['source1', 'problem', 'explanation', 'pseudocode', 'code', 'timeComplexity', 'memoryComplexity'];
  const fieldLabels = {
    source1: 'Первый источник: ссылка и название', source2: 'Второй источник: ссылка и название',
    sourceCheck: 'Почему найденным сведениям можно доверять?', problem: 'Какую задачу решает алгоритм?',
    signals: 'Какие признаки задачи указывают на этот алгоритм?', input: 'Какие данные получает алгоритм?',
    output: 'Какой результат он возвращает?', unsuitable: 'Для каких задач этот алгоритм не подходит?',
    explanation: 'Объяснение работы алгоритма своими словами', start: 'С чего начинается работа?',
    change: 'Что изменяется на каждом шаге?', state: 'Какая информация сохраняется между шагами?',
    end: 'Когда алгоритм завершает работу?',
    pseudocode: 'Псевдокод', code: 'Реализация на Python', variables: 'Назначение основных переменных',
    stateLine: 'Какая строка изменяет состояние алгоритма?', resultLine: 'Какая строка формирует результат?',
    timeComplexity: 'Временная сложность', memoryComplexity: 'Дополнительная память',
    complexityWhy: 'Почему получаются такие оценки?', slower: 'Как выглядело бы более медленное решение?',
    application: 'Где можно применить алгоритм?', unclear: 'Что осталось непонятным после исследования?'
  };

  const nav = document.getElementById('workbook-nav');
  const root = document.getElementById('view-root');
  const printRoot = document.getElementById('print-root');
  const saveStatus = document.getElementById('save-status');
  let filterSearch = '';
  let filterCategory = 'all';
  let saveTimer = null;

  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
  const defaultTestRow = label => ({ label, input:'', output:'', purpose:'' });
  const defaultForm = () => ({
    source1:'', source2:'', sourceCheck:'', problem:'', signals:'', input:'', output:'', unsuitable:'',
    explanation:'', start:'', change:'', state:'', end:'',
    pseudocode:'', code:'', variables:'', stateLine:'', resultLine:'', timeComplexity:'', memoryComplexity:'',
    complexityWhy:'', slower:'', tests:[
      defaultTestRow('Базовый случай'), defaultTestRow('Минимальный вход'),
      defaultTestRow('Повторяющиеся значения'), defaultTestRow('Особый случай')
    ], application:'', unclear:''
  });
  const defaultCompare = () => ({ cards:{}, common:'', differences:'', errorRisk:'', useful:'', transfer:'' });
  const blankState = () => ({ selected:[], view:'catalog', forms:{}, compare:defaultCompare(), meta:{ student:'', group:'' } });
  let state = blankState();
  let storageAvailable = true;

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Array.isArray(saved.selected)) {
      state.selected = saved.selected.filter(id => algorithms.some(item => item.id === id)).slice(0, 3);
      state.view = typeof saved.view === 'string' ? saved.view : 'catalog';
      state.forms = saved.forms && typeof saved.forms === 'object' ? saved.forms : {};
      state.compare = saved.compare && typeof saved.compare === 'object' ? saved.compare : defaultCompare();
      state.compare.cards ||= {};
      state.meta = saved.meta && typeof saved.meta === 'object' ? saved.meta : { student:'', group:'' };
    }
  } catch { storageAvailable = false; }

  function algorithmById(id) { return algorithms.find(item => item.id === id); }
  function formFor(id) {
    if (!state.forms[id]) state.forms[id] = defaultForm();
    const form = state.forms[id];
    if (!Array.isArray(form.tests) || form.tests.length !== 4) form.tests = defaultForm().tests;
    return form;
  }
  function compareCardFor(id) {
    if (!state.compare.cards[id]) state.compare.cards[id] = { task:'', state:'', time:'', memory:'', limitation:'' };
    return state.compare.cards[id];
  }
  function hasText(value) { return String(value ?? '').trim().length > 0; }
  function formProgress(id) {
    const form = formFor(id);
    const done = requiredFields.filter(field => hasText(form[field])).length;
    return { done, total:requiredFields.length, percent:Math.round(done / requiredFields.length * 100) };
  }
  function formHasAny(id) {
    const form = formFor(id);
    const removedFields = ['trace', 'tests', 'exampleInput', 'expectedOutput', 'whyExample'];
    return Object.entries(form).some(([key, value]) => !removedFields.includes(key) && hasText(value)) ||
      form.tests.some(row => [row.input,row.output,row.purpose].some(hasText));
  }
  function compareHasAny() {
    return ['common','differences','errorRisk','useful','transfer'].some(field => hasText(state.compare[field])) ||
      Object.values(state.compare.cards).some(card => Object.values(card).some(hasText));
  }
  function compareComplete() { return ['common','differences','errorRisk','useful','transfer'].every(field => hasText(state.compare[field])); }

  function persist(message = 'Сохранено') {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { storageAvailable = false; }
    saveStatus.textContent = storageAvailable ? message : 'Сохранение недоступно: ответы останутся до перезагрузки';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { saveStatus.textContent = storageAvailable ? 'Ответы сохраняются автоматически' : 'Сохранение в браузере недоступно'; }, 1400);
  }

  function viewIndex() {
    const match = /^form-(\d)$/.exec(state.view);
    return match ? Number(match[1]) : -1;
  }
  function validView() {
    const index = viewIndex();
    if (index >= 0 && !state.selected[index]) state.view = 'catalog';
    if (state.view === 'compare' && state.selected.length < 3) state.view = 'catalog';
  }

  function renderNav() {
    validView();
    const tabs = [{ view:'catalog', label:'Каталог', sub:`выбрано ${state.selected.length}/3`, status:state.selected.length ? 'partial' : '' }];
    for (let index = 0; index < 3; index += 1) {
      const id = state.selected[index];
      const algorithm = id ? algorithmById(id) : null;
      const progress = id ? formProgress(id) : null;
      tabs.push({ view:`form-${index}`, label:algorithm ? `Бланк ${index + 1}` : `Бланк ${index + 1}`, sub:algorithm ? algorithm.name : 'алгоритм не выбран', disabled:!algorithm, status:algorithm ? progress.done === progress.total ? 'complete' : formHasAny(id) ? 'partial' : '' : '' });
    }
    tabs.push({ view:'compare', label:'Сравнение', sub:state.selected.length === 3 ? 'итоговый лист' : 'после выбора трёх', disabled:state.selected.length < 3, status:compareComplete() ? 'complete' : compareHasAny() ? 'partial' : '' });
    nav.innerHTML = tabs.map(tab => `<button type="button" class="workbook-tab ${tab.status ? `is-${tab.status}` : ''}" data-view="${tab.view}" aria-selected="${state.view === tab.view}" ${tab.disabled ? 'disabled' : ''}><i class="workbook-tab__state" aria-hidden="true"></i><span><strong>${esc(tab.label)}</strong><small>${esc(tab.sub)}</small></span></button>`).join('');
    document.getElementById('selected-counter').textContent = `${state.selected.length} / 3`;
  }

  function categoryOptions() {
    return `<option value="all">Все категории</option>${groups.map(group => `<option value="${esc(group.name)}" ${filterCategory === group.name ? 'selected' : ''}>${esc(group.name)}</option>`).join('')}`;
  }

  function renderCatalog() {
    const query = filterSearch.trim().toLocaleLowerCase('ru');
    const visible = algorithms.filter(item => (filterCategory === 'all' || item.category === filterCategory) && (!query || item.name.toLocaleLowerCase('ru').includes(query)));
    root.innerHTML = `<section class="catalog-view"><header class="view-head"><div><p class="view-kicker">Этап 1 · выбор темы исследования</p><h2>Каталог алгоритмов</h2><p>Выберите любые три названия. Описание, код и сложность нужно найти самостоятельно и разобрать в бланке.</p></div><div class="selection-badge"><span>КАТАЛОГ</span><strong>50 вариантов</strong></div></header><div class="catalog-toolbar"><label class="field-label">Фамилия и имя<input type="text" data-meta="student" value="${esc(state.meta.student)}" placeholder="Введите имя"></label><label class="field-label">Группа<input type="text" data-meta="group" value="${esc(state.meta.group)}" placeholder="Например, ИСП-31"></label><label class="field-label">Поиск по названию<input type="search" id="catalog-search" value="${esc(filterSearch)}" placeholder="Начните вводить название"></label><label class="field-label">Категория<select id="category-filter">${categoryOptions()}</select></label></div><div class="selected-tray">${[0,1,2].map(index => { const algorithm = algorithmById(state.selected[index]); return `<div class="selected-slot ${algorithm ? 'is-filled' : ''}"><span>БЛАНК ${index + 1}</span><strong>${algorithm ? esc(algorithm.name) : 'Алгоритм не выбран'}</strong></div>`; }).join('')}</div>${visible.length ? `<div class="algorithm-grid">${visible.map(item => { const selected = state.selected.includes(item.id); const disabled = state.selected.length >= 3 && !selected; return `<button type="button" class="algorithm-card" data-algorithm="${item.id}" aria-pressed="${selected}" ${disabled ? 'disabled' : ''}><span class="algorithm-card__top"><i class="algorithm-card__num">${String(item.number).padStart(2,'0')}</i><span class="algorithm-card__category">${esc(item.category)}</span></span><strong>${esc(item.name)}</strong><small>${selected ? 'Убрать из выбора' : 'Выбрать алгоритм'}</small></button>`; }).join('')}</div>` : '<p class="catalog-empty">По выбранным условиям алгоритмы не найдены.</p>'}<footer class="catalog-footer"><p>Выбор можно изменить. Заполненные ответы остаются в браузере и восстановятся, если алгоритм выбрать снова.</p><button type="button" class="btn" data-start ${state.selected.length !== 3 ? 'disabled' : ''}>Перейти к бланкам →</button></footer></section>`;
  }

  function answerField(field, label, options = {}) {
    const index = viewIndex();
    const id = state.selected[index];
    const form = formFor(id);
    const required = requiredFields.includes(field);
    const classes = ['answer-field', options.wide ? 'is-wide' : ''].filter(Boolean).join(' ');
    const value = form[field] ?? '';
    if (options.input) return `<div class="${classes}"><label for="field-${field}">${esc(label)}${required ? ' <span class="required">*</span>' : ''}</label><input id="field-${field}" type="text" data-field="${field}" value="${esc(value)}" placeholder="${esc(options.placeholder || '')}">${options.hint ? `<small>${esc(options.hint)}</small>` : ''}</div>`;
    return `<div class="${classes}"><label for="field-${field}">${esc(label)}${required ? ' <span class="required">*</span>' : ''}</label><textarea id="field-${field}" class="${options.long ? 'long' : ''} ${options.code ? 'code-area' : ''}" data-field="${field}" placeholder="${esc(options.placeholder || '')}">${esc(value)}</textarea>${options.hint ? `<small>${esc(options.hint)}</small>` : ''}</div>`;
  }
  function section(number, title, note, body, oneColumn = false) {
    return `<section class="worksheet-section"><header class="worksheet-section__head"><span class="worksheet-section__num">${String(number).padStart(2,'0')}</span><div class="worksheet-section__title"><h3>${esc(title)}</h3><p>${esc(note)}</p></div></header><div class="worksheet-section__body ${oneColumn ? 'one-column' : ''}">${body}</div></section>`;
  }

  function testsTable(form) {
    return `<div class="answer-field is-wide"><span class="table-label">Проверка граничных случаев</span><div class="form-table-wrap"><table class="form-table"><thead><tr><th>№</th><th>Проверка</th><th>Вход</th><th>Ожидаемый результат</th><th>Что проверяется</th></tr></thead><tbody>${form.tests.map((row,index) => `<tr><th>${index + 1}</th><td><strong>${esc(row.label)}</strong></td>${['input','output','purpose'].map(field => `<td><textarea data-test-index="${index}" data-test-field="${field}" aria-label="${esc(row.label)}: ${field}">${esc(row[field])}</textarea></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
  }

  function renderWorksheet(index) {
    const id = state.selected[index];
    const algorithm = algorithmById(id);
    const form = formFor(id);
    const progress = formProgress(id);
    root.innerHTML = `<section class="worksheet-view"><header class="view-head"><div><p class="view-kicker">Бланк ${index + 1} · ${esc(algorithm.category)}</p><h2>${esc(algorithm.name)}</h2><p>Ответы формулируются самостоятельно на основе найденных источников.</p></div><div class="selection-badge"><span>ОБЯЗАТЕЛЬНЫЕ ПОЛЯ</span><strong>${progress.done} / ${progress.total}</strong></div></header><div class="worksheet-shell">${section(1,'Источники','Запишите, где найдено описание алгоритма.', answerField('source1',fieldLabels.source1,{wide:true,placeholder:'URL, автор или название материала'}) + answerField('source2',fieldLabels.source2,{wide:true,placeholder:'Второй независимый материал'}) + answerField('sourceCheck',fieldLabels.sourceCheck,{wide:true,long:true}))}${section(2,'Назначение алгоритма','Определите вход, результат и границы применения.', answerField('problem',fieldLabels.problem,{wide:true,long:true}) + answerField('signals',fieldLabels.signals,{long:true}) + answerField('unsuitable',fieldLabels.unsuitable,{long:true}) + answerField('input',fieldLabels.input) + answerField('output',fieldLabels.output))}${section(3,'Принцип работы','Составьте самостоятельное объяснение последовательности действий.', answerField('explanation',fieldLabels.explanation,{wide:true,long:true}) + answerField('start',fieldLabels.start) + answerField('change',fieldLabels.change) + answerField('state',fieldLabels.state) + answerField('end',fieldLabels.end))}${section(4,'Псевдокод и Python','Сопоставьте объяснение с конкретными действиями программы.', answerField('pseudocode',fieldLabels.pseudocode,{wide:true,long:true,code:true}) + answerField('code',fieldLabels.code,{wide:true,long:true,code:true}) + answerField('variables',fieldLabels.variables,{wide:true,long:true}) + answerField('stateLine',fieldLabels.stateLine,{long:true}) + answerField('resultLine',fieldLabels.resultLine,{long:true}))}${section(5,'Сложность','Укажите оценку и объясните, откуда она получается.', answerField('timeComplexity',fieldLabels.timeComplexity,{input:true,placeholder:'Например, O(n)'}) + answerField('memoryComplexity',fieldLabels.memoryComplexity,{input:true,placeholder:'Например, O(1)'}) + answerField('complexityWhy',fieldLabels.complexityWhy,{wide:true,long:true}) + answerField('slower',fieldLabels.slower,{wide:true,long:true}))}${section(6,'Проверки и вывод','Проверьте реализацию на разных классах входных данных.', testsTable(form) + answerField('application',fieldLabels.application,{wide:true,long:true}) + answerField('unclear',fieldLabels.unclear,{wide:true,long:true}),true)}</div><div class="worksheet-progress"><div class="progress-track" aria-label="Заполнено ${progress.percent}%"><i style="--progress:${progress.percent}%"></i></div><strong>${progress.percent}%</strong></div><footer class="worksheet-switch"><button type="button" class="btn" data-prev-view>← Назад</button><button type="button" class="btn" data-next-view>${index === 2 ? 'К сравнению →' : `Бланк ${index + 2} →`}</button></footer></section>`;
    autoGrow();
  }

  function compareField(id, field, label, value) {
    return `<div class="answer-field"><label>${esc(label)}</label><textarea data-compare-id="${id}" data-compare-field="${field}">${esc(value)}</textarea></div>`;
  }
  function summaryField(field, label) {
    return `<div class="answer-field"><label>${esc(label)} <span class="required">*</span></label><textarea class="long" data-summary-field="${field}">${esc(state.compare[field] || '')}</textarea></div>`;
  }
  function submissionPanel() {
    const buttons = state.selected.map((id,index) => {
      const algorithm = algorithmById(id);
      return `<button type="button" class="download-card" data-download-id="${id}"><span>Бланк ${index + 1}</span><strong>${esc(algorithm.name)}</strong><small>Скачать .md ↓</small></button>`;
    }).join('');
    return `<section class="submission-panel" aria-labelledby="submission-title"><div class="submission-panel__copy"><p class="view-kicker">Финал</p><h3 id="submission-title">Сдайте три Markdown-файла</h3><p>Скачайте каждый бланк и добавьте все три файла в свой репозиторий.</p><ol><li>Создайте папку <code>lessons/algorithms/</code>, если её ещё нет.</li><li>Поместите в неё три скачанных файла <code>.md</code>.</li><li>Зафиксируйте файлы коммитом и отправьте изменения в удалённый репозиторий.</li></ol></div><div class="download-grid">${buttons}</div></section>`;
  }
  function renderCompare() {
    root.innerHTML = `<section class="compare-view"><header class="view-head"><div><p class="view-kicker">Этап 5 · итог исследования</p><h2>Сравнение трёх алгоритмов</h2><p>Сопоставьте назначение, состояние, время, память и ограничения выбранных алгоритмов.</p></div><div class="selection-badge"><span>ИТОГОВЫЙ ЛИСТ</span><strong>${compareComplete() ? 'готов' : 'в работе'}</strong></div></header><div class="compare-shell"><div class="compare-grid">${state.selected.map((id,index) => { const algorithm=algorithmById(id); const card=compareCardFor(id); return `<article class="compare-card"><h3>${index + 1}. ${esc(algorithm.name)}</h3><div class="compare-card__body">${compareField(id,'task','Какую задачу решает?',card.task)}${compareField(id,'state','Что хранит между шагами?',card.state)}${compareField(id,'time','Время работы',card.time)}${compareField(id,'memory','Дополнительная память',card.memory)}${compareField(id,'limitation','Основное ограничение',card.limitation)}</div></article>`; }).join('')}</div><section class="compare-summary"><h3>Общий вывод</h3>${summaryField('common','Что общего у трёх алгоритмов?')}${summaryField('differences','Чем различается их принцип работы?')}${summaryField('errorRisk','Какой алгоритм легче реализовать неверно и почему?')}${summaryField('useful','Какой алгоритм оказался наиболее полезным?')}${summaryField('transfer','Для какой новой задачи можно применить один из алгоритмов?')}</section>${submissionPanel()}</div><footer class="worksheet-switch"><button type="button" class="btn" data-prev-view>← К третьему бланку</button><button type="button" class="btn btn--print" data-print>Подготовить к печати</button></footer></section>`;
    autoGrow();
  }

  function autoGrow() {
    root.querySelectorAll('textarea').forEach(area => {
      area.style.height = 'auto';
      area.style.height = `${Math.max(area.scrollHeight, area.classList.contains('long') ? 150 : 70)}px`;
    });
  }

  function render() {
    renderNav();
    if (state.view === 'catalog') renderCatalog();
    else if (state.view === 'compare') renderCompare();
    else renderWorksheet(viewIndex());
  }

  function selectAlgorithm(id) {
    const index = state.selected.indexOf(id);
    if (index >= 0) state.selected.splice(index, 1);
    else if (state.selected.length < 3) state.selected.push(id);
    persist('Выбор сохранён');
    render();
  }

  function updateFormInput(target) {
    const index = viewIndex();
    if (index < 0) return;
    const form = formFor(state.selected[index]);
    if (target.dataset.field) form[target.dataset.field] = target.value;
    if (target.dataset.testIndex) form.tests[Number(target.dataset.testIndex)][target.dataset.testField] = target.value;
    persist();
    renderNav();
    const progress = formProgress(state.selected[index]);
    const badge = root.querySelector('.selection-badge strong');
    if (badge) badge.textContent = `${progress.done} / ${progress.total}`;
    const bar = root.querySelector('.progress-track i');
    const value = root.querySelector('.worksheet-progress strong');
    if (bar) bar.style.setProperty('--progress', `${progress.percent}%`);
    if (value) value.textContent = `${progress.percent}%`;
  }

  nav.addEventListener('click', event => {
    const button = event.target.closest('[data-view]');
    if (!button || button.disabled) return;
    state.view = button.dataset.view;
    persist('Раздел открыт');
    render();
  });

  root.addEventListener('click', event => {
    const card = event.target.closest('[data-algorithm]');
    if (card) { selectAlgorithm(card.dataset.algorithm); return; }
    if (event.target.closest('[data-start]')) { state.view = 'form-0'; persist(); render(); return; }
    const downloadButton = event.target.closest('[data-download-id]');
    if (downloadButton) { downloadWorksheet(downloadButton.dataset.downloadId); return; }
    if (event.target.closest('[data-prev-view]')) {
      if (state.view === 'compare') state.view = 'form-2';
      else { const index=viewIndex(); state.view = index <= 0 ? 'catalog' : `form-${index - 1}`; }
      persist(); render(); return;
    }
    if (event.target.closest('[data-next-view]')) {
      const index=viewIndex(); state.view = index >= 2 ? 'compare' : `form-${index + 1}`;
      persist(); render(); return;
    }
    if (event.target.closest('[data-print]')) preparePrint();
  });

  root.addEventListener('input', event => {
    const target = event.target;
    if (target.id === 'catalog-search') { filterSearch = target.value; renderCatalog(); root.querySelector('#catalog-search')?.focus(); return; }
    if (target.dataset.meta) { state.meta[target.dataset.meta] = target.value; persist(); return; }
    if (target.dataset.field || target.dataset.testIndex) updateFormInput(target);
    if (target.dataset.compareId) { compareCardFor(target.dataset.compareId)[target.dataset.compareField] = target.value; persist(); renderNav(); }
    if (target.dataset.summaryField) { state.compare[target.dataset.summaryField] = target.value; persist(); renderNav(); }
    if (target.tagName === 'TEXTAREA') { target.style.height='auto'; target.style.height=`${target.scrollHeight}px`; }
  });
  root.addEventListener('change', event => {
    if (event.target.id === 'category-filter') { filterCategory = event.target.value; renderCatalog(); }
  });
  root.addEventListener('keydown', event => {
    if (event.key === 'Tab' && event.target.classList.contains('code-area')) {
      event.preventDefault();
      const area=event.target; const start=area.selectionStart; const end=area.selectionEnd;
      area.value = `${area.value.slice(0,start)}    ${area.value.slice(end)}`;
      area.selectionStart = area.selectionEnd = start + 4;
      area.dispatchEvent(new Event('input',{bubbles:true}));
    }
  });

  function markdownValue(value) {
    const text = String(value ?? '').trim();
    return text || '_Не заполнено_';
  }
  function markdownTableCell(value) {
    return markdownValue(value).replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
  }
  function markdownCode(value, language = '') {
    const text = String(value ?? '').trim();
    if (!text) return '_Не заполнено_';
    const longestRun = Math.max(0, ...(text.match(/`+/g) || []).map(run => run.length));
    const fence = '`'.repeat(Math.max(3, longestRun + 1));
    return `${fence}${language}\n${text}\n${fence}`;
  }
  function worksheetMarkdown(id) {
    const algorithm = algorithmById(id);
    const form = formFor(id);
    const tests = form.tests.map((row,index) => `| ${index + 1} | ${markdownTableCell(row.label)} | ${markdownTableCell(row.input)} | ${markdownTableCell(row.output)} | ${markdownTableCell(row.purpose)} |`).join('\n');
    return `# Исследование алгоритма: ${algorithm.name}

- **Студент:** ${markdownValue(state.meta.student)}
- **Группа:** ${markdownValue(state.meta.group)}
- **Категория:** ${algorithm.category}

## 1. Источники

### Первый источник

${markdownValue(form.source1)}

### Второй источник

${markdownValue(form.source2)}

### Почему найденным сведениям можно доверять?

${markdownValue(form.sourceCheck)}

## 2. Назначение алгоритма

### Какую задачу решает алгоритм?

${markdownValue(form.problem)}

### Какие признаки задачи указывают на этот алгоритм?

${markdownValue(form.signals)}

### Какие данные получает алгоритм?

${markdownValue(form.input)}

### Какой результат он возвращает?

${markdownValue(form.output)}

### Для каких задач этот алгоритм не подходит?

${markdownValue(form.unsuitable)}

## 3. Принцип работы

### Объяснение своими словами

${markdownValue(form.explanation)}

### С чего начинается работа?

${markdownValue(form.start)}

### Что изменяется на каждом шаге?

${markdownValue(form.change)}

### Какая информация сохраняется между шагами?

${markdownValue(form.state)}

### Когда алгоритм завершает работу?

${markdownValue(form.end)}

## 4. Псевдокод и Python

### Псевдокод

${markdownCode(form.pseudocode, 'text')}

### Реализация на Python

${markdownCode(form.code, 'python')}

### Назначение основных переменных

${markdownValue(form.variables)}

### Какая строка изменяет состояние алгоритма?

${markdownValue(form.stateLine)}

### Какая строка формирует результат?

${markdownValue(form.resultLine)}

## 5. Сложность

- **Временная сложность:** ${markdownValue(form.timeComplexity)}
- **Дополнительная память:** ${markdownValue(form.memoryComplexity)}

### Почему получаются такие оценки?

${markdownValue(form.complexityWhy)}

### Как выглядело бы более медленное решение?

${markdownValue(form.slower)}

## 6. Проверки и вывод

| № | Проверка | Вход | Ожидаемый результат | Что проверяется |
|---:|---|---|---|---|
${tests}

### Где можно применить алгоритм?

${markdownValue(form.application)}

### Что осталось непонятным после исследования?

${markdownValue(form.unclear)}
`;
  }
  function worksheetFilename(algorithm) {
    const slug = algorithm.name.toLocaleLowerCase('ru').normalize('NFKD')
      .replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
    return `${String(algorithm.number).padStart(2,'0')}-${slug}.md`;
  }
  function downloadWorksheet(id) {
    const algorithm = algorithmById(id);
    if (!algorithm) return;
    const blob = new Blob([worksheetMarkdown(id)], { type:'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = worksheetFilename(algorithm);
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    saveStatus.textContent = `Скачан файл ${link.download}`;
  }

  function printAnswer(label, value, code = false) {
    const text = hasText(value) ? esc(value) : '';
    return `<div class="print-question"><b>${esc(label)}</b><div class="print-answer ${code ? 'is-code' : ''} ${text ? '' : 'is-empty'}">${text}</div></div>`;
  }
  function printTests(form) {
    return `<table class="print-table"><thead><tr><th>№</th><th>Проверка</th><th>Вход</th><th>Результат</th><th>Что проверяется</th></tr></thead><tbody>${form.tests.map((row,index) => `<tr><th>${index + 1}</th><td>${esc(row.label)}</td><td>${esc(row.input)}</td><td>${esc(row.output)}</td><td>${esc(row.purpose)}</td></tr>`).join('')}</tbody></table>`;
  }
  function printBlock(title, content) { return `<section class="print-block"><h2>${esc(title)}</h2>${content}</section>`; }
  function printWorksheet(id,index) {
    const algorithm=algorithmById(id); const form=formFor(id);
    return `<article class="print-sheet"><header class="print-head"><div><p>БЛАНК ${index + 1} · ${esc(algorithm.category)}</p><h1>${esc(algorithm.name)}</h1></div><span class="print-page">ОП.04</span></header><div class="print-meta"><div><b>Фамилия и имя</b><br>${esc(state.meta.student)}</div><div><b>Группа</b><br>${esc(state.meta.group)}</div></div>${printBlock('1. Источники',printAnswer(fieldLabels.source1,form.source1)+printAnswer(fieldLabels.source2,form.source2)+printAnswer(fieldLabels.sourceCheck,form.sourceCheck))}${printBlock('2. Назначение',printAnswer(fieldLabels.problem,form.problem)+printAnswer(fieldLabels.signals,form.signals)+`<div class="print-two">${printAnswer(fieldLabels.input,form.input)}${printAnswer(fieldLabels.output,form.output)}</div>`+printAnswer(fieldLabels.unsuitable,form.unsuitable))}${printBlock('3. Принцип работы',printAnswer(fieldLabels.explanation,form.explanation)+`<div class="print-two">${printAnswer(fieldLabels.start,form.start)}${printAnswer(fieldLabels.change,form.change)}${printAnswer(fieldLabels.state,form.state)}${printAnswer(fieldLabels.end,form.end)}</div>`)}${printBlock('4. Псевдокод и Python',printAnswer(fieldLabels.pseudocode,form.pseudocode,true)+printAnswer(fieldLabels.code,form.code,true)+printAnswer(fieldLabels.variables,form.variables)+`<div class="print-two">${printAnswer(fieldLabels.stateLine,form.stateLine)}${printAnswer(fieldLabels.resultLine,form.resultLine)}</div>`)}${printBlock('5. Сложность',`<div class="print-two">${printAnswer(fieldLabels.timeComplexity,form.timeComplexity)}${printAnswer(fieldLabels.memoryComplexity,form.memoryComplexity)}</div>`+printAnswer(fieldLabels.complexityWhy,form.complexityWhy)+printAnswer(fieldLabels.slower,form.slower))}${printBlock('6. Проверки и вывод',printTests(form)+printAnswer(fieldLabels.application,form.application)+printAnswer(fieldLabels.unclear,form.unclear))}</article>`;
  }
  function printComparison() {
    return `<article class="print-sheet"><header class="print-head"><div><p>ИТОГОВЫЙ ЛИСТ</p><h1>Сравнение трёх алгоритмов</h1></div><span class="print-page">ОП.04</span></header><div class="print-meta"><div><b>Фамилия и имя</b><br>${esc(state.meta.student)}</div><div><b>Группа</b><br>${esc(state.meta.group)}</div></div>${state.selected.map((id,index) => { const algorithm=algorithmById(id); const card=compareCardFor(id); return printBlock(`${index + 1}. ${algorithm.name}`,printAnswer('Какую задачу решает?',card.task)+printAnswer('Что хранит между шагами?',card.state)+`<div class="print-two">${printAnswer('Время работы',card.time)}${printAnswer('Дополнительная память',card.memory)}</div>`+printAnswer('Основное ограничение',card.limitation)); }).join('')}${printBlock('Общий вывод',printAnswer('Что общего у трёх алгоритмов?',state.compare.common)+printAnswer('Чем различается их принцип работы?',state.compare.differences)+printAnswer('Какой алгоритм легче реализовать неверно и почему?',state.compare.errorRisk)+printAnswer('Какой алгоритм оказался наиболее полезным?',state.compare.useful)+printAnswer('Для какой новой задачи можно применить один из алгоритмов?',state.compare.transfer))}</article>`;
  }
  function preparePrint() {
    if (state.selected.length < 3) { state.view='catalog'; render(); saveStatus.textContent='Для печати выберите три алгоритма'; return; }
    printRoot.innerHTML = state.selected.map(printWorksheet).join('') + printComparison();
    window.print();
  }

  document.getElementById('print-button').addEventListener('click', preparePrint);
  render();
})();
