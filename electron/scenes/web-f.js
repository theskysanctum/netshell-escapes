'use strict'

// Seven catalog scenes, each one HTML file drawn with canvas and CSS alone: warm lanterns over
// water, frost that grows and fades, a cave pool under a shaft of light, a slow fan of laser
// lines, a wet street in the rain, a clock whose hands are orbits, and a meteor shower.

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

const LANTERNS = page(
  'Floating lanterns',
  'body { background: #04070f; }',
  '<canvas id="c"></canvas>',
  `// Paper lanterns drift up over black water; each one leaves a soft streak on the surface.
const c = document.getElementById('c')
const g = c.getContext('2d')
let W = 0, H = 0

function size() {
  const scale = Math.min(2, devicePixelRatio || 1)
  W = innerWidth
  H = innerHeight
  c.width = Math.floor(W * scale)
  c.height = Math.floor(H * scale)
  g.setTransform(scale, 0, 0, scale, 0, 0)
}
addEventListener('resize', size)
size()

const stars = []
for (let i = 0; i < 130; i += 1) {
  stars.push({
    x: Math.random(),
    y: Math.random() * 0.62,
    r: 0.25 + Math.random() * 1.1,
    a: 0.15 + Math.random() * 0.45,
    p: Math.random() * Math.PI * 2,
  })
}

const lanterns = []
function newLantern(first) {
  return {
    x: 0.06 + Math.random() * 0.88,
    y: first ? Math.random() : 1.06 + Math.random() * 0.1,
    s: 5 + Math.random() * 11,
    v: 0.014 + Math.random() * 0.022,
    p: Math.random() * Math.PI * 2,
    warm: 0.65 + Math.random() * 0.35,
  }
}
for (let i = 0; i < 18; i += 1) lanterns.push(newLantern(true))

let last = 0
function frame(now) {
  const dt = last ? Math.min(0.06, (now - last) / 1000) : 0.016
  last = now

  const sky = g.createLinearGradient(0, 0, 0, H)
  sky.addColorStop(0, '#03060d')
  sky.addColorStop(0.55, '#081120')
  sky.addColorStop(1, '#02040a')
  g.fillStyle = sky
  g.fillRect(0, 0, W, H)

  for (const s of stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(now * 0.0007 + s.p)
    g.fillStyle = 'rgba(206, 224, 255, ' + (s.a * twinkle).toFixed(3) + ')'
    g.beginPath()
    g.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2)
    g.fill()
  }

  const horizon = H * 0.8
  const sea = g.createLinearGradient(0, horizon, 0, H)
  sea.addColorStop(0, 'rgba(10, 22, 38, 0.9)')
  sea.addColorStop(1, 'rgba(2, 5, 11, 1)')
  g.fillStyle = sea
  g.fillRect(0, horizon, W, H - horizon)

  for (const l of lanterns) {
    l.y -= l.v * dt
    if (l.y < -0.12) Object.assign(l, newLantern(false))
    const x = (l.x + Math.sin(now * 0.00025 + l.p) * 0.012) * W
    const y = l.y * H
    const r = l.s

    const glow = g.createRadialGradient(x, y, 0, x, y, r * 5)
    glow.addColorStop(0, 'rgba(255, 186, 96, ' + (0.3 * l.warm).toFixed(3) + ')')
    glow.addColorStop(0.45, 'rgba(255, 150, 60, ' + (0.1 * l.warm).toFixed(3) + ')')
    glow.addColorStop(1, 'rgba(255, 140, 50, 0)')
    g.fillStyle = glow
    g.beginPath()
    g.arc(x, y, r * 5, 0, Math.PI * 2)
    g.fill()

    g.fillStyle = 'rgba(255, 208, 140, ' + (0.9 * l.warm).toFixed(3) + ')'
    g.beginPath()
    g.ellipse(x, y, r * 0.62, r * 0.82, 0, 0, Math.PI * 2)
    g.fill()

    g.fillStyle = 'rgba(255, 246, 214, ' + (0.55 * l.warm).toFixed(3) + ')'
    g.beginPath()
    g.ellipse(x, y + r * 0.12, r * 0.28, r * 0.34, 0, 0, Math.PI * 2)
    g.fill()

    if (y < horizon) {
      const streak = g.createLinearGradient(0, horizon, 0, H)
      streak.addColorStop(0, 'rgba(255, 170, 90, ' + (0.16 * l.warm).toFixed(3) + ')')
      streak.addColorStop(1, 'rgba(255, 140, 60, 0)')
      g.fillStyle = streak
      g.beginPath()
      g.ellipse(x, horizon + (H - horizon) * 0.4, r * 0.5, (H - horizon) * 0.5, 0, 0, Math.PI * 2)
      g.fill()
    }
  }

  g.strokeStyle = 'rgba(120, 160, 210, 0.12)'
  g.lineWidth = 1
  g.beginPath()
  g.moveTo(0, horizon)
  g.lineTo(W, horizon)
  g.stroke()

  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
`,
)

