'use strict'

// Catalog scenes for NetStar Escapes: six single-file web wallpapers, each drawn with canvas and CSS alone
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
  'body { background: #080b0f; }',
  '<canvas id="c"></canvas>',
  `// Pale feathers turn and sink through one soft shaft of daylight.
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
  bg.addColorStop(0, '#141b22')
  bg.addColorStop(0.6, '#0c1116')
  bg.addColorStop(1, '#05070a')
}
addEventListener('resize', size)
size()

const feathers = []
for (let i = 0; i < 3; i += 1) {
  feathers.push({
    x: w * (0.16 + i * 0.3) + Math.random() * w * 0.1,
    y: h * (0.08 + i * 0.32) + Math.random() * h * 0.1,
    angle: -0.5 + Math.random() * 1.1,
    turn: Math.random() * 6.283,
    scale: 0.9 + Math.random() * 0.5,
    fall: 11 + Math.random() * 9,
    sway: 12 + Math.random() * 14,
    phase: Math.random() * 6.283,
    alpha: 0.72 + Math.random() * 0.22,
  })
}

// A feather is a narrow vane of barbs either side of a curved shaft, so it does not read as a leaf.
function feather(f) {
  g.save()
  g.translate(f.x, f.y)
  g.rotate(f.angle)
  g.scale(f.scale, f.scale)
  g.globalAlpha = f.alpha
  const halo = g.createRadialGradient(0, 0, 0, 0, 0, 96)
  halo.addColorStop(0, 'rgba(255, 246, 226, 0.1)')
  halo.addColorStop(1, 'rgba(255, 246, 226, 0)')
  g.fillStyle = halo
  g.beginPath()
  g.arc(0, 0, 96, 0, Math.PI * 2)
  g.fill()
  const vane = g.createLinearGradient(-34, 0, 34, 0)
  vane.addColorStop(0, 'rgba(246, 240, 226, 0.26)')
  vane.addColorStop(0.5, 'rgba(255, 251, 242, 0.62)')
  vane.addColorStop(1, 'rgba(232, 224, 208, 0.24)')
  g.fillStyle = vane
  g.beginPath()
  g.moveTo(0, -80)
  g.bezierCurveTo(30, -58, 34, -10, 14, 36)
  g.quadraticCurveTo(7, 50, 0, 60)
  g.quadraticCurveTo(-5, 50, -10, 36)
  g.bezierCurveTo(-26, -8, -24, -56, 0, -80)
  g.fill()
  g.strokeStyle = 'rgba(255, 252, 244, 0.32)'
  g.lineWidth = 1
  for (let i = -72; i < 54; i += 4) {
    const spread = 30 * Math.max(0.12, Math.sin(((i + 72) / 126) * Math.PI))
    g.beginPath()
    g.moveTo(0, i)
    g.quadraticCurveTo(spread * 0.6, i + 5, spread, i + 11)
    g.moveTo(0, i)
    g.quadraticCurveTo(-spread * 0.6, i + 5, -spread, i + 11)
    g.stroke()
  }
  g.strokeStyle = 'rgba(255, 253, 246, 0.55)'
  g.lineWidth = 1.6
  g.beginPath()
  g.moveTo(0, -76)
  g.quadraticCurveTo(2, -10, 0, 56)
  g.stroke()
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
  // One shaft of light, falling from the top left.
  const beam = g.createLinearGradient(w * 0.1, 0, w * 0.6, h)
  beam.addColorStop(0, 'rgba(255, 238, 208, 0.1)')
  beam.addColorStop(0.55, 'rgba(255, 238, 208, 0.04)')
  beam.addColorStop(1, 'rgba(255, 238, 208, 0)')
  g.save()
  g.filter = 'blur(30px)'
  g.fillStyle = beam
  g.beginPath()
  g.moveTo(w * 0.02, 0)
  g.lineTo(w * 0.36, 0)
  g.lineTo(w * 0.74, h)
  g.lineTo(w * 0.28, h)
  g.closePath()
  g.fill()
  g.restore()
  const source = g.createRadialGradient(w * 0.16, 0, 0, w * 0.16, 0, h * 0.7)
  source.addColorStop(0, 'rgba(255, 240, 214, 0.16)')
  source.addColorStop(1, 'rgba(255, 240, 214, 0)')
  g.fillStyle = source
  g.fillRect(0, 0, w, h)
  for (const f of feathers) {
    f.y += (f.fall * dt) / 1000
    f.x += Math.sin(t * 0.0004 + f.phase) * f.sway * (dt / 1000)
    f.turn += (dt / 1000) * 0.5
    f.angle = -0.5 + Math.sin(f.turn) * 0.75
    if (f.y > h + 110) {
      f.y = -110
      f.x = w * (0.1 + Math.random() * 0.8)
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
  'body { background: #e7efe0; }',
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
  bg.addColorStop(0, '#eef4e6')
  bg.addColorStop(0.7, '#cfdcbf')
  bg.addColorStop(1, '#a8bb95')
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
  // Out-of-focus leaves behind the flower, so the frame is not an empty wash.
  for (let i = 0; i < 12; i += 1) {
    const bx = ((i * 0.618) % 1) * w
    const by = ((i * 0.37) % 1) * h
    const br = (0.04 + ((i * 0.13) % 0.05)) * h
    const blob = g.createRadialGradient(bx, by, 0, bx, by, br)
    blob.addColorStop(0, 'rgba(120, 150, 100, 0.18)')
    blob.addColorStop(1, 'rgba(120, 150, 100, 0)')
    g.fillStyle = blob
    g.beginPath()
    g.arc(bx, by, br, 0, Math.PI * 2)
    g.fill()
  }
  const scale = Math.max(1.1, Math.min(2.2, h / 620))
  const flowerX = w * 0.62
  const flowerY = h * 0.34
  flower(w * 0.16, h * 0.54, scale * 0.7)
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
  `// Ink blooms in pale water: dark lobes that spread, curl and fade without a trace.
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
  bg.addColorStop(0, '#f4f8fa')
  bg.addColorStop(0.55, '#e6eef1')
  bg.addColorStop(1, '#ccd9df')
}
addEventListener('resize', size)
size()

