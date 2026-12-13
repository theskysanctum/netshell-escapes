'use strict'

// Catalog scenes for Netscapes: six single-file web wallpapers, each drawn with canvas and CSS alone
// so the file has nothing to load beside it. Quiet scenes on purpose: they are looked at, not used.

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

// --- Feather fall ---------------------------------------------------------------------------------

const FEATHER_FALL = page(
  'Feather fall',
  'body { background: #0b0e12; }',
  '<canvas id="c"></canvas>',
  `// Three light feathers turn as they sink through a soft shaft of daylight.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0, bg = null
function size() {
  const scale = devicePixelRatio || 1
  w = innerWidth
  h = innerHeight
  c.width = Math.floor(w * scale)
  c.height = Math.floor(h * scale)
  g.setTransform(scale, 0, 0, scale, 0, 0)
  bg = g.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, '#151c23')
  bg.addColorStop(1, '#07090c')
}
addEventListener('resize', size)
size()

const featherList = []
for (let i = 0; i < 3; i += 1) {
  featherList.push({
    x: Math.random() * w,
    y: Math.random() * h,
    angle: Math.random() * Math.PI,
    scale: 0.65 + Math.random() * 0.7,
    fall: 7 + Math.random() * 8,
    phase: Math.random() * 6.283,
    sway: 9 + Math.random() * 16,
    alpha: 0.55 + Math.random() * 0.35,
  })
}

function feather(f) {
  g.save()
  g.translate(f.x, f.y)
  g.rotate(f.angle)
  g.scale(f.scale, f.scale)
  g.globalAlpha = f.alpha
  const shade = g.createLinearGradient(0, -64, 0, 44)
  shade.addColorStop(0, 'rgba(255, 246, 232, 0.96)')
  shade.addColorStop(1, 'rgba(206, 198, 186, 0.42)')
  g.fillStyle = shade
  g.beginPath()
  g.moveTo(0, -64)
  g.bezierCurveTo(27, -46, 31, -4, 0, 44)
  g.bezierCurveTo(-31, -4, -27, -46, 0, -64)
  g.fill()
  g.strokeStyle = 'rgba(255, 255, 255, 0.30)'
  g.lineWidth = 1.1
  g.beginPath()
  g.moveTo(0, -62)
  g.lineTo(0, 42)
  g.stroke()
  g.strokeStyle = 'rgba(255, 255, 255, 0.16)'
  for (let i = -54; i < 36; i += 8) {
    const reach = 25 * Math.max(0.18, 1 - Math.abs(i + 10) / 58)
    g.beginPath()
    g.moveTo(0, i)
    g.lineTo(reach, i + 9)
    g.moveTo(0, i)
    g.lineTo(-reach, i + 9)
    g.stroke()
  }
  g.restore()
}

let last = 0
function frame(now) {
  const t = Number(now) || 0
  const dt = last ? Math.min(64, t - last) : 16
  last = t
  g.globalAlpha = 1
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  const shaft = g.createRadialGradient(w * 0.32, h * 0.08, 0, w * 0.32, h * 0.08, h * 1.05)
  shaft.addColorStop(0, 'rgba(255, 233, 200, 0.12)')
  shaft.addColorStop(1, 'rgba(255, 233, 200, 0)')
  g.fillStyle = shaft
  g.fillRect(0, 0, w, h)
  for (const f of featherList) {
    f.y += (f.fall * dt) / 1000
    f.x += Math.sin(t * 0.0004 + f.phase) * f.sway * (dt / 1000)
    f.angle += 0.00009 * f.fall * (dt / 16)
    if (f.y > h + 90) {
      f.y = -90
      f.x = Math.random() * w
    }
    feather(f)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
`,
)

// --- Hummingbird ----------------------------------------------------------------------------------