const ICE_CRYSTALS = page(
  'Ice crystals',
  'body { background: #050a12; }',
  '<canvas id="c"></canvas>',
  `// Frost grows a few branches at a time, holds, then fades and starts again somewhere else.
const c = document.getElementById('c')
const g = c.getContext('2d')
let W = 0, H = 0

function size() {
  const scale = Math.min(2, devicePixelRatio || 1)
  W = innerWidth
  H = innerHeight
  c.width = Math.floor(W * scale)
  c.height = Math.floor(H * scale)
  g.setTransform(scale, 0, 0, scale, 0, 0)
}
addEventListener('resize', size)
size()

function branch(x, y, angle, len, width, depth, grow, alpha) {
  if (depth <= 0 || len < 3) return
  const reach = len * Math.min(1, grow * (1.6 - depth * 0.2))
  const ex = x + Math.cos(angle) * reach
  const ey = y + Math.sin(angle) * reach
  g.strokeStyle = 'rgba(196, 228, 255, ' + alpha.toFixed(3) + ')'
  g.lineWidth = width
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(ex, ey)
  g.stroke()
  if (reach < len * 0.35) return
  const spread = 0.42 + Math.random() * 0.16
  branch(ex, ey, angle - spread, len * 0.62, width * 0.7, depth - 1, grow, alpha * 0.9)
  branch(ex, ey, angle + spread, len * 0.62, width * 0.7, depth - 1, grow, alpha * 0.9)
  if (depth > 2) branch(ex, ey, angle + (Math.random() - 0.5) * 0.3, len * 0.45, width * 0.55, depth - 2, grow, alpha * 0.7)
}

const crystals = []
function seed(first) {
  return {
    x: 0.08 + Math.random() * 0.84,
    y: 0.1 + Math.random() * 0.8,
    angle: Math.random() * Math.PI * 2,
    len: 26 + Math.random() * 62,
    life: first ? Math.random() * 8 : 0,
    span: 14 + Math.random() * 10,
  }
}
for (let i = 0; i < 7; i += 1) crystals.push(seed(true))

let last = 0
function frame(now) {
  const dt = last ? Math.min(0.06, (now - last) / 1000) : 0.016
  last = now

  const cold = g.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.8)
  cold.addColorStop(0, '#0b1626')
  cold.addColorStop(0.55, '#060d18')
  cold.addColorStop(1, '#03060c')
  g.fillStyle = cold
  g.fillRect(0, 0, W, H)

  for (const k of crystals) {
    k.life += dt
    if (k.life > k.span) Object.assign(k, seed(false), { life: 0 })
    const phase = k.life / k.span
    const grow = Math.min(1, phase / 0.45)
    const fade = phase > 0.72 ? 1 - (phase - 0.72) / 0.28 : 1
    if (fade <= 0.02) continue
    branch(k.x * W, k.y * H, k.angle, k.len, 1.6, 4, grow, 0.34 * fade)
  }

  // A faint drift of frozen dust settles over the whole surface.
  for (let i = 0; i < 26; i += 1) {
    const x = ((i * 97) % 100) / 100
    const y = ((i * 53 + now * 0.002) % 100) / 100
    g.fillStyle = 'rgba(210, 235, 255, 0.12)'
    g.beginPath()
    g.arc(x * W, y * H, 0.9, 0, Math.PI * 2)
    g.fill()
  }

  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
`,
)

