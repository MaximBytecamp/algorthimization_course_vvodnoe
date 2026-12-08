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
      from: 'От библиотекаря',
      brief: 'Выдала Ире «Python». У Миры в карточке появилась та же книга, хотя она сегодня ничего не брала. Проверьте, где в коде смешались списки.',
      hint: 'Найдите строку, где создаётся books. Что хранится в самом экземпляре Reader, а что в его классе?',
      theory: '../04-init/index.html',
      groups: [
        {
          title: 'Книга в списке другого читателя',
          intro: 'Проверьте, совпадает ли вывод программы с записями о выдаче.',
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
            { id: 'review-symptom', title: 'Что напечатает print', ask: 'Запишите два числа через пробел.', answer: '1 1',
              explain: 'У Иры и Миры один список. После выдачи в нём одна книга, поэтому обе длины равны 1.' },
            { id: 'review-cause', title: 'Причина ошибки', ask: 'Из-за какой строки у Иры и Миры общий список?',
              options: ['books = [] в теле Reader', 'self.name = name в __init__', 'ira = Reader("Ира")'], answer: 'books = [] в теле Reader',
              explain: 'Python создаёт этот список при определении Reader. У Иры и Миры нет собственных атрибутов books, поэтому они обращаются к списку класса.' },
            { id: 'review-fix', title: 'Отдельный список для каждого читателя', ask: 'Какая правка разделит списки и сохранит книги при следующих выдачах?',
              options: ['Создать self.books = [] в __init__.', 'Создать self.books = [] в начале borrow.', 'Вызвать self.books.clear() перед append.'], answer: 'Создать self.books = [] в __init__.',
              explain: 'При создании каждого Reader выполняется __init__. Если список задан там через self.books, каждый читатель получает свой.' }
          ]
        },
        {
          title: 'Выдача книги после правки',
          intro: 'Список перенесли в __init__, но после выдачи карточка Иры осталась пустой. Проверьте, в какой список метод borrow добавляет книгу.',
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
            { id: 'review-local-output', title: 'Количество книг у Иры', ask: 'Какое число напечатает программа?', answer: '0',
              explain: 'В borrow книга попала в список books, созданный внутри метода. Список ira.books остался пустым.' },
            { id: 'review-local-fix', title: 'Исправление метода', ask: 'Какой строкой заменить тело borrow, чтобы книга добавилась к уже выданным?',
              options: ['self.books.append(book)', 'self.books = [book]', 'books = self.books'], answer: 'self.books.append(book)',
              explain: 'Вызов self.books.append(book) дописывает книгу в список читателя.' },
            { id: 'review-local-owner', title: 'Значение self при вызове', ask: 'На какой объект указывает self внутри ira.borrow(...)?',
              options: ['Класс Reader', 'Экземпляр Book', 'Экземпляр Reader под именем ira'], answer: 'Экземпляр Reader под именем ira',
              explain: 'Метод вызван через ira, поэтому self указывает на этот экземпляр Reader.' }
          ]
        }
      ]
    },
    {
      id: 'predict', title: 'Прогноз вывода',
      from: 'От разработчика',
      brief: 'Поправил выдачу. У каждого читателя теперь свой список. Проверьте по коду, что напечатает программа при повторной выдаче и при смене названия книги.',
      hint: 'После каждого вызова borrow запишите две вещи: что вернул метод и какие книги теперь в списке.',
      theory: '../07-metody-ekzemplyara/index.html',
      groups: [
        {
          title: 'Повторная выдача',
          intro: 'Один экземпляр книги передают в borrow дважды. Запишите вывод строк A, B и C.',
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
          intro: 'Ира взяла первую книгу из каталога. Сотрудник исправил опечатку в её названии и выбрал другую книгу.',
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
              explain: 'После selected = catalog[1] в selected лежит ссылка на «SQL». У Иры по-прежнему первая книга.' },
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
          title: 'Поиск книги в списке',
          intro: 'Сначала программа ищет в списке книгу, которую взяла Ира. Затем она ищет новый экземпляр с тем же названием.',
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
              explain: 'Обе проверки in оставили список как был. У Иры одна книга.' }
          ]
        }
      ]
    },
    {
      id: 'write', title: 'Метод возврата',
      from: 'От библиотекаря',
      brief: 'Выдачи теперь записываются верно. Осталось добавить возврат. Когда книгу приносят обратно, её нужно убрать из списка читателя.',
      hint: 'Сначала проверьте, есть ли book в self.books. Для удаления из списка пригодится remove.',
      theory: '../07-metody-ekzemplyara/index.html'
    }
  ];

  return { letters, library, signature, solution, tests };
})();
