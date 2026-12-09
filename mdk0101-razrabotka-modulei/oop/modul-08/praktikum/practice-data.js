const OopPractice = (() => {
  const support = `class Ticket:
    def __init__(self, number, topic):
        self.number = number
        self.topic = topic


class SupportQueue:
    def __init__(self):
        self.pending = []`;

  const pickup = `class Parcel:
    def __init__(self, number):
        self.number = number


class PickupPoint:
    def __init__(self, name, capacity):
        self.name = name
        self.capacity = capacity
        self.parcels = []

    def receive(self, parcel):
        if len(self.parcels) >= self.capacity:
            return "нет места"
        self.parcels.append(parcel)
        return "принята"

    def hand_out(self, number):
        for parcel in self.parcels:
            if parcel.number == number:
                self.parcels.remove(parcel)
                return "выдана"
        return "не найдена"

    def label(self):
        numbers = " ".join(parcel.number for parcel in self.parcels)
        return f"{self.name}: {numbers or 'пусто'}"`;

  const workshop = `class Reservation:
    def __init__(self, code, place):
        self.code = code
        self.place = place


class Workshop:
    def __init__(self, places):
        self.places = places.copy()
        self.reservations = []

    def reserve(self, code, place):
        if place not in self.places:
            return False
        for reservation in self.reservations:
            if reservation.code == code or reservation.place == place:
                return False
        self.reservations.append(Reservation(code, place))
        return True`;

  const methods = [
    {
      id: 'find-reservation',
      signature: 'def find_reservation(self, code):',
      intro: 'По коду брони нужно получить объект Reservation. Верните None, если такой брони нет.',
      example: 'После reserve("A-10", 2) поиск A-10 возвращает объект с place == 2.',
      explanation: 'Пройдите по списку reservations. Если код совпал, верните найденный объект. Когда совпадений нет, верните None.',
      solution: `for reservation in self.reservations:
    if reservation.code == code:
        return reservation
return None`,
      tests: `
def test_same_object():
    """Поиск возвращает объект из списка"""
    shop = Workshop([1, 2, 3])
    shop.reserve("A-10", 1)
    shop.reserve("A-11", 3)
    actual = shop.find_reservation("A-11")
    assert actual is shop.reservations[1], "Верните объект второй брони."

def test_missing_code():
    """Код отсутствует в журнале"""
    shop = Workshop([2])
    shop.reserve("A-10", 2)
    assert shop.find_reservation("A-1") is None, "Нужно полное совпадение кода."

def test_empty():
    """В журнале ещё нет броней"""
    shop = Workshop([3])
    assert shop.find_reservation("B-02") is None, "При пустом списке верните None."
`
    },
    {
      id: 'cancel',
      signature: 'def cancel(self, code):',
      intro: 'Отмените бронь по её коду. Удалите подходящий объект из reservations и верните True. Если код не найден, оставьте список как был и верните False.',
      example: 'После cancel("A-10") прежнее место снова можно забронировать вызовом reserve.',
      explanation: 'Сравнивайте code с кодом каждой брони. После удаления верните True. Если цикл закончился без совпадения, верните False.',
      solution: `for reservation in self.reservations:
    if reservation.code == code:
        self.reservations.remove(reservation)
        return True
return False`,
      tests: `
def test_open_place_again():
    """Место освободилось после отмены"""
    shop = Workshop([1, 2])
    shop.reserve("A-10", 2)
    assert shop.cancel("A-10") is True, "Верните True после отмены."
    assert shop.reserve("A-11", 2) is True, "На место 2 можно создать новую бронь."

def test_other_reservation():
    """Остальные брони сохраняются"""
    shop = Workshop([1, 2])
    shop.reserve("A-10", 1)
    shop.reserve("A-11", 2)
    assert shop.cancel("A-11") is True
    assert [r.code for r in shop.reservations] == ["A-10"], "Бронь A-10 должна остаться."

def test_cancel_twice():
    """Повторная отмена"""
    shop = Workshop([4])
    shop.reserve("A-10", 4)
    assert shop.cancel("A-10") is True
    assert shop.cancel("A-10") is False, "Удалённой брони уже нет."

def test_other_workshop():
    """Та же бронь в другой мастерской"""
    first, second = Workshop([2]), Workshop([2])
    second.reserve("A-10", 2)
    assert first.cancel("A-10") is False and len(second.reservations) == 1
`
    },
    {
      id: 'free-places',
      signature: 'def free_places(self):',
      intro: 'Верните новый список свободных мест. Порядок мест берите из self.places.',
      example: 'Для мест [4, 1, 7] с бронью места 1 результат равен [4, 7].',
      explanation: 'Соберите номера занятых мест из reservations. Затем добавьте в новый список места, которых нет среди занятых.',
      solution: `occupied = [reservation.place for reservation in self.reservations]
return [place for place in self.places if place not in occupied]`,
      tests: `
def test_layout_order():
    """Порядок мест совпадает со списком мастерской"""
    shop = Workshop([4, 1, 7])
    shop.reserve("A-10", 1)
    assert shop.free_places() == [4, 7], "На месте 1 есть бронь."

def test_all_occupied():
    """Свободных мест нет"""
    shop = Workshop([5])
    shop.reserve("A-10", 5)
    assert shop.free_places() == [], "Верните пустой список."

def test_new_list():
    """Изменение результата не меняет места мастерской"""
    shop = Workshop([3, 5])
    available = shop.free_places()
    assert available == [3, 5], "Без броней оба места свободны."
    available.clear()
    assert shop.free_places() == [3, 5], "Верните новый список."
`
    }
  ];

  const letters = [
    {
      id: 'review', title: 'Техподдержка',
      from: 'От дежурного инженера',
      brief: 'Перед выходными сверяю незакрытые заявки. Четыре ошибки уже удалось воспроизвести. Запишите, что происходит в каждом примере, и исправьте строку с пометкой FIXME.',
      hint: 'У разных заявок может быть одна тема. Заявку в очереди отличают по номеру.',
      theory: '../07-metody-ekzemplyara/index.html',
      groups: [
        {
          title: 'Два обращения о принтере',
          intro: 'Пользователи создали заявки T-10 и T-11 с одинаковой темой. В очередь должны попасть обе. Повторную заявку с тем же номером нужно отклонить.',
          code: support + `

    def add(self, ticket):
        for pending in self.pending:
            if pending.topic == ticket.topic:  # FIXME
                return False
        self.pending.append(ticket)
        return True


queue = SupportQueue()
queue.add(Ticket("T-10", "Принтер"))
print(queue.add(Ticket("T-11", "Принтер")))
print(" ".join(ticket.number for ticket in queue.pending))`,
          tasks: [
            { id: 'duplicate-log', title: 'Воспроизведение', mode: 'log', ask: 'Запишите обе строки вывода.', answer: 'False\nT-10',
              explain: 'Код сравнивает темы. T-11 отклоняется, поэтому в очереди остаётся T-10.' },
            { id: 'duplicate-fix', title: 'Правка условия', mode: 'patch', ask: 'Перепишите строку с if, чтобы сравнить номера заявок.',
              answer: 'if pending.number == ticket.number:', alternatives: ['if ticket.number == pending.number:'],
              explain: 'По теме могут совпасть разные заявки. Номер позволяет проверить повтор.' }
          ]
        },
        {
          title: 'Лимит ночной очереди',
          intro: 'У ночной смены два места в очереди. При заполненной очереди add должен отклонить новую заявку.',
          code: support + `

    def add(self, ticket):
        if len(self.pending) > 2:  # FIXME
            return False
        self.pending.append(ticket)
        return True


queue = SupportQueue()
queue.add(Ticket("T-20", "VPN"))
queue.add(Ticket("T-21", "Почта"))
print(queue.add(Ticket("T-22", "Wi-Fi")))
print(len(queue.pending))`,
          tasks: [
            { id: 'limit-log', title: 'Третья заявка', mode: 'log', ask: 'Запишите результат add и размер очереди, каждый на своей строке.', answer: 'True\n3',
              explain: 'До вызова в очереди две заявки. Условие 2 > 2 ложно, поэтому третья заявка добавляется.' },
            { id: 'limit-fix', title: 'Условие отказа', mode: 'patch', ask: 'Перепишите строку if. Новую заявку надо отклонить при двух и более записях.',
              answer: 'if len(self.pending) >= 2:', alternatives: ['if len(self.pending) > 1:', 'if 2 <= len(self.pending):'],
              explain: 'При двух записях очередь уже заполнена.' }
          ]
        },
        {
          title: 'Закрытие заявки',
          intro: 'После закрытия T-30 в очереди должна остаться T-31.',
          code: support + `

    def close(self, number):
        for ticket in self.pending:
            if ticket.number == number:
                self.pending.clear()  # FIXME
                return True
        return False


queue = SupportQueue()
queue.pending = [Ticket("T-30", "VPN"), Ticket("T-31", "Почта")]
print(queue.close("T-30"))
print([ticket.number for ticket in queue.pending])`,
          tasks: [
            { id: 'close-log', title: 'Записи после закрытия', mode: 'log', ask: 'Запишите результат close и список из второй строки вывода.', answer: 'True\n[]',
              explain: 'Совпадение найдено. clear очищает всю очередь, после чего метод возвращает True.' },
            { id: 'close-fix', title: 'Удаление из очереди', mode: 'patch', ask: 'Замените clear вызовом remove. Передайте найденный объект.',
              answer: 'self.pending.remove(ticket)',
              explain: 'remove удаляет из списка найденную заявку. Сразу после этого close завершает работу.' }
          ]
        },
        {
          title: 'Список для передачи смены',
          intro: 'В отчёт о смене включают заявки, открытые на момент передачи. Новое обращение поступило позже.',
          code: support + `

    def shift_list(self):
        return self.pending  # FIXME


queue = SupportQueue()
queue.pending.append(Ticket("T-40", "Монитор"))
handover = queue.shift_list()
queue.pending.append(Ticket("T-41", "Подключение"))
print(len(handover))
print(len(queue.pending))`,
          tasks: [
            { id: 'handover-log', title: 'Два размера', mode: 'log', ask: 'Запишите, сколько заявок в отчёте и в текущей очереди. По одному числу на строку.', answer: '2\n2',
              explain: 'Список в handover и список в queue.pending являются одним объектом. Второе обращение появляется в обоих.' },
            { id: 'handover-fix', title: 'Список на момент передачи', mode: 'patch', ask: 'Перепишите строку return, чтобы передать отдельный список тех же заявок.',
              answer: 'return self.pending.copy()', alternatives: ['return self.pending[:]', 'return list(self.pending)'],
              explain: 'Копия хранит те же заявки в отдельном списке. Следующий append меняет только рабочую очередь.' }
          ]
        }
      ]
    },
    {
      id: 'predict', title: 'Пункт выдачи',
      from: 'От старшего смены',
      brief: 'У каждого пункта свой список посылок и свой лимит. Сверьте строки журнала после приёмки, выдачи и перенаправления.',
      hint: 'В каждом примере начните с пустых пунктов. После каждой операции записывайте номера посылок на полке.',
      theory: '../11-konteynery/index.html',
      groups: [
        {
          title: 'Приёмка перед закрытием',
          intro: 'У «Севера» два места. Кладовщик сканирует три посылки подряд.',
          code: `point = PickupPoint("Север", 2)
for number in ["K-10", "K-11", "K-12"]:
    status = point.receive(Parcel(number))
    print(f"{number} {status}")
print(point.label())`,
          tasks: [
            { id: 'scan-first', title: 'Первая строка', answer: 'K-10 принята', explain: 'На пустой полке есть место для K-10.' },
            { id: 'scan-second', title: 'Вторая строка', answer: 'K-11 принята', explain: 'K-11 занимает второе место.' },
            { id: 'scan-third', title: 'Третья строка', answer: 'K-12 нет места', explain: 'Лимит уже достигнут, K-12 не добавляется.' },
            { id: 'scan-shelf', title: 'Строка с остатком', answer: 'Север: K-10 K-11', explain: 'В списке остались две принятые посылки в порядке приёмки.' }
          ]
        },
        {
          title: 'Выдача по номеру',
          intro: 'Сотрудник пробует выдать посылку с ошибочным номером. Затем вводит верный номер.',
          code: `point = PickupPoint("Юг", 2)
point.receive(Parcel("M-21"))
point.receive(Parcel("M-22"))
for number in ["M-12", "M-22"]:
    print(f"{number} {point.hand_out(number)}")
print(point.label())`,
          tasks: [
            { id: 'hand-out-typo', title: 'Запись после первого сканирования', answer: 'M-12 не найдена', explain: 'В списке есть M-21 и M-22. Номер M-12 отсутствует.' },
            { id: 'hand-out-ok', title: 'Запись после второго сканирования', answer: 'M-22 выдана', explain: 'hand_out находит M-22 и удаляет её с полки.' },
            { id: 'hand-out-shelf', title: 'Остаток', answer: 'Юг: M-21', explain: 'Неудачный поиск не изменил список. После выдачи M-22 осталась M-21.' }
          ]
        },
        {
          title: 'Перенаправление в соседний пункт',
          intro: 'Курьер пробует оставить две посылки на «Севере». Если места нет, он везёт посылку на «Юг».',
          code: `north = PickupPoint("Север", 1)
south = PickupPoint("Юг", 2)
for number in ["P-40", "P-41"]:
    parcel = Parcel(number)
    if north.receive(parcel) == "нет места":
        print(f"{number} перенаправлена")
        south.receive(parcel)
print(north.label())
print(south.label())`,
          tasks: [
            { id: 'reroute-event', title: 'Запись о перенаправлении', answer: 'P-41 перенаправлена', explain: 'P-40 занимает единственное место на «Севере». Перенаправляется только P-41.' },
            { id: 'reroute-north', title: 'Остаток на «Севере»', answer: 'Север: P-40', explain: 'Неудачная приёмка P-41 не меняет список «Севера».' },
            { id: 'reroute-south', title: 'Остаток на «Юге»', answer: 'Юг: P-41', explain: 'В приёмку «Юга» попадает тот же объект P-41.' }
          ]
        },
        {
          title: 'Освободилось место',
          intro: 'К открытию на «Севере» одна посылка. Приёмку новой повторяют после выдачи первой.',
          code: `point = PickupPoint("Север", 1)
point.receive(Parcel("V-01"))
parcel = Parcel("V-02")
print(point.receive(parcel))
print(point.hand_out("V-01"))
point.receive(parcel)
print(point.label())`,
          tasks: [
            { id: 'retry-full', title: 'Первая попытка приёмки', answer: 'нет места', explain: 'V-01 занимает полку.' },
            { id: 'retry-release', title: 'Запись о выдаче', answer: 'выдана', explain: 'Метод удаляет V-01. Место освобождается.' },
            { id: 'retry-shelf', title: 'Остаток после повторной приёмки', answer: 'Север: V-02', explain: 'При повторном приёме полка пуста. V-02 поступает на полку.' }
          ]
        }
      ]
    },
    {
      id: 'write', title: 'Брони мастерской',
      from: 'От администратора мастерской',
      brief: 'На декабрьские занятия уже можно забронировать рабочее место. Нужны поиск по коду, отмена и список свободных мест. По каждой заявке запустите проверки Python.',
      hint: 'В reservations лежат объекты Reservation с полями code и place. Каждый метод получает свой экземпляр Workshop в self.',
      theory: '../07-metody-ekzemplyara/index.html'
    }
  ];

  return { letters, pickup, workshop, methods };
})();