const CAVE_WATER = page(
  'Cave water',
  'body { background: #03060a; }',
  '<canvas id="c"></canvas>',
  `// Dark rock frames a still pool; a thin shaft of light falls into it and breathes slowly.
const c = document.getElementById('c')
const g = c.getContext('2d')
let W = 0, H = 0

function size() {
  const scale = Math.min(2, devicePixelRatio || 1)
  W = innerWidth
  H = innerHeight
  c.width = Math.floor(W * scale)
  c.height = Math.floor(H * scale)
  g.setTransform(scale, 0, 0, scale, 0, 0)
}
addEventListener('resize', size)
size()

// Jagged edges kept as fractions of the screen, so the cave keeps its shape at any size.
const leftRock = [0, 0.42, 0.3, 0.5, 0.16, 0.6, 0.34, 0.7, 0.2, 0.8, 0.36, 1]
const rightRock = [1, 0.38, 0.72, 0.46, 0.86, 0.56, 0.7, 0.66, 0.84, 0.78, 0.68, 1]
const ceiling = [0, 0, 0.2, 0.12, 0.4, 0.04, 0.6, 0.14, 0.8, 0.06, 1, 0]

const motes = []
for (let i = 0; i < 40; i += 1) {
  motes.push({ x: Math.random(), y: Math.random(), s: 0.4 + Math.random() * 1.2, v: 0.004 + Math.random() * 0.012, p: Math.random() * Math.PI * 2 })
}

let last = 0
function frame(now) {
  const dt = last ? Math.min(0.06, (now - last) / 1000) : 0.016
  last = now
  const pool = H * 0.64

  g.fillStyle = '#02040a'
  g.fillRect(0, 0, W, H)

  const breath = 0.55 + 0.45 * Math.sin(now * 0.00028)

  // The shaft of light comes down from a gap in the ceiling.
  const shaft = g.createLinearGradient(W * 0.44, 0, W * 0.56, pool)
  shaft.addColorStop(0, 'rgba(150, 200, 240, ' + (0.16 * breath).toFixed(3) + ')')
  shaft.addColorStop(1, 'rgba(150, 200, 240, 0)')
  g.fillStyle = shaft
  g.beginPath()
  g.moveTo(W * 0.44, 0)
  g.lineTo(W * 0.56, 0)
  g.lineTo(W * 0.66, pool)
  g.lineTo(W * 0.34, pool)
  g.closePath()
  g.fill()

  const poolGrad = g.createLinearGradient(0, pool, 0, H)
  poolGrad.addColorStop(0, 'rgba(16, 34, 52, 0.95)')
  poolGrad.addColorStop(1, 'rgba(3, 7, 12, 1)')
  g.fillStyle = poolGrad
  g.fillRect(0, pool, W, H - pool)

  // The light lands on the water as a soft ellipse with slow ripples in it.
  const glow = g.createRadialGradient(W * 0.5, pool + 12, 0, W * 0.5, pool + 12, W * 0.22)
  glow.addColorStop(0, 'rgba(170, 215, 245, ' + (0.22 * breath).toFixed(3) + ')')
  glow.addColorStop(1, 'rgba(170, 215, 245, 0)')
  g.fillStyle = glow
  g.beginPath()
  g.ellipse(W * 0.5, pool + 12, W * 0.24, H * 0.075, 0, 0, Math.PI * 2)
  g.fill()

  g.strokeStyle = 'rgba(150, 195, 225, 0.1)'
  g.lineWidth = 1
  for (let i = 0; i < 5; i += 1) {
    const y = pool + 6 + i * H * 0.045
    const spread = W * (0.1 + i * 0.03)
    g.beginPath()
    g.ellipse(W * 0.5, y, spread, 3 + i * 1.6, 0, 0, Math.PI * 2)
    g.stroke()
  }

  for (const m of motes) {
    m.y -= m.v * dt
    if (m.y < 0.05) m.y = 0.9
    const x = W * (0.4 + m.x * 0.2) + Math.sin(now * 0.0004 + m.p) * 6
    g.fillStyle = 'rgba(200, 230, 255, ' + (0.28 + 0.2 * Math.sin(now * 0.001 + m.p)).toFixed(3) + ')'
    g.beginPath()
    g.arc(x, m.y * H, m.s, 0, Math.PI * 2)
    g.fill()
  }

  const rock = g.createLinearGradient(0, 0, 0, H)
  rock.addColorStop(0, '#05070c')
  rock.addColorStop(1, '#020306')

  g.fillStyle = rock
  g.beginPath()
  g.moveTo(0, 0)
  for (let i = 0; i < leftRock.length; i += 2) g.lineTo(leftRock[i] * W, leftRock[i + 1] * H)
  g.lineTo(0, H)
  g.closePath()
  g.fill()

  g.beginPath()
  g.moveTo(W, 0)
  for (let i = 0; i < rightRock.length; i += 2) g.lineTo(rightRock[i] * W, rightRock[i + 1] * H)
  g.lineTo(W, H)
  g.closePath()
  g.fill()

  g.beginPath()
  g.moveTo(0, 0)
  for (let i = 0; i < ceiling.length; i += 2) g.lineTo(ceiling[i] * W, ceiling[i + 1] * H)
  g.lineTo(W, 0)
  g.closePath()
  g.fill()

  // A thin rim of reflected light on the rock nearest the shaft.
  g.strokeStyle = 'rgba(140, 190, 225, ' + (0.12 * breath).toFixed(3) + ')'
  g.lineWidth = 1.5
  g.beginPath()
  g.moveTo(W * 0.3, H * 0.5)
  g.lineTo(W * 0.34, pool)
  g.stroke()

  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
`,
)

