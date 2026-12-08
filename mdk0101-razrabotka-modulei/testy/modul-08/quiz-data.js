/* Итоговый тест по модулю 8 справочника ООП. */

const QUIZ = {
  "id": "mdk0101-test-oop08",
  "prefix": "OOP08",
  "title": "Модуль 8 · основы объектов и классов",
  "minutes": 45,
  "salt": "mdk0101-oop08-2026-dec",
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
      "topic": "8.2 · ссылки, идентичность и равенство",
      "type": "multi",
      "text": "<p>В программе три имени используются для двух словарей. После изменения через <code>b</code> выполняются проверки.</p>",
      "task": "Отметьте все утверждения, которые вернут <code>True</code>.",
      "code": "a = {\"books\": []}\nb = a\nc = {\"books\": []}\n\nb[\"books\"].append(\"SQL\")",
      "options": [
        "<code>a is b</code>",
        "<code>a is c</code>",
        "<code>c[\"books\"] == []</code>",
        "<code>a[\"books\"] == []</code>"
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
      "topic": "8.8 · магические методы",
      "type": "slots",
      "text": "<p>Класс реализует четыре специальных метода. Обычные операции языка выбирают их без прямого вызова по имени.</p>",
      "task": "Сопоставьте каждую операцию с методом, который Python вызовет первым.",
      "code": "class Ticket:\n    def __str__(self):\n        return \"Билет\"\n\n    def __repr__(self):\n        return \"Ticket()\"\n\n    def __len__(self):\n        return 2\n\n    def __call__(self):\n        return \"проверен\"",
      "chips": ["__str__", "__repr__", "__len__", "__call__", "__init__"],
      "slots": ["str(ticket)", "repr(ticket)", "len(ticket)", "ticket()"]
    },
    {
      "id": "q09",
      "topic": "8.8 · истинность объекта",
      "type": "single",
      "text": "<p>У класса нет <code>__bool__</code>. При проверке истинности Python обращается к определённому в классе методу <code>__len__</code>.</p>",
      "task": "Выберите результат <code>bool(shelf)</code>.",
      "code": "class Shelf:\n    def __len__(self):\n        return 0\n\nshelf = Shelf()",
      "options": ["<code>True</code>", "<code>False</code>", "<code>0</code>", "<code>TypeError</code>"]
    },
    {
      "id": "q10",
      "topic": "8.9 · протокол поведения",
      "type": "multi",
      "text": "<p>Функция <code>len(x)</code> должна работать с объектами нескольких несвязанных классов. Вопрос относится к требованиям протокола длины.</p>",
      "task": "Отметьте все верные утверждения о таком протоколе.",
      "options": [
        "Класс может поддержать операцию, определив <code>__len__</code>",
        "Разные классы могут поддерживать одну операцию <code>len</code>",
        "Метод <code>__len__</code> должен вернуть неотрицательное целое",
        "Все поддерживаемые объекты обязаны иметь общего пользовательского предка"
      ]
    },
    {
      "id": "q11",
      "topic": "8.9 · протокол итерации",
      "type": "order",
      "text": "<p>Цикл <code>for item in catalog</code> работает через протокол итерации. Значения запрашиваются последовательно до сигнала о завершении.</p>",
      "task": "Расположите события в порядке, в котором цикл начинает и продолжает перебор.",
      "items": [
        "Python получает итератор для <code>catalog</code>",
        "У итератора запрашивается следующее значение",
        "Полученное значение связывается с <code>item</code>, выполняется тело цикла",
        "Запрос повторяется; <code>StopIteration</code> завершает цикл"
      ]
    },
    {
      "id": "q12",
      "topic": "8.10 · перегрузка сложения",
      "type": "single",
      "text": "<p>Оператор <code>+</code> создаёт новый отчёт. Состояние двух исходных объектов сохраняется.</p>",
      "task": "Выберите значения <code>a.count</code>, <code>b.count</code> и <code>c.count</code> после сложения.",
      "code": "class Report:\n    def __init__(self, count):\n        self.count = count\n\n    def __add__(self, other):\n        return Report(self.count + other.count)\n\na = Report(2)\nb = Report(3)\nc = a + b",
      "options": ["<code>2, 3, 5</code>", "<code>5, 3, 5</code>", "<code>2, 5, 5</code>", "<code>5, 5, 5</code>"]
    },
    {
      "id": "q13",
      "topic": "8.10 · несовместимый операнд",
      "type": "line",
      "text": "<p>Выражение <code>Report(2) + 3</code> доходит до <code>__add__</code> и завершается <code>AttributeError</code>. Проверка типа второго операнда в методе отсутствует.</p>",
      "task": "Нажмите строку, на которой программа действительно пытается прочитать отсутствующий атрибут у числа <code>3</code>.",
      "file": "main.py",
      "code": "class Report:\n    def __init__(self, count):\n        self.count = count\n\n    def __add__(self, other):\n        return Report(self.count + other.count)\n\nresult = Report(2) + 3\nprint(result.count)"
    },
    {
      "id": "q14",
      "topic": "8.11 · структуры данных",
      "type": "sort",
      "text": "<p>В отчёте используются четыре встроенные структуры. Для них различаются правила доступа, порядка и уникальности.</p>",
      "task": "Разложите выражения по типам объектов, которые они создают.",
      "items": [
        "<code>[\"SQL\", \"Python\"]</code>",
        "<code>{\"SQL\": 2, \"Python\": 1}</code>",
        "<code>{\"SQL\", \"Python\"}</code>",
        "<code>(\"SQL\", \"Python\")</code>"
      ],
      "buckets": ["Список", "Словарь", "Множество", "Кортеж"]
    },
    {
      "id": "q15",
      "topic": "8.6, 8.11 · контейнер в экземпляре",
      "type": "multi",
      "text": "<p>Список создаётся внутри <code>__init__</code>, поэтому каждый новый читатель получает свой контейнер.</p>",
      "task": "Отметьте все утверждения, которые вернут <code>True</code>.",
      "code": "class Reader:\n    def __init__(self):\n        self.books = []\n\na = Reader()\nb = Reader()\na.books.append(\"SQL\")",
      "options": [
        "<code>b.books == [\"SQL\"]</code>",
        "<code>a.books is b.books</code>",
        "<code>a.books == [\"SQL\"]</code>",
        "<code>a.books == []</code>"
      ]
    },
    {
      "id": "q16",
      "topic": "8.12 · динамические атрибуты",
      "type": "slots",
      "text": "<p>Имя поля пришло строкой из формы. Четыре встроенные функции выполняют разные операции с атрибутом.</p>",
      "task": "Подставьте функцию в каждое выражение. Каждая карточка используется один раз.",
      "chips": ["getattr", "setattr", "hasattr", "delattr"],
      "slots": [
        "___(reader, \"name\") читает значение",
        "___(reader, \"name\", \"Мира\") записывает значение",
        "___(reader, \"name\") проверяет наличие",
        "___(reader, \"name\") удаляет атрибут"
      ]
    },
    {
      "id": "q17",
      "topic": "8.13 · ссылки и __del__",
      "type": "multi",
      "text": "<p>Два имени указывают на один объект. Затем команда <code>del</code> удаляет связь первого имени с объектом.</p>",
      "task": "Отметьте все утверждения, которые верны сразу после <code>del first</code>.",
      "code": "class Card:\n    def __init__(self, title):\n        self.title = title\n\nfirst = Card(\"SQL\")\nsecond = first\ndel first",
      "options": [
        "Выражение <code>second.title</code> по-прежнему доступно",
        "Объект обязан быть уничтожен на строке <code>del first</code>",
        "Имя <code>first</code> больше не связано с объектом",
        "Метод <code>__del__</code> гарантирует закрытие ресурса к этой строке"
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
      "topic": "8.15 · classmethod и cls",
      "type": "line",
      "text": "<p>Фабрика вызывается как <code>StudentReader.from_text(\"Ира\")</code>. Результат имеет тип <code>Reader</code>. Синтаксис корректен, причина результата — обход параметра <code>cls</code>.</p>",
      "task": "Нажмите строку, которую нужно заменить на <code>return cls(name)</code>, чтобы фабрика сохраняла тип вызывающего класса.",
      "file": "main.py",
      "code": "class Reader:\n    def __init__(self, name):\n        self.name = name\n\n    @classmethod\n    def from_text(cls, text):\n        name = text.strip()\n        return Reader(name)\n\nclass StudentReader(Reader):\n    pass\n\nreader = StudentReader.from_text(\"Ира\")\nprint(type(reader).__name__)"
    },
    {
      "id": "q20",
      "topic": "8.14–8.16 · три вида методов",
      "type": "sort",
      "text": "<p>В классе <code>Reader</code> проектируют три операции. Вид метода определяется данными, которые нужны операции.</p>",
      "task": "Распределите операции по подходящему виду метода.",
      "items": [
        "Изменить имя конкретного читателя",
        "Изменить общий номер библиотечного фонда",
        "Проверить формат переданной строки номера билета"
      ],
      "buckets": ["Метод экземпляра · self", "Метод класса · cls", "Статический метод"]
    }
  ]
};

