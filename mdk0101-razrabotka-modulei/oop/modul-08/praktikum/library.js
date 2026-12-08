const LibraryPractice = (() => {
  const book = `class Book:
    def __init__(self, title):
        self.title = title`;

  const reader = `class Reader:
    def __init__(self, name):
        self.name = name
        self.books = []

    def borrow(self, book):
        if book in self.books:
            return False
        self.books.append(book)
        return True`;

  const library = book + '\n\n\n' + reader;
  const signature = 'def return_book(self, book):';
  const solution = `if book not in self.books:
    return False
self.books.remove(book)
return True`;

  const tests = `
def _titles(reader):
    return [book.title for book in reader.books]


def test_return_one():
    """Возврат одной из двух книг"""
    reader = Reader("Ира")
    first, second = Book("Python"), Book("SQL")
    reader.borrow(first)
    reader.borrow(second)
    result = reader.return_book(first)
    assert result is True and reader.books == [second], (
        f"Ожидалось True и ['SQL']. Получено {result!r} и {_titles(reader)!r}."
    )


def test_unknown():
    """Возврат книги, которой нет у читателя"""
    reader = Reader("Ира")
    loan = Book("SQL")
    reader.borrow(loan)
    result = reader.return_book(Book("Python"))
    assert result is False and reader.books == [loan], (
        f"Ожидалось False и ['SQL']. Получено {result!r} и {_titles(reader)!r}."
    )


def test_repeated():
    """Повторный возврат"""
    reader = Reader("Ира")
    book = Book("Python")
    reader.borrow(book)
    first = reader.return_book(book)
    second = reader.return_book(book)
    assert first is True and second is False and reader.books == [], (
        f"Ожидалось True, False и []. Получено {first!r}, {second!r} и {_titles(reader)!r}."
    )


def test_same_title():
    """Два экземпляра с одинаковым названием"""
    reader = Reader("Ира")
    first, second = Book("Python"), Book("Python")
    reader.borrow(first)
    reader.borrow(second)
    result = reader.return_book(second)
    assert result is True and reader.books == [first], (
        "Метод должен вернуть True и оставить первый экземпляр книги."
    )


def test_other_reader():
    """Книга числится у другого читателя"""
    ira, mira = Reader("Ира"), Reader("Мира")
    book = Book("Python")
    mira.borrow(book)
    result = ira.return_book(book)
    assert result is False and ira.books == [] and mira.books == [book], (
        f"Ожидалось False, [] и ['Python']. Получено {result!r}, "
        f"{_titles(ira)!r} и {_titles(mira)!r}."
    )
`;

  const letters = [
    {
      id: 'review', title: 'Ревью кода',
      from: 'Сотрудник библиотеки',
      brief: 'В журнале выдачи у Миры появилась книга, которую взяла Ира. Воспроизведите ситуацию по коду и укажите причину. Затем проверьте вторую правку коллеги.',
      hint: 'Отдельно проследите, где создаётся список books и где Python ищет его при обращении через объект.',
      theory: '../04-init/index.html',
      groups: [
        {
          title: 'Книга в списке другого читателя',
          intro: 'Ира получила один экземпляр «Python». Мира ещё ничего не брала. Проверьте код, который создаёт карточки читателей и записывает выдачу.',
          code: book + `


class Reader:
    books = []

    def __init__(self, name):
        self.name = name

    def borrow(self, book):
        self.books.append(book)

ira = Reader("Ира")
mira = Reader("Мира")
ira.borrow(Book("Python"))
print(len(ira.books), len(mira.books))
`,
          tasks: [
            { id: 'review-symptom', title: 'Строка в журнале', ask: 'Введите два числа из вывода print через пробел.', answer: '1 1',
              explain: 'После append в общем списке один элемент. Оба обращения к books возвращают этот список.' },
            { id: 'review-cause', title: 'Причина ошибки', ask: 'Выберите строку, из-за которой читатели делят список.',
              options: ['books = [] в теле Reader', 'self.name = name в __init__', 'ira = Reader("Ира")'], answer: 'books = [] в теле Reader',
              explain: 'Список создан один раз при определении класса. У экземпляров собственный атрибут books отсутствует.' },
            { id: 'review-fix', title: 'Место исправления', ask: 'Выберите правку, которая сохранит прежние выдачи и разделит списки.',
              options: ['Создать self.books = [] в __init__.', 'Создать self.books = [] в начале borrow.', 'Вызвать self.books.clear() перед append.'], answer: 'Создать self.books = [] в __init__.',
              explain: 'Каждый вызов __init__ создаст отдельный список. Следующие вызовы borrow будут дополнять список этого читателя.' }
          ]
        },
        {
          title: 'Выдача книги после правки',
          intro: 'Коллега перенёс список в __init__. Проверьте метод borrow. При выдаче книга должна остаться в карточке читателя.',
          code: book + `


class Reader:
    def __init__(self, name):
        self.name = name
        self.books = []

    def borrow(self, book):
        books = []
        books.append(book)

ira = Reader("Ира")
ira.borrow(Book("Python"))
print(len(ira.books))
`,
          tasks: [
            { id: 'review-local-output', title: 'Количество книг у Иры', ask: 'Введите число из вывода print.', answer: '0',
              explain: 'Вызов изменил локальный список books. В атрибуте ira.books остался пустой список.' },
            { id: 'review-local-fix', title: 'Исправление метода', ask: 'Замените обе строки тела borrow одной строкой. Книги из прежних выдач должны сохраниться.',
              options: ['self.books.append(book)', 'self.books = [book]', 'books = self.books'], answer: 'self.books.append(book)',
              explain: 'append добавляет книгу в существующий список экземпляра. Выданные ранее книги в нём сохраняются.' },
            { id: 'review-local-owner', title: 'Значение self при вызове', ask: 'Укажите, какой объект передаётся в self при вызове ira.borrow(...).',
              options: ['Класс Reader', 'Экземпляр Book', 'Экземпляр Reader под именем ira'], answer: 'Экземпляр Reader под именем ira',
              explain: 'Метод вызван через ira, поэтому self указывает на этот экземпляр Reader.' }
          ]
        }
      ]
    },
    {
      id: 'predict', title: 'Прогноз вывода',
      from: 'Разработчик журнала',
      brief: 'У каждого читателя теперь свой список. Метод borrow возвращает True при выдаче и False при повторной выдаче той же книги. Проследите вызовы и запишите вывод.',
      hint: 'Для каждой строки держите отдельно возвращаемое значение метода и текущее содержимое списка.',
      theory: '../07-metody-ekzemplyara/index.html',
      groups: [
        {
          title: 'Повторная выдача',
          intro: 'Метки A, B и C стоят рядом с вызовами print. Запишите вывод каждого вызова без метки.',
          code: library + `

ira, mira = Reader("Ира"), Reader("Мира")
book = Book("Python")
print(ira.borrow(book), ira.borrow(book))  # A
print(len(ira.books), len(mira.books))     # B
print(ira.books[0] is book)                # C`,
          tasks: [
            { id: 'predict-borrow', title: 'Строка A', ask: 'Введите два значения через пробел.', answer: 'True False',
              explain: 'Первый вызов добавляет книгу. При втором вызове этот экземпляр уже есть в списке.' },
            { id: 'predict-count', title: 'Строка B', ask: 'Введите два числа через пробел.', answer: '1 0',
              explain: 'У Иры одна книга. Список Миры остался пустым.' },
            { id: 'predict-identity', title: 'Строка C', ask: 'Введите True или False.', answer: 'True',
              explain: 'В списке хранится ссылка на тот же экземпляр, на который указывает book.' }
          ]
        },
        {
          title: 'Исправление названия в каталоге',
          intro: 'Ира берёт книгу. Затем сотрудник меняет её название через переменную из каталога.',
          code: library + `

ira = Reader("Ира")
catalog = [Book("Python"), Book("SQL")]
ira.borrow(catalog[0])
selected = catalog[0]
selected.title = "Python 3"
selected = catalog[1]
print(ira.books[0].title)        # A
print(selected is ira.books[0])  # B
print(len(catalog), len(ira.books))  # C`,
          tasks: [
            { id: 'predict-title', title: 'Строка A', ask: 'Введите название книги без кавычек.', answer: 'Python 3',
              explain: 'Присваивание selected.title меняет объект, который уже находится в списке Иры.' },
            { id: 'predict-new-ref', title: 'Строка B', ask: 'Введите True или False.', answer: 'False',
              explain: 'После selected = catalog[1] имя selected указывает на другую книгу. Ссылка в списке Иры сохранилась.' },
            { id: 'predict-size', title: 'Строка C', ask: 'Введите два числа через пробел.', answer: '2 1',
              explain: 'В каталоге по-прежнему две книги. Одна из них числится у Иры.' }
          ]
        },
        {
          title: 'Два экземпляра с одним названием',
          intro: 'В библиотеке два экземпляра книги «Python». Ира берёт первый, Мира берёт второй.',
          code: library + `

ira, mira = Reader("Ира"), Reader("Мира")
first, second = Book("Python"), Book("Python")
ira.borrow(first)
mira.borrow(second)
print(ira.books[0].title == mira.books[0].title)  # A
print(first is second)                           # B
print(second in ira.books)                       # C
print(mira.borrow(second), len(mira.books))       # D`,
          tasks: [
            { id: 'predict-titles', title: 'Строка A', ask: 'Введите True или False.', answer: 'True',
              explain: 'Обе строки title равны "Python".' },
            { id: 'predict-copies', title: 'Строка B', ask: 'Введите True или False.', answer: 'False',
              explain: 'Два вызова Book(...) создали два экземпляра.' },
            { id: 'predict-membership', title: 'Строка C', ask: 'Введите True или False.', answer: 'False',
              explain: 'В списке Иры пока есть first. Объект second хранится в списке Миры.' },
            { id: 'predict-existing', title: 'Строка D', ask: 'Введите значение и число через пробел.', answer: 'False 1',
              explain: 'Экземпляр second уже числится у Миры. Повторный вызов не меняет длину списка.' }
          ]
        },
        {
          title: 'Подготовка проверки возврата',
          intro: 'Перед добавлением метода разработчик проверяет, как поиск в списке зависит от переданного экземпляра.',
          code: library + `

ira = Reader("Ира")
book = Book("Python")
ira.borrow(book)
alias = book
print(alias in ira.books)            # A
print(Book("Python") in ira.books)   # B
print(len(ira.books))                # C`,
          tasks: [
            { id: 'predict-alias-in', title: 'Строка A', ask: 'Введите True или False.', answer: 'True',
              explain: 'alias указывает на объект, который уже находится в списке.' },
            { id: 'predict-new-in', title: 'Строка B', ask: 'Введите True или False.', answer: 'False',
              explain: 'Book("Python") создаёт новый экземпляр с тем же названием. В списке хранится экземпляр, созданный раньше.' },
            { id: 'predict-untouched', title: 'Строка C', ask: 'Введите число из вывода print.', answer: '1',
              explain: 'Проверка in читает список. Его содержимое остаётся прежним.' }
          ]
        }
      ]
    },
    {
      id: 'write', title: 'Метод возврата',
      from: 'Сотрудник библиотеки',
      brief: 'Журнал уже регистрирует выдачу. Добавьте возврат, чтобы сотрудник мог закрыть запись о конкретной книге в карточке читателя.',
      hint: 'Достаточно одной проверки принадлежности к списку и одного удаления. Начните с ветки, в которой книги у читателя нет.',
      theory: '../07-metody-ekzemplyara/index.html'
    }
  ];

  return { letters, library, signature, solution, tests };
})();
