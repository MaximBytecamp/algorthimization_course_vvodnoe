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

  function stepState(stepIndex) {
    const lastStep = Math.max(1, algorithm.steps.length - 1);
    const lastItem = Math.max(0, algorithm.picture.items.length - 1);
    const phase = Math.round(stepIndex / lastStep * lastItem);
    const item = algorithm.picture.items[phase] ?? algorithm.picture.items[0] ?? 'данные';
    return { phase, item };
  }

  function stepResult(stepIndex) {
    if (stepIndex === 0) return `Алгоритм выделил исходные данные и подготовил их к обработке. Сейчас в фокусе: ${stepState(stepIndex).item}.`;
    if (stepIndex === algorithm.steps.length - 1) return `Промежуточные значения превращаются в итог: ${profile.output}. На схеме отмечено состояние «${stepState(stepIndex).item}».`;
    return `Предыдущий результат используется в следующем действии. На этом шаге меняется или проверяется значение «${stepState(stepIndex).item}».`;
  }

  function renderProcessWidget(activeStep = 0) {
    const active = algorithm.steps[activeStep];
    const state = stepState(activeStep);
    return `<div class="process-widget" data-active-step="${activeStep}">
      <div class="process-tabs" role="group" aria-label="Шаги алгоритма">${algorithm.steps.map((item,index) => `<button type="button" class="process-tab${index === activeStep ? ' is-active' : ''}" data-process-step="${index}" aria-pressed="${index === activeStep}"><span>${String(index + 1).padStart(2,'0')}</span>${escapeHtml(item.title)}</button>`).join('')}</div>
      <div class="process-stage">
        <div class="process-stage__visual">${renderVisual(algorithm.picture, state.phase)}</div>
        <div class="process-stage__copy"><small>Шаг ${activeStep + 1} из ${algorithm.steps.length}</small><h3>${escapeHtml(active.title)}</h3><p>${escapeHtml(active.text)}</p><div class="process-change"><b>Что изменилось</b><span>${escapeHtml(stepResult(activeStep))}</span></div></div>
      </div>
      <div class="process-controls"><button type="button" data-process-move="-1" ${activeStep === 0 ? 'disabled' : ''}>← Назад</button><span>Переключайте шаги и следите за выделенным элементом</span><button type="button" data-process-move="1" ${activeStep === algorithm.steps.length - 1 ? 'disabled' : ''}>Дальше →</button></div>
    </div>`;
  }

  function explainLine(line) {
    const text = line.trim();
    if (/^(from|import) /.test(text)) return 'Подключает готовые инструменты стандартной библиотеки.';
    if (/^class /.test(text)) return 'Объявляет объект, который хранит состояние алгоритма.';
    if (/^def /.test(text)) return 'Объявляет функцию и перечисляет входные параметры.';
    if (/^for /.test(text)) return 'Запускает проход по элементам входных данных.';
    if (/^while /.test(text)) return 'Повторяет действие, пока условие остаётся истинным.';
    if (/^if /.test(text)) return 'Проверяет условие, которое выбирает следующую ветвь работы.';
    if (/^elif /.test(text)) return 'Проверяет дополнительный вариант после предыдущего условия.';
    if (/^else:/.test(text)) return 'Обрабатывает оставшийся вариант.';
    if (/^return /.test(text)) return 'Возвращает готовый результат вызывающему коду.';
    if (/^print\(/.test(text)) return 'Печатает результат демонстрационного запуска.';
    if (/^(raise|assert) /.test(text)) return 'Останавливает неверный сценарий и сообщает о нарушенном условии.';
    if (text.includes('.append(') || text.includes('.add(')) return 'Добавляет вычисленное значение в результирующую структуру.';
    if (text.includes('.pop(') || text.includes('.popleft(')) return 'Удаляет уже обработанный или устаревший элемент.';
    if (/^[A-Za-z_][\w, ]*\s*=/.test(text)) return 'Вычисляет значение и сохраняет его для следующих шагов.';
    return 'Выполняет текущую операцию алгоритма.';
  }

  const codeLines = algorithm.code.split('\n').filter(line => line.trim());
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
      <div class="detail-copy detail-copy--wide"><div class="plain-language"><strong>Разбор на примере</strong><p>${escapeHtml(plainExplanation())}</p></div><p>Ниже показано, как меняется небольшой набор данных. Нажимайте на шаги и следите за выделенным элементом.</p>${renderProcessWidget(0)}<div class="io-strip"><div><b>На входе</b><p>${escapeHtml(profile.input)}</p></div><span>→</span><div><b>На выходе</b><p>${escapeHtml(profile.output)}</p></div></div><div class="complexity-note"><b>Как читать оценку</b><p><strong>${escapeHtml(algorithm.complexity)}</strong> ${escapeHtml(complexityExplanation())}</p></div></div>
    </section>

    <section class="detail-section widget">
      <div class="detail-section__label"><span class="detail-section__number">03</span><h2>Разбор кода</h2></div>
      <div class="code-layout"><div class="detail-code"><div class="detail-code__head"><b>Python · рабочий пример</b><button type="button" id="copy-detail-code">Копировать</button></div><pre><code>${escapeHtml(algorithm.code)}</code></pre></div><ol class="code-walk">${codeLines.map(line => `<li><code>${escapeHtml(line.trim())}</code><span>${escapeHtml(explainLine(line))}</span></li>`).join('')}</ol></div>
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

  function updateProcess(activeStep) {
    root.querySelector('.process-widget').outerHTML = renderProcessWidget(activeStep);
  }
  root.addEventListener('click', event => {
    const stepButton = event.target.closest('[data-process-step]');
    if (stepButton) {
      updateProcess(Number(stepButton.dataset.processStep));
      return;
    }
    const moveButton = event.target.closest('[data-process-move]');
    if (!moveButton) return;
    const current = Number(root.querySelector('.process-widget').dataset.activeStep);
    const nextStep = Math.max(0, Math.min(algorithm.steps.length - 1, current + Number(moveButton.dataset.processMove)));
    updateProcess(nextStep);
  });
})();