const LASER_FAN = page(
  'Laser fan',
  'body { background: #030306; }',
  '<canvas id="c"></canvas>',
  `// Thin beams swing from a point low on the screen; a soft fade leaves their trails behind.
const c = document.getElementById('c')
const g = c.getContext('2d')
let W = 0, H = 0

function size() {
  const scale = Math.min(2, devicePixelRatio || 1)
  W = innerWidth
  H = innerHeight
  c.width = Math.floor(W * scale)
  c.height = Math.floor(H * scale)
  g.setTransform(scale, 0, 0, scale, 0, 0)
}
addEventListener('resize', size)
size()

const beams = []
const palette = [
  [56, 220, 255],
  [168, 130, 255],
  [96, 255, 190],
]
for (let i = 0; i < 9; i += 1) {
  beams.push({
    base: -0.95 + (i / 8) * 1.2,
    swing: 0.28 + Math.random() * 0.22,
    speed: 0.00016 + Math.random() * 0.0002,
    phase: Math.random() * Math.PI * 2,
    colour: palette[i % palette.length],
    alpha: 0.3 + Math.random() * 0.35,
  })
}

let last = 0
function frame(now) {
  const dt = last ? Math.min(0.06, (now - last) / 1000) : 0.016
  last = now

  g.fillStyle = 'rgba(3, 3, 6, 0.22)'
  g.fillRect(0, 0, W, H)

  const ox = W * 0.5
  const oy = H * 1.02
  const length = Math.max(W, H) * 1.4

  for (const b of beams) {
    const angle = -Math.PI / 2 + b.base + Math.sin(now * b.speed + b.phase) * b.swing
    const ex = ox + Math.cos(angle) * length
    const ey = oy + Math.sin(angle) * length
    const [r, gr, bl] = b.colour
    g.lineCap = 'round'
    g.strokeStyle = 'rgba(' + r + ', ' + gr + ', ' + bl + ', ' + (b.alpha * 0.18).toFixed(3) + ')'
    g.lineWidth = 7
    g.beginPath()
    g.moveTo(ox, oy)
    g.lineTo(ex, ey)
    g.stroke()
    g.strokeStyle = 'rgba(' + r + ', ' + gr + ', ' + bl + ', ' + b.alpha.toFixed(3) + ')'
    g.lineWidth = 1.4
    g.beginPath()
    g.moveTo(ox, oy)
    g.lineTo(ex, ey)
    g.stroke()
  }

  const core = g.createRadialGradient(ox, oy, 0, ox, oy, Math.min(W, H) * 0.18)
  core.addColorStop(0, 'rgba(210, 245, 255, 0.22)')
  core.addColorStop(1, 'rgba(160, 220, 255, 0)')
  g.fillStyle = core
  g.beginPath()
  g.arc(ox, oy, Math.min(W, H) * 0.18, 0, Math.PI * 2)
  g.fill()

  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
`,
)

