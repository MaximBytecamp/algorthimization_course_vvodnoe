(() => {
  const { letters, support, pickup, workshop, methods } = OopPractice;
  const letterTasks = letter => letter.groups?.flatMap(group => group.tasks) ?? methods;
  const letterPages = letter => letter.groups ?? methods;
  const tasks = letters.flatMap(letterTasks);
  const taskById = Object.fromEntries(tasks.map(task => [task.id, task]));
  const total = tasks.length;
  const key = 'mdk0101-oop08-praktikum-v3';
  const $ = id => document.getElementById(id);
  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const normalizeLine = value => value.trim().replace(/\s+/g, ' ');
  const normalizeAnswer = (value, mode) => mode === 'patch'
    ? (value.replace(/#[^\n]*$/, '').trim().match(/[A-Za-z_]\w*|\d+|>=|<=|==|!=|[^\s]/g) || []).join(' ')
    : value.trim().split('\n').map(normalizeLine).join('\n');
  const blank = () => ({
    view: 'review', pages: {}, answers: {}, comment: '', drafts: {}, submitted: false, started: false
  });
  let canSave = true;
  let frame;
  let checkId = 0;
  let running = null;
  let statusMethod = null;
  let runStatus = '';

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (!saved) return blank();
      const restored = {
        started: saved.started === true,
        submitted: saved.submitted === true,
        view: letters.some(letter => letter.id === saved.view) ? saved.view : 'results',
        pages: {},
        answers: {},
        comment: typeof saved.comment === 'string' ? saved.comment.slice(0, 1200) : '',
        drafts: {}
      };
      for (const letter of letters) {
        const index = saved.pages?.[letter.id];
        if (Number.isInteger(index) && index >= 0 && index < letterPages(letter).length) restored.pages[letter.id] = index;
      }
      for (const task of tasks) {
        const answer = saved.answers?.[task.id];
        if (!task.tests && typeof answer === 'string') restored.answers[task.id] = answer.slice(0, 240);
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
    const answer = state.answers[task.id] || '';
    if (task.parts) return task.parts.every((_, index) => answer.split('\n')[index]?.trim());
    return Boolean(answer.trim());
  }
  function correct(task) {
    if (task.tests) {
      const checks = draft(task).check?.result?.results;
      const expected = [...task.tests.matchAll(/^def test_/gm)].length;
      return Array.isArray(checks) && checks.length === expected && checks.every(([, ok]) => ok === true);
    }
    const raw = state.answers[task.id] || '';
    const answer = normalizeAnswer(task.prefix?.endsWith(': ') ? raw.replace(/\s*,\s*/g, ' ') : raw, task.mode);
    return [task.answer, ...(task.alternatives || [])].some(value => normalizeAnswer(value, task.mode) === answer);
  }
  const filled = () => tasks.filter(answered).length;
  const code = text => `<pre class="code"><code>${text.trimEnd().split('\n').map(line => line.includes('# FIXME')
    ? `<mark class="fix-line">${escape(line)}</mark>` : escape(line)).join('\n')}</code></pre>`;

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
      `<button type="button" class="letter-tab" data-view="${item.id}" aria-current="${state.view === item.id ? 'step' : 'false'}"><span class="mail-icon" aria-hidden="true"></span><span>${index + 1}. ${item.title}</span><span class="nav-state" id="count-${item.id}"></span></button>`
    ).join('') + (state.submitted ? `<button type="button" data-view="results" aria-current="${state.view === 'results' ? 'step' : 'false'}">Рецензия</button>` : '');

    $('brief-view').innerHTML = letter
      ? `<section class="brief-card"><h3>${letter.from}</h3><p>${letter.brief}</p></section>
         <details class="hint"><summary>Подсказка</summary><p>${letter.hint}</p>
         <a href="${letter.theory}" target="_blank" rel="noopener">Открыть главу справочника</a></details>`
      : '';
    updateProgress();
  }

  function answerControl({ id, data, value, options, placeholder, numeric }) {
    const attributes = `class="short-answer" id="${id}" ${data}`;
    if (options) {
      const entries = [...options];
      if (value && !entries.some(([key]) => key === value)) entries.push([value, value]);
      return `<select ${attributes} ${state.submitted ? 'disabled' : ''}>
        <option value="">Выберите</option>
        ${entries.map(([key, label]) => `<option value="${escape(key)}" ${key === value ? 'selected' : ''}>${escape(label)}</option>`).join('')}
      </select>`;
    }
    return `<input ${attributes} value="${escape(value)}" placeholder="${escape(placeholder || '')}" ${numeric ? 'inputmode="numeric"' : ''}
      maxlength="240" spellcheck="false" autocomplete="off" ${state.submitted ? 'readonly' : ''}>`;
  }

  function reviewMarkup(group, showComment) {
    const [log, patch] = group.tasks;
    const lines = (state.answers[log.id] || '').split('\n');
    const snippet = group.code.slice(support.length).replace(/^\n+/, '');
    const target = snippet.split('\n').find(line => line.includes('# FIXME'))?.trim() || '';
    const placeholder = target.startsWith('if ') ? 'if …:' : target.startsWith('return ') ? 'return …' : 'Одна строка Python';
    return `<article class="task">
      <p class="task-instruction">${group.intro}</p>
      <div class="code-wrap" aria-label="Фрагмент класса и вызовы для проверки">${code(snippet)}</div>
      <details class="base-code"><summary>Полная программа</summary><div class="code-wrap">${code(group.code)}</div></details>
      <fieldset class="review-fields">
        <legend>${tasks.indexOf(log) + 1}. ${log.title}</legend>
        <div class="response-pair">${log.parts.map((part, index) => {
          const id = `${log.id}-${index}`;
          const control = answerControl({ ...part, id, data: `data-part="${log.id}"`, value: lines[index] || '' });
          return `<label class="response-field" for="${id}"><span>${part.label}</span>${control}</label>`;
        }).join('')}</div>
      </fieldset>
      <label class="field-label" for="${patch.id}">${tasks.indexOf(patch) + 1}. ${patch.title}</label>
      <p id="help-${patch.id}" class="helper">${patch.ask}</p>
      ${answerControl({
        id: patch.id, data: `data-answer="${patch.id}" aria-describedby="help-${patch.id}"`,
        value: state.answers[patch.id] || '', placeholder
      })}
    </article>${showComment ? `<details class="base-code"><summary>Комментарий к ревью · по желанию</summary>
      <label class="field-label" for="comment">Как повторить одну из ошибок</label>
      <textarea id="comment" maxlength="1200" ${state.submitted ? 'readonly' : ''}>
${escape(state.comment)}</textarea>
    </details>` : ''}`;
  }

  const eventOptions = {
    receive: [['принята', 'принята'], ['нет места', 'нет места']],
    'hand-out': [['выдана', 'выдана'], ['не найдена', 'не найдена']]
  };

  function journalValue(task) {
    let value = normalizeLine(state.answers[task.id] || '');
    if (task.prefix && value.startsWith(task.prefix)) value = value.slice(task.prefix.length);
    if (task.suffix && value.endsWith(task.suffix)) value = value.slice(0, -task.suffix.length);
    return value;
  }

  function journalMarkup(group) {
    return `<article class="task">
      <p class="task-instruction">${group.intro}</p>
      <div class="code-wrap">${code(group.code)}</div>
      <details class="base-code"><summary>Как работают операции</summary>
        <p><code>receive</code> кладёт посылку на полку, если есть место. <code>hand_out</code> убирает посылку по номеру. <code>label()</code> печатает остаток.</p>
        <div class="code-wrap">${code(pickup)}</div>
      </details>
      <table class="trace-table">
        <caption>Дополните журнал</caption>
        <thead><tr><th scope="col">Операция</th><th scope="col">Запись</th></tr></thead>
        <tbody>${group.tasks.map(task => `<tr>
          <th scope="row"><label for="${task.id}">${tasks.indexOf(task) + 1}. ${task.title}</label></th>
          <td><div class="journal-entry">
            ${task.prefix ? `<code id="prefix-${task.id}">${escape(task.prefix.trim())}</code>` : ''}
            ${answerControl({
              id: task.id, data: `data-journal="${task.id}"${task.prefix ? ` aria-describedby="prefix-${task.id}"` : ''}`, value: journalValue(task),
              options: eventOptions[task.event], placeholder: task.suffix ? 'Номер посылки' : 'Номера через пробел'
            })}
            ${task.suffix ? `<code>${escape(task.suffix.trim())}</code>` : ''}
          </div></td>
        </tr>`).join('')}</tbody>
      </table>
    </article>`;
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
    const title = item.title || item.signature.slice(4, item.signature.indexOf('('));
    const body = letter.id === 'review' ? reviewMarkup(item, last)
      : letter.id === 'predict' ? journalMarkup(item) : methodMarkup(item);
    $('case-view').innerHTML = `<header class="case-header">
      <p class="section-label">${letter.title} · ${letter.groups ? 'Случай' : 'Метод'} ${pageIndex + 1} из ${pages.length}</p>
      <h2 tabindex="-1" id="case-heading">${escape(title)}</h2></header>
      ${body}
      <div class="answer-actions">
        ${pageIndex ? `<button class="button button-secondary" type="button" data-case="${pageIndex - 1}">Назад</button>` : ''}
        ${!last ? `<button class="button button-primary" type="button" data-case="${pageIndex + 1}">${letter.groups ? 'Следующий случай' : 'Следующий метод'}</button>`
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

  function runInFrame(method, source) {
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
        type: 'practice-run', id, base: workshop, signature: method.signature, body: source, tests: method.tests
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
      frame.src = 'runner.html?v=workshop';
      document.body.append(frame);
    });
  }

  async function runMethod(method) {
    const source = draft(method).body;
    if (running || state.submitted || !source.trim()) return;
    running = method.id;
    statusMethod = method.id;
    runStatus = 'Запуск Python…';
    renderRunStatus();
    const result = await runInFrame(method, source);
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
          lines.push(`### ${tasks.indexOf(task) + 1}. ${task.title}`, '', correct(task) ? 'Верно.' : 'Неверно.', '', ...reportCode(state.answers[task.id] || 'Нет ответа.', task.mode === 'patch' ? 'python' : 'text'));
        }
        lines.push('');
      }
    }
    lines.push('## Комментарий к ревью', '', state.comment.trim() || 'Комментарий не заполнен.', '', '## Брони мастерской', '');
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
        go('review');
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
        statusMethod = null;
        runStatus = '';
        go('review');
        break;
    }
  });

  document.addEventListener('input', event => {
    if (state.submitted) return;
    const input = event.target;
    if (input.dataset.part) {
      const task = taskById[input.dataset.part];
      state.answers[task.id] = task.parts.map((_, index) => $(`${task.id}-${index}`).value).join('\n');
    } else if (input.dataset.journal) {
      const task = taskById[input.dataset.journal];
      const value = input.value.trim();
      state.answers[task.id] = value ? (task.prefix || '') + value + (task.suffix || '') : '';
    } else if (input.dataset.answer && taskById[input.dataset.answer]) {
      state.answers[input.dataset.answer] = input.value;
    } else if (input.id === 'comment') {
      state.comment = input.value;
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