const HUMMINGBIRD = page(
  'Hummingbird',
  'body { background: #eef3ef; }',
  '<canvas id="c"></canvas>',
  `// A small dark bird holds its place at a pale flower, wings smeared into a soft blur.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0, bg = null
function size() {
  const scale = devicePixelRatio || 1
  w = innerWidth
  h = innerHeight
  c.width = Math.floor(w * scale)
  c.height = Math.floor(h * scale)
  g.setTransform(scale, 0, 0, scale, 0, 0)
  bg = g.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, '#f4f7ef')
  bg.addColorStop(0.7, '#e3ecd9')
  bg.addColorStop(1, '#cdd9c4')
}
addEventListener('resize', size)
size()

function flower(x, y, scale) {
  g.save()
  g.translate(x, y)
  g.scale(scale, scale)
  g.strokeStyle = '#7d9a6b'
  g.lineWidth = 3
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(-6, 70, 10, 150, -4, 260)
  g.stroke()
  g.strokeStyle = '#8aa877'
  g.lineWidth = 2
  g.beginPath()
  g.moveTo(0, 120)
  g.bezierCurveTo(-30, 140, -44, 168, -46, 196)
  g.stroke()
  for (let i = 0; i < 5; i += 1) {
    g.save()
    g.rotate((i * Math.PI * 2) / 5)
    const petal = g.createLinearGradient(0, 0, 0, -54)
    petal.addColorStop(0, '#f3e6ef')
    petal.addColorStop(1, '#ffffff')
    g.fillStyle = petal
    g.beginPath()
    g.ellipse(0, -30, 15, 30, 0, 0, Math.PI * 2)
    g.fill()
    g.restore()
  }
  g.fillStyle = '#e8cf7a'
  g.beginPath()
  g.arc(0, 0, 9, 0, Math.PI * 2)
  g.fill()
  g.restore()
}

function bird(x, y, beat) {
  g.save()
  g.translate(x, y)
  // Tail and body.
  g.fillStyle = '#26352e'
  g.beginPath()
  g.moveTo(6, 2)
  g.lineTo(46, 16)
  g.lineTo(44, 26)
  g.lineTo(6, 14)
  g.closePath()
  g.fill()
  g.beginPath()
  g.ellipse(0, 0, 26, 15, -0.12, 0, Math.PI * 2)
  g.fill()
  // Head and beak.
  g.beginPath()
  g.arc(-22, -9, 11, 0, Math.PI * 2)
  g.fill()
  g.strokeStyle = '#26352e'
  g.lineWidth = 2.4
  g.beginPath()
  g.moveTo(-31, -11)
  g.lineTo(-56, -15)
  g.stroke()
  // Wings, drawn as pale bands so the fast beat reads as a blur.
  for (let i = 0; i < 4; i += 1) {
    const spread = 0.35 + beat * 0.65 - i * 0.08
    g.fillStyle = 'rgba(58, 78, 68, ' + (0.10 + i * 0.05) + ')'
    g.save()
    g.translate(-6, -6)
    g.rotate(-0.5 - spread * 0.5)
    g.beginPath()
    g.ellipse(18, -14, 20, 7, -0.2, 0, Math.PI * 2)
    g.fill()
    g.restore()
  }
  // A glint on the eye.
  g.fillStyle = '#f6f2e6'
  g.beginPath()
  g.arc(-25, -11, 1.8, 0, Math.PI * 2)
  g.fill()
  g.restore()
}

let last = 0
function frame(now) {
  const t = Number(now) || 0
  const dt = last ? Math.min(64, t - last) : 16
  last = t
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  const light = g.createRadialGradient(w * 0.72, h * 0.18, 0, w * 0.72, h * 0.18, h * 0.9)
  light.addColorStop(0, 'rgba(255, 250, 226, 0.55)')
  light.addColorStop(1, 'rgba(255, 250, 226, 0)')
  g.fillStyle = light
  g.fillRect(0, 0, w, h)
  const scale = Math.max(0.7, Math.min(1.5, h / 900))
  const flowerX = w * 0.62
  const flowerY = h * 0.34
  flower(flowerX, flowerY, scale)
  const beat = Math.abs(Math.sin(t * 0.028))
  const bob = Math.sin(t * 0.0014) * 5
  bird(flowerX - 58 * scale + Math.sin(t * 0.0009) * 8, flowerY - 12 * scale + bob, beat)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
`,
)

