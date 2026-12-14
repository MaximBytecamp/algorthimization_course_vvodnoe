const preview = false;
const cityConfig = {"start":"2026-12-14","weekdays":false};
const extraDays = {"3":[1],"4":[1]};
const exhibition = [];
const programs = {"3":[{"topic":"Веб-аналитика и цифровая воронка","room":0,"title":"Веб-аналитика и качество данных","description":"Сервис принял две заявки, но в отчёте видна одна. Проверьте запросы в Chrome DevTools, разметку UTM, настройку GA4 и сбор данных после публикации сайта.","url":"day-01/index.html","tools":"ОП.03 · Темы 1–5 · 4 пары по 90 минут"},{"topic":"От идеи до игры","room":2},{"topic":"Модификации Minecraft","room":3},{"topic":"Базы данных и визуализация","room":3},{"topic":"Компьютерное зрение и голосовое управление","room":6},{"topic":"Собственные расширения для браузера","room":0},{"topic":"Автоматизация повседневных задач","room":2},{"topic":"Открытые данные и цифровой мир","room":5},{"topic":"R: анализ данных и исследования","room":5},{"topic":"Резюме, портфолио и трудоустройство","room":1}],"4":[{"topic":"Веб-аналитика и цифровая воронка","room":0,"title":"Веб-аналитика и качество данных","description":"Сервис принял две заявки, но в отчёте видна одна. Проверьте запросы в Chrome DevTools, разметку UTM, настройку GA4 и сбор данных после публикации сайта.","url":"day-01-4/index.html","tools":"ОП.03 · Темы 1–5 · 4 пары по 90 минут"},null,null,null,null,null,null,null,null,null]};
function availableDays(course){
  return (programs[course] || []).flatMap((item,i) =>
    item && (preview || extraDays[course].includes(i+1)) ? [i+1] : []);
}

