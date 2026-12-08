(function () {
  'use strict';

  const esc = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));

  const button = (action, label, primary = false) =>
    `<button type="button" class="lab__button${primary ? ' lab__button--primary' : ''}" data-action="${action}">${esc(label)}</button>`;

  const objectCard = (name, attrs, extraClass = '') =>
    `<article class="object-card ${extraClass}"><h4><span>${esc(name)}</span><span>объект</span></h4><dl>${attrs.map(([key, value]) => `<dt>${esc(key)}</dt><dd>${esc(value)}</dd>`).join('')}</dl></article>`;

  function objects(container) {
    let state;
    const reset = () => { state = { name: 'Ира', books: [], message: 'Имена a и b указывают на один экземпляр Reader.' }; };
    function render() {
      container.innerHTML = `<section class="lab"><header class="lab__head"><p class="eyebrow">Лаборатория 1</p><h3>Два имени одного объекта</h3><p>Операции через <code>a</code> и <code>b</code> меняют один набор атрибутов.</p></header><div class="lab__body">
        <div class="lab__controls">${button('rename', 'b.rename("Мира")', true)}${button('borrow', 'a.borrow("Python")')}${button('reset', 'Сбросить')}</div>
        <div class="lab__grid"><div><h4>Имена</h4><ul class="ref-list"><li><code>a</code> <span class="ref-arrow">→ Reader #1</span></li><li><code>b</code> <span class="ref-arrow">→ Reader #1</span></li></ul></div>${objectCard('Reader #1', [['name', JSON.stringify(state.name)], ['books', JSON.stringify(state.books)]])}</div>
        <p class="lab__status" aria-live="polite">${esc(state.message)}</p></div></section>`;
    }
    reset();
    container.onclick = event => {
      const target = event.target.closest('[data-action]');
      if (!target) return;
      if (target.dataset.action === 'rename') { state.name = 'Мира'; state.message = 'Вызов через b изменил атрибут name объекта Reader #1.'; }
      if (target.dataset.action === 'borrow') { if (!state.books.includes('Python')) state.books.push('Python'); state.message = 'Вызов через a добавил книгу в список того же объекта.'; }
      if (target.dataset.action === 'reset') reset();
      render();
    };
    render();
  }

  function constructor(container) {
    let state;
    const reset = mode => {
      const shared = [];
      state = {
        mode: mode || 'own',
        a: mode === 'shared' ? shared : [],
        b: mode === 'shared' ? shared : [],
        message: mode === 'shared' ? 'books создан в теле класса: оба экземпляра читают один список.' : 'books создаётся в __init__: у каждого экземпляра свой список.'
      };
    };
    function render() {
      const shared = state.a === state.b;
      container.innerHTML = `<section class="lab"><header class="lab__head"><p class="eyebrow">Лаборатория 2</p><h3>Место создания списка</h3><p>Переключатель переносит создание <code>books</code> между телом класса и <code>__init__</code>.</p></header><div class="lab__body">
        <div class="lab__controls">${button('own', 'books в __init__', state.mode === 'own')}${button('shared', 'books в теле класса', state.mode === 'shared')}${button('add-a', 'a.borrow("SQL")')}${button('add-b', 'b.borrow("Git")')}${button('reset', 'Сбросить')}</div>
        ${shared ? '<div class="shared-line"><strong>Общий контейнер класса</strong><code>Reader.books → список #1</code></div>' : ''}
        <div class="lab__grid">${objectCard('Reader a', [['books', JSON.stringify(state.a)], ['list id', shared ? '#1' : '#1']], shared ? 'is-shared' : '')}${objectCard('Reader b', [['books', JSON.stringify(state.b)], ['list id', shared ? '#1' : '#2']], shared ? 'is-shared' : '')}</div>
        <p class="lab__status" aria-live="polite">${esc(state.message)}</p></div></section>`;
    }
    reset('own');
    container.onclick = event => {
      const target = event.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;
      if (action === 'own' || action === 'shared') reset(action);
      if (action === 'add-a') { state.a.push('SQL'); state.message = state.a === state.b ? 'SQL появился у обоих экземпляров: список общий.' : 'a.books содержит SQL. b.books остался пустым.'; }
      if (action === 'add-b') { state.b.push('Git'); state.message = state.a === state.b ? 'Git появился у обоих экземпляров: список общий.' : 'b.books содержит Git. Список a.books не изменён.'; }
      if (action === 'reset') reset(state.mode);
      render();
    };
    render();
  }

  function methods(container) {
    let state;
    const reset = () => { state = { balance: 100, log: [], message: 'Счёт создан с балансом 100.' }; };
    const record = text => { state.log.unshift(text); state.log = state.log.slice(0, 5); state.message = text; };
    function render() {
      container.innerHTML = `<section class="lab"><header class="lab__head"><p class="eyebrow">Лаборатория 3</p><h3>Баланс после вызова методов</h3><p><code>deposit</code> меняет состояние. <code>spend</code> проверяет сумму и возвращает <code>True</code> или <code>False</code>.</p></header><div class="lab__body">
        <div class="lab__controls">${button('deposit', 'deposit(50)', true)}${button('spend-120', 'spend(120)')}${button('spend-50', 'spend(50)')}${button('reset', 'Сбросить')}</div>
        <p class="section-label">account.balance</p><p class="balance">${state.balance}</p>
        <div class="lab__grid"><div><h4>Последние вызовы</h4><ol class="event-log">${state.log.length ? state.log.map(item => `<li>${esc(item)}</li>`).join('') : '<li>Вызовов ещё нет.</li>'}</ol></div>${objectCard('Account #1', [['balance', state.balance]])}</div>
        <p class="lab__status" aria-live="polite">${esc(state.message)}</p></div></section>`;
    }
    reset();
    container.onclick = event => {
      const target = event.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;
      if (action === 'deposit') { state.balance += 50; record(`deposit(50) → None; balance = ${state.balance}`); }
      if (action === 'spend-120') {
        if (120 > state.balance) record(`spend(120) → False; balance = ${state.balance}`);
        else { state.balance -= 120; record(`spend(120) → True; balance = ${state.balance}`); }
      }
      if (action === 'spend-50') {
        if (50 > state.balance) record(`spend(50) → False; balance = ${state.balance}`);
        else { state.balance -= 50; record(`spend(50) → True; balance = ${state.balance}`); }
      }
      if (action === 'reset') reset();
      render();
    };
    render();
  }

  function containerLab(container) {
    let state;
    const reset = () => { state = { books: [{ id: 1, title: 'SQL' }, { id: 2, title: 'Git' }], shelf: [1, 2], message: 'Полка хранит ссылки на Book #1 и Book #2.' }; };
    const getBook = id => state.books.find(book => book.id === id);
    function render() {
      const shelfTitles = state.shelf.map(id => getBook(id).title);
      container.innerHTML = `<section class="lab"><header class="lab__head"><p class="eyebrow">Лаборатория 4</p><h3>Список ссылок на книги</h3><p>В <code>shelf.books</code> лежат объекты. Название читается из текущего состояния каждого объекта.</p></header><div class="lab__body">
        <div class="lab__controls">${button('rename', 'first.rename("Python")', true)}${button('add', 'shelf.add(Book("Docker"))')}${button('reset', 'Сбросить')}</div>
        <div class="lab__grid"><div><h4>shelf.books</h4><ol class="shelf-list">${state.shelf.map((id, index) => `<li>[${index}] <span class="ref-arrow">→ Book #${id}</span> <code>${esc(getBook(id).title)}</code></li>`).join('')}</ol><p><code>titles() → ${esc(JSON.stringify(shelfTitles))}</code></p></div><div><h4>Объекты Book</h4>${state.books.map(book => `<span class="book-chip">#${book.id} title=${esc(JSON.stringify(book.title))}</span>`).join('')}</div></div>
        <p class="lab__status" aria-live="polite">${esc(state.message)}</p></div></section>`;
    }
    reset();
    container.onclick = event => {
      const target = event.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;
      if (action === 'rename') { getBook(1).title = 'Python'; state.message = 'Изменён Book #1. Полка читает из него новое название.'; }
      if (action === 'add') { if (!getBook(3)) { state.books.push({ id: 3, title: 'Docker' }); state.shelf.push(3); } state.message = 'В список полки добавлена ссылка на новый Book #3.'; }
      if (action === 'reset') reset();
      render();
    };
    render();
  }

  function classData(container) {
    let state;
    const reset = () => { state = { fund: 'F1', aFund: null, members: [], message: 'fund и members пока читаются из класса.' }; };
    const shownFund = who => who === 'a' && state.aFund !== null ? state.aFund : state.fund;
    function render() {
      container.innerHTML = `<section class="lab"><header class="lab__head"><p class="eyebrow">Лаборатория 5</p><h3>Атрибут класса и атрибут экземпляра</h3><p>Присваивание через <code>a</code> создаёт собственное поле. Изменяемый список класса остаётся общим.</p></header><div class="lab__body">
        <div class="lab__controls">${button('shadow', 'a.fund = "F2"', true)}${button('class-fund', 'Reader.fund = "F3"')}${button('add-a', 'a.add("Ира")')}${button('add-b', 'b.add("Мира")')}${button('reset', 'Сбросить')}</div>
        <div class="shared-line"><strong>Reader · атрибуты класса</strong><code>fund = ${esc(JSON.stringify(state.fund))}</code><code>members = ${esc(JSON.stringify(state.members))}</code></div>
        <div class="lab__grid">${objectCard('Reader a', [['a.fund', JSON.stringify(shownFund('a'))], ['собственное fund', state.aFund === null ? 'нет' : 'есть'], ['a.members', JSON.stringify(state.members)]])}${objectCard('Reader b', [['b.fund', JSON.stringify(shownFund('b'))], ['собственное fund', 'нет'], ['b.members', JSON.stringify(state.members)]])}</div>
        <p class="lab__status" aria-live="polite">${esc(state.message)}</p></div></section>`;
    }
    reset();
    container.onclick = event => {
      const target = event.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;
      if (action === 'shadow') { state.aFund = 'F2'; state.message = 'У a появилось собственное fund = "F2".'; }
      if (action === 'class-fund') { state.fund = 'F3'; state.message = 'Reader.fund изменён. b читает F3, a сохраняет собственное значение при его наличии.'; }
      if (action === 'add-a') { state.members.push('Ира'); state.message = 'Ира добавлена в общий список Reader.members.'; }
      if (action === 'add-b') { state.members.push('Мира'); state.message = 'Мира добавлена в тот же список Reader.members.'; }
      if (action === 'reset') reset();
      render();
    };
    render();
  }

  const labs = { objects, constructor, methods, containers: containerLab, classdata: classData };
  window.OopLabs = {
    mount(container, name) {
      if (!container) throw new TypeError('OopLabs.mount: отсутствует контейнер.');
      if (!labs[name]) throw new Error(`OopLabs.mount: неизвестная лаборатория ${name}.`);
      container.innerHTML = '';
      labs[name](container);
    }
  };
}());
