(() => {
  'use strict';

  const root = document.getElementById('algorithm-page');
  const data = window.AppliedAlgorithms;
  if (!root || !data) return;

  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
  const id = new URLSearchParams(location.search).get('id') || data.algorithms[0].id;
  const algorithm = data.algorithms.find(item => item.id === id);

  if (!algorithm) {
    root.innerHTML = `<section class="algorithm-error"><h1>Алгоритм не найден</h1><p>В адресе нет корректного идентификатора алгоритма.</p><a href="index.html">← Вернуться к справочнику</a></section>`;
    return;
  }

  const category = data.categories.find(item => item.id === algorithm.category);
  const profile = data.categoryProfiles[algorithm.category];
  const position = data.algorithms.indexOf(algorithm);
  const previous = data.algorithms[(position - 1 + data.algorithms.length) % data.algorithms.length];
  const next = data.algorithms[(position + 1) % data.algorithms.length];

  const categoryHistory = {
    databases:'Такие методы появились вместе с ростом таблиц: последовательный просмотр перестал укладываться во время ответа. Разработчики СУБД стали хранить дополнительные структуры и выбирать способ обработки по форме запроса.',
    cache:'Кэширование развивалось вместе с дорогими дисковыми и сетевыми операциями. Когда памяти стало не хватать для всех результатов, потребовались правила хранения, обновления и вытеснения записей.',
    catalog:'Алгоритмы товарного каталога выросли из задач библиотечного поиска, статистики и обработки текста. В электронной торговле к ним добавились признаки товара, отзывы и ограничения актуального ассортимента.',
    prices:'Расчёты цен формировались на стыке бухгалтерских правил и программной арифметики. Здесь алгоритм обязан воспроизводить порядок операций и правила округления до копейки.',
    payments:'Платёжные методы развивались вокруг двух требований: быстро отклонять ошибочные данные и не проводить одну операцию дважды. Поэтому проверки работают до списания, а сверка — после него.',
    finance:'Финансовые алгоритмы переводят денежные потоки и неопределённость в сравнимые числа. Многие из них пришли из банковской математики и затем стали частью программ расчёта кредитов, инвестиций и риска.',
    warehouse:'Складские алгоритмы происходят из методов управления запасами и производственной логистики. Их программные версии связывают остаток, срок годности, спрос и время новой поставки.',
    orders:'Алгоритмы обработки заказов появились из задач упаковки и диспетчеризации. В цифровой системе они определяют порядок комплектации, состав партии и использование ограниченной вместимости.',
    delivery:'Методы расписаний развивались в исследовании операций. Практическая программа использует их для временных окон, очередности заявок и оценки одновременной нагрузки.',
    analytics:'Аналитические алгоритмы создавались для получения устойчивого вывода из длинных рядов наблюдений. Современная реализация должна обновлять показатель быстрее, чем растёт поток событий.',
    text:'Алгоритмы текста появились задолго до веб-поиска: требовалось находить образец, сравнивать написание и кодировать звучание. Сейчас те же идеи встроены в редакторы, поиск и очистку данных.',
    images:'Ранние графические системы располагали небольшой памятью и медленными процессорами. Поэтому линии, окружности и преобразования строились целочисленными шагами, пригодными для каждого пикселя.',
    security:'Криптографические и защитные алгоритмы оформляются как открытые стандарты, чтобы реализацию могли проверить разные системы. Их надёжность зависит от точного протокола и безопасного хранения секретов.',
    integration:'Интеграционные методы появились из обмена данными между системами с разными форматами и скоростью обновления. Они позволяют повторять доставку, находить соответствия и продолжать загрузку после сбоя.',
    recommendations:'Рекомендательные методы объединяют статистику, поиск похожих объектов и управление порядком выдачи. Их задача — выбрать полезные позиции и сохранить разнообразие результата.',
    api:'Алгоритмы API выросли из ограничений сети: соединение может оборваться, ответ может устареть, а объём данных — не поместиться в один запрос. Протоколы поэтому используют курсоры, версии, паузы и безопасные повторы.',
    jobs:'Очереди задач отделили приём работы от её выполнения. По мере роста систем появились приоритеты, отложенный запуск, повторные попытки и отдельное хранение необработанных сообщений.',
    streams:'Потоковые методы рассчитывают результат до завершения входных данных. Они хранят компактное состояние и обновляют его при каждом новом событии.',
    files:'Алгоритмы файлового хранения сокращают повторяющиеся данные и проверяют передачу по частям. Они особенно важны для резервных копий, изображений и больших сетевых загрузок.',
    monitoring:'Алгоритмы мониторинга отделяют устойчивое изменение от случайного шума. Для этого используются сглаживание, адаптивные пороги и накопление небольших отклонений.',
    concurrency:'Методы конкурентного обновления возникли, когда несколько процессов получили доступ к одному состоянию. Они задают момент принятия изменения и способ обнаружения конфликта.'
  };

  const originById = {
    'bloom-filter':'Бёртон Блум описал вероятностный фильтр в 1970 году. Метод пожертвовал точным ответом «есть» ради компактной памяти, сохранив точный ответ «нет».',
    'lru-cache':'Идея вытеснять давно не использовавшиеся страницы оформилась в исследованиях виртуальной памяти 1960-х годов. Позже LRU стал базовой моделью для кэшей приложений и хранилищ.',
    'lfu-cache':'LFU вырос из наблюдения, что частота прошлых обращений может предсказывать будущую востребованность записи. Практические системы используют приближённые счётчики, чтобы снизить расход памяти.',
    'levenshtein':'Владимир Левенштейн опубликовал метрику редактирования строк в 1965 году. Она измеряет минимальное число вставок, удалений и замен.',
    'luhn':'Ханс Петер Лун из IBM получил патент на контрольную формулу в 1960 году. Простая проверка стала стандартным первым фильтром для номеров банковских карт и других идентификаторов.',
    'moving-average':'Скользящее среднее пришло из анализа временных рядов. Ограниченное окно позволило обновлять сглаженное значение при поступлении каждого нового наблюдения.',
    'kadane-profit':'Джей Кадан сформулировал линейный способ поиска лучшего непрерывного участка в 1984 году. Метод заменил перебор всех границ одним проходом.',
    'quickselect-percentile':'Тони Хоар предложил Quickselect вместе с идеями быстрой сортировки в 1961 году. Алгоритм ищет элемент нужного ранга без полной сортировки массива.',
    'kmp-search':'Дональд Кнут, Джеймс Моррис и Вон Пратт опубликовали алгоритм в 1977 году. Таблица префиксов сохраняет информацию о уже совпавшей части шаблона.',
    'rabin-karp':'Майкл Рабин и Ричард Карп описали поиск по скользящему хешу в 1987 году. Хеш позволяет быстро сравнивать множество окон текста.',
    'soundex':'Soundex разработали Роберт Рассел и Маргарет Оделл в начале XX века для фонетического поиска фамилий. Кодирование позже использовали в архивных и государственных каталогах.',
    'bresenham-line':'Джек Брезенхем разработал алгоритм в IBM в 1962 году для цифрового плоттера. Целочисленная ошибка выбирала следующий пиксель без дорогих вещественных вычислений.',
    'floyd-steinberg':'Роберт Флойд и Луис Стейнберг опубликовали метод в 1976 году. Ошибка округления пикселя распределяется между соседями и визуально создаёт промежуточные оттенки.',
    'reservoir-sampling':'Джеффри Виттер систематизировал алгоритмы резервуарной выборки в 1985 году. Они дают равные шансы элементам потока, длина которого заранее неизвестна.',
    'fisher-yates':'Рональд Фишер и Фрэнк Йейтс описали процедуру случайной перестановки в 1938 году. Ричард Дурстенфельд в 1964 году адаптировал её для массива и обменов на месте.',
    'welford-mean':'Б. П. Уэлфорд опубликовал устойчивый однопроходный расчёт дисперсии в 1962 году. Метод избегает потери точности при вычитании близких больших чисел.',
    'count-min-sketch':'Грэм Кормод и Муту Мутукришнан представили Count-Min Sketch в 2003 году. Компактная таблица счётчиков дала возможность оценивать частоты огромных потоков.',
    'hyperloglog-estimate':'Филипп Флажоле и соавторы представили HyperLogLog в 2007 году. Наблюдение за редкими битовыми шаблонами позволило оценивать число уникальных элементов в небольшой памяти.',
    'pbkdf2-password':'PBKDF2 был стандартизован в составе PKCS #5 и RFC 2898 в 2000 году. Повторение псевдослучайной функции повышает стоимость проверки каждого варианта пароля.',
    'totp-code':'TOTP опубликован как RFC 6238 в 2011 году. Он заменил счётчик HOTP номером временного интервала и стал основой приложений с одноразовыми кодами.',
    'consistent-hashing':'Согласованное хеширование предложили Дэвид Каргер и соавторы в 1997 году. Кольцо хешей уменьшило число перемещаемых ключей при изменении состава серверов.',
    'historical-var':'Value at Risk получил широкое распространение в финансовых организациях в 1990-х годах. Исторический вариант оценивает риск непосредственно по наблюдавшимся изменениям портфеля.',
    'monte-carlo-portfolio':'Метод Monte Carlo получил название в 1940-х годах во время работ со случайным моделированием. В финансах множество сценариев используют для оценки диапазона будущих результатов.',
    'lz77-window':'Абрахам Лемпель и Якоб Зив опубликовали LZ77 в 1977 году. Ссылки на предыдущие фрагменты стали основой большого семейства форматов сжатия.',
    'cusum-change':'Э. С. Пейдж предложил CUSUM в 1954 году для статистического контроля процессов. Накопленная сумма обнаруживает небольшой устойчивый сдвиг раньше одиночного порога.',
    'exponential-moving-average':'Экспоненциальное сглаживание развивалось в прогнозировании середины XX века. Вес наблюдения постепенно уменьшается с его возрастом.',
    'hmac-signature':'HMAC был опубликован в 1990-х годах и стандартизован как RFC 2104. Конструкция позволяет строить код подлинности на основе криптографической хеш-функции и секретного ключа.',
    'etag-validation':'Entity Tag закреплён в стандартах HTTP как идентификатор версии представления ресурса. Он связывает кэширование и защиту от конфликтующих обновлений.',
    'idempotency-key':'Ключи идемпотентности стали практическим ответом платёжных API на неопределённый результат сетевого запроса. Повтор получает результат первой операции по тому же ключу.'
  };

  const categoryDeployment = {
    databases:{title:'PostgreSQL и другие СУБД',text:'Планировщики запросов выбирают индексный поиск, вложенный цикл, hash join, merge join, сортировку и агрегацию по статистике таблиц.',url:'https://www.postgresql.org/docs/current/using-explain.html',source:'Документация PostgreSQL'},
    cache:{title:'Redis',text:'Redis предоставляет политики LRU, LFU и TTL для управления данными при ограничении памяти. Реализации используют приближённый выбор кандидата.',url:'https://redis.io/docs/latest/develop/reference/eviction/',source:'Документация Redis'},
    catalog:{title:'Маркетплейсы и PIM',text:'Поисковые ключи, сходство признаков, фильтры и рейтинги работают при очистке карточек, фасетной навигации и сортировке выдачи.'},
    prices:{title:'Кассы, биллинг и лояльность',text:'Денежная арифметика, последовательность скидок и распределение остатка применяются при расчёте чека, тарифа и возврата.'},
    payments:{title:'Банковские и платёжные сервисы',text:'Проверки реквизитов, частотные ограничения, сверка и взаимозачёт работают до проведения операции и в последующей обработке реестров.'},
    finance:{title:'Банки, инвестиции и риск',text:'Кредитные калькуляторы, оценка проектов, учёт лотов и сценарное моделирование используют эти методы в расчётных контурах.'},
    warehouse:{title:'WMS и розничные сети',text:'FIFO, FEFO, ABC-классы, страховой запас и точка заказа определяют выбор партии и момент пополнения.'},
    orders:{title:'OMS и фулфилмент',text:'Приоритетные очереди, пакетирование и упаковочные эвристики формируют задания для зоны комплектации.'},
    delivery:{title:'Диспетчеризация и календари',text:'Интервалы, дедлайны и оценка пиковой загрузки применяются при назначении курьеров, окон доставки и встреч.'},
    analytics:{title:'BI и продуктовая аналитика',text:'Скользящие показатели, квантили, медиана, когорты и приближённые счётчики входят в обработку событий и отчёты.'},
    text:{title:'Редакторы и поисковые системы',text:'Точный и нечёткий поиск строк используется в подсказках, модерации, проверке документов и сопоставлении названий.'},
    images:{title:'Растровая графика и печать',text:'Целочисленное построение примитивов, интегральные суммы и дизеринг применяются в графических библиотеках, камерах и принтерах.'},
    security:{title:'Стандарты аутентификации',text:'HMAC, PBKDF2 и TOTP доступны в системных и прикладных библиотеках. Реализация должна следовать стандарту и актуальным параметрам.',url:'https://datatracker.ietf.org/doc/html/rfc6238',source:'RFC 6238'},
    integration:{title:'CRM, ERP и обмен событиями',text:'Контрольные отметки, канонические хеши, идемпотентность и сопоставление записей поддерживают повторяемый импорт.'},
    recommendations:{title:'Ленты, каталоги и реклама',text:'Оценка сходства, исследование вариантов и диверсификация используются для порядка персональной выдачи.'},
    api:{title:'HTTP API и веб-кэши',text:'Курсоры, ETag, пакетирование, circuit breaker и повторы с jitter уменьшают задержку и ограничивают последствия сетевых сбоев.',url:'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag',source:'MDN: ETag'},
    jobs:{title:'Amazon SQS и системы очередей',text:'Облачные очереди поддерживают отложенную доставку и dead-letter queue для сообщений, которые не удалось обработать.',url:'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html',source:'Документация Amazon SQS'},
    streams:{title:'Телеметрия, IoT и события',text:'Оконные агрегаты, сессии и компактные счётчики обновляют результат во время движения потока.'},
    files:{title:'Архиваторы и резервное копирование',text:'RLE, LZ77, дельты, хеши блоков и границы по содержимому уменьшают хранение и сетевую передачу.',url:'https://rsync.samba.org/tech_report/',source:'Технический отчёт rsync'},
    monitoring:{title:'APM и инфраструктурные алерты',text:'Сглаживание, гистерезис, MAD, z-оценка и CUSUM отделяют шум от изменения состояния сервиса.'},
    concurrency:{title:'СУБД и совместное редактирование',text:'Версии, CAS, трёхстороннее слияние, debounce и throttle управляют одновременными изменениями общего состояния.'}
  };

  const deploymentOverride = {
    'idempotency-key':{title:'Stripe API',text:'Stripe принимает Idempotency-Key при создании и изменении объектов. Повтор API v1 с тем же ключом возвращает сохранённый результат первой операции.',url:'https://docs.stripe.com/api/idempotent_requests',source:'Документация Stripe'},
    'etag-validation':{title:'HTTP-кэши и веб-серверы',text:'ETag вместе с If-None-Match позволяет вернуть 304 без тела. Связка ETag и If-Match обнаруживает конфликт редактирования.',url:'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag',source:'MDN: ETag'},
    'btree-range-scan':{title:'B-tree в PostgreSQL',text:'B-tree создаётся по умолчанию и обслуживает сравнения, равенство и диапазоны по упорядочиваемым данным.',url:'https://www.postgresql.org/docs/current/indextypes.html',source:'Документация PostgreSQL'},
    'hash-join':{title:'Hash Join в PostgreSQL',text:'Планировщик может построить хеш-таблицу по одной стороне соединения и проверять в ней строки второй стороны.',url:'https://www.postgresql.org/docs/current/using-explain.html',source:'Документация PostgreSQL'},
    'merge-join':{title:'Merge Join в PostgreSQL',text:'Планировщик использует merge join для упорядоченных входов или добавляет сортировку перед соединением.',url:'https://www.postgresql.org/docs/current/using-explain.html',source:'Документация PostgreSQL'},
    'lru-cache':{title:'Политика allkeys-lru в Redis',text:'Redis удаляет приближённо наименее недавно использованные ключи при достижении maxmemory.',url:'https://redis.io/docs/latest/develop/reference/eviction/',source:'Документация Redis'},
    'lfu-cache':{title:'Политика allkeys-lfu в Redis',text:'Redis оценивает частоту вероятностным счётчиком и постепенно уменьшает старые значения.',url:'https://redis.io/docs/latest/develop/reference/eviction/',source:'Документация Redis'},
    'delayed-job-queue':{title:'Delay queues в Amazon SQS',text:'SQS скрывает новое сообщение от потребителей на заданный срок. Для отдельных сообщений доступны message timers.',url:'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-delay-queues.html',source:'Документация Amazon SQS'},
    'dead-letter-routing':{title:'Dead-letter queue в Amazon SQS',text:'SQS переносит неоднократно необработанные сообщения в отдельную очередь для диагностики и повторного запуска.',url:'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html',source:'Документация Amazon SQS'},
    'totp-code':{title:'Приложения двухфакторной аутентификации',text:'RFC 6238 задаёт TOTP как временной вариант HOTP. По этому протоколу работают генераторы одноразовых кодов.',url:'https://datatracker.ietf.org/doc/html/rfc6238',source:'RFC 6238'},
    'pbkdf2-password':{title:'Стандартная библиотека Python',text:'hashlib.pbkdf2_hmac предоставляет PBKDF2 поверх выбранной HMAC-функции для вывода ключа из пароля.',url:'https://docs.python.org/3/library/hashlib.html#hashlib.pbkdf2_hmac',source:'Документация Python'}
  };

  function visualClass(item, index, active) {
    const classes = [];
    if (index === active) classes.push('is-active');
    if ((item === 1 || item === '1' || String(item).includes('=')) && !String(item).includes('≠')) classes.push('is-filled');
    return classes.join(' ');
  }

  function renderVisual(picture, phase = 0) {
    const items = picture.items;
    const active = items.length ? phase % items.length : 0;
    if (picture.type === 'gauge') {
      const value = Number(items[Math.min(phase, items.length - 1)] ?? items[0] ?? 0);
      return `<div class="mini-viz viz-gauge" role="img" aria-label="${escapeHtml(picture.note)}"><div><div class="viz-gauge__track"><div class="viz-gauge__fill" style="--value:${Math.max(4,Math.min(100,value))}%"></div></div><div class="viz-gauge__labels"><span>0</span><span>${value}%</span><span>100</span></div></div><b class="viz-caption">${escapeHtml(picture.note)}</b></div>`;
    }
    const values = picture.type === 'bars' || picture.type === 'line' ? items.map(Number) : items;
    const maximum = Math.max(1, ...values.filter(value => typeof value === 'number'));
    const cells = items.map((item,index) => {
      const value = typeof values[index] === 'number' ? Math.max(12, Math.round(values[index] / maximum * 88)) : 0;
      return `<span class="${visualClass(item,index,active)}"${value ? ` style="--value:${value}"` : ''}>${escapeHtml(item)}</span>`;
    }).join('');
    return `<div class="mini-viz viz-${picture.type}" style="--count:${picture.cols || items.length}" role="img" aria-label="${escapeHtml(picture.note)}">${cells}<b class="viz-caption">${escapeHtml(picture.note)}</b></div>`;
  }

  function plainExplanation() {
    const first = algorithm.steps[0];
    const middle = algorithm.steps.slice(1, -1).map(item => item.text).join(' ');
    const last = algorithm.steps[algorithm.steps.length - 1];
    const values = algorithm.picture.items.map(item => String(item)).join(' → ');
    return `Задача: ${algorithm.scenario} На схеме используются данные «${values}». Сначала ${first.text.charAt(0).toLowerCase() + first.text.slice(1)} ${middle} Последний шаг: ${last.text.charAt(0).toLowerCase() + last.text.slice(1)}`;
  }

  function complexityExplanation() {
    const text = algorithm.complexity;
    if (text.includes('O(1)')) return 'O(1) означает, что объём работы почти не меняется при росте данных: алгоритм обращается к уже известной позиции или хранит готовое состояние.';
    if (text.includes('O(log n)')) return 'O(log n) означает, что на каждом шаге остаётся примерно половина вариантов. Даже большой набор сокращается за несколько сравнений.';
    if (text.includes('O(n log n)')) return 'O(n log n) обычно появляется, когда данные нужно упорядочить, а затем пройти по ним. На больших наборах сортировка становится основной частью работы.';
    if (text.includes('O(n + m)')) return 'O(n + m) означает отдельный проход по двум наборам. Каждый элемент рассматривается ограниченное число раз.';
    if (text.includes('O(n)')) return 'O(n) означает один проход по данным: если записей станет вдвое больше, работы тоже станет примерно вдвое больше.';
    if (text.includes('O(k)')) return 'Буква k обозначает небольшое число повторяемых проверок. Время зависит от их количества, а не от полного объёма хранилища.';
    return 'Эта оценка показывает, как растут время и память при увеличении входных данных. В ней важен порядок роста, а не точное число миллисекунд.';
  }

  function performanceReason() {
    const text = algorithm.complexity;
    if (text.includes('O(1)')) return 'Подготовленное состояние позволяет перейти к нужному значению напрямую. Повторный просмотр всего набора не выполняется.';
    if (text.includes('O(log n)')) return 'После сравнения остаётся только одна часть набора. Число кандидатов уменьшается примерно вдвое на каждом шаге.';
    if (text.includes('O(n log n)')) return 'Основная стоимость связана с упорядочиванием данных. После него дальнейшая обработка идёт по подготовленной последовательности.';
    if (text.includes('O(n + m)')) return 'Каждый из двух наборов читается ограниченное число раз. Повторного сравнения каждой записи с каждой нет.';
    if (text.includes('O(n)')) return 'Каждый элемент проходит через алгоритм один раз или ограниченное число раз. Уже обработанная часть повторно не просматривается.';
    return 'Алгоритм хранит только данные, необходимые следующему шагу. Поэтому завершённая часть работы повторно не вычисляется.';
  }

  function resourceTradeoff() {
    const text = algorithm.complexity.toLowerCase();
    if (text.includes('память — o(n)') || text.includes('память — o(n + m)')) return 'Ускорение требует дополнительной структуры, размер которой растёт вместе с объёмом входных данных.';
    if (text.includes('память — o(1)') || text.includes('дополнительная память — o(1)')) return 'Алгоритм хранит несколько служебных значений. Размер дополнительной памяти не растёт вместе с входом.';
    if (text.includes('фиксирован')) return 'Объём служебной памяти задаётся заранее. Точность или число возможных состояний зависят от выбранного размера.';
    return 'До применения нужно проверить стоимость подготовки данных, дополнительную память и требования к точности результата.';
  }

  function stepState(stepIndex) {
    const lastStep = Math.max(1, algorithm.steps.length - 1);
    const lastItem = Math.max(0, algorithm.picture.items.length - 1);
    const phase = Math.round(stepIndex / lastStep * lastItem);
    const item = algorithm.picture.items[phase] ?? algorithm.picture.items[0] ?? 'данные';
    return { phase, item };
  }

  function stepResult(stepIndex) {
    const state = stepState(stepIndex).item;
    if (stepIndex === 0) return `Выбраны исходные данные: ${state}.`;
    if (stepIndex === algorithm.steps.length - 1) return `Получен результат: ${state}.`;
    return `Промежуточное состояние: ${state}.`;
  }

  function renderAlgorithmScheme() {
    return `<figure class="algorithm-scheme" aria-label="Схема работы алгоритма ${escapeHtml(algorithm.name)}">
      <figcaption>Путь данных от входа к результату</figcaption>
      <div class="scheme-flow">${algorithm.steps.map((item,index) => {
        const state = stepState(index);
        return `${index ? '<span class="scheme-arrow" aria-hidden="true">→</span>' : ''}<section class="scheme-step"><div class="scheme-step__head"><span>${String(index + 1).padStart(2,'0')}</span><h3>${escapeHtml(item.title)}</h3></div><div class="scheme-step__visual">${renderVisual(algorithm.picture, state.phase)}</div><p>${escapeHtml(item.text)}</p><b>${escapeHtml(stepResult(index))}</b></section>`;
      }).join('')}</div>
      <div class="scheme-output"><span>Итог</span><p>${escapeHtml(algorithm.steps[algorithm.steps.length - 1].text)}</p></div>
    </figure>`;
  }

  function explainLine(line) {
    const text = line.trim();
    const functionMatch = text.match(/^def\s+(\w+)\((.*?)\):/);
    const loopMatch = text.match(/^for\s+(.+?)\s+in\s+(.+):$/);
    const whileMatch = text.match(/^while\s+(.+):$/);
    const conditionMatch = text.match(/^(?:if|elif)\s+(.+):$/);
    const assignmentMatch = text.match(/^(.+?)\s*=\s*(?!=)(.+)$/);
    const updateMatch = text.match(/^(.+?)\s*(\+=|-=|\*=|\/=|\|=|&=)\s*(.+)$/);
    const returnMatch = text.match(/^return\s+(.+)$/);
    const inlineConditionMatch = text.match(/^if\s+(.+):\s+(.+)$/);
    if (/^@/.test(text)) return `Применяет декоратор ${text} к функции, объявленной следующей строкой.`;
    if (/^from /.test(text)) return `Берёт указанные инструменты из модуля: ${text}.`;
    if (/^import /.test(text)) return `Подключает модуль, который используется в следующих строках: ${text}.`;
    if (/^class /.test(text)) return `Создаёт тип данных ${text.replace(/^class\s+/, '').replace(/[:(].*$/, '')}. В его полях хранится состояние алгоритма.`;
    if (functionMatch) return `Объявляет функцию ${functionMatch[1]}. Входные параметры: ${functionMatch[2] || 'нет'}.`;
    if (loopMatch) return `Перебирает ${loopMatch[2]}. На каждой итерации текущее значение записывается в ${loopMatch[1]}.`;
    if (whileMatch) return `Повторяет вложенные строки, пока истинно условие ${whileMatch[1]}.`;
    if (inlineConditionMatch) return `Проверяет ${inlineConditionMatch[1]}. При истинном результате сразу выполняет ${inlineConditionMatch[2]}.`;
    if (conditionMatch) return `Проверяет условие ${conditionMatch[1]}. Вложенный блок выполняется только при истинном результате.`;
    if (/^else:/.test(text)) return 'Обрабатывает оставшийся вариант.';
    if (returnMatch) return `Возвращает значение выражения ${returnMatch[1]}. Это результат вызова функции.`;
    if (/^print\(/.test(text)) return `Запускает демонстрационный вывод: ${text}.`;
    if (/^(raise|assert) /.test(text)) return 'Останавливает неверный сценарий и сообщает о нарушенном условии.';
    if (text.includes('.append(')) return `Добавляет новое значение в список: ${text}.`;
    if (text.includes('.add(')) return `Добавляет новое значение во множество: ${text}.`;
    if (text.includes('.popleft(')) return `Удаляет первый элемент очереди: ${text}.`;
    if (text.includes('.pop(')) return `Удаляет выбранный элемент из структуры: ${text}.`;
    if (/^del\s+/.test(text)) return `Удаляет запись ${text.replace(/^del\s+/, '')} из текущей структуры.`;
    if (text === 'break') return 'Завершает ближайший цикл: нужный результат уже найден.';
    if (text === 'continue') return 'Переходит к следующей итерации цикла.';
    if (/^yield\s+/.test(text)) return `Передаёт наружу очередное значение ${text.replace(/^yield\s+/, '')} и сохраняет состояние генератора для продолжения.`;
    if (/^global\s+/.test(text)) return `Разрешает функции изменять переменную ${text.replace(/^global\s+/, '')}, объявленную вне функции.`;
    if (updateMatch) return `Изменяет ${updateMatch[1]} операцией ${updateMatch[2]} ${updateMatch[3]} и сохраняет новое значение там же.`;
    if (assignmentMatch) {
      const [, name, expression] = assignmentMatch;
      if (/^[\[{]/.test(expression)) return `Создаёт структуру ${name} и записывает в неё начальные данные ${expression}.`;
      return `Вычисляет ${expression} и сохраняет результат в переменной ${name}.`;
    }
    const callMatch = text.match(/^([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?)\((.*)\)$/);
    if (callMatch) return `Вызывает ${callMatch[1]} с аргументами ${callMatch[2] || 'без аргументов'}. Вызов изменяет подготовленные данные или запускает вычисление.`;
    if (/^with /.test(text)) return `Открывает ресурс на время вложенного блока: ${text.replace(/^with\s+/, '').replace(/:$/, '')}.`;
    if (/^(try|except)/.test(text)) return 'Задаёт обработку штатного выполнения и возможной ошибки.';
    return `Выполняет выражение ${text}. Его результат используется в следующей строке или изменяет текущее состояние.`;
  }

  function codeOverview() {
    const functionMatch = algorithm.code.match(/def\s+(\w+)\((.*?)\):/);
    const variables = [...algorithm.code.matchAll(/^\s*([A-Za-z_]\w*)\s*=\s*(?!=)/gm)].map(match => match[1]);
    const uniqueVariables = [...new Set(variables)].slice(0, 6);
    const start = functionMatch
      ? `Основная функция — ${functionMatch[1]}(${functionMatch[2]}).`
      : 'Код выполняется сверху вниз. Отдельная функция в примере не объявлена.';
    const state = uniqueVariables.length
      ? `Промежуточные значения хранятся в переменных ${uniqueVariables.join(', ')}.`
      : 'Промежуточное состояние хранится в используемых структурах данных.';
    return `${start} ${state}`;
  }

  function codeStatements() {
    const statements = [];
    let parts = [];
    let startLine = 0;
    let balance = 0;
    algorithm.code.split('\n').forEach((line,index) => {
      const text = line.trim();
      if (!text) return;
      if (!parts.length) startLine = index + 1;
      parts.push(text);
      balance += (text.match(/[([{]/g) || []).length - (text.match(/[)\]}]/g) || []).length;
      if (balance <= 0) {
        statements.push({ line:parts.join(' '), number:startLine });
        parts = [];
        balance = 0;
      }
    });
    if (parts.length) statements.push({ line:parts.join(' '), number:startLine });
    return statements;
  }

  const codeLines = codeStatements();
  function codeDataFlow() {
    const functionMatch = algorithm.code.match(/def\s+(\w+)\((.*?)\):/);
    const params = functionMatch && functionMatch[2]
      ? functionMatch[2].split(',').map(item => item.trim().split('=')[0].trim()).filter(Boolean)
      : [];
    const assigned = [];
    for (const statement of codeLines) {
      const match = statement.line.match(/^(.+?)\s*=\s*(?!=)/);
      if (!match || statement.line.startsWith('if ')) continue;
      for (const name of match[1].split(',')) {
        const cleaned = name.trim().replace(/^self\./, 'self.');
        if (/^[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?$/.test(cleaned) && !assigned.includes(cleaned)) assigned.push(cleaned);
      }
    }
    const resultStatement = [...codeLines].reverse().find(item => /^(return|print|yield)\b/.test(item.line)) || codeLines[codeLines.length - 1];
    const result = resultStatement
      ? resultStatement.line.replace(/^(return|yield)\s+/, '').replace(/^print\((.*)\)$/, '$1')
      : profile.output;
    return {
      input: params.length ? params.join(', ') : (assigned[0] || profile.input),
      state: assigned.length ? assigned.slice(0, 8).join(', ') : 'служебные значения внутри структуры',
      result,
      resultLine: resultStatement?.number || '—'
    };
  }

  function executionTrace() {
    const useful = codeLines.filter(item => !/^(from|import|def|class|@)/.test(item.line));
    const pool = useful.length >= 3 ? useful : codeLines.filter(item => !/^(from|import)/.test(item.line));
    const first = pool[0] || codeLines[0];
    const last = [...pool].reverse().find(item => /^(return|print|yield)\b/.test(item.line)) || pool[pool.length - 1] || codeLines[codeLines.length - 1];
    const middleCandidates = pool.filter(item => item !== first && item !== last);
    const middle = middleCandidates[Math.floor(middleCandidates.length / 2)] || first;
    const selected = [...new Set([first, middle, last])];
    return selected.map((statement,index) => {
      const stepIndex = selected.length === 1 ? 2 : Math.round(index / (selected.length - 1) * 2);
      return {
      statement,
      step:algorithm.steps[stepIndex],
      state:stepState(stepIndex).item
      };
    });
  }

  const flow = codeDataFlow();
  const trace = executionTrace();
  const traceLead = trace.length === 3 ? 'Три выражения связывают' : trace.length === 2 ? 'Два выражения связывают' : 'Выражение связывает';
  const deployment = deploymentOverride[algorithm.id] || categoryDeployment[algorithm.category];
  const history = originById[algorithm.id] || categoryHistory[algorithm.category];
  document.title = `${algorithm.name} · прикладные алгоритмы`;

  root.innerHTML = `
    <div class="detail-running"><a href="index.html">← Все прикладные алгоритмы</a><span>${escapeHtml(category.title)} · ${position + 1} из ${data.algorithms.length}</span></div>
    <header class="detail-hero">
      <div><p class="detail-kicker">${escapeHtml(category.title)}</p><h1>${escapeHtml(algorithm.name)}</h1><p class="detail-lead">${escapeHtml(algorithm.scenario)} ${escapeHtml(algorithm.useful)}</p><span class="detail-cost">${escapeHtml(algorithm.complexity)}</span></div>
      <div class="detail-hero__visual">${renderVisual(algorithm.picture)}</div>
    </header>

    <section class="detail-section widget">
      <div class="detail-section__label"><span class="detail-section__number">01</span><h2>Откуда появился подход</h2></div>
      <div class="detail-copy"><div class="origin-note"><strong>Происхождение метода</strong><p>${escapeHtml(history)}</p></div><div class="problem-definition"><h3>Какая задача решается</h3><p>${escapeHtml(algorithm.scenario)}</p><p><b>Основная идея.</b> ${escapeHtml(algorithm.useful)}</p><p>На вход поступают ${escapeHtml(profile.input)}. После обработки получаются ${escapeHtml(profile.output)}.</p></div></div>
    </section>

    <section class="detail-section widget">
      <div class="detail-section__label"><span class="detail-section__number">02</span><h2>Как работает</h2></div>
      <div class="detail-copy detail-copy--wide"><div class="plain-language"><strong>Разбор на примере</strong><p>${escapeHtml(plainExplanation())}</p></div><p>На схеме один и тот же набор данных показан после каждого действия. Стрелки задают порядок выполнения.</p>${renderAlgorithmScheme()}<div class="mechanism-analysis"><section><span>Что хранится между шагами</span><p>Код использует состояние: <b>${escapeHtml(flow.state)}</b>. Новое действие опирается на уже вычисленные значения.</p></section><section><span>Откуда берётся выигрыш</span><p>${escapeHtml(performanceReason())}</p></section><section><span>Цена подхода</span><p>${escapeHtml(resourceTradeoff())}</p></section></div><div class="complexity-note"><b>Как читать оценку</b><p><strong>${escapeHtml(algorithm.complexity)}</strong> ${escapeHtml(complexityExplanation())}</p></div></div>
    </section>

    <section class="detail-section widget">
      <div class="detail-section__label"><span class="detail-section__number">03</span><h2>Разбор кода</h2></div>
      <div><div class="code-intro"><p>${escapeHtml(codeOverview())}</p><div class="code-dataflow"><div><span>Вход в коде</span><b>${escapeHtml(flow.input)}</b></div><i>→</i><div><span>Состояние</span><b>${escapeHtml(flow.state)}</b></div><i>→</i><div><span>Результат</span><b>${escapeHtml(flow.result)}</b></div></div></div><div class="code-layout"><div class="detail-code"><div class="detail-code__head"><b>Python · рабочий пример</b><button type="button" id="copy-detail-code">Копировать</button></div><pre><code>${escapeHtml(algorithm.code)}</code></pre></div><ol class="code-walk">${codeLines.map(item => `<li><span class="code-line-number">${item.number}</span><code>${escapeHtml(item.line.trim())}</code><span>${escapeHtml(explainLine(item.line))}</span></li>`).join('')}</ol></div><div class="execution-trace"><h3>Прогон на данных схемы</h3><p>${traceLead} код со значениями на схеме. Номер показывает начало выражения в примере.</p><ol>${trace.map((item,index) => `<li><span class="trace-number">${String(index + 1).padStart(2,'0')}</span><div><small>Строка ${item.statement.number}</small><code>${escapeHtml(item.statement.line)}</code><p><b>${escapeHtml(item.step.title)}.</b> ${escapeHtml(item.step.text)} После выполнения текущее состояние — <strong>${escapeHtml(item.state)}</strong>.</p></div></li>`).join('')}</ol></div></div>
    </section>

    <section class="detail-section widget">
      <div class="detail-section__label"><span class="detail-section__number">04</span><h2>Где используется сейчас</h2></div>
      <div class="detail-copy"><p>Алгоритм применяется там, где возникает задача «${escapeHtml(algorithm.scenario.charAt(0).toLowerCase() + algorithm.scenario.slice(1))}»</p><div class="use-grid"><article class="use-card is-example"><small>Документированный пример</small><strong>${escapeHtml(deployment.title)}</strong><p>${escapeHtml(deployment.text)}</p>${deployment.url ? `<a class="source-link" href="${escapeHtml(deployment.url)}" target="_blank" rel="noreferrer">${escapeHtml(deployment.source)} ↗</a>` : ''}</article><article class="use-card"><small>Бизнес-сценарий</small><strong>${escapeHtml(category.title)}</strong><p>${escapeHtml(algorithm.scenario)} Такой расчёт встраивается в сервис, отчёт или фоновую обработку и выполняется при каждом новом наборе данных.</p></article></div><div class="detail-tags">${profile.areas.map(area => `<span>${escapeHtml(area)}</span>`).join('')}</div></div>
    </section>

    <nav class="detail-nav" aria-label="Соседние алгоритмы"><a href="algorithm.html?id=${encodeURIComponent(previous.id)}"><small>← Предыдущий</small><strong>${escapeHtml(previous.name)}</strong></a><a class="detail-nav__catalog" href="index.html">Все 118 алгоритмов</a><a href="algorithm.html?id=${encodeURIComponent(next.id)}"><small>Следующий →</small><strong>${escapeHtml(next.name)}</strong></a></nav>
    <div class="detail-colophon"><span>ОП.04 · прикладные алгоритмы</span><span>Автор: Макаров Максим Николаевич</span></div>`;

  document.getElementById('copy-detail-code').addEventListener('click', async event => {
    try { await navigator.clipboard.writeText(algorithm.code); event.currentTarget.textContent = 'Скопировано'; }
    catch { event.currentTarget.textContent = 'Выделите код вручную'; }
  });

})();