// --- Ink cloud ------------------------------------------------------------------------------------

const INK_CLOUD = page(
  'Ink cloud',
  'body { background: #e9eef1; }',
  '<canvas id="c"></canvas>',
  `// Dark ink blooms in pale water, spreads, and fades without a trace.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0, bg = null
function size() {
  const scale = devicePixelRatio || 1
  w = innerWidth
  h = innerHeight
  c.width = Math.floor(w * scale)
  c.height = Math.floor(h * scale)
  g.setTransform(scale, 0, 0, scale, 0, 0)
  bg = g.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#eef3f5')
  bg.addColorStop(1, '#dbe4e8')
}
addEventListener('resize', size)
size()

const blooms = []
let nextBloom = 0

function spawn(t) {
  blooms.push({
    x: w * (0.2 + Math.random() * 0.6),
    y: h * (0.2 + Math.random() * 0.6),
    radius: 6 + Math.random() * 10,
    grow: 18 + Math.random() * 26,
    alpha: 0.5 + Math.random() * 0.25,
    drift: (Math.random() - 0.5) * 6,
    rise: -4 - Math.random() * 8,
    tilt: (Math.random() - 0.5) * 0.6,
    born: t,
  })
  nextBloom = t + 900 + Math.random() * 1400
}

let last = 0
function frame(now) {
  const t = Number(now) || 0
  const dt = last ? Math.min(64, t - last) : 16
  last = t
  if (t > nextBloom || blooms.length === 0) spawn(t)
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  g.globalCompositeOperation = 'multiply'
  for (let i = blooms.length - 1; i >= 0; i -= 1) {
    const b = blooms[i]
    b.radius += (b.grow * dt) / 1000
    b.alpha -= (0.075 * dt) / 1000
    b.x += (b.drift * dt) / 1000
    b.y += (b.rise * dt) / 1000
    if (b.alpha <= 0.01) {
      blooms.splice(i, 1)
      continue
    }
    const halo = g.createRadialGradient(0, 0, 0, 0, 0, b.radius)
    halo.addColorStop(0, 'rgba(18, 30, 44, ' + (b.alpha * 0.85) + ')')
    halo.addColorStop(0.55, 'rgba(28, 46, 66, ' + (b.alpha * 0.45) + ')')
    halo.addColorStop(1, 'rgba(40, 64, 88, 0)')
    g.save()
    g.translate(b.x, b.y)
    g.rotate(b.tilt)
    g.scale(1, 1.25)
    g.fillStyle = halo
    g.beginPath()
    g.arc(0, 0, b.radius, 0, Math.PI * 2)
    g.fill()
    g.restore()
  }
  g.globalCompositeOperation = 'source-over'
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
`,
)

// --- Paper boat -----------------------------------------------------------------------------------