const RAIN_STREET = page(
  'Rain on the street',
  'body { background: #04050a; }',
  '<canvas id="c"></canvas>',
  `// A dark street: a few coloured signs, their wet reflections, and rain falling in front of it all.
const c = document.getElementById('c')
const g = c.getContext('2d')
let W = 0, H = 0

function size() {
  const scale = Math.min(2, devicePixelRatio || 1)
  W = innerWidth
  H = innerHeight
  c.width = Math.floor(W * scale)
  c.height = Math.floor(H * scale)
  g.setTransform(scale, 0, 0, scale, 0, 0)
}
addEventListener('resize', size)
size()

const signs = [
  { x: 0.13, y: 0.24, w: 0.05, h: 0.16, colour: [255, 88, 132] },
  { x: 0.24, y: 0.34, w: 0.035, h: 0.1, colour: [90, 214, 255] },
  { x: 0.72, y: 0.2, w: 0.045, h: 0.14, colour: [255, 190, 90] },
  { x: 0.84, y: 0.32, w: 0.03, h: 0.12, colour: [150, 130, 255] },
]

const rain = []
for (let i = 0; i < 120; i += 1) {
  rain.push({ x: Math.random(), y: Math.random(), len: 0.02 + Math.random() * 0.05, v: 0.34 + Math.random() * 0.4, a: 0.1 + Math.random() * 0.22 })
}

const ripples = []
for (let i = 0; i < 6; i += 1) {
  ripples.push({ x: Math.random(), y: 0.72 + Math.random() * 0.24, r: Math.random(), speed: 0.14 + Math.random() * 0.12 })
}

let last = 0
function frame(now) {
  const dt = last ? Math.min(0.06, (now - last) / 1000) : 0.016
  last = now
  const street = H * 0.62

  const sky = g.createLinearGradient(0, 0, 0, street)
  sky.addColorStop(0, '#05060c')
  sky.addColorStop(1, '#0a0c16')
  g.fillStyle = sky
  g.fillRect(0, 0, W, H)

  // Buildings in silhouette, with a couple of lit windows.
  g.fillStyle = '#07080f'
  g.fillRect(0, street - H * 0.34, W * 0.34, H * 0.34)
  g.fillRect(W * 0.18, street - H * 0.26, W * 0.26, H * 0.26)
  g.fillRect(W * 0.62, street - H * 0.38, W * 0.38, H * 0.38)
  g.fillRect(W * 0.5, street - H * 0.22, W * 0.24, H * 0.22)

  for (let i = 0; i < 14; i += 1) {
    const x = ((i * 37) % 94) / 100
    const y = street - H * (0.06 + ((i * 29) % 26) / 100)
    g.fillStyle = 'rgba(255, 214, 150, 0.16)'
    g.fillRect(x * W, y, W * 0.012, H * 0.014)
  }

  const road = g.createLinearGradient(0, street, 0, H)
  road.addColorStop(0, '#080a11')
  road.addColorStop(1, '#03040a')
  g.fillStyle = road
  g.fillRect(0, street, W, H - street)

  for (const s of signs) {
    const flicker = 0.86 + 0.14 * Math.sin(now * 0.0013 + s.x * 20)
    const [r, gr, bl] = s.colour
    g.fillStyle = 'rgba(' + r + ', ' + gr + ', ' + bl + ', ' + (0.5 * flicker).toFixed(3) + ')'
    g.fillRect(s.x * W, s.y * H, s.w * W, s.h * H)

    const halo = g.createRadialGradient((s.x + s.w / 2) * W, (s.y + s.h / 2) * H, 0, (s.x + s.w / 2) * W, (s.y + s.h / 2) * H, W * 0.11)
    halo.addColorStop(0, 'rgba(' + r + ', ' + gr + ', ' + bl + ', ' + (0.2 * flicker).toFixed(3) + ')')
    halo.addColorStop(1, 'rgba(' + r + ', ' + gr + ', ' + bl + ', 0)')
    g.fillStyle = halo
    g.beginPath()
    g.arc((s.x + s.w / 2) * W, (s.y + s.h / 2) * H, W * 0.11, 0, Math.PI * 2)
    g.fill()

    // The sign runs down the wet road below it, stretched and dimmer.
    const wet = g.createLinearGradient(0, street, 0, H)
    wet.addColorStop(0, 'rgba(' + r + ', ' + gr + ', ' + bl + ', ' + (0.18 * flicker).toFixed(3) + ')')
    wet.addColorStop(0.6, 'rgba(' + r + ', ' + gr + ', ' + bl + ', 0.05)')
    wet.addColorStop(1, 'rgba(' + r + ', ' + gr + ', ' + bl + ', 0)')
    g.fillStyle = wet
    const sway = Math.sin(now * 0.0007 + s.x * 9) * W * 0.004
    g.beginPath()
    g.moveTo((s.x) * W + sway, street)
    g.lineTo((s.x + s.w) * W + sway, street)
    g.lineTo((s.x + s.w) * W + sway * 3, H)
    g.lineTo((s.x) * W + sway * 3, H)
    g.closePath()
    g.fill()
  }

  for (const r of ripples) {
    r.r += dt * r.speed
    if (r.r > 1) r.r = 0
    g.strokeStyle = 'rgba(170, 200, 240, ' + (0.12 * (1 - r.r)).toFixed(3) + ')'
    g.lineWidth = 1
    g.beginPath()
    g.ellipse(r.x * W, r.y * H, r.r * W * 0.06, r.r * H * 0.02, 0, 0, Math.PI * 2)
    g.stroke()
  }

  g.strokeStyle = 'rgba(185, 210, 250, 0.2)'
  g.lineWidth = 1
  for (const d of rain) {
    d.y += d.v * dt
    if (d.y > 1.05) {
      d.y = -0.05
      d.x = Math.random()
    }
    g.strokeStyle = 'rgba(185, 210, 250, ' + d.a.toFixed(3) + ')'
    g.beginPath()
    g.moveTo(d.x * W, d.y * H)
    g.lineTo(d.x * W + W * 0.004, (d.y + d.len) * H)
    g.stroke()
  }

  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
`,
)

