'use strict'

// Catalog scenes, part C: one HTML file each, drawn with canvas and CSS alone. They live here so the
// catalog file stays a list of names instead of a thousand lines of drawing code.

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

// A small seeded random, so a scene looks the same every time it is opened.
const seeded = `function makeRandom(seed) {
  let value = seed >>> 0
  return function () {
    value = (value + 0x6d2b79f5) >>> 0
    let t = value
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}`

const ORBIT_RINGS = page(
  'Orbit rings',
  'body { background: #05070c; }',
  '<canvas id="c"></canvas>',
  `// A bright centre with thin elliptical rings, each turning at its own slow speed.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0, t = 0
function size() {
  const scale = Math.min(devicePixelRatio || 1, 2)
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
}
addEventListener('resize', size)
size()

const rings = [
  { rx: 0.22, ry: 0.07, tilt: -0.32, speed: 0.00016, colour: 'rgba(125, 211, 252, 0.55)', dot: 1.0 },
  { rx: 0.32, ry: 0.10, tilt: 0.22, speed: -0.00011, colour: 'rgba(196, 181, 253, 0.42)', dot: 0.8 },
  { rx: 0.43, ry: 0.13, tilt: 0.50, speed: 0.00008, colour: 'rgba(94, 234, 212, 0.34)', dot: 0.7 },
  { rx: 0.55, ry: 0.17, tilt: -0.60, speed: -0.00006, colour: 'rgba(148, 163, 184, 0.24)', dot: 0.55 },
]

function frame(now) {
  t = now || 0
  g.fillStyle = '#05070c'
  g.fillRect(0, 0, w, h)
  const cx = w / 2
  const cy = h / 2
  const halo = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.24)
  halo.addColorStop(0, 'rgba(186, 230, 253, 0.34)')
  halo.addColorStop(0.3, 'rgba(56, 189, 248, 0.09)')
  halo.addColorStop(1, 'rgba(5, 7, 12, 0)')
  g.fillStyle = halo
  g.fillRect(0, 0, w, h)

  g.fillStyle = 'rgba(224, 242, 254, 0.95)'
  g.beginPath()
  g.arc(cx, cy, Math.min(w, h) * 0.012, 0, Math.PI * 2)
  g.fill()

  for (const ring of rings) {
    const angle = t * ring.speed + ring.tilt
    g.save()
    g.translate(cx, cy)
    g.rotate(ring.tilt * 0.4)
    g.strokeStyle = ring.colour
    g.lineWidth = Math.max(1, w * 0.0012)
    g.beginPath()
    g.ellipse(0, 0, w * ring.rx, h * ring.ry, 0, 0, Math.PI * 2)
    g.stroke()
    const dx = Math.cos(angle) * w * ring.rx
    const dy = Math.sin(angle) * h * ring.ry
    g.fillStyle = ring.colour
    g.beginPath()
    g.arc(dx, dy, Math.max(1.5, w * 0.0034 * ring.dot), 0, Math.PI * 2)
    g.fill()
    g.restore()
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const DAWN_FIELDS = page(
  'Dawn fields',
  'body { background: #0a1024; }',
  '<canvas id="c"></canvas>',
  `// A sunrise over a wide field: soft haze bands, a low sun, and one small tree line on the horizon.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0, t = 0
function size() {
  const scale = Math.min(devicePixelRatio || 1, 2)
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
}
addEventListener('resize', size)
size()

function frame(now) {
  t = now || 0
  const horizon = h * 0.74
  const sky = g.createLinearGradient(0, 0, 0, horizon)
  sky.addColorStop(0, '#080d20')
  sky.addColorStop(0.4, '#26224a')
  sky.addColorStop(0.62, '#6f4462')
  sky.addColorStop(0.8, '#d0796a')
  sky.addColorStop(1, '#f0b489')
  g.fillStyle = sky
  g.fillRect(0, 0, w, horizon)

  const sunX = w * 0.62
  const sunY = horizon - h * 0.03
  const glow = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, Math.max(w, h) * 0.34)
  glow.addColorStop(0, 'rgba(255, 232, 186, 0.72)')
  glow.addColorStop(0.22, 'rgba(255, 176, 120, 0.26)')
  glow.addColorStop(1, 'rgba(255, 140, 90, 0)')
  g.fillStyle = glow
  g.fillRect(0, 0, w, horizon)
  g.fillStyle = 'rgba(255, 240, 208, 0.85)'
  g.beginPath()
  g.arc(sunX, sunY, Math.min(w, h) * 0.05, 0, Math.PI * 2)
  g.fill()

  for (let i = 0; i < 4; i += 1) {
    const y = horizon - h * (0.03 + i * 0.04) + Math.sin(t * 0.00012 + i * 1.7) * h * 0.005
    const band = g.createLinearGradient(0, y, 0, y + h * 0.05)
    band.addColorStop(0, 'rgba(255, 216, 172, 0)')
    band.addColorStop(0.5, 'rgba(255, 216, 172, 0.11)')
    band.addColorStop(1, 'rgba(255, 216, 172, 0)')
    g.fillStyle = band
    g.fillRect(0, y, w, h * 0.05)
  }

  g.fillStyle = 'rgba(14, 11, 20, 0.96)'
  const trees = 30
  for (let i = 0; i < trees; i += 1) {
    const x = (i / trees) * w * 1.04 - w * 0.02
    const tall = h * (0.012 + (((i * 37) % 9) / 9) * 0.028)
    g.beginPath()
    g.moveTo(x - w * 0.007, horizon)
    g.lineTo(x, horizon - tall)
    g.lineTo(x + w * 0.007, horizon)
    g.closePath()
    g.fill()
  }

  const field = g.createLinearGradient(0, horizon, 0, h)
  field.addColorStop(0, '#241a24')
  field.addColorStop(0.5, '#191420')
  field.addColorStop(1, '#0b0910')
  g.fillStyle = field
  g.fillRect(0, horizon, w, h - horizon)

  for (let i = 0; i < 14; i += 1) {
    const y = horizon + ((i + 1) / 15) * (h - horizon)
    const shade = g.createLinearGradient(0, y, 0, y + h * 0.02)
    shade.addColorStop(0, 'rgba(255, 190, 150, 0.05)')
    shade.addColorStop(1, 'rgba(255, 190, 150, 0)')
    g.fillStyle = shade
    g.fillRect(0, y, w, h * 0.02)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const SNOWY_PINES = page(
  'Snowy pines',
  'body { background: #070a0f; }',
  '<canvas id="c"></canvas>',
  `// Three layers of pine silhouettes with slow snow falling between them.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0

` + seeded + `

const random = makeRandom(19)
const layers = [
  { base: 0.66, height: 0.20, spacing: 0.055, colour: 'rgba(24, 34, 44, 0.85)', count: 30 },
  { base: 0.76, height: 0.26, spacing: 0.075, colour: 'rgba(15, 22, 30, 0.92)', count: 24 },
  { base: 0.88, height: 0.34, spacing: 0.105, colour: 'rgba(8, 12, 17, 0.97)', count: 18 },
]
const flakes = []
for (let i = 0; i < 130; i += 1) {
  flakes.push({ x: random(), y: random(), r: 0.4 + random() * 1.6, fall: 0.000012 + random() * 0.000028, drift: random() * Math.PI * 2 })
}

function size() {
  const scale = Math.min(devicePixelRatio || 1, 2)
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
}
addEventListener('resize', size)
size()

function pine(x, baseY, height, colour) {
  const width = height * 0.42
  g.fillStyle = colour
  g.beginPath()
  g.moveTo(x - width * 0.5, baseY)
  g.lineTo(x, baseY - height)
  g.lineTo(x + width * 0.5, baseY)
  g.closePath()
  g.fill()
  g.beginPath()
  g.moveTo(x - width * 0.36, baseY - height * 0.45)
  g.lineTo(x, baseY - height * 1.22)
  g.lineTo(x + width * 0.36, baseY - height * 0.45)
  g.closePath()
  g.fill()
}

function frame(now) {
  const t = now || 0
  const sky = g.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#0b1420')
  sky.addColorStop(0.55, '#16202c')
  sky.addColorStop(1, '#0a1016')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)

  const moon = g.createRadialGradient(w * 0.78, h * 0.2, 0, w * 0.78, h * 0.2, h * 0.2)
  moon.addColorStop(0, 'rgba(198, 224, 240, 0.20)')
  moon.addColorStop(1, 'rgba(198, 224, 240, 0)')
  g.fillStyle = moon
  g.fillRect(0, 0, w, h)

  for (const layer of layers) {
    for (let i = 0; i < layer.count; i += 1) {
      const x = (i / layer.count) * w + ((i * 53) % 11) / 11 * w * 0.03
      const jitter = ((i * 29) % 7) / 7
      pine(x, h * layer.base, h * layer.height * (0.75 + jitter * 0.6), layer.colour)
    }
  }

  for (const flake of flakes) {
    const y = (flake.y + t * flake.fall) % 1
    const x = flake.x + Math.sin(t * 0.0004 + flake.drift) * 0.012
    g.fillStyle = 'rgba(226, 240, 250, 0.75)'
    g.beginPath()
    g.arc(((x % 1) + 1) % 1 * w, y * h, flake.r * (w / 1400), 0, Math.PI * 2)
    g.fill()
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const CANDLE_LIGHT = page(
  'Candle light',
  'body { background: #08060a; }',
  '<canvas id="c"></canvas>',
  `// One small flame with a warm pool of light around it and a slow flicker.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0

` + seeded + `

const random = makeRandom(7)
const sparks = []
for (let i = 0; i < 24; i += 1) {
  sparks.push({ angle: random() * Math.PI * 2, speed: 0.00004 + random() * 0.00008, life: random(), size: 0.5 + random() * 1.4 })
}

function size() {
  const scale = Math.min(devicePixelRatio || 1, 2)
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
}
addEventListener('resize', size)
size()

function frame(now) {
  const t = now || 0
  g.fillStyle = '#08060a'
  g.fillRect(0, 0, w, h)

  const cx = w * 0.5
  const cy = h * 0.56
  const flicker = 1 + Math.sin(t * 0.0021) * 0.03 + Math.sin(t * 0.0073) * 0.02
  const reach = Math.max(w, h) * 0.42 * flicker

  const pool = g.createRadialGradient(cx, cy, 0, cx, cy, reach)
  pool.addColorStop(0, 'rgba(255, 196, 120, 0.34)')
  pool.addColorStop(0.24, 'rgba(255, 150, 70, 0.13)')
  pool.addColorStop(0.65, 'rgba(160, 90, 40, 0.05)')
  pool.addColorStop(1, 'rgba(8, 6, 10, 0)')
  g.fillStyle = pool
  g.fillRect(0, 0, w, h)

  const waxTop = cy + h * 0.05
  const wax = g.createLinearGradient(cx - w * 0.05, 0, cx + w * 0.05, 0)
  wax.addColorStop(0, 'rgba(226, 206, 176, 0.55)')
  wax.addColorStop(0.45, 'rgba(246, 230, 200, 0.80)')
  wax.addColorStop(1, 'rgba(200, 178, 148, 0.50)')
  g.fillStyle = wax
  g.fillRect(cx - w * 0.022, waxTop, w * 0.044, h * 0.16)

  const flameBase = waxTop
  const flameHeight = h * 0.085 * flicker
  const sway = Math.sin(t * 0.0034) * w * 0.004
  const flame = g.createRadialGradient(cx, flameBase - flameHeight * 0.45, 0, cx, flameBase - flameHeight * 0.35, flameHeight * 1.1)
  flame.addColorStop(0, 'rgba(255, 252, 224, 0.98)')
  flame.addColorStop(0.35, 'rgba(255, 214, 120, 0.85)')
  flame.addColorStop(0.7, 'rgba(255, 132, 40, 0.35)')
  flame.addColorStop(1, 'rgba(255, 90, 20, 0)')
  g.fillStyle = flame
  g.beginPath()
  g.moveTo(cx - w * 0.011, flameBase)
  g.quadraticCurveTo(cx - w * 0.016 + sway, flameBase - flameHeight * 0.7, cx + sway * 1.6, flameBase - flameHeight)
  g.quadraticCurveTo(cx + w * 0.016 + sway, flameBase - flameHeight * 0.7, cx + w * 0.011, flameBase)
  g.closePath()
  g.fill()

  for (const spark of sparks) {
    spark.angle += spark.speed * 16
    spark.life += 0.0006
    if (spark.life > 1) spark.life = 0
    const distance = w * 0.05 + spark.life * w * 0.22
    const x = cx + Math.cos(spark.angle) * distance
    const y = flameBase - flameHeight * 0.3 - Math.sin(spark.life * Math.PI) * h * 0.12
    g.fillStyle = 'rgba(255, 190, 110, ' + (0.5 * (1 - spark.life)).toFixed(3) + ')'
    g.beginPath()
    g.arc(x, y, spark.size * (w / 1400), 0, Math.PI * 2)
    g.fill()
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const KOI_POND = page(
  'Koi pond',
  'body { background: #05100f; }',
  '<canvas id="c"></canvas>',
  `// Still dark water, two pale koi turning slowly beneath it, and soft rings where they rise.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0

function size() {
  const scale = Math.min(devicePixelRatio || 1, 2)
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
}
addEventListener('resize', size)
size()

const koi = [
  { radius: 0.24, speed: 0.00013, phase: 0, size: 1.0, tint: 'rgba(248, 226, 196, 0.85)' },
  { radius: 0.17, speed: -0.00019, phase: 2.4, size: 0.72, tint: 'rgba(252, 196, 150, 0.75)' },
]
const rings = []
for (let i = 0; i < 5; i += 1) rings.push({ at: i / 5, x: 0.3 + (i % 3) * 0.18, y: 0.42 + (i % 2) * 0.22 })

function fish(x, y, angle, size, tint) {
  g.save()
  g.translate(x, y)
  g.rotate(angle)
  g.fillStyle = tint
  g.beginPath()
  g.ellipse(0, 0, size * 0.062, size * 0.021, 0, 0, Math.PI * 2)
  g.fill()
  g.beginPath()
  g.moveTo(-size * 0.055, 0)
  g.lineTo(-size * 0.095, -size * 0.02)
  g.lineTo(-size * 0.095, size * 0.02)
  g.closePath()
  g.fill()
  g.fillStyle = 'rgba(255, 255, 255, 0.35)'
  g.beginPath()
  g.ellipse(size * 0.02, 0, size * 0.024, size * 0.008, 0.2, 0, Math.PI * 2)
  g.fill()
  g.restore()
}

function frame(now) {
  const t = now || 0
  const water = g.createLinearGradient(0, 0, 0, h)
  water.addColorStop(0, '#07120f')
  water.addColorStop(0.5, '#0a201b')
  water.addColorStop(1, '#04100d')
  g.fillStyle = water
  g.fillRect(0, 0, w, h)

  const light = g.createRadialGradient(w * 0.42, h * 0.3, 0, w * 0.42, h * 0.3, Math.max(w, h) * 0.55)
  light.addColorStop(0, 'rgba(120, 200, 170, 0.13)')
  light.addColorStop(1, 'rgba(120, 200, 170, 0)')
  g.fillStyle = light
  g.fillRect(0, 0, w, h)

  for (const ring of rings) {
    const grow = ((t * 0.00003 + ring.at) % 1)
    g.strokeStyle = 'rgba(180, 230, 210, ' + (0.18 * (1 - grow)).toFixed(3) + ')'
    g.lineWidth = Math.max(1, w * 0.0012)
    g.beginPath()
    g.ellipse(ring.x * w, ring.y * h, w * 0.05 * (0.3 + grow), h * 0.016 * (0.3 + grow), 0, 0, Math.PI * 2)
    g.stroke()
  }

  for (const one of koi) {
    const angle = t * one.speed + one.phase
    const x = w * 0.5 + Math.cos(angle) * w * one.radius
    const y = h * 0.55 + Math.sin(angle) * h * one.radius * 0.8
    const heading = Math.atan2(Math.cos(angle) * h * one.radius * 0.8, -Math.sin(angle) * w * one.radius)
    fish(x, y + Math.sin(t * 0.0004) * h * 0.004, heading, Math.min(w, h) * one.size, one.tint)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const CIRCUIT_WALK = page(
  'Circuit walk',
  'body { background: #04110c; }',
  '<canvas id="c"></canvas>',
  `// A dark circuit board: thin tracks with pads at the joins, and pulses of light walking them.
  // The board is laid out on a grid of squares that fits the window, so nothing sits off screen.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0, unit = 48
let tracks = []

` + seeded + `

const random = makeRandom(41)

function build() {
  const cols = Math.max(8, Math.round(w / unit))
  const rows = Math.max(6, Math.round(h / unit))
  tracks = []
  for (let i = 0; i < 64; i += 1) {
    let x = 1 + Math.round(random() * (cols - 2))
    let y = 1 + Math.round(random() * (rows - 2))
    const points = [{ x: x, y: y }]
    let across = random() < 0.5
    const runs = 2 + Math.floor(random() * 4)
    for (let run = 0; run < runs; run += 1) {
      const span = 1 + Math.floor(random() * 4)
      if (across) x += (random() < 0.5 ? -1 : 1) * span
      else y += (random() < 0.5 ? -1 : 1) * span
      x = Math.max(0, Math.min(cols, x))
      y = Math.max(0, Math.min(rows, y))
      points.push({ x: x, y: y })
      across = !across
    }
    tracks.push({ points: points, speed: 0.03 + random() * 0.06, offset: random() })
  }
}

function size() {
  const scale = Math.min(devicePixelRatio || 1, 2)
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
  unit = Math.max(28, Math.min(w, h) / 21)
  build()
}
addEventListener('resize', size)
size()

function pointAt(track, progress) {
  const last = track.points.length - 1
  const scaled = Math.max(0, Math.min(1, progress)) * last
  const index = Math.min(last - 1, Math.floor(scaled))
  const part = scaled - index
  const from = track.points[index]
  const to = track.points[index + 1]
  return { x: (from.x + (to.x - from.x) * part) * unit, y: (from.y + (to.y - from.y) * part) * unit }
}

function frame(now) {
  const seconds = (now || 0) / 1000
  g.fillStyle = '#04110c'
  g.fillRect(0, 0, w, h)
  g.lineCap = 'round'
  g.lineJoin = 'round'

  // The board: a wide soft line under a thin bright one, so the tracks read at a glance.
  const passes = [
    { width: 0.2, colour: 'rgba(20, 184, 166, 0.08)' },
    { width: 0.05, colour: 'rgba(94, 234, 212, 0.3)' },
  ]
  for (const pass of passes) {
    g.lineWidth = Math.max(1, unit * pass.width)
    g.strokeStyle = pass.colour
    g.beginPath()
    for (const track of tracks) {
      g.moveTo(track.points[0].x * unit, track.points[0].y * unit)
      for (let i = 1; i < track.points.length; i += 1) {
        g.lineTo(track.points[i].x * unit, track.points[i].y * unit)
      }
    }
    g.stroke()
  }

  g.fillStyle = 'rgba(94, 234, 212, 0.22)'
  for (const track of tracks) {
    for (const point of track.points) {
      g.beginPath()
      g.arc(point.x * unit, point.y * unit, unit * 0.07, 0, Math.PI * 2)
      g.fill()
    }
  }

  // A pulse is a bright head with a short trail behind it, so it can be seen moving.
  for (const track of tracks) {
    const head = ((seconds * track.speed + track.offset) % 1 + 1) % 1
    for (let lag = 6; lag >= 0; lag -= 1) {
      const back = head - lag * 0.011
      if (back < 0) continue
      const spot = pointAt(track, back)
      const fade = 1 - lag / 7
      g.fillStyle = 'rgba(167, 243, 208, ' + (0.45 * fade * fade).toFixed(3) + ')'
      g.beginPath()
      g.arc(spot.x, spot.y, Math.max(1, unit * 0.05 * fade), 0, Math.PI * 2)
      g.fill()
    }
    const tip = pointAt(track, head)
    const glow = g.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, unit * 0.9)
    glow.addColorStop(0, 'rgba(209, 250, 229, 0.5)')
    glow.addColorStop(0.35, 'rgba(45, 212, 191, 0.2)')
    glow.addColorStop(1, 'rgba(45, 212, 191, 0)')
    g.fillStyle = glow
    g.beginPath()
    g.arc(tip.x, tip.y, unit * 0.9, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = 'rgba(236, 254, 255, 0.92)'
    g.beginPath()
    g.arc(tip.x, tip.y, Math.max(1.5, unit * 0.07), 0, Math.PI * 2)
    g.fill()
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const BUTTERFLY_FIELD = page(
  'Butterfly field',
  'body { background: #060b0a; }',
  '<canvas id="c"></canvas>',
  `// A dark meadow with a few glowing butterflies drifting in slow loops.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0

` + seeded + `

const random = makeRandom(83)
const butterflies = []
const tints = ['rgba(186, 230, 253,', 'rgba(253, 224, 171,', 'rgba(196, 181, 253,', 'rgba(167, 243, 208,']
for (let i = 0; i < 7; i += 1) {
  butterflies.push({
    ax: 0.1 + random() * 0.8,
    ay: 0.2 + random() * 0.55,
    rx: 0.06 + random() * 0.12,
    ry: 0.04 + random() * 0.08,
    speed: 0.00010 + random() * 0.00012,
    phase: random() * Math.PI * 2,
    tint: tints[i % tints.length],
    size: 0.7 + random() * 0.7,
  })
}

function size() {
  const scale = Math.min(devicePixelRatio || 1, 2)
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
}
addEventListener('resize', size)
size()

function grass(t) {
  const base = h * 0.86
  g.fillStyle = 'rgba(9, 20, 17, 0.9)'
  g.fillRect(0, base, w, h - base)
  for (let i = 0; i < 90; i += 1) {
    const x = (i / 90) * w + ((i * 31) % 7) / 7 * w * 0.01
    const tall = h * (0.02 + ((i * 17) % 11) / 11 * 0.07)
    const sway = Math.sin(t * 0.0006 + i * 0.7) * w * 0.004
    g.strokeStyle = 'rgba(16, 38, 31, 0.85)'
    g.lineWidth = Math.max(1, w * 0.0016)
    g.beginPath()
    g.moveTo(x, base)
    g.quadraticCurveTo(x + sway * 0.5, base - tall * 0.6, x + sway, base - tall)
    g.stroke()
  }
}

function butterfly(x, y, flap, size, tint) {
  const wing = size * 0.05 * (0.35 + flap * 0.65)
  g.save()
  g.translate(x, y)
  g.fillStyle = tint + ' 0.75)'
  g.beginPath()
  g.ellipse(-wing * 0.45, 0, wing * 0.55, wing, -0.5, 0, Math.PI * 2)
  g.fill()
  g.beginPath()
  g.ellipse(wing * 0.45, 0, wing * 0.55, wing, 0.5, 0, Math.PI * 2)
  g.fill()
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, wing * 2.2)
  glow.addColorStop(0, tint + ' 0.22)')
  glow.addColorStop(1, tint + ' 0)')
  g.fillStyle = glow
  g.beginPath()
  g.arc(0, 0, wing * 2.2, 0, Math.PI * 2)
  g.fill()
  g.restore()
}

function frame(now) {
  const t = now || 0
  const sky = g.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#05090d')
  sky.addColorStop(0.55, '#0a1a1a')
  sky.addColorStop(0.85, '#11251f')
  sky.addColorStop(1, '#060b0a')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)

  grass(t)

  for (const one of butterflies) {
    const angle = t * one.speed + one.phase
    const x = (one.ax * w + Math.cos(angle) * w * one.rx) % w
    const y = one.ay * h + Math.sin(angle * 1.3) * h * one.ry
    const flap = Math.sin(t * 0.006 + one.phase) * 0.5 + 0.5
    butterfly(x, y, flap, Math.min(w, h) * one.size, one.tint)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const SAND_RIPPLES = page(
  'Sand ripples',
  'body { background: #1a1208; }',
  '<canvas id="c"></canvas>',
  `// Warm sand with fine ripple lines that drift very slowly.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0

` + seeded + `

const random = makeRandom(5)
const grains = []
for (let i = 0; i < 220; i += 1) grains.push({ x: random(), y: random(), size: random() * 1.2, alpha: 0.04 + random() * 0.10 })

function size() {
  const scale = Math.min(devicePixelRatio || 1, 2)
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
}
addEventListener('resize', size)
size()

function frame(now) {
  const t = now || 0
  const sand = g.createLinearGradient(0, 0, 0, h)
  sand.addColorStop(0, '#3a2a15')
  sand.addColorStop(0.4, '#5a3f21')
  sand.addColorStop(0.75, '#7a5528')
  sand.addColorStop(1, '#3d2a14')
  g.fillStyle = sand
  g.fillRect(0, 0, w, h)

  const drift = t * 0.000018
  const lines = 46
  for (let i = 0; i < lines; i += 1) {
    const baseY = (i / lines) * h * 1.1 - h * 0.05
    g.beginPath()
    for (let x = 0; x <= w; x += w / 60) {
      const wave = Math.sin(x / (w * 0.18) + i * 0.9 + drift * 10) * h * 0.012
      const lift = Math.sin(x / (w * 0.42) - drift * 6) * h * 0.006
      const y = baseY + wave + lift
      if (x === 0) g.moveTo(x, y)
      else g.lineTo(x, y)
    }
    g.strokeStyle = i % 2 ? 'rgba(255, 226, 170, 0.13)' : 'rgba(48, 30, 12, 0.22)'
    g.lineWidth = Math.max(1, h * 0.004)
    g.stroke()
  }

  for (const grain of grains) {
    const y = (grain.y + drift) % 1
    g.fillStyle = 'rgba(255, 232, 190, ' + grain.alpha.toFixed(3) + ')'
    g.beginPath()
    g.arc(grain.x * w, y * h, grain.size * (w / 1400), 0, Math.PI * 2)
    g.fill()
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

module.exports = {
  'orbit-rings': { title: 'Orbit rings', html: ORBIT_RINGS },
  'dawn-fields': { title: 'Dawn fields', html: DAWN_FIELDS },
  'snowy-pines': { title: 'Snowy pines', html: SNOWY_PINES },
  'candle-light': { title: 'Candle light', html: CANDLE_LIGHT },
  'koi-pond': { title: 'Koi pond', html: KOI_POND },
  'circuit-walk': { title: 'Circuit walk', html: CIRCUIT_WALK },
  'butterfly-field': { title: 'Butterfly field', html: BUTTERFLY_FIELD },
  'sand-ripples': { title: 'Sand ripples', html: SAND_RIPPLES },
}
