/* Итоговый тест по модулю 8 справочника ООП. */

const QUIZ = {
  "id": "mdk0101-test-oop08-v2",
  "prefix": "OOP08-2",
  "title": "Модуль 8 · объекты, классы и состояние",
  "minutes": 45,
  "salt": "mdk0101-oop08-v2-2026-dec",
  "context": "Все фрагменты выполняются в Python 3.12. Если в условии не сказано иначе, каждый блок кода запускается отдельно. Карточки можно перетаскивать мышью или пальцем либо нажать карточку, затем место назначения.",
  "grades": [
    { "min": 17, "mark": 5, "label": "отлично" },
    { "min": 13, "mark": 4, "label": "хорошо" },
    { "min": 9, "mark": 3, "label": "удовлетворительно" },
    { "min": 0, "mark": 2, "label": "неудовлетворительно" }
  ],
  "questions": [
    {
      "id": "q01",
      "topic": "8.1–8.3 · модель, класс и экземпляр",
      "type": "sort",
      "text": "<p>Команда переводит учёт читателей из набора словарей в класс <code>Reader</code>. Нужно различить данные конкретного читателя, его действия и конструкции, которые задают или создают объектную модель.</p>",
      "task": "Разложите шесть карточек по трём группам.",
      "items": [
        "<code>reader.name</code>",
        "<code>reader.books</code>",
        "<code>reader.borrow(title)</code>",
        "<code>reader.return_book(title)</code>",
        "<code>class Reader:</code>",
        "<code>reader = Reader()</code>"
      ],
      "buckets": ["Состояние экземпляра", "Поведение экземпляра", "Определение или создание"]
    },
    {
      "id": "q02",
      "topic": "8.2–8.5 · ссылка на объект и метод экземпляра",
      "type": "single",
      "text": "<p>Имена <code>a</code> и <code>b</code> ссылаются на один экземпляр. Метод изменяет атрибут этого экземпляра.</p>",
      "task": "Выберите точный вывод программы.",
      "code": "class Reader:\n    def __init__(self, name):\n        self.name = name\n\n    def rename(self, new_name):\n        self.name = new_name\n\na = Reader(\"Ира\")\nb = a\nb.rename(\"Мира\")\n\nprint(a.name, a is b)",
      "options": [
        "<code>Ира True</code>",
        "<code>Мира True</code>",
        "<code>Мира False</code>",
        "<code>Ира False</code>"
      ]
    },
    {
      "id": "q03",
      "topic": "8.3 · вызов класса",
      "type": "number",
      "text": "<p>Имена <code>a</code>, <code>b</code> и <code>c</code> появляются последовательно. Считать нужно созданные экземпляры.</p>",
      "task": "Введите, сколько экземпляров <code>Reader</code> создано за весь запуск.",
      "code": "class Reader:\n    pass\n\na = Reader()\nb = Reader()\nc = a\n\na.card = 17\nb.card = 24\nc.card = 31",
      "unit": "экземпляра"
    },
    {
      "id": "q04",
      "topic": "8.4 · атрибуты экземпляра",
      "type": "single",
      "text": "<p>Код из предыдущей ситуации дополнили печатью двух атрибутов. <code>c</code> — второе имя первого объекта.</p>",
      "task": "Выберите точный вывод <code>print(a.card, b.card)</code>.",
      "code": "class Reader:\n    pass\n\na = Reader()\nb = Reader()\nc = a\n\na.card = 17\nb.card = 24\nc.card = 31\nprint(a.card, b.card)",
      "options": ["<code>17 24</code>", "<code>31 24</code>", "<code>31 31</code>", "<code>17 31</code>"]
    },
    {
      "id": "q05",
      "topic": "8.5 · self и связанный метод",
      "type": "slots",
      "text": "<p>Один метод можно вызвать через экземпляр или напрямую через класс. В первом случае Python передаёт экземпляр в параметр <code>self</code>.</p>",
      "task": "Подставьте выражения так, чтобы первые две строки переименовали тот же объект, а третья строка прочитала результат.",
      "code": "class Reader:\n    def rename(self, name):\n        self.name = name\n\nr = Reader()",
      "chips": [
        "r.rename(\"Ира\")",
        "Reader.rename(r, \"Мира\")",
        "r.name",
        "Reader.rename(\"Лена\")",
        "Reader.name"
      ],
      "slots": ["Вызов через экземпляр", "Эквивалентный вызов через класс", "Имя после второго вызова"]
    },
    {
      "id": "q06",
      "topic": "8.6 · жизненный цикл __init__",
      "type": "order",
      "text": "<p>Выполняется строка <code>reader = Reader(\"Ира\")</code>. Инициализатор получает уже созданный экземпляр и записывает в него начальное состояние.</p>",
      "task": "Расположите события от вызова класса до появления имени <code>reader</code>.",
      "code": "class Reader:\n    def __init__(self, name):\n        self.name = name\n\nreader = Reader(\"Ира\")",
      "items": [
        "Создаётся новый экземпляр <code>Reader</code>",
        "Вызывается <code>__init__(экземпляр, \"Ира\")</code>",
        "В экземпляре появляется атрибут <code>name</code>",
        "Готовый экземпляр связывается с именем <code>reader</code>"
      ]
    },
    {
      "id": "q07",
      "topic": "8.7 · изменение состояния и return",
      "type": "single",
      "text": "<p>Метод выдачи меняет список книг. Оператора <code>return</code> в методе нет, результат вызова сохранён отдельно.</p>",
      "task": "Выберите значения <code>result</code> и <code>reader.books</code> после выполнения кода.",
      "code": "class Reader:\n    def __init__(self):\n        self.books = []\n\n    def borrow(self, title):\n        self.books.append(title)\n\nreader = Reader()\nresult = reader.borrow(\"SQL\")",
      "options": [
        "<code>None</code> и <code>[\"SQL\"]</code>",
        "<code>[\"SQL\"]</code> и <code>[]</code>",
        "<code>True</code> и <code>[\"SQL\"]</code>",
        "<code>None</code> и <code>[]</code>"
      ]
    },
    {
      "id": "q08",
      "topic": "8.6–8.7 · состояние и результат метода",
      "type": "single",
      "text": "<p>Методы счёта изменяют баланс. <code>deposit</code> не содержит <code>return</code>. <code>spend</code> возвращает результат операции.</p>",
      "task": "Выберите точный вывод программы.",
      "code": "class Account:\n    def __init__(self, balance):\n        self.balance = balance\n\n    def deposit(self, amount):\n        self.balance += amount\n\n    def spend(self, amount):\n        if amount > self.balance:\n            return False\n        self.balance -= amount\n        return True\n\naccount = Account(100)\nprint(account.deposit(50))\nprint(account.spend(120))\nprint(account.spend(50))\nprint(account.balance)",
      "options": [
        "<code>None<br>True<br>False<br>30</code>",
        "<code>150<br>True<br>False<br>30</code>",
        "<code>None<br>True<br>True<br>-20</code>",
        "<code>None<br>False<br>True<br>100</code>"
      ]
    },
    {
      "id": "q09",
      "topic": "8.8 · строковое представление объекта",
      "type": "single",
      "text": "<p>Метод <code>__str__</code> задаёт строку, которую получает <code>print</code>. Обычный метод меняет название книги до печати.</p>",
      "task": "Выберите точный вывод программы.",
      "code": "class Book:\n    def __init__(self, title, author):\n        self.title = title\n        self.author = author\n\n    def rename(self, new_title):\n        self.title = new_title\n\n    def __str__(self):\n        return f\"{self.title} — {self.author}\"\n\nbook = Book(\"Черновик\", \"А. Волков\")\nbook.rename(\"Алгоритмы\")\nprint(book)",
      "options": [
        "<code>Черновик — А. Волков</code>",
        "<code>Алгоритмы — А. Волков</code>",
        "<code>Book(Алгоритмы, А. Волков)</code>",
        "<code>&lt;Book object&gt;</code>"
      ]
    },
    {
      "id": "q10",
      "topic": "8.4–8.7 · последовательное изменение состояния",
      "type": "order",
      "text": "<p>Метод <code>switch</code> меняет логический атрибут на противоположное значение. После каждого шага программа печатает состояние лампы.</p>",
      "task": "Расположите три строки вывода в порядке появления.",
      "code": "class Lamp:\n    def __init__(self):\n        self.is_on = False\n\n    def switch(self):\n        self.is_on = not self.is_on\n\n    def status(self):\n        return \"включена\" if self.is_on else \"выключена\"\n\nlamp = Lamp()\nprint(\"Старт:\", lamp.status())\nlamp.switch()\nprint(\"Шаг 1:\", lamp.status())\nlamp.switch()\nprint(\"Шаг 2:\", lamp.status())",
      "items": [
        "<code>Старт: выключена</code>",
        "<code>Шаг 1: включена</code>",
        "<code>Шаг 2: выключена</code>"
      ]
    },
    {
      "id": "q11",
      "topic": "8.4–8.7 · методы вычисления и изменения",
      "type": "single",
      "text": "<p>Метод <code>area</code> вычисляет площадь по текущим атрибутам. Метод <code>resize</code> изменяет оба размера экземпляра.</p>",
      "task": "Выберите точный вывод программы.",
      "code": "class Rectangle:\n    def __init__(self, width, height):\n        self.width = width\n        self.height = height\n\n    def area(self):\n        return self.width * self.height\n\n    def resize(self, factor):\n        self.width *= factor\n        self.height *= factor\n\nrect = Rectangle(2, 3)\nbefore = rect.area()\nrect.resize(2)\nprint(before, rect.width, rect.height, rect.area())",
      "options": ["<code>6 2 3 6</code>", "<code>6 4 6 24</code>", "<code>24 4 6 24</code>", "<code>6 4 6 12</code>"]
    },
    {
      "id": "q12",
      "topic": "8.2–8.7 · объект внутри другого объекта",
      "type": "single",
      "text": "<p>Полка хранит ссылку на объект <code>Book</code>. После добавления книги её название меняется через исходное имя <code>book</code>.</p>",
      "task": "Выберите точный вывод программы.",
      "code": "class Book:\n    def __init__(self, title):\n        self.title = title\n\nclass Shelf:\n    def __init__(self):\n        self.books = []\n\n    def add(self, book):\n        self.books.append(book)\n\n    def first_title(self):\n        return self.books[0].title\n\nbook = Book(\"SQL\")\nshelf = Shelf()\nshelf.add(book)\nbook.title = \"Python\"\n\nprint(shelf.first_title())",
      "options": ["<code>SQL</code>", "<code>Python</code>", "<code>Book</code>", "<code>AttributeError</code>"]
    },
    {
      "id": "q13",
      "topic": "8.5 · self при обращении к атрибуту",
      "type": "line",
      "text": "<p>Метод <code>add</code> должен записывать имя в список текущей группы. Программа завершается с <code>NameError</code>.</p>",
      "task": "Нажмите строку с ошибкой. В ней пропущено обращение через <code>self</code>.",
      "file": "main.py",
      "code": "class Group:\n    def __init__(self, title):\n        self.title = title\n        self.members = []\n\n    def add(self, name):\n        members.append(name)\n\ngroup = Group(\"ИС-21\")\ngroup.add(\"Ира\")\nprint(group.members)"
    },
    {
      "id": "q14",
      "topic": "8.4–8.7 · конструктор и метод экземпляра",
      "type": "slots",
      "text": "<p>В классе книги нужно сохранить два аргумента конструктора и вернуть число страниц из метода.</p>",
      "task": "Подставьте по одной строке в каждое место класса.",
      "code": "class Book:\n    def __init__(self, title, pages):\n        # 1. сохранить название\n        # 2. сохранить число страниц\n\n    def page_count(self):\n        # 3. вернуть число страниц",
      "chips": [
        "self.title = title",
        "self.pages = pages",
        "return self.pages",
        "title = self.title",
        "return pages"
      ],
      "slots": ["Строка 1", "Строка 2", "Строка 3"]
    },
    {
      "id": "q15",
      "topic": "8.3–8.7 · независимое состояние экземпляров",
      "type": "multi",
      "text": "<p>Список создаётся внутри <code>__init__</code>. Каждый новый экземпляр получает отдельный контейнер.</p>",
      "task": "Отметьте все утверждения, которые вернут <code>True</code>.",
      "code": "class Playlist:\n    def __init__(self, owner):\n        self.owner = owner\n        self.tracks = []\n\n    def add(self, title):\n        self.tracks.append(title)\n\na = Playlist(\"Ира\")\nb = Playlist(\"Мира\")\na.add(\"North\")",
      "options": [
        "<code>a.tracks == [\"North\"]</code>",
        "<code>b.tracks == []</code>",
        "<code>a.tracks is b.tracks</code>",
        "<code>a.owner == b.owner</code>"
      ]
    },
    {
      "id": "q16",
      "topic": "8.2–8.7 · список объектов и ссылки",
      "type": "single",
      "text": "<p>В списке полки хранятся объекты книг. Изменение атрибута через имя <code>first</code> видно при чтении того же объекта из списка.</p>",
      "task": "Выберите точный вывод программы.",
      "code": "class Book:\n    def __init__(self, title):\n        self.title = title\n\nclass Shelf:\n    def __init__(self):\n        self.books = []\n\n    def add(self, book):\n        self.books.append(book)\n\n    def titles(self):\n        return [book.title for book in self.books]\n\nfirst = Book(\"SQL\")\nshelf = Shelf()\nshelf.add(first)\nshelf.add(Book(\"Git\"))\nfirst.title = \"Python\"\n\nprint(shelf.titles())",
      "options": [
        "<code>['SQL', 'Git']</code>",
        "<code>['Python', 'Git']</code>",
        "<code>['Python']</code>",
        "<code>[Book, Book]</code>"
      ]
    },
    {
      "id": "q17",
      "topic": "8.14 · изменяемый атрибут класса",
      "type": "single",
      "text": "<p>Список <code>members</code> создан в теле класса. Оба экземпляра обращаются к одному атрибуту класса.</p>",
      "task": "Выберите точный вывод программы.",
      "code": "class Team:\n    members = []\n\n    def __init__(self, title):\n        self.title = title\n\n    def add(self, name):\n        self.members.append(name)\n\na = Team(\"Красные\")\nb = Team(\"Синие\")\na.add(\"Ира\")\nb.add(\"Мира\")\n\nprint(a.members)\nprint(b.members)",
      "options": [
        "<code>['Ира']<br>['Мира']</code>",
        "<code>['Ира', 'Мира']<br>['Ира', 'Мира']</code>",
        "<code>['Ира']<br>['Ира', 'Мира']</code>",
        "<code>[]<br>[]</code>"
      ]
    },
    {
      "id": "q18",
      "topic": "8.14 · атрибут класса и скрытие",
      "type": "single",
      "text": "<p>Экземпляр <code>a</code> получает собственный атрибут <code>fund</code>. Затем общее значение класса меняется для остальных экземпляров.</p>",
      "task": "Выберите значения <code>a.fund</code>, <code>b.fund</code> и <code>Reader.fund</code> после всех присваиваний.",
      "code": "class Reader:\n    fund = \"F1\"\n\na = Reader()\nb = Reader()\na.fund = \"F2\"\nReader.fund = \"F3\"",
      "options": ["<code>F2, F3, F3</code>", "<code>F3, F3, F3</code>", "<code>F2, F2, F3</code>", "<code>F1, F3, F3</code>"]
    },
    {
      "id": "q19",
      "topic": "8.15 · альтернативный конструктор класса",
      "type": "single",
      "text": "<p>Метод класса создаёт объект с заранее заданным курсом. Параметр <code>cls</code> содержит класс <code>Student</code>.</p>",
      "task": "Выберите точный вывод программы.",
      "code": "class Student:\n    school = \"Колледж\"\n\n    def __init__(self, name, course):\n        self.name = name\n        self.course = course\n\n    @classmethod\n    def first_year(cls, name):\n        return cls(name, 1)\n\nstudent = Student.first_year(\"Ира\")\nprint(student.name, student.course, student.school)",
      "options": [
        "<code>Ира 1 Колледж</code>",
        "<code>Ира 0 Колледж</code>",
        "<code>Student Ира 1</code>",
        "<code>TypeError</code>"
      ]
    },
    {
      "id": "q20",
      "topic": "8.3–8.7, 8.14 · итоговый разбор класса",
      "type": "single",
      "text": "<p>Каждый счётчик хранит своё значение. Атрибут класса <code>created</code> считает вызовы конструктора для всех экземпляров.</p>",
      "task": "Выберите точный вывод программы.",
      "code": "class Counter:\n    created = 0\n\n    def __init__(self, start):\n        self.value = start\n        Counter.created += 1\n\n    def add(self, amount=1):\n        self.value += amount\n        return self.value\n\na = Counter(2)\nb = Counter(10)\n\nprint(a.add())\nprint(b.add(5))\nprint(a.value, Counter.created)",
      "options": [
        "<code>3<br>15<br>3 2</code>",
        "<code>3<br>15<br>15 2</code>",
        "<code>2<br>10<br>3 2</code>",
        "<code>3<br>15<br>3 1</code>"
      ]
    }
  ]
};

