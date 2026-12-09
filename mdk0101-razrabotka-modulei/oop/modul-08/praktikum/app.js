(() => {
  const { letters, support, pickup, workshop, methods } = OopPractice;
  const letterTasks = letter => letter.groups?.flatMap(group => group.tasks) ?? methods;
  const letterPages = letter => letter.groups ?? methods;
  const tasks = letters.flatMap(letterTasks);
  const taskById = Object.fromEntries(tasks.map(task => [task.id, task]));
  const total = tasks.length;
  const key = 'mdk0101-oop08-praktikum-v4';
  const assemblies = letters.find(letter => letter.id === 'assemble').groups;
  const assemblyById = Object.fromEntries(assemblies.map(item => [item.tasks[0].id, item]));
  const assemblyRuns = new Map();
  const slotPattern = /^( *)\[(\d+)\]$/;
  const $ = id => document.getElementById(id);
  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const normalizeLine = value => value.trim().replace(/\s+/g, ' ');
  const blank = () => ({
    view: 'predict', pages: {}, answers: {}, drafts: {}, submitted: false, started: false
  });
  let canSave = true;
  let frame;
  let checkId = 0;
  let running = null;
  let statusMethod = null;
  let runStatus = '';

  function load() {
    try {
      const current = JSON.parse(localStorage.getItem(key));
      const previous = current ? null : JSON.parse(localStorage.getItem('mdk0101-oop08-praktikum-v3'));
      const saved = current || (previous?.submitted === false ? previous : null);
      if (!saved) return blank();
      const restored = {
        started: saved.started === true,
        submitted: saved.submitted === true,
        view: letters.some(letter => letter.id === saved.view) ? saved.view : saved.submitted ? 'results' : 'predict',
        pages: {},
        answers: {},
        drafts: {}
      };
      for (const letter of letters) {
        const index = saved.pages?.[letter.id];
        if (Number.isInteger(index) && index >= 0 && index < letterPages(letter).length) restored.pages[letter.id] = index;
      }
      for (const task of tasks) {
        const answer = saved.answers?.[task.id];
        if (!task.tests && typeof answer === 'string' && (!task.options || task.options.includes(answer))) {
          restored.answers[task.id] = answer.slice(0, 240);
        }
      }
      for (const method of methods) {
        const entry = saved.drafts?.[method.id];
        if (typeof entry?.body !== 'string') continue;
        const body = entry.body.slice(0, 4000);
        restored.drafts[method.id] = { body, check: entry.check?.source === body ? entry.check : null };
      }
      return restored;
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

  const draft = method => state.drafts[method.id] ?? { body: '', check: null };
  function answered(task) {
    if (task.tests) return Boolean(draft(task).body.trim());
    return Boolean(state.answers[task.id]?.trim());
  }
  function correct(task) {
    if (task.tests) {
      const checks = draft(task).check?.result?.results;
      const expected = [...task.tests.matchAll(/^def test_/gm)].length;
      return Array.isArray(checks) && checks.length === expected && checks.every(([, ok]) => ok === true);
    }
    const raw = state.answers[task.id] || '';
    const answer = !task.options && task.answer.includes(': ') ? raw.replace(/\s*,\s*/g, ' ') : raw;
    return normalizeLine(answer) === task.answer;
  }
  const filled = () => tasks.filter(answered).length;
  const code = text => `<pre class="code"><code>${escape(text.trimEnd())}</code></pre>`;

  function updateProgress() {
    const count = filled();
    $('progress-text').textContent = `Заполнено ${count} из ${total}`;
    $('progress-bar').style.width = `${count / total * 100}%`;
    $('storage-status').textContent = canSave ? 'Ответы сохраняются в этом браузере.' : 'Автосохранение недоступно. Скачайте отчёт перед закрытием страницы.';
    for (const letter of letters) {
      const groupTasks = letterTasks(letter);
      const count = groupTasks.filter(answered).length;
      $(`count-${letter.id}`).textContent = `${count}/${groupTasks.length}`;
    }
  }

  function renderSidebar(letter) {
    $('case-nav').innerHTML = letters.map((item, index) =>
      `<button type="button" class="letter-tab" data-view="${item.id}" aria-current="${state.view === item.id ? 'step' : 'false'}"><span class="letter-index" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span><span>${item.title}</span><span class="nav-state" id="count-${item.id}"></span></button>`
    ).join('') + (state.submitted ? `<button type="button" data-view="results" aria-current="${state.view === 'results' ? 'step' : 'false'}">Рецензия</button>` : '');

    $('brief-view').innerHTML = letter
      ? `<section class="brief-card"><h3>${letter.from}</h3><p>${letter.brief}</p></section>
         <details class="hint"><summary>Подсказка</summary><p>${letter.hint}</p>
         <a href="${letter.theory}" target="_blank" rel="noopener">Глава справочника</a></details>`
      : '';
    updateProgress();
  }

  function predictionMarkup(group) {
    return `<article class="task">
      <p class="task-instruction">${group.intro}</p>
      <details class="base-code"><summary>Код классов Parcel и PickupPoint</summary>
        <div class="code-wrap">${code(pickup)}</div>
      </details>
      <div class="code-wrap">${code(group.code)}</div>
      <fieldset class="prediction-fields">
        <legend>Что выведет программа?</legend>
        <p class="helper">По одной строке вывода в каждое поле.</p>
        ${group.tasks.map((task, index) => `<label class="prediction-line" for="${task.id}">
          <span>Строка ${index + 1}</span>
          <input class="short-answer" id="${task.id}" data-answer="${task.id}" value="${escape(state.answers[task.id] || '')}"
            maxlength="240" spellcheck="false" autocomplete="off" ${state.submitted ? 'readonly' : ''}>
        </label>`).join('')}
      </fieldset>
    </article>`;
  }

  function assembledSource(group) {
    if (!group.tasks.every(answered)) return '';
    return group.code.split('\n').map(line => {
      const match = slotPattern.exec(line);
      if (!match) return line;
      return match[1] + state.answers[group.tasks[Number(match[2]) - 1].id];
    }).join('\n');
  }

  function assemblyMarkup(group) {
    const id = group.tasks[0].id;
    const snippet = group.code.slice(support.length).replace(/^\n+/, '');
    const source = snippet.split('\n').map(line => {
      const match = slotPattern.exec(line);
      if (!match) return `<div class="assembly-line">${escape(line) || '&#32;'}</div>`;
      const task = group.tasks[Number(match[2]) - 1];
      const saved = state.answers[task.id];
      return `<div class="assembly-gap" style="--indent:${match[1].length}ch">
        <label class="assembly-label" for="${task.id}">${match[2]}</label>
        <select id="${task.id}" data-answer="${task.id}" data-assembly="${id}" aria-label="Фрагмент ${match[2]}: ${escape(task.title)}" ${state.submitted ? 'disabled' : ''}>
          <option value="">Выберите строку кода</option>
          ${task.options.map(option => `<option value="${escape(option)}" ${saved === option ? 'selected' : ''}>${escape(option)}</option>`).join('')}
        </select>
      </div><div class="assembly-preview" id="preview-${task.id}" aria-hidden="true">${escape(saved || '')}</div>`;
    }).join('');
    return `<article class="task">
      <p class="task-instruction">${group.intro}</p>
      <figure class="expected-output"><figcaption>Нужный вывод</figcaption>${code(group.expected)}</figure>
      <p class="helper">Выберите строки для пропусков 1 и 2.</p>
      <details class="base-code"><summary>Определения классов</summary><div class="code-wrap">${code(support)}</div></details>
      <div class="assembly-code" aria-label="Код с пропусками">${source}</div>
      ${state.submitted ? '' : `<button id="run-${id}" data-assemble="${id}" class="button button-primary assembly-run" type="button">Запустить программу</button>`}
      <p id="status-${id}" class="helper" role="status"></p><div id="results-${id}"></div>
    </article>`;
  }

  function assemblyResultMarkup(group, result) {
    if (!result) return '';
    if (result.fatal) return `<p class="result-check">Ошибка запуска</p><pre class="output">${escape(result.fatal)}</pre>`;
    const matches = result.out.trim() === group.expected;
    return `<figure class="execution-output"><figcaption class="${matches ? 'result-ok' : 'result-check'}">${matches ? 'Вывод совпал' : 'Вывод отличается'}</figcaption>
      ${code(result.out || '(пустой вывод)')}</figure>`;
  }

  function checkMarkup(result) {
    if (!result) return '';
    if (result.fatal) return `<p class="result-check">Ошибка запуска</p><pre class="output">${escape(result.fatal)}</pre>`;
    const rows = result.results ?? [];
    return `<p class="check-count">Пройдено ${rows.filter(([, ok]) => ok).length} из ${rows.length} проверок</p>
      <ul class="check-list">${rows.map(([, ok, title, detail]) =>
        `<li><strong class="${ok ? 'result-ok' : 'result-check'}">${ok ? 'Пройдено' : 'Ошибка'}</strong>
        <span>${escape(title)}</span>${detail ? `<p>${escape(detail)}</p>` : ''}</li>`
      ).join('')}</ul>${result.out ? `<p>Вывод Python</p><pre class="output">${escape(result.out)}</pre>` : ''}`;
  }

  function methodMarkup(method) {
    const { id, signature, intro, example } = method;
    return `<article class="task method-task">
      <p>${escape(intro)}</p>
      <div class="method-example">
        <p>${escape(example[0])}</p>
        <dl class="response-pair"><div><dt>Вызов</dt><dd><code>${escape(example[1])}</code></dd></div>
          <div><dt>Результат</dt><dd>${escape(example[2])}</dd></div></dl>
      </div>
      <label class="field-label" for="body-${id}">${tasks.indexOf(method) + 1}. Код внутри метода</label>
      <p class="helper" id="method-help">Строка <code>def</code> уже написана. В заготовке замените <code>pass</code>.</p>
      <div class="editor"><pre class="code"><code>${escape(signature)}</code></pre>
        <textarea id="body-${id}" data-method="${id}" aria-describedby="method-help" spellcheck="false" autocapitalize="off" wrap="off" maxlength="4000" ${state.submitted ? 'readonly' : ''}>
${escape(draft(method).body)}</textarea>
      </div>
      ${state.submitted ? '' : `<div class="method-buttons">
        <button id="starter-${id}" data-starter="${id}" class="button button-secondary" type="button">Вставить заготовку</button>
        <button id="run-${id}" data-run="${id}" class="button button-primary" type="button">Запустить проверки</button>
      </div>`}
      <p id="status-${id}" class="helper" role="status"></p><div id="results-${id}">${checkMarkup(draft(method).check?.result)}</div>
      <details class="method-hint"><summary>Подсказка по шагам</summary>
        <ol>${method.steps.map(step => `<li>${escape(step)}</li>`).join('')}</ol>
      </details>
      <details class="base-code"><summary>Код класса Workshop</summary><div class="code-wrap">${code(workshop)}</div></details>
    </article>`;
  }

  function renderRunStatus() {
    for (const [id, group] of Object.entries(assemblyById)) {
      const button = $(`run-${id}`);
      const status = $(`status-${id}`);
      const results = $(`results-${id}`);
      if (button) button.disabled = Boolean(running) || !group.tasks.every(answered);
      if (status) status.textContent = statusMethod === id ? runStatus : '';
      if (results) results.innerHTML = assemblyResultMarkup(group, assemblyRuns.get(id));
    }
    for (const method of methods) {
      const { id } = method;
      const button = $(`run-${id}`);
      const starter = $(`starter-${id}`);
      const status = $(`status-${id}`);
      const results = $(`results-${id}`);
      if (button) button.disabled = Boolean(running) || !draft(method).body.trim();
      if (starter) starter.disabled = Boolean(draft(method).body.trim());
      if (status) status.textContent = statusMethod === id ? runStatus : '';
      if (results) results.innerHTML = checkMarkup(draft(method).check?.result);
    }
  }

  function resultsMarkup() {
    const score = tasks.filter(correct).length;
    const perLetter = letters.map(letter => {
      const groupTasks = letterTasks(letter);
      return `<li>${letter.title} <strong>${groupTasks.filter(correct).length} / ${groupTasks.length}</strong></li>`;
    }).join('');
    const review = letters.filter(letter => letter.groups).map(letter =>
      `<h3>${letter.title}</h3>` + letter.groups.map(group => `<article class="result-item">
        <h4>${group.title}</h4>
        ${group.tasks.map(task => `<div class="question-review">
          <p><strong>${tasks.indexOf(task) + 1}. ${task.title}</strong> · <span class="${correct(task) ? 'result-ok' : 'result-check'}">${correct(task) ? 'Верно' : 'Неверно'}</span></p>
          <p class="student-answer">Ваш ответ: ${escape(state.answers[task.id] || 'нет ответа')}</p>
          <p class="result-answer">Верный ответ: <strong>${escape(task.answer)}</strong></p><p>${task.explain}</p>
        </div>`).join('')}
      </article>`).join('')
    ).join('');
    return `<header class="case-header"><h2 tabindex="-1" id="case-heading">Рецензия</h2></header>
      <div class="result-summary"><div><p class="score">${score} / ${total}</p><p class="score-label">баллов</p></div><ul>${perLetter}</ul></div>
      <section class="result-section">${review}
        <h3>Брони мастерской</h3>
        ${methods.map(method => {
          const checked = draft(method).check;
          const implementation = method.signature + '\n' + method.solution.split('\n').map(line => '    ' + line).join('\n');
          return `<article class="result-item"><h4>${tasks.indexOf(method) + 1}. <code>${escape(method.signature)}</code></h4>
            ${checked ? checkMarkup(checked.result) : '<p>Код сдан без проверки.</p>'}
            <p>${method.explanation}</p><div class="code-wrap">${code(implementation)}</div></article>`;
        }).join('')}
      </section>
      <div class="result-actions"><button id="export-report" class="button button-primary" type="button">Скачать отчёт .md</button><button id="retry-button" class="button button-secondary" type="button">Новая попытка</button></div>`;
  }

  function render() {
    document.body.classList.toggle('work-mode', state.started);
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
    const pages = letterPages(letter);
    const pageIndex = state.pages[letter.id] || 0;
    const item = pages[pageIndex];
    const last = pageIndex === pages.length - 1;
    const number = String(index + 1).padStart(2, '0');
    const title = item.title || item.signature.slice(4, item.signature.indexOf('('));
    const body = letter.id === 'predict' ? predictionMarkup(item)
      : letter.id === 'assemble' ? assemblyMarkup(item) : methodMarkup(item);
    $('case-view').innerHTML = `<header class="case-header">
      <p class="section-label">Письмо ${number} · ${letter.groups ? 'Программа' : 'Метод'} ${pageIndex + 1} из ${pages.length}</p>
      <span class="postage-mark" aria-hidden="true"><span>${number}</span></span>
      <h2 tabindex="-1" id="case-heading">${escape(title)}</h2></header>
      ${body}
      <div class="answer-actions">
        ${pageIndex ? `<button class="button button-secondary" type="button" data-case="${pageIndex - 1}">Назад</button>` : ''}
        ${!last ? `<button class="button button-primary" type="button" data-case="${pageIndex + 1}">${letter.groups ? 'Следующая программа' : 'Следующий метод'}</button>`
          : next ? `<button class="button button-primary" type="button" data-view="${next.id}">Следующее письмо</button>`
          : !state.submitted ? '<button id="open-submit" class="button button-primary" type="button">Перейти к сдаче</button>' : ''}
        ${state.submitted ? '<button class="button button-secondary" type="button" data-view="results">Открыть рецензию</button>' : ''}
      </div>`;
    renderRunStatus();
  }

  function go(view, focusCard = false) {
    state.view = view;
    save();
    render();
    const heading = $('case-heading');
    heading?.focus({ preventScroll: true });
    if (focusCard && heading && window.matchMedia('(max-width: 760px)').matches) {
      heading.parentElement.scrollIntoView({ block: 'start' });
    } else {
      window.scrollTo({ top: 0 });
    }
  }

  function runInFrame(payload) {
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
      const send = () => frame.contentWindow.postMessage({ ...payload, id }, '*');
      if (frame) {
        send();
        return;
      }
      frame = document.createElement('iframe');
      frame.hidden = true;
      frame.title = 'Выполнение Python';
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.addEventListener('load', send, { once: true });
      frame.src = 'runner.html?v=output';
      document.body.append(frame);
    });
  }

  async function runAssembly(id) {
    const group = assemblyById[id];
    const program = assembledSource(group);
    if (running || state.submitted || !program) return;
    running = id;
    statusMethod = id;
    runStatus = 'Запуск Python…';
    assemblyRuns.delete(id);
    renderRunStatus();
    const result = await runInFrame({ type: 'practice-program', program });
    running = null;
    if (assembledSource(group) === program) {
      assemblyRuns.set(id, result);
      runStatus = '';
    } else {
      runStatus = 'Фрагменты изменились. Запустите программу ещё раз.';
    }
    renderRunStatus();
  }

  async function runMethod(method) {
    const source = draft(method).body;
    if (running || state.submitted || !source.trim()) return;
    running = method.id;
    statusMethod = method.id;
    runStatus = 'Запуск Python…';
    renderRunStatus();
    const result = await runInFrame({
      type: 'practice-run', base: workshop, signature: method.signature, body: source, tests: method.tests
    });
    running = null;
    if (draft(method).body === source) {
      state.drafts[method.id].check = { source, result };
      runStatus = '';
      save();
    } else {
      runStatus = 'Код изменился. Запустите проверку ещё раз.';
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
    $('missing-summary').textContent = missing ? `Без ответа: ${missing} из ${total}.` : `Заполнены все ${total} заданий.`;
    $('check-summary').textContent = `Все проверки прошли ${methods.filter(correct).length} из ${methods.length} методов.`;
    $('submit-dialog').showModal();
  }

  function reportText() {
    const score = tasks.filter(correct).length;
    const lines = ['# Практикум «Три декабрьские заявки»', '', `Результат: ${score} из ${total}.`, ''];
    for (const letter of letters.filter(item => item.groups)) {
      lines.push(`## ${letter.title}`, '');
      for (const group of letter.groups) {
        lines.push(`### ${group.title}`, '');
        for (const task of group.tasks) {
          lines.push(`### ${tasks.indexOf(task) + 1}. ${task.title}`, '', correct(task) ? 'Верно.' : 'Неверно.', '', ...reportCode(state.answers[task.id] || 'Нет ответа.', task.options ? 'python' : 'text'));
        }
        lines.push('');
      }
    }
    lines.push('## Брони мастерской', '');
    for (const method of methods) {
      const { body, check } = draft(method);
      lines.push(`### ${method.signature}`, '');
      if (body.trim()) lines.push(...reportCode(body, 'python'));
      const result = check?.result;
      if (result?.results) {
        for (const [, ok, title, detail] of result.results) lines.push(`- ${title}: ${ok ? 'пройдено' : detail || 'не пройдено'}`);
      } else {
        lines.push(result?.fatal || 'Код сдан без проверки.');
      }
      lines.push('');
    }
    return lines.join('\n') + '\n';
  }

  function reportCode(text, language) {
    const fence = '`'.repeat(Math.max(3, ...[...text.matchAll(/`+/g)].map(match => match[0].length + 1)));
    return [fence + language, text, fence, ''];
  }

  function exportReport() {
    const url = URL.createObjectURL(new Blob([reportText()], { type: 'text/markdown;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'praktikum-oop-dekabrskie-zayavki.md';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.open) {
      state.started = true;
      return go(button.dataset.open);
    }
    if (button.dataset.view) return go(button.dataset.view);
    if (button.dataset.case !== undefined) {
      state.pages[state.view] = Number(button.dataset.case);
      return go(state.view, true);
    }
    if (button.dataset.run) return runMethod(taskById[button.dataset.run]);
    if (button.dataset.assemble) return runAssembly(button.dataset.assemble);
    if (button.dataset.starter && !state.submitted) {
      const method = taskById[button.dataset.starter];
      if (draft(method).body.trim()) return;
      const input = $(`body-${method.id}`);
      input.value = method.starter;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
      const start = input.value.indexOf('    pass');
      input.setSelectionRange(start + 4, start + 8);
      return;
    }
    switch (button.id) {
      case 'start-button':
        state.started = true;
        go('predict');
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
        assemblyRuns.clear();
        state.started = true;
        statusMethod = null;
        runStatus = '';
        go('predict');
        break;
    }
  });

  document.addEventListener('input', event => {
    if (state.submitted) return;
    const input = event.target;
    if (input.dataset.answer && taskById[input.dataset.answer]) {
      state.answers[input.dataset.answer] = input.value;
      if (input.dataset.assembly) {
        const id = input.dataset.assembly;
        $(`preview-${input.dataset.answer}`).textContent = input.value;
        assemblyRuns.delete(id);
        if (statusMethod === id) runStatus = running === id ? 'Выполняется предыдущая сборка…' : '';
        renderRunStatus();
      }
    } else if (input.dataset.method) {
      const id = input.dataset.method;
      state.drafts[id] = { body: input.value, check: null };
      if (statusMethod === id) runStatus = running === id ? 'Проверяется предыдущая версия кода…' : '';
      renderRunStatus();
    } else return;
    save();
    updateProgress();
  });

  document.addEventListener('keydown', event => {
    const input = event.target;
    if (event.key !== 'Enter' || event.isComposing || !input.dataset.method || input.readOnly) return;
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