const ORBIT_CLOCK = page(
  'Orbit clock',
  'body { background: #050608; }',
  '<canvas id="c"></canvas>',
  `// A clock without hands: three rings, and a bright dot that travels each one at its own speed.
const c = document.getElementById('c')
const g = c.getContext('2d')
let W = 0, H = 0

function size() {
  const scale = Math.min(2, devicePixelRatio || 1)
  W = innerWidth
  H = innerHeight
  c.width = Math.floor(W * scale)
  c.height = Math.floor(H * scale)
  g.setTransform(scale, 0, 0, scale, 0, 0)
}
addEventListener('resize', size)
size()

const rings = [
  { radius: 0.3, seconds: 43200, colour: [150, 190, 255], dot: 3.2, ticks: 12 },
  { radius: 0.21, seconds: 3600, colour: [255, 220, 150], dot: 3.8, ticks: 0 },
  { radius: 0.13, seconds: 60, colour: [255, 130, 130], dot: 4.4, ticks: 0 },
]

let last = 0
function frame(now) {
  const dt = last ? Math.min(0.06, (now - last) / 1000) : 0.016
  last = now

  g.fillStyle = '#050608'
  g.fillRect(0, 0, W, H)

  const cx = W * 0.5
  const cy = H * 0.5
  const base = Math.min(W, H)
  const t = now / 1000

  for (const ring of rings) {
    const r = base * ring.radius

    g.strokeStyle = 'rgba(180, 205, 240, 0.1)'
    g.lineWidth = 1
    g.beginPath()
    g.arc(cx, cy, r, 0, Math.PI * 2)
    g.stroke()

    for (let i = 0; i < ring.ticks; i += 1) {
      const a = (i / ring.ticks) * Math.PI * 2 - Math.PI / 2
      const inner = r * 0.965
      const outer = r * 1.02
      g.strokeStyle = 'rgba(180, 205, 240, 0.22)'
      g.beginPath()
      g.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner)
      g.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer)
      g.stroke()
    }

    const turn = ((t % ring.seconds) / ring.seconds) * Math.PI * 2 - Math.PI / 2
    const [red, green, blue] = ring.colour

    // A short trail behind the dot, fading with age.
    for (let i = 0; i < 12; i += 1) {
      const a = turn - i * 0.028
      const fade = (1 - i / 12) * 0.5
      g.strokeStyle = 'rgba(' + red + ', ' + green + ', ' + blue + ', ' + fade.toFixed(3) + ')'
      g.lineWidth = ring.dot * 0.5
      g.beginPath()
      g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
      g.lineTo(cx + Math.cos(a - 0.028) * r, cy + Math.sin(a - 0.028) * r)
      g.stroke()
    }

    const dx = cx + Math.cos(turn) * r
    const dy = cy + Math.sin(turn) * r
    const glow = g.createRadialGradient(dx, dy, 0, dx, dy, ring.dot * 6)
    glow.addColorStop(0, 'rgba(' + red + ', ' + green + ', ' + blue + ', 0.4)')
    glow.addColorStop(1, 'rgba(' + red + ', ' + green + ', ' + blue + ', 0)')
    g.fillStyle = glow
    g.beginPath()
    g.arc(dx, dy, ring.dot * 6, 0, Math.PI * 2)
    g.fill()

    g.fillStyle = 'rgba(' + red + ', ' + green + ', ' + blue + ', 0.95)'
    g.beginPath()
    g.arc(dx, dy, ring.dot, 0, Math.PI * 2)
    g.fill()
  }

  g.fillStyle = 'rgba(210, 230, 255, 0.5)'
  g.beginPath()
  g.arc(cx, cy, 2.4, 0, Math.PI * 2)
  g.fill()

  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
`,
)

