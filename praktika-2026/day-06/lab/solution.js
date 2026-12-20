// Городская смена · изменяйте только нужную функцию

// 1. Долгота и широта
function museum() {
  return [30.333, 59.9378]
}

// 2. Расстояние до кафе в метрах
function includeCafe(d) {
  return d <= 150
}

// 3. Время в пути в минутах
function travelTime(m) {
  return m / 1000 / 20 * 60
}

// 4. Число соседей без света
function powerOff(n) {
  return n >= 2
}