const clouds = []

// One cloud is a handful of lobes that spread from a point and turn as they grow.
function makeCloud(age) {
  const lobes = []
  const count = 9 + Math.floor(Math.random() * 4)
  for (let i = 0; i < count; i += 1) {
    lobes.push({
      angle: (i / count) * Math.PI * 2 + Math.random() * 0.7,
      reach: 0.22 + Math.random() * 0.5,
      size: 0.28 + Math.random() * 0.34,
      spin: (Math.random() - 0.5) * 0.5,
      lift: (Math.random() - 0.5) * 0.5,
    })
  }
  return {
    x: w * (0.26 + Math.random() * 0.48),
    y: h * (0.36 + Math.random() * 0.28),
    radius: 14 + Math.random() * 10,
    grow: 15 + Math.random() * 11,
    span: 12 + Math.random() * 4,
    rise: -3 - Math.random() * 4,
    drift: (Math.random() - 0.5) * 9,
    lobes: lobes,
    age: age || 0,
  }
}

for (const age of [0, 4.5, 9]) clouds.push(makeCloud(age))

let last = 0
function frame(now) {
  const t = Number(now) || 0
  const dt = last ? Math.min(64, t - last) : 16
  last = t
  const step = dt / 1000
  g.globalCompositeOperation = 'source-over'
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  g.globalCompositeOperation = 'multiply'
  for (let i = clouds.length - 1; i >= 0; i -= 1) {
    const cloud = clouds[i]
    cloud.age += step
    if (cloud.age > cloud.span) {
      clouds.splice(i, 1)
      continue
    }
    const fadeIn = Math.min(1, cloud.age / 1.6)
    const fadeOut = Math.min(1, (cloud.span - cloud.age) / 3.2)
    const alpha = 0.62 * fadeIn * fadeOut
    const radius = cloud.radius + cloud.grow * cloud.age
    const cx = cloud.x + cloud.drift * cloud.age
    const cy = cloud.y + cloud.rise * cloud.age
    for (const lobe of cloud.lobes) {
      const angle = lobe.angle + lobe.spin * cloud.age
      const lx = cx + Math.cos(angle) * lobe.reach * radius
      const ly = cy + Math.sin(angle) * lobe.reach * radius * 0.86 + lobe.lift * radius * 0.2
      const lr = Math.max(6, lobe.size * radius)
      const blob = g.createRadialGradient(lx, ly, 0, lx, ly, lr)
      blob.addColorStop(0, 'rgba(5, 10, 17, ' + (alpha * 0.72) + ')')
      blob.addColorStop(0.5, 'rgba(9, 17, 27, ' + (alpha * 0.28) + ')')
      blob.addColorStop(1, 'rgba(14, 24, 35, 0)')
      g.fillStyle = blob
      g.beginPath()
      g.arc(lx, ly, lr, 0, Math.PI * 2)
      g.fill()
    }
    const core = g.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.7)
    core.addColorStop(0, 'rgba(3, 7, 12, ' + (alpha * 0.95) + ')')
    core.addColorStop(1, 'rgba(8, 15, 24, 0)')
    g.fillStyle = core
    g.beginPath()
    g.arc(cx, cy, radius * 0.7, 0, Math.PI * 2)
    g.fill()
    // Tendrils: thin curls that leave the cloud, the way ink trails in water.
    g.save()
    g.filter = 'blur(5px)'
    g.strokeStyle = 'rgba(5, 11, 19, ' + (alpha * 0.5) + ')'
    for (let k = 0; k < 4; k += 1) {
      const angle = cloud.lobes[k].angle + cloud.age * 0.3
      const inner = radius * 0.3
      const outer = radius * (0.9 + 0.35 * Math.sin(k * 2.1))
      g.lineWidth = 3 + (k % 3) * 2
      g.beginPath()
      g.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner)
      g.quadraticCurveTo(
        cx + Math.cos(angle + 0.5) * outer * 0.7,
        cy + Math.sin(angle + 0.5) * outer * 0.7,
        cx + Math.cos(angle + 0.2) * outer,
        cy + Math.sin(angle + 0.2) * outer,
      )
      g.stroke()
    }
    g.restore()
  }
  g.globalCompositeOperation = 'source-over'
  if (clouds.length < 3) clouds.push(makeCloud(0))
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
  'body { background: #0c0b0a; }',
  '<canvas id="c"></canvas>',
  `// Rings of smoke rise from a small warm light, widening until they thin out.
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
  bg.addColorStop(0, '#0b0a09')
  bg.addColorStop(0.55, '#151210')
  bg.addColorStop(1, '#070606')
}
addEventListener('resize', size)
size()

const rings = []

function makeRing(age) {
  return {
    x: w * (0.44 + Math.random() * 0.12),
    y: h * 0.92,
    radius: 16 + Math.random() * 10,
    grow: 26 + Math.random() * 16,
    rise: 34 + Math.random() * 24,
    alpha: 0.12 + Math.random() * 0.1,
    wobble: Math.random() * 6.283,
    span: 9 + Math.random() * 3,
    age: age || 0,
  }
}

for (const age of [0, 2, 4, 6, 8]) rings.push(makeRing(age))

let last = 0
function frame(now) {
  const t = Number(now) || 0
  const dt = last ? Math.min(64, t - last) : 16
  last = t
  const step = dt / 1000
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  // The small warm light the smoke comes from.
  const lamp = g.createRadialGradient(w * 0.5, h * 0.96, 0, w * 0.5, h * 0.96, h * 0.62)
  lamp.addColorStop(0, 'rgba(255, 186, 112, 0.2)')
  lamp.addColorStop(0.35, 'rgba(255, 168, 96, 0.07)')
  lamp.addColorStop(1, 'rgba(255, 160, 90, 0)')
  g.fillStyle = lamp
  g.fillRect(0, 0, w, h)
  const core = g.createRadialGradient(w * 0.5, h * 0.95, 0, w * 0.5, h * 0.95, 34)
  core.addColorStop(0, 'rgba(255, 226, 178, 0.85)')
  core.addColorStop(1, 'rgba(255, 190, 120, 0)')
  g.fillStyle = core
  g.beginPath()
  g.arc(w * 0.5, h * 0.95, 34, 0, Math.PI * 2)
  g.fill()
  for (let i = rings.length - 1; i >= 0; i -= 1) {
    const ring = rings[i]
    ring.age += step
    if (ring.age > ring.span) {
      rings.splice(i, 1)
      continue
    }
    const fadeIn = Math.min(1, ring.age / 0.8)
    const fadeOut = Math.min(1, (ring.span - ring.age) / 3)
    const alpha = ring.alpha * fadeIn * fadeOut
    const radius = ring.radius + ring.grow * ring.age
    const x = ring.x + Math.sin(t * 0.0005 + ring.wobble) * 10
    const y = ring.y - ring.rise * ring.age
    const halo = g.createRadialGradient(0, 0, 0, 0, 0, radius)
    halo.addColorStop(0, 'rgba(228, 220, 208, 0)')
    halo.addColorStop(0.55, 'rgba(228, 220, 208, ' + (alpha * 0.04) + ')')
    halo.addColorStop(0.8, 'rgba(236, 228, 216, ' + (alpha * 0.18) + ')')
    halo.addColorStop(0.92, 'rgba(240, 232, 220, ' + (alpha * 0.5) + ')')
    halo.addColorStop(1, 'rgba(240, 232, 220, 0)')
    g.save()
    g.translate(x, y)
    g.scale(1, 0.66)
    g.fillStyle = halo
    // A ring of smoke is never a clean circle: the edge breathes in and out.
    g.beginPath()
    for (let step = 0; step <= 44; step += 1) {
      const angle = (step / 44) * Math.PI * 2
      const wobble = 1 + Math.sin(angle * 3 + ring.wobble + t * 0.0004) * 0.035 + Math.sin(angle * 5 - t * 0.0003) * 0.02
      const px = Math.cos(angle) * radius * wobble
      const py = Math.sin(angle) * radius * wobble
      if (step === 0) g.moveTo(px, py)
      else g.lineTo(px, py)
    }
    g.closePath()
    g.fill()
    g.restore()
  }
  if (rings.length < 5) rings.push(makeRing(0))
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
