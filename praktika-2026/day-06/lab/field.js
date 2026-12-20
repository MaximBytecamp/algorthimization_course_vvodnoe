const field=[
null,
{title:'Адрес и координаты',topic:'Nominatim · Geolocation API',text:'Здесь запрос начинается с координат музея. Сервер ищет ближайший адрес. Сравните полученное название с подписью на карте. У зданий с несколькими входами адрес может отличаться.',url:'https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=59.9388&lon=30.3303&accept-language=ru',local:{lat:'59.9388',lon:'30.3303',display_name:'Учебная метка · Русский музей, Санкт-Петербург'},read:x=>x.display_name},
{title:'Запрос к карте',topic:'Overpass QL · OpenStreetMap',text:'nwr ищет точки, линии и отношения. В around после радиуса идут широта и долгота. out center добавляет центр для объектов с контуром. Фильтр name исключает кафе без названия.',url:'https://overpass-api.de/api/interpreter?data='+encodeURIComponent('[out:json][timeout:15];nwr["amenity"="cafe"]["name"](around:300,59.9388,30.3303);out center;'),local:{elements:city.poi.features.filter(t=>dist(t.geometry.coordinates,pts[0])<=300).map(t=>({tags:t.properties,lon:t.geometry.coordinates[0],lat:t.geometry.coordinates[1]}))},read:x=>x.elements.length+' объектов · '+x.elements.slice(0,3).map(t=>t.tags.name).join(', ')},
{title:'Маршрут по улицам',topic:'OSRM · Driving',text:'Первые две координаты задают машину А, следующие две — заказ. OSRM привязывает их к своей дорожной сети. Сравните расстояние с учебным графом. Учитывайте односторонние улицы и разные версии данных.',url:'https://router.project-osrm.org/route/v1/driving/30.327314,59.937153;30.331187,59.93794?overview=false',local:{routes:[{distance:374.04,duration:44.88}]},read:x=>Math.round(x.routes[0].distance)+' м · '+Math.round(x.routes[0].duration)+' с'},
{title:'Мороз и нагрузка',topic:'Open-Meteo · Погодный сценарий',text:'Запрос возвращает температуру для центра города. В учебной модели при −10 °C и ниже ставим порог 1, в остальных случаях 2. Скопируйте условие в редактор и пройдите 15 минут. Это условная зависимость для эксперимента.',url:'https://api.open-meteo.com/v1/forecast?latitude=59.9388&longitude=30.3303&current=temperature_2m',local:{current:{temperature_2m:-14}},read:x=>x.current.temperature_2m+' °C   →   return n >= '+(x.current.temperature_2m<=-10?1:2)}
][p]
let area=document.createElement('article')
area.innerHTML='<label>'+field.topic+'</label><h2>'+field.title+'</h2><p>'+field.text+'</p><pre id="query"></pre><button id="sample">Учебные данные</button> <button id="live">Запросить онлайн</button><output id="summary"></output><pre id="response"></pre><p>Учебные данные собраны из карты или заданы в примере. Ответ онлайн может отличаться. © OpenStreetMap contributors · Open-Meteo.com</p>'
document.body.append(area)
$('query').textContent=p===2?decodeURIComponent(field.url.split('?data=')[1]):field.url
function renderField(data,source){$('summary').textContent=source+' · '+field.read(data);$('response').textContent=JSON.stringify(data,null,2)}
$('sample').onclick=()=>renderField(field.local,'Учебный пример')
$('live').onclick=async()=>{
$('live').disabled=true;$('summary').textContent='Запрос отправлен…'
try{let r=await fetch(field.url,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error();renderField(await r.json(),'Онлайн')}
catch{renderField(field.local,'Сервис недоступен. Учебный пример')}
finally{setTimeout(()=>$('live').disabled=false,5000)}}
$('sample').click()
if(p===1){let b=document.createElement('button');b.textContent='Где я?';b.id='gps';$('live').after(b);b.onclick=()=>navigator.geolocation.getCurrentPosition(({coords})=>{$('summary').textContent='До музея ≈ '+Math.round(dist([coords.longitude,coords.latitude],pts[0]))+' м. Координаты не сохраняются.'},()=>{$('summary').textContent='Нет доступа к геопозиции. Используйте учебную точку.'},{timeout:8000})}
