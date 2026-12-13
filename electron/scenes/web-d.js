'use strict'

// Catalog scenes, set D. Each one is a single HTML file drawn with canvas and CSS alone, so the
// catalog can copy it into the library and it runs with nothing beside it.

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

const MOONRISE = page(
  'Moonrise',
  'body { background: #04060e; }',
  '<canvas id="c"></canvas>',
  `// A low moon over a dark plain, with thin cloud bands drifting past it.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0
let h = 0
let moon = { x: 0, y: 0, r: 0 }
const clouds = []
const craters = [[-0.32, -0.18, 0.16], [0.18, -0.3, 0.11], [0.28, 0.22, 0.13], [-0.1, 0.36, 0.09], [0.02, 0.02, 0.2]]

function size() {
  const scale = devicePixelRatio || 1
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
  moon = { x: w * 0.62, y: h * 0.6, r: Math.min(w, h) * 0.16 }
  clouds.length = 0
  for (let i = 0; i < 7; i += 1) {
    clouds.push({
      x: Math.random() * w,
      y: h * (0.14 + i * 0.07 + Math.random() * 0.03),
      len: w * (0.24 + Math.random() * 0.3),
      thick: h * (0.008 + Math.random() * 0.018),
      speed: (10 + Math.random() * 16) * (i % 2 ? 1 : -1),
      alpha: 0.05 + Math.random() * 0.09,
    })
  }
}
addEventListener('resize', size)
size()

function frame(now) {
  const t = now * 0.001
  const sky = g.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#04060e')
  sky.addColorStop(0.6, '#0a1020')
  sky.addColorStop(1, '#161d31')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)

  const glow = g.createRadialGradient(moon.x, moon.y, moon.r * 0.5, moon.x, moon.y, moon.r * 4.2)
  glow.addColorStop(0, 'rgba(214, 226, 255, 0.2)')
  glow.addColorStop(1, 'rgba(214, 226, 255, 0)')
  g.fillStyle = glow
  g.fillRect(0, 0, w, h)

  g.beginPath()
  g.arc(moon.x, moon.y, moon.r, 0, Math.PI * 2)
  g.fillStyle = '#e9edf8'
  g.fill()

  g.save()
  g.beginPath()
  g.arc(moon.x, moon.y, moon.r, 0, Math.PI * 2)
  g.clip()
  g.fillStyle = 'rgba(172, 182, 208, 0.34)'
  for (const crater of craters) {
    g.beginPath()
    g.arc(moon.x + crater[0] * moon.r, moon.y + crater[1] * moon.r, crater[2] * moon.r, 0, Math.PI * 2)
    g.fill()
  }
  g.restore()

  for (const cloud of clouds) {
    cloud.x += cloud.speed * 0.016
    if (cloud.speed > 0 && cloud.x - cloud.len > w) cloud.x = -cloud.len
    if (cloud.speed < 0 && cloud.x + cloud.len < 0) cloud.x = w + cloud.len
    g.beginPath()
    g.ellipse(cloud.x, cloud.y + Math.sin(t * 0.2 + cloud.y) * h * 0.004, cloud.len, cloud.thick, 0, 0, Math.PI * 2)
    g.fillStyle = 'rgba(198, 210, 238, ' + cloud.alpha.toFixed(3) + ')'
    g.fill()
  }

  const ground = g.createLinearGradient(0, h * 0.7, 0, h)
  ground.addColorStop(0, 'rgba(6, 8, 14, 0)')
  ground.addColorStop(0.35, 'rgba(5, 7, 12, 0.92)')
  ground.addColorStop(1, '#03050a')
  g.fillStyle = ground
  g.fillRect(0, h * 0.7, w, h * 0.3)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const GLASS_BUBBLES = page(
  'Glass bubbles',
  'body { background: #04121a; }',
  '<canvas id="c"></canvas>',
  `// Clear bubbles rising slowly, each with a thin bright rim and one small highlight.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0
let h = 0
const bubbles = []

function spawn(start) {
  return {
    x: Math.random(),
    y: start ? Math.random() : 1.08,
    r: 0.012 + Math.random() * 0.03,
    speed: 0.006 + Math.random() * 0.016,
    sway: Math.random() * Math.PI * 2,
    alpha: 0.3 + Math.random() * 0.5,
  }
}

function size() {
  const scale = devicePixelRatio || 1
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
  bubbles.length = 0
  for (let i = 0; i < 26; i += 1) bubbles.push(spawn(true))
}
addEventListener('resize', size)
size()

function frame(now) {
  const t = now * 0.001
  const back = g.createLinearGradient(0, 0, 0, h)
  back.addColorStop(0, '#031018')
  back.addColorStop(0.55, '#062430')
  back.addColorStop(1, '#02141c')
  g.fillStyle = back
  g.fillRect(0, 0, w, h)

  const unit = Math.min(w, h)
  for (const bubble of bubbles) {
    bubble.y -= bubble.speed * 0.016
    if (bubble.y < -0.12) Object.assign(bubble, spawn(false))
    const radius = bubble.r * unit
    const x = bubble.x * w + Math.sin(t * 0.7 + bubble.sway) * w * 0.012
    const y = bubble.y * h
    const skin = g.createRadialGradient(x, y, radius * 0.1, x, y, radius)
    skin.addColorStop(0, 'rgba(150, 220, 245, 0.04)')
    skin.addColorStop(0.75, 'rgba(150, 220, 245, 0.07)')
    skin.addColorStop(1, 'rgba(190, 240, 255, 0.14)')
    g.beginPath()
    g.arc(x, y, radius, 0, Math.PI * 2)
    g.fillStyle = skin
    g.fill()
    g.lineWidth = Math.max(1, radius * 0.06)
    g.strokeStyle = 'rgba(196, 240, 255, ' + bubble.alpha.toFixed(3) + ')'
    g.stroke()
    g.beginPath()
    g.arc(x - radius * 0.34, y - radius * 0.36, radius * 0.2, 0, Math.PI * 2)
    g.fillStyle = 'rgba(235, 252, 255, ' + (bubble.alpha * 0.55).toFixed(3) + ')'
    g.fill()
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const TIDE_LINES = page(
  'Tide lines',
  'body { background: #05080a; }',
  '<canvas id="c"></canvas>',
  `// Pale lines of foam sliding back and forth over dark wet sand.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0
let h = 0

function size() {
  const scale = devicePixelRatio || 1
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
}
addEventListener('resize', size)
size()

const lines = [
  { y: 0.5, amp: 0.012, speed: 0.09, drift: 0.4, alpha: 0.2, thick: 0.005 },
  { y: 0.56, amp: 0.016, speed: 0.07, drift: -0.5, alpha: 0.15, thick: 0.004 },
  { y: 0.62, amp: 0.01, speed: 0.11, drift: 0.35, alpha: 0.22, thick: 0.006 },
  { y: 0.69, amp: 0.018, speed: 0.06, drift: -0.3, alpha: 0.13, thick: 0.005 },
  { y: 0.76, amp: 0.013, speed: 0.08, drift: 0.5, alpha: 0.18, thick: 0.004 },
  { y: 0.84, amp: 0.02, speed: 0.05, drift: -0.4, alpha: 0.1, thick: 0.006 },
  { y: 0.92, amp: 0.015, speed: 0.07, drift: 0.3, alpha: 0.14, thick: 0.005 },
]

function frame(now) {
  const t = now * 0.001
  const sand = g.createLinearGradient(0, 0, 0, h)
  sand.addColorStop(0, '#070b0e')
  sand.addColorStop(0.45, '#0b1116')
  sand.addColorStop(0.75, '#05090c')
  sand.addColorStop(1, '#020406')
  g.fillStyle = sand
  g.fillRect(0, 0, w, h)

  const sheen = g.createLinearGradient(0, h * 0.4, 0, h)
  sheen.addColorStop(0, 'rgba(120, 150, 170, 0.05)')
  sheen.addColorStop(0.5, 'rgba(120, 150, 170, 0.015)')
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0)')
  g.fillStyle = sheen
  g.fillRect(0, h * 0.4, w, h * 0.6)

  for (const line of lines) {
    const offset = Math.sin(t * line.speed * Math.PI * 2) * w * 0.06 * line.drift
    const y = h * line.y
    for (let pass = 0; pass < 2; pass += 1) {
      const wide = pass === 0
      g.beginPath()
      for (let i = 0; i <= 60; i += 1) {
        const x = (i / 60) * w + offset
        const wave =
          Math.sin(i * 0.18 + t * line.speed * 6 + line.y * 12) * h * line.amp +
          Math.sin(i * 0.52 + t * 0.4) * h * line.amp * 0.4
        if (i === 0) g.moveTo(x, y + wave)
        else g.lineTo(x, y + wave)
      }
      g.lineWidth = Math.max(1, h * line.thick * (wide ? 4 : 1))
      g.strokeStyle = wide
        ? 'rgba(196, 224, 236, ' + (line.alpha * 0.22).toFixed(3) + ')'
        : 'rgba(214, 238, 248, ' + line.alpha.toFixed(3) + ')'
      g.stroke()
    }
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const CONFETTI_SLOW = page(
  'Slow confetti',
  'body { background: #0a0a10; }',
  '<canvas id="c"></canvas>',
  `// Sparse squares of colour falling very slowly and turning as they go.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0
let h = 0
const pieces = []
const palette = ['#f472b6', '#facc15', '#38bdf8', '#a78bfa', '#34d399', '#fb923c']

function make(start) {
  return {
    x: Math.random(),
    y: start ? Math.random() : -0.05,
    size: 0.008 + Math.random() * 0.012,
    speed: 0.008 + Math.random() * 0.018,
    turn: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.6,
    sway: Math.random() * Math.PI * 2,
    colour: palette[Math.floor(Math.random() * palette.length)],
    alpha: 0.35 + Math.random() * 0.4,
  }
}

function size() {
  const scale = devicePixelRatio || 1
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
  pieces.length = 0
  for (let i = 0; i < 46; i += 1) pieces.push(make(true))
}
addEventListener('resize', size)
size()

function frame(now) {
  const t = now * 0.001
  const back = g.createLinearGradient(0, 0, 0, h)
  back.addColorStop(0, '#0b0b12')
  back.addColorStop(0.6, '#101018')
  back.addColorStop(1, '#08080d')
  g.fillStyle = back
  g.fillRect(0, 0, w, h)

  const unit = Math.min(w, h)
  for (const piece of pieces) {
    piece.y += piece.speed * 0.016
    piece.turn += piece.spin * 0.016
    if (piece.y > 1.06) Object.assign(piece, make(false))
    const x = piece.x * w + Math.sin(t * 0.4 + piece.sway) * w * 0.008
    const y = piece.y * h
    g.save()
    g.translate(x, y)
    g.rotate(piece.turn)
    g.globalAlpha = piece.alpha
    g.fillStyle = piece.colour
    g.fillRect(-piece.size * unit * 0.5, -piece.size * unit * 0.5, piece.size * unit, piece.size * unit * 1.6)
    g.restore()
  }
  g.globalAlpha = 1
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const EMBER_RISE = page(
  'Embers',
  'body { background: #0a0503; }',
  '<canvas id="c"></canvas>',
  `// Warm sparks rising and fading in dark air above a low glow.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0
let h = 0
const sparks = []

function make(start) {
  return {
    x: Math.random(),
    y: start ? Math.random() : 1.02,
    size: 0.0015 + Math.random() * 0.004,
    speed: 0.03 + Math.random() * 0.075,
    sway: Math.random() * Math.PI * 2,
    swaySpeed: 0.4 + Math.random() * 1.2,
    heat: Math.random(),
  }
}

function size() {
  const scale = devicePixelRatio || 1
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
  sparks.length = 0
  for (let i = 0; i < 70; i += 1) sparks.push(make(true))
}
addEventListener('resize', size)
size()

function frame(now) {
  const t = now * 0.001
  g.fillStyle = '#07040a'
  g.fillRect(0, 0, w, h)

  const glow = g.createRadialGradient(w * 0.5, h * 1.05, h * 0.02, w * 0.5, h * 1.05, h * 0.65)
  glow.addColorStop(0, 'rgba(255, 128, 40, 0.34)')
  glow.addColorStop(0.45, 'rgba(190, 70, 20, 0.12)')
  glow.addColorStop(1, 'rgba(80, 20, 6, 0)')
  g.fillStyle = glow
  g.fillRect(0, 0, w, h)

  const unit = Math.min(w, h)
  g.globalCompositeOperation = 'lighter'
  for (const spark of sparks) {
    spark.y -= spark.speed * 0.016
    if (spark.y < -0.05) Object.assign(spark, make(false))
    const fade = Math.min(1, spark.y * 1.6) * (0.35 + spark.heat * 0.65)
    const x = spark.x * w + Math.sin(t * spark.swaySpeed + spark.sway) * w * 0.02
    const y = spark.y * h
    const radius = spark.size * unit * (0.7 + spark.heat * 0.8)
    g.beginPath()
    g.arc(x, y, radius, 0, Math.PI * 2)
    g.fillStyle = 'rgba(255, ' + Math.floor(150 + spark.heat * 80) + ', 70, ' + fade.toFixed(3) + ')'
    g.fill()
  }
  g.globalCompositeOperation = 'source-over'
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const STRING_LIGHTS = page(
  'String lights',
  'body { background: #08070b; }',
  '<canvas id="c"></canvas>',
  `// Two sagging wires with warm bulbs that glow softly and blink in turn.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0
let h = 0

function size() {
  const scale = devicePixelRatio || 1
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
}
addEventListener('resize', size)
size()

const wires = [
  { from: [-0.04, 0.1], to: [1.04, 0.16], sag: 0.26, count: 18 },
  { from: [-0.04, 0.34], to: [1.04, 0.28], sag: 0.2, count: 15 },
]

function pointOn(wire, f) {
  const x = (wire.from[0] + (wire.to[0] - wire.from[0]) * f) * w
  const base = (wire.from[1] + (wire.to[1] - wire.from[1]) * f) * h
  const sag = Math.sin(f * Math.PI) * wire.sag * h
  return { x: x, y: base + sag }
}

function frame(now) {
  const t = now * 0.001
  const back = g.createLinearGradient(0, 0, 0, h)
  back.addColorStop(0, '#0a0810')
  back.addColorStop(0.5, '#100c14')
  back.addColorStop(1, '#060509')
  g.fillStyle = back
  g.fillRect(0, 0, w, h)

  const unit = Math.min(w, h)
  for (const wire of wires) {
    g.beginPath()
    for (let i = 0; i <= 40; i += 1) {
      const point = pointOn(wire, i / 40)
      if (i === 0) g.moveTo(point.x, point.y)
      else g.lineTo(point.x, point.y)
    }
    g.lineWidth = Math.max(1, unit * 0.0018)
    g.strokeStyle = 'rgba(120, 108, 96, 0.5)'
    g.stroke()

    for (let i = 0; i < wire.count; i += 1) {
      const f = (i + 0.5) / wire.count
      const point = pointOn(wire, f)
      const blink = 0.62 + 0.38 * Math.sin(t * 1.1 + i * 0.8 + wire.sag * 10)
      const warm = i % 3 === 0
      const colour = warm ? [255, 196, 120] : [255, 224, 170]
      g.beginPath()
      g.arc(point.x, point.y, unit * 0.022, 0, Math.PI * 2)
      const halo = g.createRadialGradient(point.x, point.y, 0, point.x, point.y, unit * 0.022)
      halo.addColorStop(0, 'rgba(' + colour[0] + ', ' + colour[1] + ', ' + colour[2] + ', ' + (0.3 * blink).toFixed(3) + ')')
      halo.addColorStop(1, 'rgba(' + colour[0] + ', ' + colour[1] + ', ' + colour[2] + ', 0)')
      g.fillStyle = halo
      g.fill()
      g.beginPath()
      g.arc(point.x, point.y, unit * 0.0065, 0, Math.PI * 2)
      g.fillStyle = 'rgba(' + colour[0] + ', ' + colour[1] + ', ' + colour[2] + ', ' + (0.55 + blink * 0.45).toFixed(3) + ')'
      g.fill()
    }
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const PIXEL_CITY = page(
  'Pixel city',
  'body { background: #05060c; } canvas { image-rendering: pixelated; }',
  '<canvas id="c"></canvas>',
  `// A skyline drawn in pixels, with a few windows switching on and off.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0
let h = 0
let px = 4
let buildings = []

function make() {
  let seed = 20260113
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648
    return seed / 2147483648
  }
  const cols = Math.max(24, Math.floor(w / px))
  const groundRow = Math.floor(h / px)
  buildings = []
  let column = 0
  while (column < cols) {
    const width = 3 + Math.floor(rnd() * 7)
    const tall = 20 + Math.floor(rnd() * 52)
    buildings.push({
      column: column,
      width: width,
      top: groundRow - tall,
      windows: rnd() > 0.35,
      seed: Math.floor(rnd() * 1000),
    })
    column += width + (rnd() > 0.7 ? 1 : 0)
  }
}

function size() {
  const scale = devicePixelRatio || 1
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
  px = Math.max(2, Math.round(Math.min(w, h) / 190))
  make()
}
addEventListener('resize', size)
size()

function frame(now) {
  const t = now * 0.001
  const sky = g.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#070a18')
  sky.addColorStop(0.65, '#0d1428')
  sky.addColorStop(1, '#141a30')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)

  const cols = Math.max(24, Math.floor(w / px))
  const groundRow = Math.floor(h / px)
  for (const block of buildings) {
    const x = block.column * px
    const width = block.width * px
    g.fillStyle = '#0a0d1a'
    g.fillRect(x, block.top * px, width, (groundRow - block.top) * px)
    g.fillStyle = '#111730'
    g.fillRect(x, block.top * px, width, px)

    if (!block.windows) continue
    for (let wy = block.top + 2; wy < groundRow - 1; wy += 3) {
      for (let wx = block.column + 1; wx < block.column + block.width - 1; wx += 2) {
        const shine = Math.sin(t * 0.5 + (wx * 7 + wy * 13 + block.seed) * 0.7)
        if (shine < 0.15) continue
        const warm = (wx + wy + block.seed) % 5 === 0
        g.fillStyle = warm ? 'rgba(255, 214, 130, ' + (0.35 + shine * 0.5).toFixed(3) + ')' : 'rgba(140, 190, 255, ' + (0.2 + shine * 0.45).toFixed(3) + ')'
        g.fillRect(wx * px, wy * px, px, px)
      }
    }
  }

  g.fillStyle = '#04060c'
  g.fillRect(0, groundRow * px, cols * px + px, px)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const SNOW_GLOBE = page(
  'Snow globe',
  'body { background: #0b0f16; }',
  '<canvas id="c"></canvas>',
  `// A round glass globe with a small winter scene inside, and snow settling slowly.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0
let h = 0
let globe = { x: 0, y: 0, r: 0 }
const flakes = []

function make(start) {
  return {
    x: Math.random(),
    y: start ? Math.random() : -0.05,
    size: 0.004 + Math.random() * 0.008,
    speed: 0.012 + Math.random() * 0.025,
    sway: Math.random() * Math.PI * 2,
    alpha: 0.4 + Math.random() * 0.5,
  }
}

function size() {
  const scale = devicePixelRatio || 1
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
  globe = { x: w * 0.5, y: h * 0.52, r: Math.min(w, h) * 0.32 }
  flakes.length = 0
  for (let i = 0; i < 60; i += 1) flakes.push(make(true))
}
addEventListener('resize', size)
size()

function frame(now) {
  const t = now * 0.001
  const room = g.createRadialGradient(w * 0.5, h * 0.4, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.8)
  room.addColorStop(0, '#121a26')
  room.addColorStop(1, '#06080d')
  g.fillStyle = room
  g.fillRect(0, 0, w, h)

  g.save()
  g.beginPath()
  g.arc(globe.x, globe.y, globe.r, 0, Math.PI * 2)
  g.clip()

  const inside = g.createLinearGradient(0, globe.y - globe.r, 0, globe.y + globe.r)
  inside.addColorStop(0, '#1b2a44')
  inside.addColorStop(0.55, '#2b3f60')
  inside.addColorStop(1, '#101a2a')
  g.fillStyle = inside
  g.fillRect(globe.x - globe.r, globe.y - globe.r, globe.r * 2, globe.r * 2)

  g.beginPath()
  g.arc(globe.x + globe.r * 0.35, globe.y - globe.r * 0.35, globe.r * 0.16, 0, Math.PI * 2)
  g.fillStyle = 'rgba(236, 242, 255, 0.9)'
  g.fill()

  g.beginPath()
  g.ellipse(globe.x, globe.y + globe.r * 0.78, globe.r * 0.95, globe.r * 0.34, 0, 0, Math.PI * 2)
  g.fillStyle = '#dde8f6'
  g.fill()

  for (let i = 0; i < 5; i += 1) {
    const treeX = globe.x + (i - 2) * globe.r * 0.3 + globe.r * 0.1
    const treeY = globe.y + globe.r * 0.62
    const height = globe.r * (0.5 + (i % 3) * 0.08)
    g.beginPath()
    g.moveTo(treeX, treeY - height)
    g.lineTo(treeX + height * 0.32, treeY)
    g.lineTo(treeX - height * 0.32, treeY)
    g.closePath()
    g.fillStyle = '#16324a'
    g.fill()
    g.beginPath()
    g.moveTo(treeX, treeY - height * 1.6)
    g.lineTo(treeX + height * 0.24, treeY - height * 0.7)
    g.lineTo(treeX - height * 0.24, treeY - height * 0.7)
    g.closePath()
    g.fill()
  }

  for (const flake of flakes) {
    flake.y += flake.speed * 0.016
    if (flake.y > 0.98) Object.assign(flake, make(false))
    const x = globe.x + (flake.x - 0.5) * globe.r * 1.9 + Math.sin(t * 0.6 + flake.sway) * globe.r * 0.03
    const y = globe.y - globe.r + flake.y * globe.r * 1.95
    g.beginPath()
    g.arc(x, y, flake.size * globe.r, 0, Math.PI * 2)
    g.fillStyle = 'rgba(240, 248, 255, ' + flake.alpha.toFixed(3) + ')'
    g.fill()
  }

  const glass = g.createRadialGradient(
    globe.x - globe.r * 0.4,
    globe.y - globe.r * 0.45,
    globe.r * 0.1,
    globe.x,
    globe.y,
    globe.r,
  )
  glass.addColorStop(0, 'rgba(255, 255, 255, 0.16)')
  glass.addColorStop(0.5, 'rgba(200, 225, 255, 0.03)')
  glass.addColorStop(1, 'rgba(160, 200, 240, 0.14)')
  g.fillStyle = glass
  g.fillRect(globe.x - globe.r, globe.y - globe.r, globe.r * 2, globe.r * 2)
  g.restore()

  g.beginPath()
  g.arc(globe.x, globe.y, globe.r, 0, Math.PI * 2)
  g.lineWidth = Math.max(1, globe.r * 0.012)
  g.strokeStyle = 'rgba(210, 232, 255, 0.4)'
  g.stroke()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

module.exports = {
  moonrise: { title: 'Moonrise', html: MOONRISE },
  'glass-bubbles': { title: 'Glass bubbles', html: GLASS_BUBBLES },
  'tide-lines': { title: 'Tide lines', html: TIDE_LINES },
  'confetti-slow': { title: 'Slow confetti', html: CONFETTI_SLOW },
  'ember-rise': { title: 'Embers', html: EMBER_RISE },
  'string-lights': { title: 'String lights', html: STRING_LIGHTS },
  'pixel-city': { title: 'Pixel city', html: PIXEL_CITY },
  'snow-globe': { title: 'Snow globe', html: SNOW_GLOBE },
}
