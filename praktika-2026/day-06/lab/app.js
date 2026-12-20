const $=id=>document.getElementById(id),q=new URLSearchParams(location.search),p=+[1,2,3,4].find(n=>n==q.get('p'))||config.p,c=+q.get('course')===4?4:config.c
const center=[30.333,59.9378], rev=a=>[a[1],a[0]], lime='#c2ff76',gold='#ffbd60',red='#ff695b',cyan='#5cdcfb'
const map=L.map('map',{preferCanvas:true,zoomControl:false,zoomSnap:.25,minZoom:13,maxZoom:19}).setView(rev(center),p===3?15.75:15.25)
L.control.zoom({position:'topright'}).addTo(map)
map.attributionControl.setPrefix('').addAttribution('<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors · ODbL</a> · OpenFreeMap / OpenMapTiles')
for(let [k,color] of Object.entries({landcover:'#205047',water:'#14729a',building:'#345262',transportation:'#71919d'}))L.geoJSON(city[k],{interactive:false,style:f=>({color,fillOpacity:1,weight:k==='transportation'?({primary:5,secondary:4,tertiary:3,minor:2,service:1}[f.properties.kind]):.4})}).addTo(map)
let layer=L.layerGroup().addTo(map),selected=0,mode=false,step=0,gl,report='',timer
const pts=[[30.3303,59.9388],[30.3377,59.9345]], names=['Русский музей','Александринский театр']
const dist=(a,b)=>turf.distance(a,b,{units:'meters'})
function dot(a,color,r=7,name=''){let d=L.circleMarker(rev(a),{radius:r,fillColor:color,fillOpacity:1,weight:2,color:'#102733'}).addTo(layer);if(name)d.bindTooltip(name,{permanent:true,className:'pin',direction:'top',offset:[0,-r]});return d}
function ring(a,m,color){L.circle(rev(a),{radius:m,color,weight:2,dashArray:'6 5',fillOpacity:.09}).addTo(layer)}
function button(id,name,fn){let b=document.createElement('button');b.textContent=name;b.id=id;b.onclick=fn;$('actions').append(b)}
const cfg=[null,['Картография','Где Русский музей?','В GeoJSON первой идёт долгота. Верните координаты точки и сравните её с центром карты.','return [30.333, 59.9378]','Точка • долгота, широта'],['Городская аналитика','Где открыть кофейню?','Функция получает расстояние d в метрах. Оставьте точки в пределах выбранного радиуса.','return d <= 150','Кафе • жёлтые внутри выборки'],['Диспетчерская','Кто доедет быстрее?','Функция получает длину пути m в метрах. Верните время в минутах при скорости 20 км/ч.','return m / 1000 / 20 * 60','А и Б • машины     /     З • заказ'],['Модель аварии','Сколько кварталов погаснет?','Сота отключается, если число её отключённых соседей n достигло порога. Один шаг — пять минут.','return n >= 2','Красный • отключено     /     синий • есть свет']][p]
$('title').textContent=cfg[0];$('label').textContent=c+' КУРС   /   ПАРА 0'+p;$('task').textContent=cfg[1];$('desc').textContent=cfg[2];const exercise=[null,museum,includeCafe,travelTime,powerOff][p]
$('code').value=exercise.toString().slice(exercise.toString().indexOf('{')+1,-1).trim();$('legend').textContent=cfg[4]
function show(t){report=t;$('out').textContent=t}
function update(){clearInterval(timer);layer.clearLayers();$('tag').textContent=['','01  /  GEOJSON','02  /  '+names[selected],'03  /  УЧЕБНЫЙ ГРАФ','04  /  '+step*5+' МИН'][p]
try{
let f=new Function(['','', 'd','m','n'][p],' "use strict";\n'+$('code').value)
if(p===1){
let a=f();if(!Array.isArray(a)||a.length!==2||!a.every(Number.isFinite)||dist(a,center)>1200)throw Error('Проверьте порядок [долгота, широта] и границы района.')
let feature=turf.point(a);dot(a,lime,10,'Моя точка');ring(a,100,lime);map.panTo(rev(a),{animate:false});if(gl){gl.getSource('point')?.setData(feature);gl.jumpTo({center:a})}
show('Point  [ '+a.join(', ')+' ]\nДо метки музея ≈ '+Math.round(dist(a,pts[0]))+' м')
}else if(p===2){
let a=pts[selected],list=city.poi.features.map(t=>t.geometry.coordinates),inside=list.filter(t=>f(dist(t,a)))
if(mode){let cells={};for(let [x,y] of inside){let id=h3.latLngToCell(y,x,10);cells[id]=(cells[id]||0)+1}
for(let id in cells)L.polygon(h3.cellToBoundary(id),{color:gold,weight:1,fillOpacity:Math.min(.94,.15+cells[id]*.15)}).bindTooltip(cells[id]+' кафе').addTo(layer)
$('legend').textContent='H3 · ярче там, где больше кафе'
}else{for(let t of list)dot(t,inside.includes(t)?gold:'#719eac',inside.includes(t)?6:3);$('legend').textContent=cfg[4]}
dot(a,lime,8,'Площадка');show('Кафе в выборке: '+inside.length+' из '+list.length+'\nБлижайшее ≈ '+Math.round(Math.min(...list.map(t=>dist(t,a))))+' м')
}else if(p===3)route(f);else blackout(f)
}catch(e){report='';$('out').textContent='Ошибка · '+e.message}}
function toggle3D(){
if(!report && $('gl').hidden){$('out').textContent='Сначала проверьте координаты кнопкой «Выполнить».';return}
if(!$('gl').hidden){$('gl').hidden=true;$('map').hidden=false;map.invalidateSize();$('view').textContent='3D-здания';return}
if(!window.maplibregl||!document.createElement("canvas").getContext("webgl2")){show('WebGL недоступен. Оставьте карту в 2D.');return}
$('gl').hidden=false;$('map').hidden=true;$('view').textContent='Вернуть 2D'
if(gl){gl.resize();return}
let sources={},layers=[{id:'bg',type:'background',paint:{'background-color':'#143341'}}]
for(let [k,color] of Object.entries({landcover:'#205047',water:'#14729a',transportation:'#688e9d',building:'#58a6b0',point:lime})){
sources[k]={type:'geojson',data:k==='point'?turf.point(new Function($('code').value)()):city[k]}
let type=({building:'fill-extrusion',transportation:'line',point:'circle'})[k]||'fill'
let paint={[type+'-color']:color};if(k==='building')paint['fill-extrusion-height']=['get','height'];if(k==='point')paint['circle-radius']=10
layers.push({id:k,source:k,type,paint})}
gl=new maplibregl.Map({container:'gl',style:{version:8,sources,layers},center:new Function($('code').value)(),pitch:58,bearing:-22,zoom:16,attributionControl:false})
gl.addControl(new maplibregl.AttributionControl({customAttribution:'© OpenStreetMap contributors · ODbL · OpenFreeMap / OpenMapTiles',compact:false}))}
// Упрощённый двусторонний граф по вершинам линий из векторного тайла.
const G=new Map(),coords=new Map()
for(let {geometry:g} of city.transportation.features)for(let line of g.type==='LineString'?[g.coordinates]:g.coordinates){
line.forEach((a,i)=>{let key=a.join();coords.set(key,a);if(!G.has(key))G.set(key,new Map())
if(i){let b=line[i-1],m=dist(a,b);G.get(key).set(b.join(),m);G.get(b.join()).set(key,m)}})}
function shortest(start,end,astar){
let open=new Set([start]),cost={[start]:0},prev={},seen=0
let score=k=>cost[k]+(astar?dist(coords.get(k),coords.get(end)):0)
while(open.size){let k=[...open].reduce((a,b)=>score(a)<score(b)?a:b);open.delete(k);seen++
if(k===end){let points=[];while(k){points.unshift(coords.get(k));k=prev[k]}return {m:cost[end],points,seen}}
for(let [n,w] of G.get(k)){let newCost=cost[k]+w;if(newCost<(cost[n]??Infinity)){cost[n]=newCost;prev[n]=k;open.add(n)}}}}
const near=a=>[...coords.keys()].sort((b,d)=>dist(coords.get(b),a)-dist(coords.get(d),a))[0]
const vehicles=[[30.327314,59.937153],[30.340172,59.935637]],target=[30.331187,59.93794]
function route(f){
let r=vehicles.map(a=>shortest(near(a),near(target),mode))
if(!r.every(Boolean))throw Error('Нет пути')
for(let o of r){o.time=f(o.m);if(!Number.isFinite(o.time)||o.time<=0)throw Error('Нужно положительное число минут')}
let win=r[0].time<=r[1].time?0:1
r.forEach((o,i)=>{L.polyline(o.points.map(rev),{color:i===win?lime:gold,weight:5,dashArray:i===win?null:'6 7'}).addTo(layer);dot(o.points[0],i===win?lime:gold,8,'АБ'[i])})
dot(r[0].points.at(-1),cyan,9,'З')
$('tag').textContent=mode?'03  /  A*':'03  /  ДЕЙКСТРА'
show(r.map((o,i)=>'АБ'[i]+' · '+Math.round(o.m)+' м · '+o.time.toFixed(2)+' мин · '+'просмотрено: '+o.seen).join('\n')+'\nВыбор диспетчера: '+'АБ'[win])
if(selected){let o=r[win],line=turf.lineString(o.points),car=dot(o.points[0],'#fff',9),i=0;timer=setInterval(()=>{car.setLatLng(rev(turf.along(line,o.m/1000*++i/100).geometry.coordinates));if(i>=100)clearInterval(timer)},55)}}
const base=h3.latLngToCell(center[1],center[0],10),cells=h3.gridDisk(base,6)
function blackout(f){
let dead=new Set(h3.gridDisk(base,1))
for(let i=0;i<step;i++){let next=new Set(dead)
for(let id of cells){let n=h3.gridDisk(id,1).filter(t=>t!==id&&dead.has(t)).length
if(f(n))next.add(id)}
dead=next}
for(let id of cells)L.polygon(h3.cellToBoundary(id),{color:dead.has(id)?red:cyan,weight:1,fillOpacity:dead.has(id)?.74:.09}).addTo(layer)
let n=city.poi.features.filter(t=>{let [x,y]=t.geometry.coordinates;return dead.has(h3.latLngToCell(y,x,10))}).length
show('Без света: '+dead.size+' из '+cells.length+' сот\nВ зоне отключения: '+n+' кафе')}
if(p===1){button('view','3D-здания',toggle3D);button('loc','К музею',()=>{map.setView(rev(pts[0]),16);if(gl)gl.jumpTo({center:pts[0],zoom:16})})}
if(p===2){button('place','Сменить площадку',()=>{selected=1-selected;update()});button('hex','Соты H3',()=>{mode=!mode;$('hex').textContent=mode?'Точки':'Соты H3';update()})}
if(p===3){button('algo','Включить A*',()=>{mode=!mode;selected=0;$('algo').textContent=mode?'Дейкстра':'Включить A*';update()});button('go','Отправить',()=>{selected=1;update()})}
if(p===4){button('next','+ 5 минут',()=>{step=Math.min(12,step+1);update()});button('zero','К началу',()=>{step=0;update()})}
$('run').onclick=()=>{if(p===3)selected=0;update()}
$('reset').onclick=()=>{location.reload()}
$('code').oninput=()=>{report='';$('out').textContent='Код изменён. Нажмите «Выполнить».'}
$('save').onclick=()=>{if(!report){$('out').textContent='Сначала выполните рабочий код.';return}
let a=document.createElement('a');a.download='RPO-'+c+'-06-'+p+'.txt';a.href=URL.createObjectURL(new Blob([$('label').textContent+'\n'+$('tag').textContent+'\n'+$('code').value+'\n'+report],{type:'text/plain'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
update()
