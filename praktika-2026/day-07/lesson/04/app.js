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
