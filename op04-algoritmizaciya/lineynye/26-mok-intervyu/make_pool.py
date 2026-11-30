"""Собирает закрытый пул мок-интервью № 2 для занятия 26.

Публичный pool.js содержит только условие, имя функции и входы. Карточки с
эталонами создаются в api/_data/op04-mok-2.json и загружаются только сервером.
Запуск: python3 make_pool.py
"""
import copy
import json
import pathlib
import textwrap

HERE = pathlib.Path(__file__).resolve().parent
DATA = HERE.parents[2] / 'api' / '_data' / 'op04-mok-2.json'


def card(key, module, level, title, say, fn, code, cases, *, clarifications,
         brute_force, technique, idea, steps, complexity, follow_up, trainer):
    namespace = {}
    exec(textwrap.dedent(code), namespace)
    ref = namespace[fn]
    examples = []
    for args in cases[:3]:
        value_args = copy.deepcopy(args)
        try:
            answer = repr(ref(*value_args))
        except Exception as exc:
            answer = type(exc).__name__
        examples.append({'call': f"{fn}({', '.join(repr(x) for x in args)})", 'answer': answer, 'checks': 'обычный или граничный случай'})
    return {
        'key': key, 'module': module, 'level': level, 'title': title,
        'source': 'Курс ОП.04, занятие 26', 'statement': say, 'retell': say,
        'clarifications': clarifications, 'examples': examples,
        'brute_force': brute_force, 'technique': technique,
        'technique_why': idea, 'hints': {'idea': idea, 'technique': technique, 'steps': steps},
        'complexity': {'answer': complexity, 'wrong_options': [], 'why': 'Подсчитайте, сколько раз каждый элемент может быть обработан.'},
        'chapter': None, 'fn': fn, 'cases': [repr(tuple(x)) for x in cases],
        'reference_code': textwrap.dedent(code).strip(),
        'follow_up': follow_up, 'trainer': trainer,
    }


def q(question, answer, fact):
    return {'question': question, 'answer': answer, 'fact': fact, 'effect': ''}


