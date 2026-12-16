'use strict'

// The wallpapers NetStar Escapes ships with, and the starting points the creator offers. Each one is a
// single HTML file so the editor has exactly one file to open and the wallpaper has nothing to
// resolve beside it.

const page = (title, style, body, script) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${title}</title>
<style>
  html, body { margin: 0; height: 100%; overflow: hidden; background: #06070a; }
  canvas { display: block; width: 100%; height: 100%; }
  ${style}
</style>
</head>
<body>
${body}
<script>
${script}
</script>
</body>
</html>
`

const AURORA = page(
  'Aurora',
  `body { background: #04060c; }`,
  '<canvas id="c"></canvas>',
  `// Three slow ribbons of colour, drawn as stacked sine bands with an additive blend.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0, t = 0
function size() {
  const scale = devicePixelRatio || 1
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
}
addEventListener('resize', size)
size()

const bands = [
  { colour: [56, 189, 248], speed: 0.00021, amp: 0.16, base: 0.42, width: 0.30 },
  { colour: [167, 139, 250], speed: 0.00013, amp: 0.20, base: 0.55, width: 0.34 },
  { colour: [45, 212, 191], speed: 0.00017, amp: 0.12, base: 0.66, width: 0.22 },
]

function band(entry, time) {
  const points = 40
  g.beginPath()
  for (let i = 0; i <= points; i += 1) {
    const x = (i / points) * w
    const phase = time * entry.speed + (i / points) * Math.PI * 2
    const y = h * (entry.base + Math.sin(phase) * entry.amp + Math.sin(phase * 2.3 + 1.7) * entry.amp * 0.35)
    if (i === 0) g.moveTo(x, y)
    else g.lineTo(x, y)
  }
  g.lineTo(w, h)
  g.lineTo(0, h)
  g.closePath()
  const gradient = g.createLinearGradient(0, h * 0.2, 0, h)
  const [r, gr, b] = entry.colour
  gradient.addColorStop(0, \`rgba(\${r}, \${gr}, \${b}, 0.42)\`)
  gradient.addColorStop(1, 'rgba(4, 6, 12, 0)')
  g.fillStyle = gradient
  g.fill()
}

function frame(now) {
  t = now || 0
  g.globalCompositeOperation = 'source-over'
  g.fillStyle = 'rgba(4, 6, 12, 0.28)'
  g.fillRect(0, 0, w, h)
  g.globalCompositeOperation = 'lighter'
  g.filter = 'blur(14px)'
  for (const entry of bands) band(entry, t)
  g.filter = 'none'
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const STARFIELD = page(
  'Starfield',
  `body { background: radial-gradient(circle at 50% 40%, #0b1224 0%, #04060a 70%); }`,
  '<canvas id="c"></canvas>',
  `// Stars drifting past in three depths, with a slow twinkle.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = innerWidth, h = innerHeight
const scale = devicePixelRatio || 1
function size() {
  w = innerWidth
  h = innerHeight
  c.width = Math.floor(w * scale)
  c.height = Math.floor(h * scale)
  g.setTransform(scale, 0, 0, scale, 0, 0)
}
addEventListener('resize', size)
size()

const stars = []
for (let i = 0; i < 320; i += 1) {
  stars.push({
    x: Math.random(),
    y: Math.random(),
    depth: 0.25 + Math.random() * 0.75,
    size: 0.4 + Math.random() * 1.8,
    phase: Math.random() * Math.PI * 2,
  })
}

function frame(now) {
  g.clearRect(0, 0, w, h)
  for (const star of stars) {
    star.x -= 0.000012 * star.depth * 900 * (now ? 1 : 1)
    if (star.x < 0) star.x += 1
    const twinkle = 0.55 + 0.45 * Math.sin(now * 0.0013 + star.phase)
    g.globalAlpha = Math.min(1, 0.25 + star.depth * 0.85 * twinkle)
    g.fillStyle = '#e8f1ff'
    g.beginPath()
    g.arc(star.x * w, star.y * h, star.size * star.depth, 0, Math.PI * 2)
    g.fill()
  }
  g.globalAlpha = 1
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const WAVES = page(
  'Waves',
  `body { background: linear-gradient(180deg, #050914 0%, #0a1a2e 55%, #06101c 100%); }`,
  '<canvas id="c"></canvas>',
  `// A stack of sine waves, each slower and lighter than the one in front of it.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = innerWidth, h = innerHeight
const scale = devicePixelRatio || 1
function size() {
  w = innerWidth
  h = innerHeight
  c.width = Math.floor(w * scale)
  c.height = Math.floor(h * scale)
  g.setTransform(scale, 0, 0, scale, 0, 0)
}
addEventListener('resize', size)
size()

const layers = 5
function frame(now) {
  g.clearRect(0, 0, w, h)
  for (let layer = 0; layer < layers; layer += 1) {
    const depth = layer / (layers - 1)
    const amp = 14 + depth * 46
    const base = h * (0.55 + depth * 0.09)
    const speed = 0.00016 + depth * 0.00022
    const alpha = 0.10 + (1 - depth) * 0.30
    g.beginPath()
    for (let x = 0; x <= w; x += 6) {
      const y = base + Math.sin(x * 0.0045 + now * speed * 1000) * amp + Math.sin(x * 0.011 - now * speed * 640) * amp * 0.35
      if (x === 0) g.moveTo(x, y)
      else g.lineTo(x, y)
    }
    g.lineTo(w, h)
    g.lineTo(0, h)
    g.closePath()
    // The sea fades into the dark at the bottom instead of ending in a flat block.
    const shade = g.createLinearGradient(0, base - amp, 0, h)
    shade.addColorStop(0, 'rgba(' + (70 + depth * 40) + ', ' + (150 + depth * 60) + ', ' + (210 + depth * 40) + ', ' + (alpha * 0.9) + ')')
    shade.addColorStop(0.5, 'rgba(' + (40 + depth * 30) + ', ' + (100 + depth * 50) + ', ' + (160 + depth * 40) + ', ' + (alpha * 0.45) + ')')
    shade.addColorStop(1, 'rgba(8, 20, 32, ' + (alpha * 0.2) + ')')
    g.fillStyle = shade
    g.fill()
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const CLOCK = page(
  'Quiet clock',
  `body {
    display: grid;
    place-items: center;
    background: radial-gradient(circle at 70% 20%, #141a2b 0%, #070a12 60%, #04060a 100%);
    font-family: 'Segoe UI', system-ui, sans-serif;
    color: #f4f6fb;
  }
  .clock { text-align: center; }
  .time { font-size: clamp(64px, 12vw, 220px); font-weight: 200; letter-spacing: 0.04em; font-variant-numeric: tabular-nums; }
  .date { margin-top: 0.4em; font-size: clamp(13px, 1.4vw, 22px); letter-spacing: 0.28em; text-transform: uppercase; opacity: 0.55; }`,
  `<div class="clock">
  <div class="time" id="time">--:--</div>
  <div class="date" id="date"></div>
</div>`,
  `const time = document.getElementById('time')
const date = document.getElementById('date')
function tick() {
  const now = new Date()
  time.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  date.textContent = now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })
}
tick()
setInterval(tick, 5000)`,
)

// The audio-reactive scene: a ring that breathes with the bass, bars around it that follow the level,
// and a flash on every beat. The numbers arrive by message from the host — see src/audio.js — and are
// kept on window.escapesAudio, which is the contract any wallpaper of your own can use.
const PULSE = page(
  'Pulse',
  `body { background: radial-gradient(circle at 50% 52%, #0b1220 0%, #04060a 68%); }`,
  '<canvas id="c"></canvas>',
  `// A ring and a ring of bars, moving with the music.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = innerWidth, h = innerHeight
let flash = 0
const sound = { level: 0, bass: 0, mid: 0, treble: 0, beat: false, spectrum: [] }
window.escapesAudio = sound
// The host measures the sound and sends it every frame. Without it the scene sits still.
addEventListener('message', (event) => {
  const data = event.data
  if (!data || data.type !== 'escapes:audio') return
  sound.level = data.level || 0
  sound.bass = data.bass || 0
  sound.mid = data.mid || 0
  sound.treble = data.treble || 0
  sound.beat = Boolean(data.beat)
  sound.spectrum = data.spectrum || []
  window.escapesAudio = sound
  if (sound.beat) flash = 1
})
// Ask the host to open the microphone of the desktop if nothing is sending numbers yet.
if (parent !== window) parent.postMessage({ type: 'escapes:audio-request' }, '*')
const scale = devicePixelRatio || 1
function size() {
  w = innerWidth
  h = innerHeight
  c.width = Math.floor(w * scale)
  c.height = Math.floor(h * scale)
  g.setTransform(scale, 0, 0, scale, 0, 0)
}
addEventListener('resize', size)
size()
function frame(now) {
  const time = now || 0
  const cx = w / 2
  const cy = h / 2
  const radius = Math.min(w, h) * 0.2 + sound.bass * Math.min(w, h) * 0.1
  g.clearRect(0, 0, w, h)
  // A soft glow behind the ring, lit by the bass.
  const glow = g.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 2.2)
  glow.addColorStop(0, 'rgba(255, 143, 191, ' + (0.10 + sound.level * 0.35).toFixed(3) + ')')
  glow.addColorStop(1, 'rgba(4, 6, 10, 0)')
  g.fillStyle = glow
  g.fillRect(0, 0, w, h)
  // Bars around the ring, one per spectrum step.
  const bars = 48
  for (let i = 0; i < bars; i += 1) {
    const value = (sound.spectrum[Math.floor((i / bars) * (sound.spectrum.length || 32))] || 0) / 255
    const angle = (i / bars) * Math.PI * 2 + time * 0.00012
    const inner = radius + 10
    const outer = inner + 8 + value * Math.min(w, h) * 0.12
    g.beginPath()
    g.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner)
    g.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer)
    g.strokeStyle = 'rgba(255, 158, 202, ' + (0.18 + value * 0.72).toFixed(3) + ')'
    g.lineWidth = Math.max(1.5, (Math.PI * 2 * radius) / bars * 0.34)
    g.lineCap = 'round'
    g.stroke()
  }
  // The ring itself, brightening with the level and flashing on a beat.
  g.beginPath()
  g.arc(cx, cy, radius, 0, Math.PI * 2)
  g.strokeStyle = 'rgba(255, 190, 220, ' + (0.35 + sound.level * 0.55 + flash * 0.25).toFixed(3) + ')'
  g.lineWidth = 2 + sound.bass * 6
  g.stroke()
  flash *= 0.9
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const BLANK = page(
  'Blank canvas',
  `body { display: grid; place-items: center; color: #f4f6fb; font-family: 'Segoe UI', system-ui, sans-serif; }
  h1 { font-weight: 300; letter-spacing: 0.12em; text-transform: uppercase; font-size: 22px; opacity: 0.7; }`,
  '<h1>NetStar Escapes</h1>',
  `// Edit this file in NetStar Escapes: Library → Edit, then Save. The wallpaper reloads as you save.`,
)

const BUILT_IN = {
  aurora: { title: 'Aurora', html: AURORA },
  starfield: { title: 'Starfield', html: STARFIELD },
  waves: { title: 'Waves', html: WAVES },
  pulse: { title: 'Pulse', html: PULSE },
  'quiet-clock': { title: 'Quiet clock', html: CLOCK },
}

const CREATOR = {
  blank: { title: 'Blank canvas', html: BLANK },
  ...BUILT_IN,
}

module.exports = { BUILT_IN, CREATOR }
