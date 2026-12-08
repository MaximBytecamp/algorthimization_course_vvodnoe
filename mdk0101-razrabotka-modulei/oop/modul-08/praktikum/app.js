(() => {
  const { letters, library, signature, solution, tests } = LibraryPractice;
  const tasks = letters.flatMap(letter => letter.groups?.flatMap(group => group.tasks) ?? []);
  const taskById = Object.fromEntries(tasks.map(task => [task.id, task]));
  const total = tasks.length + 1;
  const key = 'mdk0101-oop08-praktikum-v2';
  const $ = id => document.getElementById(id);
  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const normalize = value => value.trim().replace(/\s+/g, ' ');
  const blank = () => ({
    view: 'review', answers: {}, comment: '', body: '', check: null, submitted: false, started: false
  });
  let canSave = true;
  let frame;
  let checkId = 0;
  let running = false;
  let runStatus = '';

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (!saved) return blank();
      const answers = Object.fromEntries(tasks
        .filter(task => typeof saved.answers?.[task.id] === 'string')
        .map(task => [task.id, saved.answers[task.id].slice(0, 100)]));
      const body = typeof saved.body === 'string' ? saved.body.slice(0, 4000) : '';
      return {
        started: saved.started === true,
        submitted: saved.submitted === true,
        view: letters.some(letter => letter.id === saved.view) ? saved.view : 'results',
        answers,
        comment: typeof saved.comment === 'string' ? saved.comment.slice(0, 1200) : '',
        body,
        check: saved.check?.source === body ? saved.check : null
      };
    } catch {
      return blank();
    }
  }

  let state = load();

  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      canSave = true;
    } catch {
      canSave = false;
    }
  }

  const answered = task => Boolean(state.answers[task.id]?.trim());
  const correct = task => normalize(state.answers[task.id] || '') === task.answer;
  const passed = () => {
    const checks = state.check?.result?.results;
    return Array.isArray(checks) && checks.length === 5 && checks.every(([, ok]) => ok === true);
  };
  const filled = () => tasks.filter(answered).length + Number(Boolean(state.body.trim()));
  const code = text => `<pre class="code"><code>${escape(text.trimEnd())}</code></pre>`;

  function updateProgress() {
    const count = filled();
    $('progress-text').textContent = `${count} из ${total} заданий заполнено`;
    $('progress-bar').style.width = `${count / total * 100}%`;
    $('storage-status').textContent = canSave ? 'Ответы сохраняются в этом браузере.' : 'Автосохранение недоступно. Скачайте отчёт перед закрытием страницы.';
    for (const letter of letters) {
      const groupTasks = letter.groups?.flatMap(group => group.tasks);
      const count = groupTasks ? groupTasks.filter(answered).length : Number(Boolean(state.body.trim()));
      $(`count-${letter.id}`).textContent = `${count}/${groupTasks?.length ?? 1}`;
    }
  }

  function renderSidebar(letter) {
    $('case-nav').innerHTML = letters.map((item, index) =>
      `<button type="button" data-view="${item.id}" aria-current="${state.view === item.id ? 'step' : 'false'}"><span class="nav-number">${index + 1}</span><span>${item.title}</span><span class="nav-state" id="count-${item.id}"></span></button>`
    ).join('') + (state.submitted ? `<button type="button" data-view="results" aria-current="${state.view === 'results' ? 'step' : 'false'}">Рецензия</button>` : '');

    $('brief-view').innerHTML = letter
      ? `<section class="brief-card"><p class="section-label">${letter.from}</p><h3>Письмо из библиотеки</h3><p>${letter.brief}</p></section>
         <details class="hint"><summary>Подсказка к письму</summary><p>${letter.hint}</p>
         ${letter.id === 'predict' ? `<p>После <code>book = Book("Git")</code> и <code>books = [book]</code> обе ссылки ведут к одной книге.</p>
           <dl class="reference-map"><dt><code>book</code></dt><dd>→ <code>Book("Git")</code></dd>
           <dt><code>books[0]</code></dt><dd>→ тот же экземпляр</dd></dl>` : ''}
         <a href="${letter.theory}" target="_blank" rel="noopener">Открыть главу справочника</a></details>`
      : '<section class="brief-card"><h3>Рецензия готова</h3><p>Скачайте отчёт и передайте его преподавателю.</p></section>';
    updateProgress();
  }

  function taskMarkup(task) {
    const index = tasks.indexOf(task) + 1;
    const answer = state.answers[task.id] || '';
    const disabled = state.submitted ? 'disabled' : '';
    if (task.options) {
      return `<fieldset class="question" ${disabled}>
        <legend>${index}. ${task.title}</legend><p>${task.ask}</p>
        <div class="options">${task.options.map(option => `<label class="option">
          <input type="radio" name="${task.id}" data-answer="${task.id}" value="${escape(option)}" ${answer === option ? 'checked' : ''}>
          <span>${escape(option)}</span>
        </label>`).join('')}</div>
      </fieldset>`;
    }
    return `<div class="question"><label class="field-label" for="${task.id}">${index}. ${task.title}</label>
      <p id="${task.id}-help">${task.ask}</p>
      <input class="short-answer" id="${task.id}" aria-describedby="${task.id}-help" data-answer="${task.id}" maxlength="100" value="${escape(answer)}" autocomplete="off" ${disabled}></div>`;
  }

  function readingMarkup(letter) {
    const groups = letter.groups.map(group => `<article class="task">
      <h3>${group.title}</h3><p class="task-instruction">${group.intro}</p>
      <div class="code-wrap">${code(group.code)}</div>${group.tasks.map(taskMarkup).join('')}
    </article>`).join('');
    if (letter.id !== 'review') return groups;
    return `<dl class="contract" aria-label="Ожидаемые записи журнала в первом примере">
      <div><dt>Ира</dt><dd>1 книга после выдачи</dd></div>
      <div><dt>Мира</dt><dd>0 книг после выдачи Ире</dd></div>
    </dl>` + groups + `<section class="reflection">
      <label class="field-label" for="comment">Комментарий к ревью</label>
      <p class="helper">Объясните, почему первую ошибку исправляют в <code>__init__</code>, а вторую в <code>borrow</code>. Комментарий попадёт в отчёт.</p>
      <textarea id="comment" maxlength="1200" ${state.submitted ? 'readonly' : ''}>
${escape(state.comment)}</textarea>
    </section>`;
  }

  function checkMarkup(result) {
    if (!result) return '';
    if (result.fatal) return `<p class="result-check">Запуск завершился с ошибкой</p><pre class="output">${escape(result.fatal)}</pre>`;
    const rows = result.results ?? [];
    return `<p class="check-count">Пройдено ${rows.filter(([, ok]) => ok).length} из ${rows.length} проверок</p>
      <ul class="check-list">${rows.map(([, ok, title, detail]) =>
        `<li><strong class="${ok ? 'result-ok' : 'result-check'}">${ok ? 'Пройдено' : 'Ошибка'}</strong>
        <span>${escape(title)}</span>${detail ? `<p>${escape(detail)}</p>` : ''}</li>`
      ).join('')}</ul>${result.out ? `<p>Вывод Python</p><pre class="output">${escape(result.out)}</pre>` : ''}`;
  }

  function methodMarkup() {
    return `<article class="task method-task">
      <h3>${total}. Реализуйте <code>return_book</code></h3>
      <p>Параметр <code>book</code> получает экземпляр <code>Book</code>. Проверьте, числится ли этот экземпляр у читателя.</p>
      <dl class="contract">
        <div><dt>Книга есть в <code>self.books</code></dt><dd>Удалите эту книгу и верните <code>True</code>.</dd></div>
        <div><dt>Книги нет в <code>self.books</code></dt><dd>Сохраните список и верните <code>False</code>.</dd></div>
      </dl>
      <details class="base-code"><summary>Код классов Book и Reader</summary><div class="code-wrap">${code(library)}</div></details>
      <label class="field-label" for="method-body">Тело метода</label>
      <div class="editor"><pre class="code"><code>${signature}</code></pre>
        <textarea id="method-body" aria-describedby="method-help" spellcheck="false" autocapitalize="off" maxlength="4000" ${state.submitted ? 'readonly' : ''}>
${escape(state.body)}</textarea>
      </div>
      <p id="method-help" class="helper">Введите строки внутри метода. Для вложенных блоков используйте четыре пробела. При первом запуске Python загружается из интернета.</p>
      ${state.submitted ? '' : '<button id="run-python" class="button button-secondary" type="button">Запустить проверки</button>'}
      <p id="run-status" class="helper" role="status"></p><div id="run-results">${checkMarkup(state.check?.result)}</div>
    </article>`;
  }

  function renderRunStatus() {
    const button = $('run-python');
    if (button) button.disabled = running || !state.body.trim();
    if ($('run-status')) $('run-status').textContent = runStatus;
    if ($('run-results')) $('run-results').innerHTML = checkMarkup(state.check?.result);
  }

  function resultsMarkup() {
    const score = tasks.filter(correct).length + Number(passed());
    const perLetter = letters.map(letter => {
      const groupTasks = letter.groups?.flatMap(group => group.tasks);
      const points = groupTasks ? groupTasks.filter(correct).length : Number(passed());
      return `<li>${letter.title} <strong>${points} / ${groupTasks?.length ?? 1}</strong></li>`;
    }).join('');
    const review = letters.filter(letter => letter.groups).map(letter =>
      `<h3>${letter.title}</h3>` + letter.groups.map(group => `<article class="result-item">
        <h4>${group.title}</h4>
        ${group.tasks.map(task => `<div class="question-review">
          <p><strong>${tasks.indexOf(task) + 1}. ${task.title}</strong> · <span class="${correct(task) ? 'result-ok' : 'result-check'}">${correct(task) ? 'Верно' : 'Нужно повторить'}</span></p>
          <p class="student-answer">Ваш ответ: ${escape(state.answers[task.id] || 'нет ответа')}</p>
          <p>Верный ответ: <strong>${escape(task.answer)}</strong></p><p>${task.explain}</p>
        </div>`).join('')}
      </article>`).join('')
    ).join('');
    return `<header class="case-header"><h2 tabindex="-1" id="case-heading">Рецензия</h2><p>Ответы зафиксированы. Ниже приведены результаты и решения.</p></header>
      <div class="result-summary"><div><p class="score">${score} / ${total}</p><p class="score-label">баллов</p></div><ul>${perLetter}</ul></div>
      <section class="result-section">${review}
        <h3>Метод возврата</h3>
        ${state.check ? checkMarkup(state.check.result) : '<p>Для сданного кода нет результата запуска.</p>'}
        <p>В этом решении ветка отказа завершается до удаления. При успешном возврате <code>remove</code> убирает из списка переданный экземпляр.</p>
        <div class="code-wrap">${code(signature + '\n' + solution.split('\n').map(line => '    ' + line).join('\n'))}</div>
      </section>
      <div class="result-actions"><button id="export-report" class="button button-primary" type="button">Скачать отчёт .md</button><button id="retry-button" class="button button-secondary" type="button">Новая попытка</button></div>`;
  }

  function render() {
    $('intro').hidden = state.started;
    $('app').hidden = !state.started;
    if (!state.started) return;
    const letter = state.submitted && state.view === 'results'
      ? null
      : letters.find(item => item.id === state.view) || letters[0];
    renderSidebar(letter);
    if (!letter) {
      $('case-view').innerHTML = resultsMarkup();
      return;
    }
    const index = letters.indexOf(letter);
    const next = letters[index + 1];
    $('case-view').innerHTML = `<header class="case-header"><p class="section-label">Письмо ${index + 1} из ${letters.length}</p>
      <h2 tabindex="-1" id="case-heading">${letter.title}</h2></header>
      ${letter.groups ? readingMarkup(letter) : methodMarkup()}
      <div class="answer-actions">
        ${next ? `<button class="button button-primary" type="button" data-view="${next.id}">Следующее письмо</button>` : ''}
        ${state.submitted ? '<button class="button button-secondary" type="button" data-view="results">Открыть рецензию</button>' : next ? '' : '<button id="open-submit" class="button button-primary" type="button">Перейти к сдаче</button>'}
      </div>`;
    renderRunStatus();
  }

  function go(view) {
    state.view = view;
    save();
    render();
    $('case-heading')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }

  function runInFrame(source) {
    return new Promise(resolve => {
      const id = ++checkId;
      const receive = event => {
        if (event.source !== frame?.contentWindow || event.data?.id !== id) return;
        if (typeof event.data.status === 'string') {
          runStatus = event.data.status;
          renderRunStatus();
        }
        if (event.data.result) finish(event.data.result);
      };
      const finish = result => {
        clearTimeout(timeout);
        window.removeEventListener('message', receive);
        resolve(result);
      };
      const timeout = setTimeout(() => {
        frame?.remove();
        frame = null;
        finish({ fatal: 'Python не ответил. Проверьте подключение к интернету и повторите запуск.' });
      }, 60000);
      window.addEventListener('message', receive);
      const send = () => frame.contentWindow.postMessage({
        type: 'library-run', id, library, signature, body: source, tests
      }, '*');
      if (frame) {
        send();
        return;
      }
      frame = document.createElement('iframe');
      frame.hidden = true;
      frame.title = 'Выполнение Python';
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.addEventListener('load', send, { once: true });
      frame.src = 'runner.html';
      document.body.append(frame);
    });
  }

  async function runMethod() {
    if (running || state.submitted || !state.body.trim()) return;
    const source = state.body;
    running = true;
    runStatus = 'Запускаются проверки Python…';
    renderRunStatus();
    const result = await runInFrame(source);
    running = false;
    if (state.body === source) {
      state.check = { source, result };
      runStatus = '';
      save();
    } else {
      runStatus = 'Код изменился. Запустите проверки для текущей версии.';
    }
    renderRunStatus();
  }

  function openSubmitDialog() {
    if (running) {
      runStatus = 'Дождитесь окончания проверок, затем откройте сдачу.';
      renderRunStatus();
      return;
    }
    const missing = total - filled();
    $('missing-summary').textContent = missing ? `Пропущено заданий: ${missing}.` : `Заполнены все ${total} заданий.`;
    $('check-summary').textContent = passed() ? 'Метод прошёл все проверки.'
      : state.check ? 'Метод не прошёл все проверки.' : 'Для текущего кода нет результата запуска.';
    $('submit-dialog').showModal();
  }

  function reportText() {
    const score = tasks.filter(correct).length + Number(passed());
    const lines = ['# Практикум «Журнал выдачи библиотеки»', '', `Результат: ${score} из ${total}.`, ''];
    for (const letter of letters.filter(item => item.groups)) {
      lines.push(`## ${letter.title}`, '');
      for (const group of letter.groups) {
        lines.push(`### ${group.title}`, '');
        for (const task of group.tasks) {
          lines.push(`- ${tasks.indexOf(task) + 1}. ${task.title}. Ответ: ${state.answers[task.id] || 'нет ответа'}. ${correct(task) ? 'Верно.' : 'Нужно повторить.'}`);
        }
        lines.push('');
      }
    }
    lines.push('## Комментарий к ревью', '', state.comment.trim() || 'Комментарий не заполнен.', '', '## Тело метода return_book', '');
    if (state.body.trim()) {
      const fence = '`'.repeat(Math.max(3, ...[...state.body.matchAll(/`+/g)].map(match => match[0].length + 1)));
      lines.push(fence + 'python', state.body, fence, '');
    }
    const result = state.check?.result;
    if (result?.results) {
      for (const [, ok, title, detail] of result.results) lines.push(`- ${title}: ${ok ? 'пройдено' : detail}`);
    } else {
      lines.push(result?.fatal || 'Для сданного кода нет результата запуска.');
    }
    return lines.join('\n') + '\n';
  }

  function exportReport() {
    const url = URL.createObjectURL(new Blob([reportText()], { type: 'text/markdown;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'praktikum-biblioteka-modul-08.md';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.view) return go(button.dataset.view);
    switch (button.id) {
      case 'start-button':
        state.started = true;
        go('review');
        break;
      case 'run-python':
        runMethod();
        break;
      case 'open-submit':
        openSubmitDialog();
        break;
      case 'confirm-submit':
        state.submitted = true;
        go('results');
        break;
      case 'export-report':
        exportReport();
        break;
      case 'retry-button':
        $('retry-dialog').showModal();
        break;
      case 'confirm-retry':
        state = blank();
        state.started = true;
        runStatus = '';
        go('review');
        break;
    }
  });

  document.addEventListener('input', event => {
    if (state.submitted) return;
    const input = event.target;
    if (input.dataset.answer && taskById[input.dataset.answer]) {
      state.answers[input.dataset.answer] = input.value;
    } else if (input.id === 'comment') {
      state.comment = input.value;
    } else if (input.id === 'method-body') {
      state.body = input.value;
      state.check = null;
      runStatus = running ? 'Проверяется предыдущая версия кода…' : 'Запустите проверки для текущей версии.';
      renderRunStatus();
    } else return;
    save();
    updateProgress();
  });

  document.addEventListener('keydown', event => {
    const input = event.target;
    if (event.key !== 'Enter' || event.isComposing || input.id !== 'method-body' || input.readOnly) return;
    const before = input.value.slice(0, input.selectionStart);
    const line = before.slice(before.lastIndexOf('\n') + 1);
    const indent = line.match(/^\s*/)[0] + (line.trimEnd().endsWith(':') ? '    ' : '');
    const insertion = '\n' + indent;
    if (input.value.length - (input.selectionEnd - input.selectionStart) + insertion.length > input.maxLength) return;
    event.preventDefault();
    input.setRangeText(insertion, input.selectionStart, input.selectionEnd, 'end');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });

  render();
})();
