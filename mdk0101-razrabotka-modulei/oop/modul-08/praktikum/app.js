(function () {
  'use strict';

  const KEY = 'mdk0101-oop08-praktikum-v1';
  const VERSION = 1;
  let activeTab = 'lab';

  const CASES = [
    {
      id: 'objects', number: '01', title: 'Объект и ссылки',
      lead: 'Первый раздел отделяет экземпляр от имени переменной. Изменение через любую ссылку записывается в тот объект, на который она указывает.',
      tasks: [
        {
          id: 'object-design', type: 'choice', title: 'Состояние и поведение Reader',
          instruction: 'Класс хранит имя читателя и список его книг. Выдача книги должна менять список конкретного читателя. Выберите подходящее устройство класса.',
          options: [
            ['method', 'name и books — атрибуты экземпляра; borrow(title) — метод экземпляра.'],
            ['all-class', 'name, books и borrow — три атрибута класса с общими значениями.'],
            ['only-local', 'name и books создаются только как локальные переменные функции borrow.']
          ],
          answer: 'method',
          explain: 'Имя и список описывают состояние одного Reader, поэтому хранятся в self. Метод borrow получает этот экземпляр и меняет self.books.'
        },
        {
          id: 'object-alias-output', type: 'short', title: 'Вывод после изменения через второе имя',
          instruction: 'Введите точный вывод одной строки без кавычек.',
          code: `class Reader:
    def __init__(self, name):
        self.name = name

    def rename(self, new_name):
        self.name = new_name

a = Reader("Ира")
b = a
b.rename("Мира")
print(a.name, a is b)`,
          output: 'Требуется определить результат print.',
          placeholder: 'Например: Ира False',
          answer: 'Мира True',
          explain: 'Присваивание b = a связывает оба имени с одним экземпляром. Метод меняет его name на «Мира», проверка is подтверждает идентичность.'
        },
        {
          id: 'object-truths', type: 'multi', title: 'Три имени и два экземпляра',
          instruction: 'Отметьте все выражения, которые вернут True после выполнения кода.',
          code: `class Reader:
    def __init__(self, name):
        self.name = name

a = Reader("Ира")
b = Reader("Мира")
c = a
c.name = "Олег"`,
          options: [
            ['a-name', 'a.name == "Олег"'],
            ['b-name', 'b.name == "Мира"'],
            ['a-c', 'a is c'],
            ['a-b', 'a is b']
          ],
          answer: ['a-name', 'b-name', 'a-c'],
          explain: 'a и c указывают на первый экземпляр, поэтому через a читается «Олег». b создан отдельным вызовом Reader и сохраняет имя «Мира».'
        },
        {
          id: 'object-creation-order', type: 'order', title: 'Что происходит при вызове класса',
          instruction: 'Расположите события для строки reader = Reader("Ира") в порядке выполнения. Лишнее событие оставьте в пуле.',
          steps: [
            ['bind-class', 'Имя reader связывается с классом Reader.'],
            ['create', 'Создаётся новый экземпляр Reader.'],
            ['init', '__init__ получает экземпляр как self и строку "Ира".'],
            ['attrs', 'В экземпляр записывается атрибут name.'],
            ['bind', 'Готовый экземпляр связывается с именем reader.']
          ],
          answer: ['create', 'init', 'attrs', 'bind'],
          explain: 'Вызов класса создаёт экземпляр, затем __init__ записывает начальное состояние. После успешной инициализации результат присваивается имени reader.'
        }
      ]
    },
    {
      id: 'constructor', number: '02', title: 'Начальное состояние',
      lead: 'Конструктор получает данные нового экземпляра и создаёт его атрибуты. Изменяемые контейнеры размещаются в экземпляре, если состояние должно быть независимым.',
      tasks: [
        {
          id: 'constructor-shared', type: 'choice', title: 'Почему книги появились у двух читателей',
          instruction: 'После вызова a.borrow("SQL") строка b.books тоже содержит "SQL". Выберите причину.',
          code: `class Reader:
    books = []

    def borrow(self, title):
        self.books.append(title)

a = Reader()
b = Reader()
a.borrow("SQL")`,
          options: [
            ['class-list', 'books создан в теле класса, поэтому a и b читают один список.'],
            ['method-copy', 'Метод borrow копирует список во все экземпляры.'],
            ['same-object', 'Два вызова Reader() вернули один экземпляр.']
          ],
          answer: 'class-list',
          explain: 'В теле класса создан один список Reader.books. У экземпляров нет собственных books, поэтому оба обращения находят общий атрибут класса.'
        },
        {
          id: 'constructor-name', type: 'short', codeShort: true, title: 'Сохраните имя в экземпляре',
          instruction: 'Впишите выражение вместо ___, чтобы значение параметра name стало атрибутом экземпляра.',
          code: `class Reader:
    def __init__(self, name):
        ___`,
          placeholder: 'Фрагмент Python',
          answer: 'self.name = name',
          explain: 'Параметр name существует во время вызова. Присваивание self.name = name сохраняет значение в объекте.'
        },
        {
          id: 'constructor-calls', type: 'multi', title: 'Допустимые вызовы конструктора',
          instruction: 'Отметьте все вызовы, которые соответствуют сигнатуре и создадут объект.',
          code: `class Reader:
    def __init__(self, name, limit=3):
        self.name = name
        self.limit = limit`,
          options: [
            ['one', 'Reader("Ира")'],
            ['two', 'Reader("Ира", 5)'],
            ['named', 'Reader(name="Ира")'],
            ['empty', 'Reader()'],
            ['many', 'Reader("Ира", 5, 7)']
          ],
          answer: ['one', 'two', 'named'],
          explain: 'name обязателен. limit можно пропустить или передать вторым аргументом. Вызов без name и вызов с третьим пользовательским аргументом завершаются TypeError.'
        },
        {
          id: 'constructor-class-order', type: 'order', title: 'Соберите минимальный класс',
          instruction: 'Расположите строки сверху вниз, чтобы определить класс, сохранить имя и создать экземпляр. Лишнюю строку оставьте в пуле.',
          steps: [
            ['instance-first', 'reader = Reader("Ира")'],
            ['class', 'class Reader:'],
            ['init', '    def __init__(self, name):'],
            ['save', '        self.name = name'],
            ['return', '        return self']
          ],
          answer: ['class', 'init', 'save', 'instance-first'],
          explain: 'Определение класса идёт до его вызова. __init__ сохраняет имя. Экземпляр уже передан в self, поэтому строка return self лишняя.'
        }
      ]
    },
    {
      id: 'methods', number: '03', title: 'Методы экземпляра',
      lead: 'Метод читает состояние через self, проверяет условия и при необходимости меняет атрибуты. Возвращаемое значение и новое состояние рассматриваются отдельно.',
      tasks: [
        {
          id: 'methods-output', type: 'choice', title: 'Четыре строки после операций со счётом',
          instruction: 'Выберите точный вывод программы.',
          code: `class Account:
    def __init__(self, balance):
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount

    def spend(self, amount):
        if amount > self.balance:
            return False
        self.balance -= amount
        return True

account = Account(100)
print(account.deposit(50))
print(account.spend(120))
print(account.spend(50))
print(account.balance)`,
          options: [
            ['correct', 'None\nTrue\nFalse\n30'],
            ['deposit', '150\nTrue\nFalse\n30'],
            ['negative', 'None\nTrue\nTrue\n-20'],
            ['unchanged', 'None\nFalse\nTrue\n100']
          ],
          answer: 'correct',
          explain: 'deposit меняет balance и возвращает None. После первой покупки остаётся 30. Вторая покупка отклоняется, баланс сохраняется.'
        },
        {
          id: 'methods-subtract', type: 'short', codeShort: true, title: 'Измените баланс после проверки',
          instruction: 'Впишите строку вместо ___, чтобы успешная покупка уменьшила баланс на amount.',
          code: `def spend(self, amount):
    if amount > self.balance:
        return False
    ___
    return True`,
          placeholder: 'Фрагмент Python',
          answer: 'self.balance -= amount',
          alternatives: ['self.balance = self.balance - amount'],
          explain: 'Обе допустимые записи вычитают amount из атрибута текущего экземпляра. Изменение выполняется после проверки достаточного баланса.'
        },
        {
          id: 'methods-facts', type: 'multi', title: 'Результат вызова и состояние',
          instruction: 'Отметьте все верные утверждения после выполнения кода.',
          code: `class Counter:
    def __init__(self):
        self.value = 0

    def add(self, amount=1):
        self.value += amount
        return self.value

counter = Counter()
first = counter.add()
second = counter.add(4)`,
          options: [
            ['first', 'first == 1'],
            ['second', 'second == 5'],
            ['value', 'counter.value == 5'],
            ['none', 'second is None']
          ],
          answer: ['first', 'second', 'value'],
          explain: 'Первый вызов прибавляет значение по умолчанию 1. Второй прибавляет 4 к текущему состоянию. Каждый вызов возвращает новое value.'
        },
        {
          id: 'methods-flow', type: 'order', title: 'Успешная операция spend',
          instruction: 'Расположите действия метода для успешной покупки. Ветку отказа оставьте в пуле.',
          steps: [
            ['compare', 'Сравнить amount и self.balance.'],
            ['false', 'Вернуть False и завершить метод.'],
            ['subtract', 'Уменьшить self.balance на amount.'],
            ['true', 'Вернуть True.']
          ],
          answer: ['compare', 'subtract', 'true'],
          explain: 'Проверка выполняется первой. В успешной ветке сумма вычитается, затем метод сообщает об успехе значением True.'
        }
      ]
    },
    {
      id: 'containers', number: '04', title: 'Объекты в контейнере',
      lead: 'Список может хранить ссылки на экземпляры. Следующее чтение из списка получает текущее состояние объекта.',
      tasks: [
        {
          id: 'containers-output', type: 'choice', title: 'Название книги после изменения',
          instruction: 'Выберите точный вывод программы.',
          code: `class Book:
    def __init__(self, title):
        self.title = title

class Shelf:
    def __init__(self):
        self.books = []

    def add(self, book):
        self.books.append(book)

book = Book("SQL")
shelf = Shelf()
shelf.add(book)
book.title = "Python"
print(shelf.books[0].title)`,
          options: [['sql', 'SQL'], ['python', 'Python'], ['book', 'Book'], ['error', 'AttributeError']],
          answer: 'python',
          explain: 'В список помещена ссылка на book. Присваивание меняет этот объект, поэтому shelf.books[0].title возвращает «Python».'
        },
        {
          id: 'containers-titles', type: 'short', codeShort: true, title: 'Соберите список названий',
          instruction: 'Впишите выражение вместо ___, чтобы метод вернул названия всех объектов Book.',
          code: `class Shelf:
    def __init__(self):
        self.books = []

    def titles(self):
        return ___`,
          placeholder: 'Фрагмент Python',
          answer: '[book.title for book in self.books]',
          alternatives: ['[item.title for item in self.books]'],
          explain: 'Перебор идёт по объектам в self.books. У каждого объекта читается атрибут title, значения собираются в новый список.'
        },
        {
          id: 'containers-facts', type: 'multi', title: 'Два имени книги и ссылка на полке',
          instruction: 'Отметьте все верные утверждения после выполнения кода.',
          code: `class Book:
    def __init__(self, title):
        self.title = title

class Shelf:
    def __init__(self):
        self.books = []

    def add(self, book):
        self.books.append(book)

first = Book("SQL")
alias = first
shelf = Shelf()
shelf.add(first)
alias.title = "Python"`,
          options: [
            ['same', 'first is alias'],
            ['shelf', 'shelf.books[0] is first'],
            ['title', 'shelf.books[0].title == "Python"'],
            ['old', 'first.title == "SQL"']
          ],
          answer: ['same', 'shelf', 'title'],
          explain: 'first, alias и первый элемент shelf.books указывают на один Book. Изменение title через alias доступно по двум другим ссылкам.'
        },
        {
          id: 'containers-flow', type: 'order', title: 'Как работает метод titles',
          instruction: 'Расположите действия метода, который возвращает список названий. Лишнее действие оставьте в пуле.',
          steps: [
            ['result', 'Создать пустой список result.'],
            ['iterate', 'Перебрать объекты book из self.books.'],
            ['append', 'Добавить book.title в result.'],
            ['return', 'Вернуть result.'],
            ['rename', 'Изменить title каждого объекта.']
          ],
          answer: ['result', 'iterate', 'append', 'return'],
          explain: 'Метод создаёт отдельный список результата, читает title каждого объекта и возвращает собранные строки. Названия книг не меняются.'
        }
      ]
    },
    {
      id: 'classdata', number: '05', title: 'Данные класса',
      lead: 'Атрибут класса доступен всем экземплярам. Присваивание через экземпляр может создать одноимённый собственный атрибут. Изменяемый контейнер класса остаётся общим.',
      tasks: [
        {
          id: 'classdata-shared-output', type: 'choice', title: 'Общий список members',
          instruction: 'Выберите точный вывод двух строк.',
          code: `class Team:
    members = []

    def add(self, name):
        self.members.append(name)

a = Team()
b = Team()
a.add("Ира")
b.add("Мира")
print(a.members)
print(b.members)`,
          options: [
            ['separate', "['Ира']\n['Мира']"],
            ['shared', "['Ира', 'Мира']\n['Ира', 'Мира']"],
            ['step', "['Ира']\n['Ира', 'Мира']"],
            ['empty', '[]\n[]']
          ],
          answer: 'shared',
          explain: 'members создан один раз при определении Team. Оба метода append получают этот общий список, поэтому оба экземпляра читают два имени.'
        },
        {
          id: 'classdata-own-list', type: 'short', codeShort: true, title: 'Создайте список экземпляра',
          instruction: 'Впишите строку вместо ___, чтобы каждый Team получил собственный список.',
          code: `class Team:
    def __init__(self):
        ___`,
          placeholder: 'Фрагмент Python',
          answer: 'self.members = []',
          explain: 'Строка выполняется при каждом вызове Team(). Новый пустой список записывается в конкретный экземпляр.'
        },
        {
          id: 'classdata-shadow', type: 'multi', title: 'Скрытие атрибута класса',
          instruction: 'Отметьте все выражения, которые вернут True.',
          code: `class Reader:
    fund = "F1"

a = Reader()
b = Reader()
a.fund = "F2"
Reader.fund = "F3"`,
          options: [
            ['a', 'a.fund == "F2"'],
            ['b', 'b.fund == "F3"'],
            ['class', 'Reader.fund == "F3"'],
            ['same', 'a.fund == b.fund']
          ],
          answer: ['a', 'b', 'class'],
          explain: 'У a создан собственный fund со значением F2. b продолжает читать атрибут класса, который изменён на F3.'
        },
        {
          id: 'classdata-factory', type: 'short', codeShort: true, title: 'Завершите метод класса',
          instruction: 'Впишите строку вместо ___, чтобы first_year создал Student с курсом 1.',
          code: `class Student:
    def __init__(self, name, course):
        self.name = name
        self.course = course

    @classmethod
    def first_year(cls, name):
        ___`,
          placeholder: 'Фрагмент Python',
          answer: 'return cls(name, 1)',
          explain: 'cls содержит класс, от имени которого вызван метод. Вызов cls(name, 1) создаёт экземпляр через его конструктор.'
        }
      ]
    }
  ];

  const BRIEFS = {
    objects: {
      topic: 'РАЗДЕЛ 01 · ОБЪЕКТ И ССЫЛКИ',
      description: 'На экране один Reader и два имени переменных. Сначала измените объект через b, затем прочитайте его через a.',
      goal: 'Результат раздела: различать объект, экземпляр и имя переменной.',
      hint: 'Оператор = связывает имя с уже существующим объектом, если справа нет вызова класса.',
      theory: '../02-obekt/index.html'
    },
    constructor: {
      topic: 'РАЗДЕЛ 02 · НАЧАЛЬНОЕ СОСТОЯНИЕ',
      description: 'Два варианта класса отличаются местом создания списка books. Лаборатория показывает идентификаторы контейнеров.',
      goal: 'Результат раздела: создавать атрибуты экземпляра в __init__.',
      hint: 'Строка в теле класса выполняется при определении класса. Строка в __init__ выполняется для каждого нового экземпляра.',
      theory: '../04-init/index.html'
    },
    methods: {
      topic: 'РАЗДЕЛ 03 · МЕТОДЫ ЭКЗЕМПЛЯРА',
      description: 'Операции счёта показывают два результата вызова: возвращённое значение и новое состояние balance.',
      goal: 'Результат раздела: прослеживать self, return и изменение атрибутов.',
      hint: 'Если return отсутствует, вызов возвращает None. Присваивание в self.balance сохраняется после завершения метода.',
      theory: '../07-metody-ekzemplyara/index.html'
    },
    containers: {
      topic: 'РАЗДЕЛ 04 · ОБЪЕКТЫ В КОНТЕЙНЕРЕ',
      description: 'Shelf хранит ссылки на Book. Измените первый объект и сравните его атрибут с результатом titles().',
      goal: 'Результат раздела: читать состояние объектов, помещённых в список.',
      hint: 'append(book) добавляет ссылку на объект. Копия атрибутов Book при этом не создаётся.',
      theory: '../11-konteynery/index.html'
    },
    classdata: {
      topic: 'РАЗДЕЛ 05 · ДАННЫЕ КЛАССА',
      description: 'У Reader есть общие fund и members. Операции через класс и экземпляры показывают разные места хранения.',
      goal: 'Результат раздела: отделять атрибут класса от атрибута экземпляра.',
      hint: 'Чтение a.fund сначала ищет поле у a. Если поля нет, поиск продолжается в Reader.',
      theory: '../14-cls/index.html'
    }
  };

  const TASKS = CASES.flatMap(caseItem => caseItem.tasks.map(task => ({ ...task, caseId: caseItem.id, caseTitle: caseItem.title })));
  const $ = id => document.getElementById(id);
  const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const blankAnswer = task => task.type === 'choice' || task.type === 'short' ? '' : [];
  const emptyState = () => ({ version: VERSION, started: false, submitted: false, view: CASES[0].id, answers: Object.fromEntries(TASKS.map(task => [task.id, blankAnswer(task)])), reflection: '' });

  let storageUsable = true;
  let storageMessage = '';

  function canUseStorage() {
    try {
      const probe = `${KEY}:probe`;
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return true;
    } catch (_) {
      return false;
    }
  }

  function validAnswer(task, answer) {
    if (task.type === 'short') return typeof answer === 'string' && answer.length <= 160;
    const source = task.type === 'order' ? task.steps : task.options;
    const keys = source.map(item => item[0]);
    if (task.type === 'choice') return typeof answer === 'string' && (answer === '' || keys.includes(answer));
    return Array.isArray(answer) && answer.every(value => keys.includes(value)) && new Set(answer).size === answer.length;
  }

  function validState(candidate) {
    return candidate && typeof candidate === 'object' && candidate.version === VERSION &&
      typeof candidate.started === 'boolean' && typeof candidate.submitted === 'boolean' &&
      typeof candidate.view === 'string' && typeof candidate.reflection === 'string' && candidate.reflection.length <= 4000 &&
      (CASES.some(item => item.id === candidate.view) || (candidate.submitted && candidate.view === 'results')) &&
      candidate.answers && typeof candidate.answers === 'object' &&
      TASKS.every(task => Object.prototype.hasOwnProperty.call(candidate.answers, task.id) && validAnswer(task, candidate.answers[task.id]));
  }

  storageUsable = canUseStorage();

  function load() {
    if (!storageUsable) {
      storageMessage = 'Автосохранение недоступно. Ответы сохранятся до закрытия страницы.';
      return emptyState();
    }
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return emptyState();
      const parsed = JSON.parse(raw);
      if (validState(parsed)) return parsed;
      localStorage.removeItem(KEY);
      storageMessage = 'Повреждённое сохранение удалено. Создан новый бланк.';
      return emptyState();
    } catch (_) {
      storageMessage = 'Сохранение не прочитано. Создан новый бланк.';
      return emptyState();
    }
  }

  let state = load();

  function save() {
    if (!storageUsable) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (_) {
      storageUsable = false;
      storageMessage = 'Автосохранение стало недоступно. Не закрывайте страницу до экспорта отчёта.';
    }
  }

  function normalizeCode(value) {
    const tokens = value.trim().match(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[A-Za-z_]\w*|\d+|[^\s]/g) || [];
    return tokens.map(token => {
      const quote = token[0];
      if ((quote === '"' || quote === "'") && token.at(-1) === quote) return JSON.stringify(token.slice(1, -1));
      return token;
    }).join('\u0000');
  }

  function sameSet(first, second) {
    return first.length === second.length && first.every(value => second.includes(value));
  }

  function complete(task) {
    const answer = state.answers[task.id];
    return typeof answer === 'string' ? answer.trim() !== '' : answer.length > 0;
  }

  function correct(task) {
    const answer = state.answers[task.id];
    if (task.type === 'short') {
      if (!task.codeShort) return answer.trim() === task.answer;
      return [task.answer, ...(task.alternatives || [])].some(expected => normalizeCode(answer) === normalizeCode(expected));
    }
    if (task.type === 'multi') return sameSet(answer, task.answer);
    if (task.type === 'order') {
      return [task.answer, ...(task.alternatives || [])].some(expected => answer.join('|') === expected.join('|'));
    }
    return answer === task.answer;
  }

  function caseComplete(caseItem) {
    return caseItem.tasks.filter(complete).length;
  }

  function answerText(task) {
    const answer = state.answers[task.id];
    if (task.type === 'short') return answer.trim() || 'Нет ответа';
    const source = task.type === 'order' ? task.steps : task.options;
    const labels = Object.fromEntries(source.map(item => [item[0], item[1]]));
    if (task.type === 'choice') return answer ? labels[answer] : 'Нет ответа';
    return answer.length ? answer.map(key => labels[key]).join(task.type === 'order' ? ' → ' : '; ') : 'Нет ответа';
  }

  function choiceMarkup(task, readonly) {
    return `<fieldset ${readonly ? 'disabled' : ''}><legend>Выберите один вариант</legend><div class="options">${task.options.map(([key, text]) => `<label class="option"><input type="radio" name="${task.id}" value="${key}" data-choice="${task.id}" ${state.answers[task.id] === key ? 'checked' : ''}><span>${esc(text)}</span></label>`).join('')}</div></fieldset>`;
  }

  function multiMarkup(task, readonly) {
    const selected = state.answers[task.id];
    return `<fieldset ${readonly ? 'disabled' : ''}><legend>Выберите все подходящие варианты</legend><div class="options">${task.options.map(([key, text]) => `<label class="option"><input type="checkbox" value="${key}" data-multi="${task.id}" ${selected.includes(key) ? 'checked' : ''}><span>${esc(text)}</span></label>`).join('')}</div></fieldset>`;
  }

  function orderMarkup(task, readonly) {
    const chosen = state.answers[task.id];
    const labels = Object.fromEntries(task.steps.map(item => [item[0], item[1]]));
    const available = task.steps.filter(([key]) => !chosen.includes(key));
    return `<fieldset><legend>Ваш порядок</legend><div class="options">${chosen.length ? chosen.map((key, index) => `<button class="option" type="button" data-order-remove="${task.id}:${key}" ${readonly ? 'disabled' : ''}>${index + 1}. ${esc(labels[key])} <span aria-hidden="true">×</span></button>`).join('') : '<p class="helper">Шаги пока не выбраны.</p>'}</div><p class="field-label">Пул шагов</p><div class="options">${available.map(([key, text]) => `<button class="option" type="button" data-order-add="${task.id}:${key}" ${readonly ? 'disabled' : ''}>${esc(text)}</button>`).join('') || '<p class="helper">Все выбранные шаги находятся выше.</p>'}</div></fieldset>`;
  }

  function taskMarkup(task, number, readonly) {
    let interaction;
    if (task.type === 'short') {
      interaction = `<label class="field-label" for="${task.id}-input">${task.codeShort ? 'Фрагмент вместо ___' : 'Точный вывод'}</label><input class="short-answer" id="${task.id}-input" data-short="${task.id}" maxlength="160" value="${esc(state.answers[task.id])}" placeholder="${esc(task.placeholder || '')}" ${readonly ? 'disabled' : ''}>`;
    } else if (task.type === 'choice') interaction = choiceMarkup(task, readonly);
    else if (task.type === 'multi') interaction = multiMarkup(task, readonly);
    else interaction = orderMarkup(task, readonly);
    return `<article class="task" aria-labelledby="${task.id}-title"><div class="task-title"><h3 id="${task.id}-title">${number}. ${esc(task.title)}</h3><span class="task-points">1 балл</span></div><p class="task-instruction">${esc(task.instruction)}</p>${task.code ? `<div class="code-wrap"><div class="code-label">Python 3.12 · код для чтения</div><pre class="code"><code>${esc(task.code)}</code></pre>${task.output ? `<pre class="output">${esc(task.output)}</pre>` : ''}</div>` : ''}${interaction}${readonly ? `<p class="status-line">Ответ зафиксирован: ${esc(answerText(task))}</p>` : ''}</article>`;
  }

  function reflectionMarkup(readonly) {
    return `<section class="reflection" aria-labelledby="reflection-title"><h2 id="reflection-title">Итоговое объяснение</h2><p>Объясните, почему список экземпляра создают в <code>__init__</code>. Затем укажите, почему строковое значение фонда можно хранить в атрибуте класса.</p><label class="field-label" for="reflection">Ответ для отчёта</label><textarea id="reflection" maxlength="4000" ${readonly ? 'readonly' : ''} placeholder="2–4 предложения">${esc(state.reflection)}</textarea><p class="helper">Текст сохраняется в отчёте и не входит в автоматический балл.</p></section>`;
  }

  function caseMarkup(caseItem, readonly) {
    const startNumber = CASES.slice(0, CASES.indexOf(caseItem)).reduce((sum, item) => sum + item.tasks.length, 0);
    const next = CASES[CASES.indexOf(caseItem) + 1];
    return `<header class="case-header"><span class="case-tag">РАЗДЕЛ ${caseItem.number}</span><h2 tabindex="-1" id="case-heading">${esc(caseItem.title)}</h2><p>${esc(caseItem.lead)}</p></header>
      <div class="work-tabs" aria-label="Режим работы"><button type="button" data-tab="lab" aria-pressed="${activeTab === 'lab'}">Лаборатория</button><button type="button" data-tab="tasks" aria-pressed="${activeTab === 'tasks'}">Задания · ${caseComplete(caseItem)}/4</button></div>
      <section ${activeTab !== 'lab' ? 'hidden' : ''} aria-label="Лаборатория"><p class="sandbox-note">Кнопки меняют модель объектов на экране. Действия лаборатории не записываются в ответы.</p><div id="lab-root"></div><div class="answer-actions"><button type="button" class="button button-primary" data-tab="tasks">Перейти к заданиям</button></div></section>
      <section ${activeTab !== 'tasks' ? 'hidden' : ''} aria-label="Задания раздела">${caseItem.tasks.map((task, index) => taskMarkup(task, startNumber + index + 1, readonly)).join('')}${caseItem.id === 'classdata' ? reflectionMarkup(readonly) : ''}<div class="answer-actions">${next ? `<button class="button button-primary" type="button" data-next="${next.id}">Следующий раздел</button>` : ''}<button id="open-submit" class="button button-secondary" type="button">${readonly ? 'Открыть итоги' : 'Перейти к сдаче'}</button><p class="helper">${readonly ? 'Ответы доступны только для чтения.' : 'Разборы откроются после сдачи.'}</p></div></section>`;
  }

  function resultsMarkup() {
    const score = TASKS.filter(correct).length;
    return `<header class="case-header"><span class="case-tag">ИТОГИ</span><h2>Попытка завершена</h2><p>Ниже показаны балл, сохранённые ответы и разбор каждого задания.</p></header><div class="result-summary"><div><p class="score">${score} / ${TASKS.length}</p><p class="score-label">верных ответов</p></div><p class="helper">Итоговое объяснение сохранено отдельно.</p></div><section class="result-section" aria-labelledby="review-title"><h2 id="review-title">Разбор решений</h2>${TASKS.map((task, index) => `<article class="result-item"><h3>${index + 1}. ${esc(task.title)}</h3><p class="${correct(task) ? 'result-ok' : 'result-check'}">${correct(task) ? 'Верно' : 'Нужно повторить'}</p><p class="student-answer">Ваш ответ: ${esc(answerText(task))}</p><p>${esc(task.explain)}</p></article>`).join('')}</section>${reflectionMarkup(true)}<div class="result-actions"><button id="export-report" class="button button-secondary" type="button">Скачать отчёт .md</button><button id="retry-button" class="button button-primary" type="button">Новая попытка</button></div>`;
  }

  function renderBrief(caseItem) {
    const target = $('brief-view');
    if (!caseItem) {
      target.innerHTML = '<section class="brief-card"><h3>Работа завершена</h3><p>Скачайте отчёт и передайте его преподавателю.</p></section>';
      return;
    }
    const brief = BRIEFS[caseItem.id];
    target.innerHTML = `<section class="brief-card"><p class="section-label">${esc(brief.topic)}</p><h3>Задача раздела</h3><p>${esc(brief.description)}</p><p><strong>${esc(brief.goal)}</strong></p></section><details class="hint"><summary>Подсказка</summary><p>${esc(brief.hint)}</p><p><a href="${brief.theory}" target="_blank" rel="noopener">Открыть главу справочника</a></p></details>`;
  }

  function renderNav() {
    $('case-nav').innerHTML = CASES.map(caseItem => `<button type="button" data-view="${caseItem.id}" aria-current="${state.view === caseItem.id}"><span class="nav-number">${caseItem.number}</span><span>${esc(caseItem.title)}</span><span class="nav-state">${caseComplete(caseItem)}/4</span></button>`).join('') + (state.submitted ? `<button type="button" data-view="results" aria-current="${state.view === 'results'}"><span class="nav-number">✓</span><span>Итоги</span></button>` : '');
  }

  function updateProgress() {
    const filled = TASKS.filter(complete).length;
    $('progress-text').textContent = `${filled} из ${TASKS.length} заданий`;
    $('progress-bar').style.width = `${filled / TASKS.length * 100}%`;
  }

  function updateStorageStatus() {
    $('storage-status').textContent = storageUsable ? (storageMessage || 'Ответы автоматически сохраняются в этом браузере.') : storageMessage;
  }

  function render() {
    $('intro').hidden = state.started;
    $('app').hidden = !state.started;
    if (!state.started) return;
    renderNav();
    updateProgress();
    updateStorageStatus();
    if (state.view === 'results' && state.submitted) {
      renderBrief(null);
      $('case-view').innerHTML = resultsMarkup();
      return;
    }
    const caseItem = CASES.find(item => item.id === state.view) || CASES[0];
    renderBrief(caseItem);
    $('case-view').innerHTML = caseMarkup(caseItem, state.submitted);
    if (activeTab === 'lab') window.OopLabs.mount($('lab-root'), caseItem.id);
  }

  function missingTasks() {
    return TASKS.filter(task => !complete(task));
  }

  function openSubmitDialog() {
    if (state.submitted) {
      state.view = 'results';
      save();
      render();
      return;
    }
    const missing = missingTasks();
    $('missing-summary').textContent = missing.length ? `Не заполнено заданий: ${missing.length}. Их можно оставить пустыми.` : 'Все 20 заданий заполнены.';
    $('missing-list').innerHTML = missing.slice(0, 8).map(task => `<li>${TASKS.indexOf(task) + 1}. ${esc(task.title)}</li>`).join('');
    $('submit-dialog').showModal();
  }

  function submit() {
    state.submitted = true;
    state.view = 'results';
    activeTab = 'tasks';
    save();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function reportText() {
    const score = TASKS.filter(correct).length;
    const lines = [
      '# Практикум по объектам и классам', '',
      `Результат: ${score} из ${TASKS.length}.`, '',
      '## Ответы', ''
    ];
    TASKS.forEach((task, index) => {
      lines.push(`### ${index + 1}. ${task.title}`, '', `Статус: ${correct(task) ? 'верно' : 'нужно повторить'}.`, '', `Ответ: ${answerText(task)}`, '', `Разбор: ${task.explain}`, '');
    });
    lines.push('## Итоговое объяснение', '', state.reflection.trim() || 'Ответ не заполнен.', '');
    return lines.join('\n');
  }

  function exportReport() {
    const blob = new Blob([reportText()], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'praktikum-oop-modul-08.md';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  document.addEventListener('click', event => {
    const target = event.target.closest('button, a');
    if (!target) return;
    if (target.id === 'start-button') {
      state.started = true;
      save();
      render();
      return;
    }
    if (target.dataset.view) {
      state.view = target.dataset.view;
      activeTab = state.view === 'results' ? 'tasks' : activeTab;
      save();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (target.dataset.tab) {
      activeTab = target.dataset.tab;
      render();
      return;
    }
    if (target.dataset.next) {
      state.view = target.dataset.next;
      activeTab = 'lab';
      save();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (target.dataset.orderAdd) {
      const [taskId, key] = target.dataset.orderAdd.split(':');
      state.answers[taskId].push(key);
      save();
      render();
      return;
    }
    if (target.dataset.orderRemove) {
      const [taskId, key] = target.dataset.orderRemove.split(':');
      state.answers[taskId] = state.answers[taskId].filter(item => item !== key);
      save();
      render();
      return;
    }
    if (target.id === 'open-submit') openSubmitDialog();
    if (target.id === 'confirm-submit') submit();
    if (target.id === 'export-report') exportReport();
    if (target.id === 'retry-button') $('retry-dialog').showModal();
    if (target.id === 'confirm-retry') {
      state = emptyState();
      state.started = true;
      activeTab = 'lab';
      save();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  document.addEventListener('change', event => {
    if (state.submitted) return;
    if (event.target.dataset.choice) {
      state.answers[event.target.dataset.choice] = event.target.value;
    }
    if (event.target.dataset.multi) {
      const id = event.target.dataset.multi;
      const selected = new Set(state.answers[id]);
      if (event.target.checked) selected.add(event.target.value);
      else selected.delete(event.target.value);
      state.answers[id] = [...selected];
    }
    save();
    renderNav();
    updateProgress();
  });

  document.addEventListener('input', event => {
    if (state.submitted) return;
    if (event.target.dataset.short) {
      state.answers[event.target.dataset.short] = event.target.value.slice(0, 160);
      save();
      renderNav();
      updateProgress();
    }
    if (event.target.id === 'reflection') {
      state.reflection = event.target.value.slice(0, 4000);
      save();
    }
  });

  render();
}());