const PAPER_BOAT = page(
  'Paper boat',
  'body { background: #070b10; }',
  '<canvas id="c"></canvas>',
  `// A folded paper boat rides slow water, bobbing and leaving a thin, broken reflection.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0, water = null
function size() {
  const scale = devicePixelRatio || 1
  w = innerWidth
  h = innerHeight
  c.width = Math.floor(w * scale)
  c.height = Math.floor(h * scale)
  g.setTransform(scale, 0, 0, scale, 0, 0)
  water = g.createLinearGradient(0, h * 0.42, 0, h)
  water.addColorStop(0, '#0c151d')
  water.addColorStop(1, '#05080c')
}
addEventListener('resize', size)
size()

function boat(x, y, scale, tilt, alpha) {
  g.save()
  g.translate(x, y)
  g.rotate(tilt)
  g.scale(scale, scale)
  g.globalAlpha = alpha
  g.fillStyle = '#d8d2c4'
  g.beginPath()
  g.moveTo(-82, -14)
  g.lineTo(82, -14)
  g.lineTo(44, 20)
  g.lineTo(-44, 20)
  g.closePath()
  g.fill()
  g.fillStyle = '#efe9dc'
  g.beginPath()
  g.moveTo(-6, -14)
  g.lineTo(-6, -92)
  g.lineTo(-62, -14)
  g.closePath()
  g.fill()
  g.fillStyle = '#cfc7b8'
  g.beginPath()
  g.moveTo(6, -14)
  g.lineTo(6, -96)
  g.lineTo(58, -14)
  g.closePath()
  g.fill()
  g.strokeStyle = 'rgba(60, 58, 52, 0.35)'
  g.lineWidth = 1.4
  g.beginPath()
  g.moveTo(0, -14)
  g.lineTo(0, -96)
  g.stroke()
  g.restore()
}

function ripples(t) {
  g.strokeStyle = 'rgba(150, 176, 190, 0.10)'
  g.lineWidth = 1
  for (let i = 0; i < 26; i += 1) {
    const y = h * 0.44 + (i / 26) * h * 0.56
    const drift = Math.sin(t * 0.0004 + i * 0.9) * 26
    g.beginPath()
    g.moveTo(w * 0.06 + drift, y)
    g.lineTo(w * 0.94 + drift * 0.6, y)
    g.stroke()
  }
}

let last = 0
function frame(now) {
  const t = Number(now) || 0
  const dt = last ? Math.min(64, t - last) : 16
  last = t
  const sky = g.createLinearGradient(0, 0, 0, h * 0.45)
  sky.addColorStop(0, '#0a1016')
  sky.addColorStop(1, '#101c26')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h * 0.45)
  g.fillStyle = water
  g.fillRect(0, h * 0.42, w, h * 0.58)
  ripples(t)
  const scale = Math.max(0.6, Math.min(1.6, h / 800))
  const bob = Math.sin(t * 0.0008) * 4
  const tilt = Math.sin(t * 0.0006) * 0.028
  const x = w * 0.5
  const y = h * 0.56 + bob
  boat(x, y, scale, tilt, 0.22)
  boat(x, y, scale, tilt, 1)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
`,
)

// --- Smoke rings ----------------------------------------------------------------------------------

const SMOKE_RINGS = page(
  'Smoke rings',
  'body { background: #0d0c0b; }',
  '<canvas id="c"></canvas>',
  `// Soft rings of smoke rise from the dark, widening until they are gone.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0, bg = null
function size() {
  const scale = devicePixelRatio || 1
  w = innerWidth
  h = innerHeight
  c.width = Math.floor(w * scale)
  c.height = Math.floor(h * scale)
  g.setTransform(scale, 0, 0, scale, 0, 0)
  bg = g.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, '#0f0d0b')
  bg.addColorStop(0.6, '#141210')
  bg.addColorStop(1, '#080706')
}
addEventListener('resize', size)
size()

const rings = []
let nextRing = 0

function spawn(t) {
  rings.push({
    x: w * (0.34 + Math.random() * 0.32),
    y: h * (0.82 + Math.random() * 0.1),
    radius: 18 + Math.random() * 16,
    grow: 26 + Math.random() * 18,
    alpha: 0.30 + Math.random() * 0.16,
    rise: 14 + Math.random() * 10,
    wobble: Math.random() * 6.283,
  })
  nextRing = t + 1400 + Math.random() * 1800
}

let last = 0
function frame(now) {
  const t = Number(now) || 0
  const dt = last ? Math.min(64, t - last) : 16
  last = t
  if (t > nextRing || rings.length === 0) spawn(t)
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  const lamp = g.createRadialGradient(w * 0.5, h * 0.95, 0, w * 0.5, h * 0.95, h * 0.8)
  lamp.addColorStop(0, 'rgba(255, 196, 120, 0.09)')
  lamp.addColorStop(1, 'rgba(255, 196, 120, 0)')
  g.fillStyle = lamp
  g.fillRect(0, 0, w, h)
  for (let i = rings.length - 1; i >= 0; i -= 1) {
    const r = rings[i]
    r.radius += (r.grow * dt) / 1000
    r.alpha -= (0.055 * dt) / 1000
    r.y -= (r.rise * dt) / 1000
    r.x += Math.sin(t * 0.0006 + r.wobble) * 0.25
    if (r.alpha <= 0.01) {
      rings.splice(i, 1)
      continue
    }
    const halo = g.createRadialGradient(0, 0, 0, 0, 0, r.radius)
    halo.addColorStop(0, 'rgba(226, 220, 210, 0)')
    halo.addColorStop(0.62, 'rgba(226, 220, 210, ' + (r.alpha * 0.25) + ')')
    halo.addColorStop(0.82, 'rgba(236, 230, 220, ' + r.alpha + ')')
    halo.addColorStop(1, 'rgba(236, 230, 220, 0)')
    g.save()
    g.translate(r.x, r.y)
    g.scale(1, 0.72)
    g.fillStyle = halo
    g.beginPath()
    g.arc(0, 0, r.radius, 0, Math.PI * 2)
    g.fill()
    g.restore()
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
`,
)

