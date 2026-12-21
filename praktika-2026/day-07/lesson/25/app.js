const el = id => document.getElementById(id)
const video = document.querySelector('video')
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const mode = el('mode')
const report = text => el('status').textContent = text
let stream, frame, model
let processFrame = () => {}
let release = () => {}
report('Скрипт подключён')
let session = 0
function stop() {
  session++
  cancelAnimationFrame(frame)
  stream?.getTracks().forEach(track => track.stop())
  stream = null
  video.srcObject = null
  ctx.clearRect(0, 0, 800, 600)
  release()
  report('Камера выключена')
}
let prepare = async () => {}
let render = () => {}
async function start() {
  stop()
  const id = session
  try {
    report('Запрашиваем камеру…')
    const source = await navigator.mediaDevices.getUserMedia({
      video: { width: 800, height: 600 }, audio: false
    })
    if (session !== id) {
      source.getTracks().forEach(t => t.stop())
      return
    }
    stream = source
    video.srcObject = source
    await video.play()
    if (id !== session) return
    report('Камера включена')
    await prepare()
    if (id === session) render()
  } catch (error) {
    if (id !== session) return
    stop()
    report(error.name + ' ' + error.message)
  }
}
el('start').onclick = start
el('stop').onclick = stop
window.addEventListener('pagehide', stop)
let previous = -1
render = () => {
  if (!stream) return
  if (video.readyState >= 2 && video.currentTime !== previous) {
    previous = video.currentTime
    ctx.save()
    ctx.translate(800, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(video, 0, 0, 800, 600)
    ctx.restore()
    processFrame(performance.now())
  }
  frame = requestAnimationFrame(render)
}
import {
  FilesetResolver, HandLandmarker,
  PoseLandmarker, FaceLandmarker
} from '../../lib/vision_bundle.mjs'

const lib = new URL('../../lib/', import.meta.url)
const engine = await FilesetResolver.forVisionTasks(
  lib.href.slice(0, -1)
)
report('MediaPipe подключён')
const types = {
  hand: HandLandmarker,
  pose: PoseLandmarker,
  face: FaceLandmarker
}
const cache = {}
const labs = {}
function register(name, type, draw, action = () => {}) {
  labs[name] = { type, draw, action }
  mode.add(new Option(name, name))
}
mode.onchange = stop
el('action').onclick = () => {
  if (stream) labs[mode.value]?.action()
}
prepare = async () => {
  const { type } = labs[mode.value]
  report('Загрузка ' + type)
  const path = new URL(type + '_landmarker.task', lib)
  cache[type] ??= types[type].createFromOptions(engine, {
    baseOptions: { modelAssetPath: path.href },
    runningMode: 'VIDEO',
    ...(type === 'hand' ? { numHands: 2 } : {})
  })
  model = await cache[type]
  report('Модель готова • ' + type)
}
register('Точки', 'hand', () => {})
function dot(p, r = 5, color = '#baff59') {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
  ctx.fill()
}
const dist = (a,b) => Math.hypot(a.x-b.x, a.y-b.y)
let lost = () => {}
processFrame = time => {
  const result = model.detectForVideo(canvas, time)
  const raw = result.faceLandmarks ?? result.landmarks
  const sets = raw.map(points => points.map(p => ({
    x: p.x * 800, y: p.y * 600,
    visible: p.visibility ?? 1
  })))
  if (!sets.length) {
    lost()
    report('Выйдите в кадр')
    return
  }
  labs[mode.value].draw(sets, time)
}
labs['Точки'].draw = sets => {
  for (const hand of sets) hand.forEach(p => dot(p))
  report('Кистей ' + sets.length + ' • точек ' + sets[0].length)
}
function measure(p) {
  const gap = dist(p[4], p[8])
  const palm = Math.max(1, dist(p[0], p[9]))
  return gap / palm
}
register('JARVIS', 'hand', ([p]) => {
  dot(p[8], 12)
  dot(p[4], 6, 'white')
  report('Зазор ' + measure(p).toFixed(2))
})
const limit = 0.38
const panel = { x: 270, y: 210 }
let offset = null
lost = () => { offset = null }
labs.JARVIS.draw = ([p]) => {
  const { x, y } = p[8]
  const closed = measure(p) < limit
  const dx = x - panel.x, dy = y - panel.y
  const inside = dx >= 0 && dx <= 260 && dy >= 0 && dy <= 130
  if (!closed) offset = null
  if (closed && inside && !offset) offset = { dx, dy }
  if (offset) {
    panel.x = Math.max(0, Math.min(540, x - offset.dx))
    panel.y = Math.max(0, Math.min(470, y - offset.dy))
  }
  ctx.fillStyle = '#0b191ddd'
  ctx.fillRect(panel.x, panel.y, 260, 130)
  ctx.fillStyle = 'white'
  ctx.font = '26px Arial'
  ctx.fillText('JARVIS', panel.x + 20, panel.y + 48)
  dot(p[8], 12, closed ? 'white' : '#baff59')
  report(offset ? 'Захват' : 'Свободно')
}
const Speech = window.SpeechRecognition ||
               window.webkitSpeechRecognition
let command = word => {
  const name = Object.keys(labs).find(n =>
    word.includes(n === 'JARVIS' ? 'джарвис' : n.toLowerCase())
  )
  if (!name) return 'Не знаю эту команду'
  mode.value = name
  start()
  return name
}
const heard = document.createElement('p')
canvas.before(heard)
el('voice').onclick = () => {
  if (!stream) return report('Сначала включите камеру')
  if (!Speech) {
    heard.textContent = 'Распознавание речи недоступно'
    return
  }
  const r = new Speech()
  r.lang = 'ru-RU'
  el('voice').disabled = true
  r.onstart = () => heard.textContent = 'Слушаю…'
  r.onend = () => el('voice').disabled = false
  r.onerror = e => heard.textContent = 'Ошибка • ' + e.error
  r.onresult = e => {
    if (!stream) return
    const word = e.results[0][0].transcript.toLowerCase()
    const reply = command(word)
    heard.textContent = word + ' → ' + reply
    const utterance = new SpeechSynthesisUtterance(reply)
    utterance.lang = 'ru-RU'
    speechSynthesis.speak(utterance)
  }
  r.start()
}
function hands([a,b]) {
  if (!b) return null
  const p = a[8], q = b[8]
  return {
    x: (p.x + q.x) / 2, y: (p.y + q.y) / 2,
    r: Math.min(250, dist(p,q) / 2)
  }
}
register('Магия', 'hand', sets => {
  const center = hands(sets)
  if (!center) return report('Покажите вторую руку')
  dot(center, center.r, '#b990ff88')
  report('Радиус ' + Math.round(center.r))
})
let galaxy = false
const count = 1500
labs['Магия'].draw = (sets, time) => {
  const o = hands(sets)
  if (!o) return report('Покажите обе руки')
  ctx.fillStyle = '#c99aff'
  for (let j = 0; j < count; j++) {
    const k = Math.sqrt(j / count)
    const angle = time / 1000 +
      (galaxy ? k * 8 + j % 3 * 2.094 : j * 2.39996)
    const x = o.x + Math.cos(angle) * o.r * k
    const y = o.y + Math.sin(angle) * o.r * k * (galaxy ? 0.6 : 1)
    ctx.fillRect(x, y, 2, 2)
  }
  report(galaxy ? 'Галактика' : 'Диск')
}
const switchLab = command
command = word => {
  if (mode.value === 'Магия') {
    if (word.includes('галактика')) {
      galaxy = true
      return 'Галактика'
    }
    if (word.includes('диск')) {
      galaxy = false
      return 'Диск'
    }
  }
  return switchLab(word)
}
let audio, gain, timer, tone, track = 0
const songs = [[220,330,440,330], [262,330,392,523]]
function pause() {
  clearInterval(timer)
  timer = null
  if (tone) tone.stop()
  tone = null
}
function play() {
  pause()
  audio ??= new AudioContext()
  audio.resume()
  gain = audio.createGain()
  gain.gain.value = 0.03
  tone = audio.createOscillator()
  tone.connect(gain).connect(audio.destination)
  let n = 0
  const note = () => tone.frequency.value = songs[track][n++ % 4]
  note()
  tone.start()
  timer = setInterval(note, 280)
}
release = () => { pause(); lost() }
register('Плеер', 'hand', ([p]) => {
  dot(p[8])
  report(timer ? 'Играет' : 'Пауза')
}, () => timer ? pause() : play())
const previousLost = lost
lost = () => {
  previousLost()
  if (gain) gain.gain.value = 0
}
labs['Плеер'].draw = ([p]) => {
  const volume = Math.min(1, measure(p) / 0.95)
  if (timer) gain.gain.setTargetAtTime(
    volume * 0.08, audio.currentTime, 0.04
  )
  ctx.fillStyle = '#ffb667'
  ctx.fillRect(40, 540, 720 * volume, 14)
  report((timer ? 'Играет ' : 'Пауза ') + Math.round(volume*100) + '%')
}
const drawVolume = labs['Плеер'].draw
let origin, unlock = 0
labs['Плеер'].draw = (sets, time) => {
  drawVolume(sets)
  const x = sets[0][0].x
  if (!origin || time - origin.time > 430) origin = { x, time }
  if (time > unlock && Math.abs(x - origin.x) > 175) {
    track = 1 - track
    if (timer) play()
    unlock = time + 900
    origin = null
  }
  el('status').textContent += ' • мелодия ' + (track + 1)
}
function body(p) {
  if ([11,12,23,24].some(j => p[j].visible < 0.5)) return null
  const x = (p[11].x + p[12].x) / 2
  const hip = (p[23].y + p[24].y) / 2
  const lane = x < 320 ? 0 : x > 480 ? 2 : 1
  return { lane, hip }
}
register('Игра', 'pose', ([p]) => {
  const b = body(p)
  if (!b) return report('Покажите плечи и бёдра')
  dot(p[11]); dot(p[12])
  dot({ x: 160 + b.lane * 240, y: 510 }, 25)
  report('Полоса ' + (b.lane + 1))
})
let score = 0, last = 0, coin = 1, y = 0
const laneX = n => 160 + 240 * n
let protectedNow = () => false
let hazard = false
labs['Игра'].draw = ([p], time) => {
  const b = body(p)
  if (!b) return report('Покажите плечи и бёдра')
  const dt = Math.min(0.1, (time - last) / 1000)
  last = time
  y += 180 * dt
  const shield = protectedNow(p)
  dot({ x: laneX(b.lane), y: 510 }, shield ? 40 : 24)
  dot({ x: laneX(coin), y }, 20, hazard ? 'red' : 'gold')
  if (y >= 510) {
    if (b.lane === coin) {
      score += hazard ? (shield ? 0 : -1) : 1
    }
    y = 0
    coin = Math.floor(Math.random() * 3)
  }
  report('Счёт ' + score + (shield ? ' • щит' : ''))
}
protectedNow = p => [15,16].every(j =>
  p[j].visible > 0.5 && p[j].y < p[0].y
)
const drawGame = labs['Игра'].draw
labs['Игра'].draw = (sets,time) => {
  const before = y
  drawGame(sets,time)
  if (y < before) hazard = !hazard
}
function eyes(p) {
  return [p[33], p[263]].sort((a,b) => a.x - b.x)
}
register('Маска', 'face', ([p]) => {
  const [a,b] = eyes(p)
  dot(a); dot(b)
  report('Ширина ' + Math.round(dist(a,b)) + ' px')
})
labs['Маска'].draw = ([p]) => {
  const [a,b] = eyes(p)
  const angle = Math.atan2(b.y - a.y, b.x - a.x)
  const k = dist(a,b) / 150
  ctx.save()
  ctx.translate((a.x+b.x)/2, (a.y+b.y)/2)
  ctx.rotate(angle)
  ctx.scale(k,k)
  ctx.fillStyle = '#11172b'
  ctx.fillRect(-45,-4,90,8)
  for (const x of [-43,43]) {
    dot({x, y:0}, 36, '#11172bcc')
    dot({x:x-10, y:-12}, 5, 'white')
  }
  ctx.restore()
  report('Угол ' + Math.round(angle * 180 / Math.PI) + '°')
}
const glasses = labs['Маска'].draw
labs['Маска'].draw = (sets, time) => {
  glasses(sets)
  const p = sets[0]
  const [a,b] = eyes(p)
  const width = Math.max(1, dist(a,b))
  const ratio = dist(p[13],p[14]) / width
  report('Раскрытие ' + ratio.toFixed(2))
  if (ratio <= 0.18) return
  for (let j = 0; j < 80; j++) {
    const t = (time / 1300 + j * 0.618) % 1
    dot({
      x: p[14].x + Math.sin(j) * width * t,
      y: p[14].y + width * t
    }, 2 + j % 3, 'white')
  }
}
const photo = document.createElement('button')
photo.textContent = 'Снимок через 5 с'
canvas.before(photo)
let valid = false
const infer = processFrame
const onLost = lost
lost = () => { valid = false; onLost() }
processFrame = time => {
  valid = true
  infer(time)
  if (el('status').textContent.startsWith('Покажите')) valid = false
}
photo.onclick = () => {
  if (!stream || !valid) return
  const id = session
  photo.disabled = true
  setTimeout(() => {
    photo.disabled = false
    if (session !== id || !stream || !valid) return
    ctx.fillStyle = '#101414'
    ctx.fillRect(0,560,800,40)
    ctx.fillStyle = 'white'
    ctx.font = '20px Arial'
    ctx.fillText(el('status').textContent, 12, 588)
    const link = document.createElement('a')
    link.download = mode.value + '-' + Date.now() + '.png'
    link.href = canvas.toDataURL()
    link.click()
  }, 5000)
}