CARDS = [
card('hash-frequency', 18, 'easy', 'Самая частая буква',
     'Дана строка из строчных латинских букв. Верните букву с наибольшей частотой. При равенстве верните ту, что встретилась раньше.',
     'most_frequent', '''
def most_frequent(text):
    counts = {}
    for ch in text:
        counts[ch] = counts.get(ch, 0) + 1
    best = text[0]
    for ch in text:
        if counts[ch] > counts[best]:
            best = ch
    return best
''', [('banana',), ('aabb',), ('z',)],
     clarifications=[q('Может ли строка быть пустой?', 'Нет, в строке есть хотя бы одна буква.', 'Пустой вход исключён.'), q('Что делать при равной частоте?', 'Верните букву, которая встретилась раньше.', 'Равенство не заменяет уже выбранную букву.')],
     brute_force='Для каждой буквы заново пересчитать все её вхождения.', technique='Таблица частот', idea='Сначала сохранить число вхождений каждой буквы, затем выбрать ответ в исходном порядке.', steps=['При чтении буквы увеличьте её счётчик.', 'При выборе не заменяйте ответ при равной частоте.'], complexity='O(n) времени и O(a) памяти, где a — число разных букв.', follow_up={'question': 'Как изменится правило при равенстве: нужна самая поздняя буква?', 'answer': 'При равенстве нужно разрешить замену текущего ответа.'}, trainer='../hesh/index.html'),
card('hash-duplicates', 19, 'easy', 'Первый повтор',
     'Дан список целых чисел. Верните первое число, которое при проходе слева направо встречается второй раз. Если повторов нет, верните None.',
     'first_duplicate', '''
def first_duplicate(nums):
    seen = set()
    for value in nums:
        if value in seen:
            return value
        seen.add(value)
    return None
''', [([2, 1, 3, 1, 2],), ([1, 2, 3],), ([7, 7],)],
     clarifications=[q('Что значит «первый»?', 'Первым считается момент второго появления при проходе слева направо.', 'Порядок списка важен.'), q('Можно ли менять список?', 'Нет, входной список менять нельзя.', 'Решение не сортирует вход.')],
     brute_force='Для каждого числа просматривать все предыдущие элементы.', technique='Множество просмотренных значений', idea='Нужно быстро отвечать, встречалось ли значение раньше.', steps=['До добавления очередного числа проверьте его наличие.', 'После проверки запомните число.'], complexity='O(n) времени и O(n) памяти.', follow_up={'question': 'Что изменится, если нужно вернуть все значения, которые повторились?', 'answer': 'Нужно продолжить проход и отдельно не добавлять один и тот же повторный ответ.'}, trainer='../hesh/index.html'),
card('hash-two-sum', 17, 'medium', 'Пара с заданной суммой',
     'Дан список целых nums и целое target. Верните индексы двух разных элементов с суммой target. Гарантируется ровно одна пара.',
     'two_sum', '''
def two_sum(nums, target):
    seen = {}
    for i, value in enumerate(nums):
        need = target - value
        if need in seen:
            return (seen[need], i)
        seen[value] = i
''', [([2, 7, 11, 15], 9), ([3, 2, 4], 6), ([3, 3], 6)],
     clarifications=[q('Можно ли использовать один элемент дважды?', 'Нет, индексы должны быть разными.', 'Пара состоит из двух позиций.'), q('Есть ли несколько ответов?', 'Нет, подходящая пара ровно одна.', 'Не нужно выбирать между парами.')],
     brute_force='Перебрать все пары индексов.', technique='Словарь значение → индекс', idea='Для текущего числа достаточно найти ранее сохранённое дополнение до target.', steps=['Вычислите недостающее число.', 'Ищите дополнение среди уже пройденных значений.', 'Сохраните текущий индекс только после проверки.'], complexity='O(n) времени и O(n) памяти.', follow_up={'question': 'Почему индекс сохраняют после проверки?', 'answer': 'Так одно и то же значение на текущей позиции не используется дважды.'}, trainer='../hesh/index.html'),
card('list-reverse', 21, 'easy', 'Разворот значений цепочки',
     'Дан список значений односвязной цепочки по порядку от головы. Верните новый список значений в обратном порядке. Пустой список допустим.',
     'reverse_chain_values', '''
def reverse_chain_values(values):
    result = []
    for value in values:
        result.insert(0, value)
    return result
''', [([1, 2, 3],), ([],), ([7],)],
     clarifications=[q('Нужно ли менять вход?', 'Нет, верните новый список и не меняйте вход.', 'Вход сохраняется.'), q('Допустимы одинаковые значения?', 'Да.', 'Сравнение значений не выбирает узлы.')],
     brute_force='Создавать новый список, каждый раз сдвигая уже собранные значения.', technique='Проход с построением обратного результата', idea='При односвязном обходе нельзя идти назад, поэтому готовую часть строят отдельно.', steps=['Возьмите очередное значение исходного порядка.', 'Поместите его перед уже готовой частью.'], complexity='O(n²) для этого базового контракта; обсудите, как избежать сдвигов.', follow_up={'question': 'Какой контейнер даст линейное время для добавления в начало?', 'answer': 'Дек позволяет добавлять в начало без сдвига остальных элементов.'}, trainer='../22-zadachi-na-spiski/07-mok-intervyu.html'),
card('list-middle', 22, 'easy', 'Правая середина цепочки',
     'Дан список значений односвязной цепочки. Верните значение правого среднего элемента. Для пустого списка верните None.',
     'middle_right', '''
def middle_right(values):
    slow = fast = 0
    while fast < len(values):
        slow += 1
        fast += 2
    return values[slow - 1] if values else None
''', [([1, 2, 3, 4],), ([1, 2, 3],), ([],)],
     clarifications=[q('Какая середина нужна при чётной длине?', 'Правая из двух центральных.', 'Ответ имеет индекс n // 2.'), q('Можно ли менять вход?', 'Нет.', 'Вход сохраняется.')],
     brute_force='Сначала посчитать длину, затем пройти до позиции n // 2.', technique='Два указателя разной скорости', idea='Один указатель проходит вдвое больше шагов и задаёт момент остановки другого.', steps=['Быстрый указатель делает два шага за цикл.', 'Медленный делает один шаг за тот же цикл.'], complexity='O(n) времени и O(1) дополнительной памяти для настоящей цепочки.', follow_up={'question': 'Что изменится, если нужна левая середина при чётной длине?', 'answer': 'Нужно изменить начальную позицию или условие остановки быстрого указателя.'}, trainer='../22-zadachi-na-spiski/07-mok-intervyu.html'),
card('list-cycle', 22, 'medium', 'Цикл по массиву переходов',
     'Дан массив next_index: по индексу i следующий индекс равен next_index[i], а -1 означает конец. Старт всегда 0. Верните True, если путь содержит цикл.',
     'has_cycle', '''
def has_cycle(next_index):
    slow = fast = 0
    while fast != -1 and next_index[fast] != -1:
        slow = next_index[slow]
        fast = next_index[next_index[fast]]
        if slow == fast:
            return True
    return False
''', [([1, 2, -1],), ([1, 2, 1],), ([-1],)],
     clarifications=[q('Какие допустимы значения массива?', 'Каждый элемент — -1 или корректный индекс массива.', 'Переходы определены.'), q('Нужно ли искать начало цикла?', 'Нет, нужен только True или False.', 'Тип результата — bool.')],
     brute_force='Хранить множество посещённых индексов.', technique='Медленный и быстрый указатели', idea='В цикле быстрый указатель догонит медленный; без цикла быстрый достигнет -1.', steps=['Сдвигайте slow на один переход.', 'Сдвигайте fast на два перехода, если оба существуют.', 'Сравните позиции.'], complexity='O(n) времени и O(1) дополнительной памяти.', follow_up={'question': 'Что изменится, если надо вернуть индекс входа в цикл?', 'answer': 'После встречи нужен дополнительный этап движения указателей по другому правилу.'}, trainer='../22-zadachi-na-spiski/07-mok-intervyu.html'),
card('stack-brackets', 23, 'easy', 'Правильные скобки',
     'Дана строка из символов ()[]{}. Верните True, если скобки правильно вложены, иначе False.',
     'valid_brackets', '''
def valid_brackets(text):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in text:
        if ch in '([{':
            stack.append(ch)
        elif not stack or stack.pop() != pairs[ch]:
            return False
    return not stack
''', [('()[]{}',), ('(]',), ('([)]',)],
     clarifications=[q('Бывают ли другие символы?', 'Нет, только шесть видов скобок.', 'Каждый символ участвует в проверке.'), q('Допустима ли пустая строка?', 'Да, она правильная.', 'Пустой стек в конце означает успех.')],
     brute_force='Многократно удалять соседние пары до остановки.', technique='Стек незакрытых скобок', idea='Последняя открытая скобка должна первой встретить подходящую закрывающую.', steps=['Открывающую скобку положите в стек.', 'Для закрывающей сравните верх стека с ожидаемой парой.', 'В конце стек должен быть пуст.'], complexity='O(n) времени и O(n) памяти в худшем случае.', follow_up={'question': 'Что изменится, если нужно вернуть позицию первой ошибки?', 'answer': 'Нужно возвращать индекс при первом несовпадении или лишней закрывающей скобке.'}, trainer='../23-stek-i-skobki/06-mok-intervyu.html'),
card('stack-rpn', 23, 'medium', 'Вычисление ОПЗ',
     'Дан список токенов обратной польской записи: целые числа и операции +, -, *. Верните целый результат. Деления нет.',
     'eval_rpn', '''
def eval_rpn(tokens):
    stack = []
    for token in tokens:
        if token not in {'+', '-', '*'}:
            stack.append(int(token))
        else:
            right = stack.pop()
            left = stack.pop()
            stack.append({'+': left + right, '-': left - right, '*': left * right}[token])
    return stack[-1]
''', [(['2', '1', '+', '3', '*'],), (['4', '13', '5', '*', '+'],), (['5', '2', '-'],)],
     clarifications=[q('Верна ли запись?', 'Да, у каждой операции всегда есть два операнда и в конце остаётся один результат.', 'Ошибочный ввод исключён.'), q('Важен ли порядок операндов?', 'Да, для вычитания первый снятый операнд стоит справа.', 'Операция не коммутативна.')],
     brute_force='Рекурсивно искать последнюю операцию и вычислять её подвыражения.', technique='Стек промежуточных значений', idea='Число ждёт в стеке, пока операция не снимет два последних значения.', steps=['Число положите в стек.', 'Для операции снимите сначала правый, затем левый операнд.', 'Положите результат обратно.'], complexity='O(n) времени и O(n) памяти.', follow_up={'question': 'Почему нельзя снимать операнды в обратном порядке для вычитания?', 'answer': 'Получится противоположная разность.'}, trainer='../23-stek-i-skobki/06-mok-intervyu.html'),
card('mono-next-greater', 24, 'easy', 'Следующий больший справа',
     'Дан список целых чисел. Для каждого элемента верните ближайшее большее число справа или -1, если его нет.',
     'next_greater', '''
def next_greater(nums):
    answer = [-1] * len(nums)
    stack = []
    for i, value in enumerate(nums):
        while stack and nums[stack[-1]] < value:
            answer[stack.pop()] = value
        stack.append(i)
    return answer
''', [([2, 1, 2, 4, 3],), ([4, 3, 2],), ([1, 1],)],
     clarifications=[q('Большее или не меньшее?', 'Строго большее.', 'Равные значения не закрывают ожидание.'), q('Что вернуть без ответа?', 'Число -1.', 'У каждого элемента есть результат.')],
     brute_force='Для каждого индекса идти вправо до первого большего.', technique='Монотонный стек ожидающих индексов', idea='Новый большой элемент одновременно отвечает нескольким предыдущим меньшим.', steps=['Храните индексы без найденного ответа.', 'Пока новый элемент больше вершины, выдайте ему ответ.', 'Сохраните текущий индекс.'], complexity='O(n) времени и O(n) памяти.', follow_up={'question': 'Что поменять, если равный элемент тоже подходит?', 'answer': 'Условие сравнения при снятии должно учитывать равенство.'}, trainer='../24-monotonnyy-stek/06-mok-intervyu.html'),
card('mono-temperatures', 24, 'medium', 'Через сколько станет теплее',
     'Дан список дневных температур. Для каждого дня верните число дней до первого более тёплого дня справа или 0.',
     'days_until_warmer', '''
def days_until_warmer(temps):
    answer = [0] * len(temps)
    stack = []
    for i, value in enumerate(temps):
        while stack and temps[stack[-1]] < value:
            j = stack.pop()
            answer[j] = i - j
        stack.append(i)
    return answer
''', [([73, 74, 75, 71, 69, 72, 76, 73],), ([30, 30, 31],), ([90, 80],)],
     clarifications=[q('Нужна разница температур?', 'Нет, число дней до первого более тёплого дня.', 'Ответ зависит от расстояния индексов.'), q('Подходит ли равная температура?', 'Нет, только строго более тёплая.', 'Равенство остаётся в ожидании.')],
     brute_force='Для каждого дня искать первый более тёплый справа.', technique='Монотонный стек индексов', idea='Когда температура выросла, она закрывает ожидание у меньших температур на вершине.', steps=['В стеке держите индексы дней без ответа.', 'При снятии запишите разность текущего и снятого индекса.', 'Равные температуры не снимайте.'], complexity='O(n) времени и O(n) памяти.', follow_up={'question': 'Что хранить в стеке: температуры или индексы?', 'answer': 'Индексы, потому что в ответе нужно расстояние в днях.'}, trainer='../24-monotonnyy-stek/06-mok-intervyu.html'),
card('deque-window-max', 25, 'medium', 'Максимум окна',
     'Дан список целых nums и ширина k. Верните максимум каждого окна длины k. Гарантируется 1 ≤ k ≤ len(nums).',
     'max_window', '''
from collections import deque
def max_window(nums, k):
    candidates = deque()
    answer = []
    for i, value in enumerate(nums):
        while candidates and candidates[0] <= i - k:
            candidates.popleft()
        while candidates and nums[candidates[-1]] <= value:
            candidates.pop()
        candidates.append(i)
        if i >= k - 1:
            answer.append(nums[candidates[0]])
    return answer
''', [([4, 1, 3, 5, 2, 5], 3), ([2, 2, 1], 2), ([3], 1)],
     clarifications=[q('Вернуть индексы или значения?', 'Значения максимумов.', 'Ответ содержит числа.'), q('Как поступать с одинаковыми максимумами?', 'Любой индекс с тем же значением допустим, результат одинаков.', 'Равные значения не меняют список ответов.')],
     brute_force='Для каждого окна отдельно вызывать max.', technique='Монотонный дек индексов', idea='В начале дека остаётся индекс максимума текущего окна; слабые кандидаты с конца больше не нужны.', steps=['Удалите индекс, который вышел из окна.', 'С конца удалите кандидатов не сильнее текущего значения.', 'После добавления индекса запишите первый индекс дека для полного окна.'], complexity='O(n) времени и O(k) рабочей памяти.', follow_up={'question': 'Почему каждый индекс снимается не более одного раза с каждого конца?', 'answer': 'После удаления индекс никогда не возвращается в дек.'}, trainer='../25-ochered-i-dek/06-mok-intervyu.html'),
card('queue-fifo', 25, 'easy', 'Очередь задач FIFO',
     'Дан список команд: ("add", имя) добавляет задачу, ("run",) выполняет одну ожидающую. Верните список выполненных имён. Пустой run ничего не делает.',
     'run_tasks', '''
from collections import deque
def run_tasks(commands):
    queue = deque()
    done = []
    for command in commands:
        if command[0] == 'add':
            queue.append(command[1])
        elif command[0] == 'run' and queue:
            done.append(queue.popleft())
    return done
''', [([('add', 'A'), ('add', 'B'), ('run',)],), ([('run',), ('add', 'A'), ('run',)],), ([],)],
     clarifications=[q('Какая задача выполняется первой?', 'Та, что раньше добавлена и ещё не выполнена.', 'Порядок FIFO.'), q('Что делать с run при пустой очереди?', 'Ничего.', 'Пустая очередь допустима.')],
     brute_force='Хранить ожидающие в обычном списке и удалять первый элемент.', technique='Очередь deque', idea='Добавление происходит в один конец, выполнение — из другого.', steps=['При add положите имя в хвост очереди.', 'При run снимите имя с начала, если очередь не пуста.'], complexity='O(m) времени для m команд и O(m) памяти в худшем случае.', follow_up={'question': 'Почему удаление первого элемента обычного списка хуже при длинной очереди?', 'answer': 'Остальные элементы сдвигаются.'}, trainer='../25-ochered-i-dek/06-mok-intervyu.html'),
]
CARDS += [
card('string-palindrome', 13, 'easy', 'Палиндром без знаков',
     'Дана строка из латинских букв, цифр, пробелов и знаков. Верните True, если после удаления не буквенно-цифровых символов и без учёта регистра она читается одинаково слева направо и справа налево.',
     'is_palindrome', '''
def is_palindrome(text):
    left, right = 0, len(text) - 1
    while left < right:
        while left < right and not text[left].isalnum():
            left += 1
        while left < right and not text[right].isalnum():
            right -= 1
        if text[left].lower() != text[right].lower():
            return False
        left += 1
        right -= 1
    return True
''', [('А роза упала на лапу Азора',), ('Не палиндром',), ('.,!',)],
     clarifications=[q('Учитывается ли регистр?', 'Нет, буквы сравниваются без учёта регистра.', 'Регистр не меняет результат.'), q('Что делать с пробелами и знаками?', 'Их нужно пропускать.', 'Сравниваются только буквенно-цифровые символы.')],
     brute_force='Собрать очищенную строку и сравнить её с перевёрнутой копией.', technique='Два указателя в строке', idea='Указатели идут к центру и пропускают символы, которые не участвуют в сравнении.', steps=['Слева и справа пропустите не буквенно-цифровые символы.', 'Сравните оставшиеся символы без учёта регистра.', 'Сдвиньте оба указателя к центру.'], complexity='O(n) времени и O(1) дополнительной памяти.', follow_up={'question': 'Что изменится, если нужно считать только буквы, а цифры пропускать?', 'answer': 'Условие пропуска нужно заменить на проверку букв.'}, trainer='../../stroki/13-chastoty/06-mok-intervyu.html'),
card('string-anagram', 14, 'medium', 'Анаграмма без регистра',
     'Даны две строки из латинских букв. Верните True, если одна строка получается перестановкой символов другой без учёта регистра.',
     'are_anagrams', '''
def are_anagrams(left, right):
    if len(left) != len(right):
        return False
    counts = {}
    for ch in left.lower():
        counts[ch] = counts.get(ch, 0) + 1
    for ch in right.lower():
        if ch not in counts:
            return False
        counts[ch] -= 1
        if counts[ch] < 0:
            return False
    return True
''', [('listen', 'silent'), ('aabb', 'abbb'), ('Tea', 'eat')],
     clarifications=[q('Учитывается ли регистр?', 'Нет.', 'Регистр не меняет частоты.'), q('Разрешены ли пробелы и знаки?', 'Нет, строки состоят только из латинских букв.', 'Каждый символ входит в частоту.')],
     brute_force='Для каждого символа одной строки считать его вхождения в обеих строках.', technique='Таблица частот символов', idea='У анаграмм совпадает количество каждого символа, а не их порядок.', steps=['Сначала отсейте строки разной длины.', 'Увеличьте счётчики символов первой строки.', 'Уменьшайте их для второй строки и не допускайте отрицательного счётчика.'], complexity='O(n) времени и O(a) памяти, где a — число разных символов.', follow_up={'question': 'Как изменится контракт, если пробелы надо игнорировать?', 'answer': 'Перед подсчётом нужно пропускать пробелы или строить очищенные строки.'}, trainer='../../stroki/14-palindromy/06-mok-intervyu.html'),
card('string-rle', 15, 'medium', 'Сжатие повторов',
     'Дана непустая строка из строчных латинских букв. Верните строку, где каждая серия одинаковых соседних букв заменена буквой и количеством повторов. Количество 1 тоже записывается.',
     'compress_runs', '''
def compress_runs(text):
    parts = []
    start = 0
    for i in range(1, len(text) + 1):
        if i == len(text) or text[i] != text[start]:
            parts.append(text[start] + str(i - start))
            start = i
    return ''.join(parts)
''', [('aaabbc',), ('a',), ('aaaa',)],
     clarifications=[q('Нужно ли записывать число 1?', 'Да, каждая серия записывается с количеством.', 'Одиночная буква даёт суффикс 1.'), q('Может ли количество быть двузначным?', 'Да.', 'Количество записывается целиком как число.')],
     brute_force='Для каждой позиции отдельно идти вправо и считать длину её серии.', technique='Один проход с границей серии', idea='Достаточно помнить начало текущей серии и записывать её при смене буквы или в конце строки.', steps=['Запомните начало серии.', 'При смене символа запишите символ и длину серии.', 'После записи начните новую серию.'], complexity='O(n) времени и O(n) памяти под строку результата.', follow_up={'question': 'Почему цикл должен отдельно обработать конец строки?', 'answer': 'Последняя серия не заканчивается сменой следующего символа.'}, trainer='../../stroki/15-razbor/06-mok-intervyu.html'),
]


def main():
    public = []
    for c in CARDS:
        public.append({key: c[key] for key in ('key', 'module', 'level', 'title', 'source', 'trainer', 'fn', 'cases')})
        public[-1]['say'] = c['statement']
        public[-1]['signature'] = next(line for line in c['reference_code'].splitlines() if line.startswith(f"def {c['fn']}(")).rstrip(':') + ':\n    pass\n'
    (HERE / 'pool.js').write_text('/* Пул задач мок-интервью № 2. Собран make_pool.py. */\nwindow.MOCK_POOL = ' + json.dumps(public, ensure_ascii=False) + ';\n', encoding='utf-8')
    DATA.parent.mkdir(parents=True, exist_ok=True)
    DATA.write_text(json.dumps(CARDS, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'задач {len(CARDS)}: простых {sum(c["level"] == "easy" for c in CARDS)}, чуть сложнее {sum(c["level"] == "medium" for c in CARDS)}')


if __name__ == '__main__':
    main()