const SECRET = "loiEeQ3i+eiN1BmZ72q4RsNvVFe72vjXrU19rZ2uharPkNd1TP7/8MDbGd6jMY4T03AbCfOO6sVRxwC93LaJttPImiZXs/+8zNAYhfNwM8g/4KjeRmoFblHN8DFuVzxRzXt0mYIRQkItb8IxQoBeplePzUZHUQRbUcLwO25ZPWY8KCX07H4TIH8BXDFAgFmmWI/Ntis7azU6rq9QPwld/c16aZmJEUFDEW/IMUZwM8Q+1KjSR1sFYlHHAFEH+T1hPRQl/uxyEhN/D61iHeDDplOPzbYqOls0D66ioW9hPWg9EtWZgxFDQxFvzjB4gWOnYI72txXLBWhQ/fA/nwhsA1N7dJi+EH1CIG/BMHWAVljPj+K2KTtpNACuolA/CG4DV3tzmYQRTLOT3BOEqG6AGo4sC1q4iLuB5EEAUQgJXQNZekWYrRFBs38FrFsd4DL3Pt5URkdb9DUzrqtRCAlTA1+KySpTpKat/dodhKgiy1/TcBsJ847qxVD+8D9vbj1nPRok2O1C40Iib8YweoBWplOPx7YsOls0AVEcrs/nz67BiIR5DuL56I3UGZnvarhGw20lSrWcvJyjRQK9z+c9cjwoJMnsfhMpfw9c3K4/hxPRPVhbt4royuIQROSB+TxSPRQl/ux0EyN+Lq1i7YBRp22PxrcXO2o1NF/wOW9lPFzNekGZhxFMs349rF4d4zPIz4/OtiLLBWRRxPA/b2s9YzwqJMYS4BMMfwGtbRzSM8g/46nlt9e3iuUaHuCfsJ7zj5baKlOkpq2Pb8QxTIFhplePxbYqO2rFUccAUQcJWgNRekCZgRB2QxJvxDB4cDPEP+eo0kdWBFuhrqdRCghtA1h6QmkAo6z3yoEd3OIzjBKKYVZGR0oEXlHB8DNvaTxTPCbVdV+vp/aR3EDPrj+HE9F/qedHVQRSUcvwMW9kzQNTe3eZiBB2QxRu8DBwgWimU3+o3UdTBWdRyvEBb2k9aD0UJfUcEHuzfj6sXhzVMvY/76jbR1MEXqGvn1A8CGwCb3pLmYXgEhJ/AKxYHNEzyD/lVlq4m+rH/FMC8I/qz+mWiJ4sReL5yJ3iUMK6OJpU1X1EFqk7eTU7r5dRCglRA1J6TpizEUOzfwCsXhzfM8Q/5KnpR14FZ1D+8Q6fCG8DU3pOmLAQeUMRn6xfHNAzzs+PyrccO2M1P6+SUQr5PWk9ESX57UESEn8PUsAd8jPGP+Wo3kZu9DUzrqtRCAlTA196S5mO4BMnfw2sUPdw3xWAOx1YxY61geQNCKiD9o68ic/Laex0Eyh+MFzcrj+HE9E+REn0hLCAv1/wOZ8JWQNWe3ppAKOs98qBHtziM4wSimFWRkdKBWdQ//A/b2M9Y82WliZYpf3wj4JcgfF/gBmLOkZGRmoEW1HI8DVvaTxCPCjVmYkRSkI+n6xeHeQzyz/hWLYvO2g0Dl/wNW9iPFzNekqZiRFDQx1vwjB+gF1WPtKo3EdcBFBRw/A+b2I8XDwqJfkS/OzjkZ0BzO8h00LNZQNE/I6tx7skEdyT+5q7lIjPawCw/UM3b8AweIBepl9/RAX4j7Hb4EMP4tC9iO3Nek1pAKOs98qBH9ziM4wSimFYtxQ7bjUxr5dQNAlfA117e5i+4BMufw9cMHOAV6ZXj8VGRmYEX1HI8DRvZT1sPREkxu1A7bN/IKxeHN0y9D/hqNpGaPTZ4hBE5IG6w7CM2JFpAeDwopOQH4+pNd1WP+io1kdXBFBRwvEOb2w8Uc16QpmBEHNCKG/JMHCAW6Zac1i2LTtqNAOvnlA/CVMDWIol/uxwEhF/Cqxc7YFkpleO+rYnO2E0A66hUDD5PWk9GiXzHPyg/MvaQoHjM4IEi2NXBfiPsduvX/Asb2M9ZD0fJfXsfxMofjCtYO1sgBmLOkYEq8S3iuUaHqFvZD1mPR0l+exyEyt+PqxYHezDpld/qeNGawRVUcLwOW5bze+OxZEsAvL3r4DcE4Sobs1KwC9GROrH9pSxSgK7xPuGtpSIzxIM7PK/neJQwro4mlTVfUQWqTtGxVHN8Qpvbj1tPRgl/Bz8oPzL2kKS4yKGGI4yHU65xfrMvVBD7tu80/M8JyXz7HcTJn8DrF8d6zL5Pt9YWvSEsIC/DRyu3LaJttOKJfbsdRITfwqsVB3gMuc+3annRmT0NTNfHOLQvYjtns+ZLwDvoPzL2kLAHeAzxD7dqNhHVwRVUP3wOW5ePWY8KyXz7Hjts38grWAd6MOmXY7ztiA7ajUzr5Whbl49ZjwqJfzsd+NDFW/HMH2BYqduf6jTR1gEW6GvnVA8CVsDUHpLaex/EyZ+P6xVHeQzxj7dqeq3O2s1NK6gUQ0IZgNRiiX57UATIH48rFwd5TPLPt2o2EdX9DQOr5JRAglT6c2WliZYpf3Byt4Yhb9+kROBPhUDv5n4xa9RDqiD9o68ic/LZxwQXEMRbv0wdoBWVj/tqeRHVQVlUcHwMm9nzQNfe36ZixB9Qx1vzMDxM4wSimEKSPmKuYC9UEPu27zT8zwqJfnschMufwFcImaAf6ZXjvi2Jylvy71QUL+dpMHxnJrDawa74fjKxl7almDPR8NtVFXKx/aS6QYCu53lne09CyX07HASFH8PrFsd4MOmXY7ztiA7ajUzX/A7b2I9YzwrJMjscONDEG/CMHaBYKdoj8i2IjpWxVHC8D9vazxYPRPVmLEQeUMYb8kwcYBcplSO97cXxfQ1Fq+QUD0JWANRiskqU6SmrfDgFY6kJLwp03AbCfOO6sVRwPEBb2E9bj0SJfXscBMmfj1cMUCBYaZRjvpGRmYEX1HI8DRvZT1sPREkxu1A40MVb8wwd3DfFYA7HVjkjriDvVBD7tu80/M9EtWZixBzQxBvxDFMgWimXY/ItiI6VsVRz/EDblk9az0bJMrtQu2zfx2sXh3rMvo/5ajYtztrNT+uoVEECVjzPCkkyOx/EyZ+N6xdHe4zz8+PwLYqO2w0B6+YUQ8JVgNVekKZjBFFQxdvxMAd4zPIPt2o2EdZBW5RxgBRAQlcAmd6QJmGEUGzfj6sUhzfM8E+1KjUR1sEUFD98QBuVs0CbIol8ex8EyZ/AqxVHezDp26Pw7YiO2Y1MV/wP25bzQNaekiZjBB5Qx+frWAd4DPEP+qo20ZqBWdRzfAxkeXCo9OIiGUesfOkjYUHwqY1mlTVBEg7u8mjjfhdGqODqdMDcXpAmL4QfUMbn6xUHe4zxz/vqNRHUAVqUcrxA58IbAJve3WZghB5QiyfrFLtgWKmUI/AtxY7ajU7X/EDb2c9YD0U1ZixEHlDGG/JMHGAXKZUjve3FztkyaGvmlEBCG8DU3t1mLcQerN/AK1gHegy/j7OqN23O241Ma+aoYO6greIlIYsUKb/vMzQGIXzfsOmcY76tiM7YTU6rqxRAglTA156S2kAo6z3yoEOhbklkRjTcBsJ847qxVHC8DRuW8HzPRUl9+1NEhF/AaxcHNPDp2+PzbYgOlc1Oq6sUD0JXQJviiX77UsTJH8BrFId4MOUb8tYWvSEsIC/MU/v2uXCsILOkHcQ4BMjj279MHOBYqdtj8a3GDtpNTmvlaFvZz1iPCAl/Ox6EhF/D1wxToBVplp/qN5HXARZUcrwPG9sPW49FM9pAKOs98qBJ7zvA7I6s30lWriIu4HkQQ69kKnT8ZCG1zgM+OGp1J0XhbRy2S3fc0lKpcfnuK1dV+nG+9fx0drLdV+vp/aRzAiS8X+AGYs6RkZHUwVkUcDwP29iPF89HSTK7HUSEY+DH4+pNd0psCwMFMi06MriEETkgfXN747FkSwCsqbj3YNTg6I0hkjPvfjyt9e3iuUaHt7gq4ijn/WqdROjrPfKgVDA8TOMEophFAP51/uG7htFv587bUfNlpYmWKX9zPDTGY6SD99ZjDAcA6nF9DUWr5BRAAlVAmx7eWntQeNDFW78MU6AUKZUjvO2KztsxVD+8DtvZz1iPRAl+ex8EyuPb8Mwc4FiplSPzUZGZgRfUcjwNG9lPWw9ESTG7UATI49vwjB8gWOmX47xtic7YTQDrqFQMPk9ac2WliZYpf3M8NwdjKEPvErAPBcC8tX62a4PHqPC9c+i3ZPXc0fiqPbWnUa7/A3PVJg3AUStyeiVv6+1UD4JVgNViskqU6SmrfDgHo+iPLwp03AbCfOO6sVRwvA0nwlTA1J7dZmJEHdDGm/HMVyAXlrPDwES/4S6xVHA8QFvZz1hPR8kye1PEyZ+PVzcrj+HE9EAJwryhYu6vVBD7tu80/3NemiYvxB4QxpvzjB9gWxWP+uo3UdTBFhRzwBRAQlaA1B6RZi7EHNDGm7+wB3rM8g/6ajbR1UEUKGvl1ECCV0CanpAmYEQe0MakVwwX4FopliPxrYly+iG7htFv922gr/F2Z0sUKbqr4DcE4SobsOmXY/GtiA7ZjQBr5BQNgldA1h7d2nsdxMufw+tZx3lM8s/56jTt9e3iuUaHsfetZ620YWWJlil/bN+PaxYHe8zxs9jGwnzjuqH7hBMvZC6greIlNt1E7D9sdKTXpH8YMFMlH0TA+7J7r6xUxGtjYTB8ZrCjGsG4v/jkW/jMU2AXadtj8a2LTtqNTpf8DZvaT1nPRok2O1C40ItbvwweIBSplGPyrYnO2k1Oa6voW9jzQNSekuZjhB2QxtvyTBwgFunYXFYtgM7bzQOXxzi0L2I7YHPm3UTo6z3yoFcMHeAWKZfjvm3FssEWlD/8DRvbT1tPCsky+xwEyF/BK1vHeUy9M9jGwnzjuq63hNF7+CG0fyOxZEsAvvjQi9vyTB6gWCmVI70txU7ZDQDX/A1b2c9aD0cJfzsfeNDHm73MU+Bb1Y/4qjTR1UFZ1D/8DluXz1jPCgl/Ox7Eh9/Aq1rHezDp2mPzbYsOl81PVEAUSIJXQJsek6ZiRB3QxFvzjB9gF6mV4/NRkdVBWehr55RDghkA1h6RpmC4BMsfwGsWxzcM8E/4ajUR1sFZ1HK8DpuVTxSPRAl9+xzEy2Pb8YwdoBTp26O+bYnywRRUcTxDp8IYAJvekuZjxB9s38CrFXtgWGnb4/NtiY6VzU0rqJQPghi/dGFhXceve+x3o5NwvcrwR2KJlpczNv41K1NDLLi9c+khdPXcx78s61/GaxYHeozzc+O+bYqO2Q0Bq+QUQQJXfM9FSX37HsSEH44rFAd5TL0z4/AtxU7YTQBr5BQPQlTAm2E1ZmrEHNCLW/JMHFwM8g/4li2IDtkNT6uoFEPCGUDVXpHmYwQdkItn6xXHe0zxj7YqNNHVgRdUPAAUQAJU/M9FCX97H0TLX8DrWPhcDL3P+2p6UdcBW5RzfAxb2w8Uc16T5mMEHVDG2/CMHhwMvfPj8e2IjpUNTSvnFEKCVADUHpLmYXgEhV/B6xaHeszxs+PwEZHWQVuUcDwP29iPW48JSX87ULjQi1vyTB2gF1Yz4/Ztiw7YTU1rqNQMQhkA1V6TGnsdxMjfwCtYB3uMvfPj8e2KTtmNAOvnlA/CGIDWHt3aex/EhN/Aa1mHeUy9z7eVEZHW/Q1Oa6hUQUJVgJje3KZiRB+QxdvycDxM4wSimErEvibnZHkDUH11raD78LJmi1Z/uNCJ27+MH2BYaZSj8ZGR1wEVVHN8DRuWTxbPRol/O1C40MQb8kxTYBWpl6PxrcXxejK8UEC/JP7nOLfiM8yHqum6o2FJ9CQfMEBhyZaXLXXpNu9HE/l2ueyjIzOkRZj/OzwwNsZ3u2AUadkjv+2LzpVNTqur1EKCG/zPCskyux8Ey9+PFwwdXAzyT/qqeZHXgRRUc/xEG5bzQNYe2Rp7HLjQxJvwjB/gWimVn9EBfiPsdvTGlDuza3R/I7FkSwC7uNDMG78MHWBYqZdj8i2LztmNTGvnVEHCVTzPRjVdV+vp/aR3kDPrj+HE9F/qN5HUARdoUND7tu807HRhZYmWKX9s38CrFUc0s9WP+Co2EZmBWdRwfA9blrNA1V7cGnsdxMufw+tZx3lM8s/56nptztqNACuolEPCGMCb3t0mLPg//DA2xne/2zMFYA7HVi3O2zFvRxP5drn3u/CyZotWf7vs38PXDBwgF2mXY7zti7LBFtRzvELb2w9aTwo1Zi5EUNDH2/BMHWBYVbTPBcC8tXh2a4cT+Xa58PvwtrLa0Hs4eKejF7atnKIE5Z9Qj2itvjH9hdZo4X70aPTemqZjBFDQx9vwDB4gWGnb39EBfiPsdvuC0jkzeXCsILOkHccEHxDEW/HMU6BZKZfj823FcsFYlHH8QBvYj1tzZaWJlil/aCTkB+PqTXdWM+P5rcfO2w1MK+aUQ/5PWE9FCX+7H0TK38FrFAd5TL0z4/FtifLBWRQ/fEBb2c9aT0f1X8cEHxCL2/EwB3iMv0+2KjeRmoEXlHK8DxvYT1rzZaWJlil/fzb1xmS4zOMA4ErREn0hLCAv0UAUDz50bCCzpB3Va63r4DcE4SobsOnbY/Iti07ajUyr56hb2k8UTwqJfHscRIQfj2sUO2AXqZajvpItztONT+uoFA/CVgDV3t3mYEQc0Ign6xfHeUy9j/qqNVGawVmUcjwO29pzQNRekuZihB2Qi2frF8c0DPIP+2o00ZrBF1Q/fENnwhvA1V6SmnseONDHW/JMU2AXqdsjvq3G8vohu4bRb/xtpmagNqZLFGlrefK20DPrj+HE9FxREnn1faYrV1RsIv716jPwZAwHvqYo4OOUNLhY75azSgQH7XR9tnxQfAbb2s9Yz0eJMnscBIRfwKtax3lw6duj8K2KTtlNTuvmKFuWD1tPR0l/exwEh1+PVwxTIBcpleO+bYpO27Loa+EUQcJXgJue3WZgRFIQxqfrWEd6jPIP+6o3EdT9DQAX/A1b2s9bT0fJMvsfhIUfwetbx3sM87Pjvm2KTtjNTWvkFAxCG/zPCsl8ux+EyF/D61gHNzPVj/vWLYmO2E1Nl/wPm9pPFPNaF6ZhhB4QiFu+8Av0HdWP+io20dbBWJRyvA8b2E9Zi8R1au8VONDE2/BMHOAVaZajvm3FTtmNT9RAFElCG0CbnpGmYcRSEMan61hHeozyD/uqNxHU/Q0AF/wNm9pPWw8JSTL7UsTL38HXDB6gFOmW4/Itxk6VsVRxfA/blk8UT0fJf8S/OzjkZ0BzO8h0kPNZQNE/I6tx7skEtyT+5q7lIjPawCw/UMObv4xTYBdplWPyEariLuB5EFT5NO/w7GCxZ46HP3jyPKDU4OiNIZIz4/Ktxw7azU/r5tRAghiA1h7d5i9EUyzfwisUB3tM8g/7ajYtztgNTqur6FvYz1jPRwl/ex+EyB/AVwwf4FopliPxrYlO2TFvRxP5drnv7aMzpA7FOn/vMzQGIXzfsOmcI/Gtxo6VjU/r5xQPPk8Uj0VJfHtQRMpfwdc3K4/hxPRPlYE+IS/lr1QQ+7bvNPzPRLVdV+vp/aR3VKCoj+IBdNwGwnzjurFUP/wMW9uPWg9EiTO7H0SGIOfrFDtgFemUY/Jtic7ZjU6r5VRAglVA1iKJf7scBIRfj+sUB3jM84/7ajWR14FZ6GuolEBCVYCYXpPmYLgEyx/Cq1gHeIy/T/mQkZHUwVkUP3wOW9kPW49FNWZhxB7Qidu8MAc0TL2P++o1EdWBFBRwvA5b2zN747FkSwCoe3xwNAXk+1t3la0A1o1xqeIx9xDD+LQvYjtw5baOQLivr+Nzk3W72qYVIQ6AUStsOTJsFMSrYyEwfGawoxrBuL/45GDH4+pNd0RiisZEuOZ6MriEETkgfk8VD0SJMvscBMmfj1cMH2BYadvj8C2JjpXNANf8D5vZ80CbHt3mLwQfUMVb8Iwf4BdplOO+0ZHUwRZUcrwPG9hwfPRyZotWf6w9tveCJS/bMwVgDsdWLc7YzUxr59RBwhsAmZ6R5mMEHZCLZNc3K4/hxPRNxkV9p+gl71QQ+7bvNPzPRUkyex+EyF/Cq1gHN8zwz7dWLYqO2Q1Oq+YUDgJVQNYhtWZjOD/8MDbGd6pNY8XmysKWriIu4HkQQBQPAlZA116TpizEHZCLZFcMG+AU6ZVj8a2LssEUVHB8QBuWzxQPRXVmYMRQ0MXb8AweIBep2CPzbcVOlU0DlMAUQUJUwNeekGZjOATK38DrW/tgFymUY/DtxjLBFpQ//A5blw9bT0eJfHtQuNDF2/LwBzSM8Y/7qjdR1MFY1D0AFEHCVYDVYokzex+EhN/A61r42zMBtF9BUq1muXSo0Vbo9S8lPHX8cVlDp3vsdjXBcL3ct8G0WMbCfOO6oHkEwDn1quep9GFliZYpf2zfjysVB3gM80+0KjTRmn0NACvklAwCVoCYYol8ex8EyZ/AqxY7WyAGYs6RgD+maeRvVBD7tu80/M8K9WZghByQiVvyTB3gWGmUY/ESLc7TDU9rq+hg7qCt4iUhixfr633k5Afj6k13VY+3qjYRm4FZVHP8DxuVj1mPCjVmL0RQkIkb8cwd4FgWs+Px7YpOlk0A6+eUQMIbvM9GiTL7UATK38OrWMc0sOmW4/GtxY6VjQCr59RCglQ/c16UZmEEH5DH2/HMHWAVKZfjvq2KTpUxVHC8DSfCVMDXHt1mYwQdEIsb8kxT3Azyz/vqNJGegRTUcLxCm9gzQNXekuZgRFBQi9vzDB3gWFWP+io1kdRBWVQ9PEDb2E8XM17dZmJEUJCLG78MUyAXaZdZVi2IztvNA5f8QxuWz1tPRkl9xwQe0Iub8Mwc4BYp2OPz7cUOlo0A1/xDm9rPW49FCX8HBB0Qx9vxjFNgWinbY/AtiLLBF1RxPA5n+WOvInPyz5VtKuvgNwThKhuzUrAL0ZE6sf2lLBHArvE+4a2lIjPEgyd77HY1wXC93LfBtGP57cXO2w0AK+SUQ8JVQNfekWZgRB7QxqfQIOiNIZIjnEeE/mP9NihIwLHjYXP78LJmi1Z/uNCLm/CMHqAV6Zfjum3FcsEW1HL8DxvZz1rPRYk2Ox9Ey5+NKxZ7YBTp22O+LYvO2U0Aq6ioW5UPWk9HSX87HwTLH8ErW8c0DPGz4/ARkZqBF9Q//EKb2s9Yz0fJMscEHdDFG7zwPEzjBKKYRlauIi7geRBAFEICVADXXtymYkQfkMXb8nAHeozzT/vqedGagRVr1/wLG9jPWQ9HyX17H8TKH4wrWDtbIAZizpGBKvEt4rlGh6hblg9bT0bJMjtQhMhfwqsXR3tM8g/7KjYtztkNAOuoFEHCVwCbnt3mYzgEy5/ClwwdYBfplqPzbcVx/Q1Pq+eUDIIbwNTekmYv+ATLH8BrWEd6zPDz4/AtiA7aDU0r51RCglQA1V7emnsehMofw+tYRzRM8bPjv+2LzpWNTGvlVA9+dGwgs6Qd3rz/7zM0BiF837fWZ9hWhu7yaXUuF0a+p2yiKrPkK5+Yezh5MfGXtrvbJNIP/6p5EZrBFtRxfAxn+HNA197fpmLEUhDHW/MMHiBYVbTPBcC8tWGgOAbRfOXt4y+iIPJZl+vp/aRn6xdHeAzyT7fqelHVwVmUPEMoW9mPW08JyTL7H4TL348XDFPgFumUH+o1EZgBFJQ9PAzb2k8XTwjJfzscxMtj2/DMHOAV6ZVj8O2JzpVNACvkKFuWz1mPCokxux1EhF+Pq1v43Az4T/vqNlHUwVkUPMAvdy2ibbT2JA9SbKts8zTD8ijMY4TxmNXBfiPsduhr5hQPglSA1N6TpiwEHRCLG/JMU9wM8w/5KjWRmoFZK1f8D9uW80DVXpJmYkQfkMXn6xaHe4y9D/hqeZHVQRWUcEAUQ0IZgNaekeZjBB+s38DrFUc0jPIP+tURkdT9DQAr55RCAlZA117ZJi+4P/wwNsZ3p4klhKKMQw08oqwgPNDD+LQvYjtw5baOQLivr+Nzk7Q72qYVIQ6AUStsOTJsFMS3JP7mruUiM9rALD9QzdvwDFCcDPMP+Go20dRBWVRyvEDb2Q9bT0ZJfccEURDF27+MH2BYaZaj8O3GMsFZ1D/8DRvaDxQPR8kyxz8oPzL2kKTqDyFSsA8FwLy1frFUeHwMG5QPWY9H9WZgxFDQx9vzjB1gFimUX+p4kdVBFhRy/AxnwlTAm96SJmCEUJDF27+MUyBbFY/5Vi2LTtvNTGuoVA+CG7zPRLVmYAQdkMSbvMweIFhp26O90ZGbARQUP/wNG9uze+OxZEsAqOv4JOQH4+pNd1Yz4/ntxc7ajUzr5VQPwlXA12KJfbsdRITfwqsVB3gM8s/4qjYR1L0NACuolA/CVMDV3pNaex9EyaPb8QxTIBcplGPw7cbO2M0Aq+VUD35PFI9FCTI7UITLX4wrF0d6DPDz471ti07YzU0r5xRAAlWAmJ7dZmM4BMrfwSsWO2AWaZUj8i3FjpVNTFTAFEACVMCYHt3mYIQf0Isn6xcHe4zwD/qqeS3O2U0Cq6iUDP5PFI8KCX57UITK344rFUc0TPMP+eo2rc7aDU0rqJRAQlZA1N6SWcA77OtjcIB";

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
