'use strict'

// The two sets of facts a reacting wallpaper may want beside the sound: this PC's own numbers, and
// what Windows says is playing. They are sent to the wallpaper page, which passes them on to the
// scene. Nothing is read while no wallpaper window is up, so a closed host is a quiet host.

const os = require('node:os')
const nowplaying = require('./nowplaying')

const STATS_MS = 2000
const TRACK_MS = 7000

let statsTimer = null
let trackTimer = null
let lastTrack = ''
let lastCpu = cpuTimes()

function cpuTimes() {
  let idle = 0
  let total = 0
  for (const cpu of os.cpus()) {
    const times = cpu.times
    idle += times.idle
    total += times.user + times.nice + times.sys + times.idle + times.irq
  }
  return { idle, total }
}

// The share of the processor that was busy since the last ask. The first ask has nothing to compare
// with, so it answers zero instead of a wrong number.
function cpuPercent() {
  const now = cpuTimes()
  const idle = now.idle - lastCpu.idle
  const total = now.total - lastCpu.total
  lastCpu = now
  if (total <= 0) return 0
  const used = 1 - idle / total
  return Math.max(0, Math.min(100, Math.round(used * 100)))
}

function stats() {
  const memory = typeof process.getSystemMemoryInfo === 'function' ? process.getSystemMemoryInfo() : null
  let memoryPercent = 0
  if (memory && memory.total > 0) {
    const free = Number.isFinite(memory.avail) ? memory.avail : memory.free || 0
    memoryPercent = Math.max(0, Math.min(100, Math.round(((memory.total - free) / memory.total) * 100)))
  }
  return { cpu: cpuPercent(), memory: memoryPercent, at: Date.now() }
}

function stop() {
  if (statsTimer) clearInterval(statsTimer)
  if (trackTimer) clearInterval(trackTimer)
  statsTimer = null
  trackTimer = null
  lastTrack = ''
}

// `getWindow` answers with the wallpaper window, or null while there is none.
function start(getWindow) {
  stop()
  const send = (channel, payload) => {
    const window = getWindow()
    if (!window || window.isDestroyed()) return
    window.webContents.send(channel, payload)
  }
  statsTimer = setInterval(() => {
    if (!getWindow()) return
    send('desktop:stats', stats())
  }, STATS_MS)
  trackTimer = setInterval(async () => {
    if (!getWindow()) return
    const track = await nowplaying.read()
    // A player that says the same thing twice does not need a second message.
    const key = track ? `${track.playing}|${track.title}|${track.artist}` : ''
    if (key === lastTrack) return
    lastTrack = key
    send('desktop:nowplaying', track)
  }, TRACK_MS)
}

module.exports = { start, stop, stats }
