const el = (id) => document.getElementById(id);
let t,
  tab = 0,
  file = "main.py",
  timer;
const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function save(name, bytes) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([bytes], {
      type: name.endsWith(".zip")
        ? "application/zip"
        : "text/plain;charset=utf-8",
    }),
  );
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function notice(s) {
  el("note").textContent = s;
  clearTimeout(timer);
  timer = setTimeout(() => (el("note").textContent = ""), 2500);
}
async function copyCode(f) {
  const txt = t.files[f];
  try {
    await navigator.clipboard.writeText(txt);
  } catch {
    const area = document.createElement("textarea");
    area.value = txt;
    area.style.position = "fixed";
    area.style.top = "0";
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {}
    area.remove();
    if (!ok) {
      openFile(f);
      let r = document.createRange();
      r.selectNodeContents(el("source"));
      getSelection().removeAllRanges();
      getSelection().addRange(r);
      notice("Текст выделен. Нажмите Ctrl+C или ⌘C");
      return;
    }
  }
  notice(f + " скопирован");
}
function load() {
  t = data.find((x) => x.no === location.hash.slice(1)) || data[0];
  el("side").innerHTML =
    "<b>Варианты　 /　 14</b>" +
    data
      .map(
        (x) =>
          `<a href="#${x.no}" class="${x === t ? "on" : ""}"><span>${x.no}</span>${x.title}</a>`,
      )
      .join("");
  el("mobile").innerHTML = data
    .map((x) => `<option value="${x.no}">${x.no} · ${x.title}</option>`)
    .join("");
  el("mobile").value = t.no;
  document.title = t.no + " · " + t.title + " · Практика ООП";
  el("hero").innerHTML =
    `<div class="eyebrow">Вариант ${t.no}　 /　 ${t.tag}</div><h1>${t.title}</h1><p>${t.story}</p><div class="actions"><button class="btn" onclick="copyCode('main.py')">Скопировать код</button><a class="btn ghost" download href="variants/${t.zipname}">Скачать вариант ↓</a></div>`;
  file = "main.py";
  show(0);
  scrollTo(0, 0);
}
function openFile(f) {
  file = f;
  show(1);
  el("tabs").scrollIntoView();
}
function show(n) {
  tab = n;
  el("tabs").innerHTML = [
    "Задание",
    "Код и файлы",
    "Исследование",
    "Проверка и сдача",
  ]
    .map(
      (x, i) =>
        `<button class="${n === i ? "on" : ""}" onclick="show(${i})">${x}</button>`,
    )
    .join("");
  const box = el("body");
  if (n === 0) {
    box.innerHTML = `<article class="panel"><h2>Как работает модель</h2><div class="grid">${[
      t.R,
      t.J,
    ]
      .map(
        (x, i) =>
          '<div class="fields"><b>' +
          x +
          "</b>" +
          t.labels
            .slice(i * 2, i * 2 + 2)
            .map((p) => p.replace(/^(\w+) /, "<code>$1</code> — "))
            .join("<br>") +
          "</div>",
      )
      .join(
        "",
      )}</div><h3>Что вычисляет <code>measure(job)</code></h3><p>${t.question}</p><p>${t.how}</p><div class="example"><strong>Пример расчёта</strong><br>${t.sample}</div><h3>Условия выбора</h3><p>${t.rule} При равенстве берите первого в списке. Каждую заявку выполняет один объект. Состояние между заявками сохраняется.</p><h3>Порядок работы</h3><ol><li>Скачайте свой вариант и распакуйте ZIP. Если копируете код со страницы, сохраните его как <code>main.py</code>. Остальные файлы доступны на соседней вкладке.</li><li>Запустите <code>python main.py</code>. Найдите причину отказов и запишите прогноз в REPORT.md.</li><li>Ответьте на вопросы в RESEARCH.md. Определите, чего пока не хватает модели.</li><li>Допишите пять TODO. Расчёт и проверка допуска не меняют данные. Метод <code>apply</code> изменяет объект при успехе и возвращает True, при отказе возвращает False. Функция <code>choose</code> возвращает сам объект из списка либо None. В конце выведите состояния A, B и C.</li><li>Проверьте программу, проведите эксперимент, добавьте своё правило и заполните отчёт.</li></ol><button class="btn" onclick="openFile('main.py')">Открыть шаблон кода →</button></article>`;
  }
  if (n === 1) {
    box.innerHTML = `<p class="muted">Шаблон запускается одним файлом main.py. Для автопроверки сохраните check.py рядом с ним. В меню доступны все семь файлов.</p><div class="bar"><select aria-label="Файл" id="files">${Object.keys(
      t.files,
    )
      .map((x) => "<option>" + x + "</option>")
      .join(
        "",
      )}</select><button class="btn" onclick="copyCode(file)">Копировать</button><button onclick="save(file,t.files[file])">Скачать ↓</button></div><pre id="source" tabindex="0"></pre>`;
    el("files").value = file;
    el("files").onchange = (e) => {
      file = e.target.value;
      show(1);
    };
    const pre = el("source");
    if (file.endsWith(".md")) {
      pre.className = "md";
      pre.textContent = t.files[file];
    } else
      pre.innerHTML = esc(t.files[file]).replace(
        /#[^\n]*|\b(class|def|from|import|return|if|else|for|in|None|True|False|is|assert)\b/g,
        (x) => (x.startsWith("#") ? "<i>" + x + "</i>" : "<b>" + x + "</b>"),
      );
  }
  if (n === 2)
    box.innerHTML = `<article class="panel"><h2>Исследуйте свою предметную область</h2><p>Запишите ответы в RESEARCH.md. К каждому добавьте пример и связь с методом или атрибутом. Подтвердите один факт ссылкой на источник. Числа в задании условные.</p><ol>${t.qs.map((q) => "<li>" + q + "</li>").join("")}</ol><button class="btn" onclick="save('RESEARCH.md',t.files['RESEARCH.md'])">Скачать RESEARCH.md ↓</button><h3>Эксперимент</h3><div class="example">${t.exp}</div><p>Сначала сделайте прогноз. Проведите повторный запуск с исходным состоянием объектов. Сравните результаты в REPORT.md.</p><h3>Собственная доработка</h3><p>Один из вариантов — ${t.idea}. Можно предложить свой. Добавьте атрибут со значением по умолчанию и метод, влияющий на выбор. В demo.py покажите два запуска, где меняется одно входное значение и результат.</p><button class="btn" onclick="openFile('THEORY.md')">Прочитать теорию ООП</button></article>`;
  if (n === 3)
    box.innerHTML = `<article class="panel"><h2>Проверьте решение</h2><p>Откройте терминал в распакованной папке. На macOS и Linux вместо python можно использовать python3.</p><pre>python main.py
python check.py
python demo.py</pre><p>Проверки рассчитаны на доработанный шаблон. Если видите AssertionError, прочитайте последнее сообщение и сравните ожидаемое значение с результатом своего метода. Проверьте очередь ещё раз после доработки.</p><h3>Что сдавать</h3><p>Соберите папку в ZIP. Включите исходники, неизменённые проверки, демонстрацию и два заполненных файла. В RESEARCH.md объясните предметную область, в REPORT.md разберите собственный код и эксперимент.</p><div class="actions">${["RESEARCH.md", "REPORT.md"].map((f) => `<button class="btn" onclick="save('${f}',t.files['${f}'])">${f} ↓</button>`).join("")}</div><h3>Оценивание · 10 баллов</h3><p>4 — программа и проверки<br>3 — собственное правило и два сценария<br>3 — исследование, эксперимент и объяснение кода</p><p class="muted">Разрешено пользоваться ИИ. На защите объясните выбранную строку и предскажите результат изменения данных.</p></article>`;
}
el("mobile").onchange = (e) => (location.hash = e.target.value);
window.onhashchange = load;
load();