const METEORS = page(
  'Meteor shower',
  'body { background: #04060c; }',
  '<canvas id="c"></canvas>',
  `// A meteor shower over a still night: the stars hold their place while the streaks cross and fade.
const c = document.getElementById('c')
const g = c.getContext('2d')
let W = 0, H = 0

function size() {
  const scale = Math.min(2, devicePixelRatio || 1)
  W = innerWidth
  H = innerHeight
  c.width = Math.floor(W * scale)
  c.height = Math.floor(H * scale)
  g.setTransform(scale, 0, 0, scale, 0, 0)
}
addEventListener('resize', size)
size()

const stars = []
for (let i = 0; i < 190; i += 1) {
  stars.push({
    x: Math.random(),
    y: Math.random() * 0.9,
    r: 0.3 + Math.random() * 1.2,
    a: 0.18 + Math.random() * 0.5,
    p: Math.random() * Math.PI * 2,
    s: 0.4 + Math.random() * 1.4,
  })
}

const meteors = []
function spawn(first) {
  const fromLeft = Math.random() < 0.7
  meteors.push({
    x: (fromLeft ? -0.1 : 1.1) * W + (Math.random() - 0.5) * W * 0.3,
    y: Math.random() * H * 0.55,
    vx: (fromLeft ? 1 : -1) * W * (0.22 + Math.random() * 0.22),
    vy: H * (0.06 + Math.random() * 0.1),
    life: first ? Math.random() * 1.6 : 0,
    span: 1.4 + Math.random() * 1.1,
    tail: 0.12 + Math.random() * 0.16,
  })
}
for (let i = 0; i < 5; i += 1) spawn(true)

let last = 0
let sinceSpawn = 0
function frame(now) {
  const dt = last ? Math.min(0.06, (now - last) / 1000) : 0.016
  last = now
  sinceSpawn += dt
  if (sinceSpawn > 0.55 + Math.random() * 0.7) {
    sinceSpawn = 0
    spawn(false)
  }

  const sky = g.createLinearGradient(0, 0, 0, H)
  sky.addColorStop(0, '#04060f')
  sky.addColorStop(0.6, '#080f1c')
  sky.addColorStop(1, '#0b1420')
  g.fillStyle = sky
  g.fillRect(0, 0, W, H)

  // A low band of haze above the horizon, so the sky has a floor.
  const haze = g.createLinearGradient(0, H * 0.72, 0, H)
  haze.addColorStop(0, 'rgba(30, 48, 74, 0)')
  haze.addColorStop(1, 'rgba(30, 48, 74, 0.42)')
  g.fillStyle = haze
  g.fillRect(0, H * 0.72, W, H * 0.28)

  for (const s of stars) {
    const twinkle = 0.6 + 0.4 * Math.sin(now * 0.0008 * s.s + s.p)
    g.fillStyle = 'rgba(220, 232, 255, ' + (s.a * twinkle).toFixed(3) + ')'
    g.beginPath()
    g.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2)
    g.fill()
  }

  for (let i = meteors.length - 1; i >= 0; i -= 1) {
    const m = meteors[i]
    m.life += dt
    m.x += m.vx * dt
    m.y += m.vy * dt
    const fade = Math.min(1, m.life / 0.2) * Math.max(0, 1 - m.life / m.span)
    const tailX = m.x - m.vx * m.tail
    const tailY = m.y - m.vy * m.tail
    const line = g.createLinearGradient(m.x, m.y, tailX, tailY)
    line.addColorStop(0, 'rgba(255, 255, 255, ' + (0.95 * fade).toFixed(3) + ')')
    line.addColorStop(0.35, 'rgba(190, 218, 255, ' + (0.55 * fade).toFixed(3) + ')')
    line.addColorStop(1, 'rgba(150, 190, 255, 0)')
    g.strokeStyle = line
    g.lineWidth = 1.8
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(m.x, m.y)
    g.lineTo(tailX, tailY)
    g.stroke()

    const glow = g.createRadialGradient(m.x, m.y, 0, m.x, m.y, 16)
    glow.addColorStop(0, 'rgba(255, 255, 255, ' + (0.5 * fade).toFixed(3) + ')')
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)')
    g.fillStyle = glow
    g.beginPath()
    g.arc(m.x, m.y, 16, 0, Math.PI * 2)
    g.fill()

    if (m.life > m.span || m.x < -W * 0.2 || m.x > W * 1.2 || m.y > H * 1.1) meteors.splice(i, 1)
  }
  while (meteors.length < 4) spawn(false)

  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
`,
)

module.exports = {
  lanterns: { title: 'Floating lanterns', html: LANTERNS },
  'ice-crystals': { title: 'Ice crystals', html: ICE_CRYSTALS },
  'cave-water': { title: 'Cave water', html: CAVE_WATER },
  'laser-fan': { title: 'Laser fan', html: LASER_FAN },
  'rain-street': { title: 'Rain on the street', html: RAIN_STREET },
  'orbit-clock': { title: 'Orbit clock', html: ORBIT_CLOCK },
  meteors: { title: 'Meteor shower', html: METEORS },
}
