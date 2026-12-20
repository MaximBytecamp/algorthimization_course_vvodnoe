const extra=[
null,
['Контур здания','У точек GeoJSON порядок [долгота, широта]. Замкните контур, повторив первую точку в конце. Затем удвойте ширину прямоугольника, заменив обе долготы 30.331 на 30.332. Как изменится площадь?',`const outline = [
  [30.330,59.938], [30.331,59.938],
  [30.331,59.939], [30.330,59.939],
  [30.330,59.938]
]
const plot = turf.polygon([outline])
return Math.round(turf.area(plot)) + ' м²'`],
['Поток посетителей','У каждой площадки есть условный поток посетителей. Делим его на число кафе с учётом будущей точки. Проверьте, при каком потоке у театра решение изменится. Цифры спроса вымышлены.',`const flow = [800, 1400]
return pts.map((a,i) => {
  const count = city.poi.features.filter(t =>
    dist(a, t.geometry.coordinates) <= 300
  ).length
  return names[i] + ' · ' + (flow[i] / (count + 1)).toFixed(1)
}).join('\\n')`],
['Изохрона и цена поездки','Посчитайте, какие вершины достижимы от заказа за 1 минуту. Затем задайте 2 минуты. Граница достижимой области называется изохроной. Внизу видны сами вершины. Для расчёта тарифа измените число заказов с 3 до 1.',`const minutes = 1, speed = 30
const orders = 3, cars = 2
const reached = new Set([near(target)])
const costs = new Map([[near(target), 0]])
for (const k of reached) {
  for (const [v, m] of G.get(k)) {
    const time = costs.get(k) + m * 0.06 / speed
    if (time <= minutes && time < (costs.get(v) ?? Infinity)) {
      costs.set(v, time)
      reached.delete(v)
      reached.add(v)
    }
  }
}
paint([...reached].map(k => coords.get(k)))
const price = 200 * Math.max(1, orders / cars)
return reached.size + ' вершин · тариф ' + price + ' ₽'`],
['Защищённые кварталы','Здесь каждая новая сота к северу от выбранной широты имеет резервное питание. Сравните результаты с ограничением и без него, заменив 59.939 на 90. Сколько сот удалось сохранить?',`let off = new Set(h3.gridDisk(base, 1))
for (let t = 0; t < 3; t++) {
  const next = new Set(off)
  for (const id of cells) {
    if (h3.cellToLatLng(id)[0] >= 59.939) continue
    if (h3.gridDisk(id, 1).some(q => off.has(q))) next.add(id)
  }
  off = next
}
return off.size + ' сот без света'`]
][p]
let ext=document.createElement('article')
ext.innerHTML='<label>ЭКСПЕРИМЕНТ / 0'+p+'</label><h2>'+extra[0]+'</h2><p>'+extra[1]+'</p><textarea id="excode" spellcheck="false"></textarea><button class="run" id="try">Проверить код</button> <button id="restart">Исходный код</button><output id="ans"></output><canvas id="plot" width="780" height="260" hidden></canvas>'
document.body.append(ext)
$('excode').style.height=Math.min(480,extra[2].split('\n').length*24+32)+'px'
$('plot').style.width='100%'
function paint(points){let canvas=$('plot'),ctx=canvas.getContext('2d');canvas.hidden=false;ctx.fillStyle='#061d27';ctx.fillRect(0,0,780,260);ctx.fillStyle=lime
for(let [x,y] of points){ctx.beginPath();ctx.arc(390+(x-target[0])*5800,130-(y-target[1])*11600,3,0,Math.PI*2);ctx.fill()}}
$('try').onclick=()=>{try{$('ans').textContent=new Function('"use strict";\n'+$('excode').value)()}catch(e){$('ans').textContent=e.message}}
$('restart').onclick=()=>{$('excode').value=extra[2];$('try').click()}
$('restart').click()
