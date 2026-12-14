const preview = false;
const cityConfig = {"start":"2026-12-14","weekdays":false};
const extraDays = {"3":[1],"4":[1]};
const exhibition = [];
const programs = {"3":[{"topic":"ИИ, агенты и личная эффективность","room":0,"title":"Первая смена на зимней почте","intro":true,"description":"На почту пришла тысяча писем. Познакомьтесь с планом четырёх пар и узнайте, как проверить работу своего ИИ-помощника.","tools":"Obsidian · Node.js · OpenCode · Облачная модель"},{"topic":"От идеи до игры","room":2},{"topic":"Модификации Minecraft","room":3},{"topic":"Базы данных и визуализация","room":3},{"topic":"Компьютерное зрение и голосовое управление","room":6},{"topic":"Собственные расширения для браузера","room":0},{"topic":"Автоматизация повседневных задач","room":2},{"topic":"Открытые данные и цифровой мир","room":5},{"topic":"R: анализ данных и исследования","room":5},{"topic":"Резюме, портфолио и трудоустройство","room":1}],"4":[{"topic":"Веб-аналитика и цифровая воронка","room":0,"title":"От приглашения до заявки","description":"Сова пригласила гостей на каток через Telegram и VK. За четыре пары вы сверите заявки с событиями, проверите ссылки и настроите учёт просмотров на трёх страницах сайта.","url":"day-01-4/index.html","tools":"ОП.03 · Темы 1–5 · 4 пары по 90 минут"},null,null,null,null,null,null,null,null,null]};
function availableDays(course){
  return (programs[course] || []).flatMap((item,i) =>
    item && (preview || extraDays[course].includes(i+1)) ? [i+1] : []);
}