const SECRET = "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";

let SECRET_CACHE = null;
async function secretData() {
  if (SECRET_CACHE) return SECRET_CACHE;
  const pad = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(QUIZ.salt)));
  const bytes = Uint8Array.from(atob(SECRET), c => c.charCodeAt(0)).map((b, i) => b ^ pad[i % pad.length]);
  SECRET_CACHE = JSON.parse(new TextDecoder().decode(bytes));
  return SECRET_CACHE;
}

async function shortHash(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
}

function normalized(q, a) {
  if (a == null) return null;
  switch (q.type) {
    case 'single': case 'multi': case 'line':
      return a.length ? [...a].sort((x, y) => x - y) : null;
    case 'order':
      return a.length ? a : null;
    case 'slots': case 'sort':
      return a.every(x => x !== null && x !== undefined) ? a : null;
    case 'number': {
      const s = String(a).replace(/\s/g, '').replace(',', '.');
      return s !== '' && isFinite(Number(s)) ? [Number(s)] : null;
    }
  }
  return null;
}

async function isCorrect(q, a) {
  const norm = normalized(q, a);
  if (!norm) return false;
  const key = (await secretData())[q.id].key;
  return JSON.stringify(norm) === JSON.stringify(key);
}

function encodeAnswer(q, a) {
  if (a == null) return '';
  if (q.type === 'number') return String(a).replace(/[^0-9.,\-]/g, '').slice(0, 12);
  if (q.type === 'slots' || q.type === 'sort') return a.map(x => (x === null || x === undefined) ? 'x' : String(x)).join('');
  return a.join('');
}

function decodeAnswer(q, s) {
  s = s || '';
  if (q.type === 'number') return s === '' ? null : s;
  if (s === '') return null;
  const parts = s.split('');
  if (q.type === 'slots' || q.type === 'sort') return parts.map(c => c === 'x' ? null : Number(c));
  return parts.map(Number);
}

function gradeFor(score) {
  return QUIZ.grades.find(g => score >= g.min) || QUIZ.grades[QUIZ.grades.length - 1];
}