// --- Star map -------------------------------------------------------------------------------------

const STAR_MAP = page(
  'Star map',
  'body { background: #04060d; }',
  '<canvas id="c"></canvas>',
  `// A quiet star field with a few constellations drawn in thin lines and dot labels.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0, bg = null
function size() {
  const scale = devicePixelRatio || 1
  w = innerWidth
  h = innerHeight
  c.width = Math.floor(w * scale)
  c.height = Math.floor(h * scale)
  g.setTransform(scale, 0, 0, scale, 0, 0)
  bg = g.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.75)
  bg.addColorStop(0, '#080d18')
  bg.addColorStop(1, '#03050a')
}
addEventListener('resize', size)
size()

function rng(seed) {
  let s = seed
  return function () {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}
const random = rng(20261213)

const stars = []
for (let i = 0; i < 240; i += 1) {
  stars.push({
    x: random(),
    y: random(),
    r: 0.4 + random() * 1.2,
    phase: random() * 6.283,
    bright: 0.25 + random() * 0.65,
  })
}

const shapes = []
for (let i = 0; i < 6; i += 1) {
  const points = []
  const count = 4 + Math.floor(random() * 3)
  const cx = 0.12 + random() * 0.76
  const cy = 0.12 + random() * 0.72
  for (let p = 0; p < count; p += 1) {
    points.push({ x: cx + (random() - 0.5) * 0.16, y: cy + (random() - 0.5) * 0.14 })
  }
  shapes.push({ points: points, label: 2 + Math.floor(random() * 4) })
}

let last = 0
function frame(now) {
  const t = Number(now) || 0
  last = t
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  for (const s of stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(t * 0.0007 + s.phase)
    g.fillStyle = 'rgba(214, 226, 246, ' + (s.bright * twinkle).toFixed(3) + ')'
    g.beginPath()
    g.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2)
    g.fill()
  }
  g.strokeStyle = 'rgba(150, 186, 232, 0.20)'
  g.lineWidth = 1
  for (const shape of shapes) {
    g.beginPath()
    shape.points.forEach((p, i) => {
      if (i === 0) g.moveTo(p.x * w, p.y * h)
      else g.lineTo(p.x * w, p.y * h)
    })
    g.stroke()
    for (const p of shape.points) {
      g.fillStyle = 'rgba(226, 236, 255, 0.75)'
      g.beginPath()
      g.arc(p.x * w, p.y * h, 1.7, 0, Math.PI * 2)
      g.fill()
    }
    // The label is a short run of dots, like a printed key.
    const anchor = shape.points[0]
    for (let d = 0; d < shape.label; d += 1) {
      g.fillStyle = 'rgba(160, 196, 240, 0.42)'
      g.beginPath()
      g.arc(anchor.x * w + 8 + d * 6, anchor.y * h - 10, 1.2, 0, Math.PI * 2)
      g.fill()
    }
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
`,
)

module.exports = {
  'feather-fall': { title: 'Feather fall', html: FEATHER_FALL },
  hummingbird: { title: 'Hummingbird', html: HUMMINGBIRD },
  'ink-cloud': { title: 'Ink cloud', html: INK_CLOUD },
  'paper-boat': { title: 'Paper boat', html: PAPER_BOAT },
  'smoke-rings': { title: 'Smoke rings', html: SMOKE_RINGS },
  'star-map': { title: 'Star map', html: STAR_MAP },
}
