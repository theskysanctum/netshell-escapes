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
  `// Wet sand at low tide: dark water above a soft shoreline, foam lines sliding up the sand and
// back again, and the sheen the water leaves behind. One scene, no hard bands.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0
let h = 0
const lines = []
const flecks = []

function size() {
  const scale = devicePixelRatio || 1
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
  lines.length = 0
  for (let i = 0; i < 10; i += 1) {
    // Foam comes in short pieces at slightly different heights, not one ruled line.
    const segments = []
    let at = Math.random() * 0.12
    while (at < 0.98) {
      const length = 0.08 + Math.random() * 0.16
      segments.push({
        from: at,
        to: Math.min(1, at + length),
        lift: (Math.random() - 0.5) * 0.014,
        alpha: 0.45 + Math.random() * 0.55,
      })
      at += length + 0.02 + Math.random() * 0.08
    }
    lines.push({
      band: (i + Math.random() * 0.55) / 9,
      amp: 0.008 + Math.random() * 0.008,
      pace: 0.04 + Math.random() * 0.05,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.34 - (i / 9) * 0.22,
      thick: 0.0012 + Math.random() * 0.0018,
      drift: 0.6 + Math.random() * 0.6,
      segments: segments,
    })
  }
  flecks.length = 0
  for (let i = 0; i < 90; i += 1) {
    flecks.push({
      x: Math.random(),
      y: Math.random(),
      r: 0.0005 + Math.random() * 0.0015,
      alpha: 0.08 + Math.random() * 0.2,
    })
  }
}
addEventListener('resize', size)
size()

// Where the water ends: a gentle curve, so the shore is a shoreline and not a straight band.
function shore(x, t) {
  const f = x / w
  return h * (0.2 + Math.sin(f * Math.PI * 1.6 + t * 0.12) * 0.02 + Math.sin(f * Math.PI * 4.1 - t * 0.2) * 0.008)
}

function frame(now) {
  const t = now * 0.001

  // The sand goes down first and fills the screen, so the water can sit on it softly.
  const sand = g.createLinearGradient(0, 0, 0, h)
  sand.addColorStop(0, '#131a1f')
  sand.addColorStop(0.24, '#111820')
  sand.addColorStop(0.6, '#0b1116')
  sand.addColorStop(1, '#06090c')
  g.fillStyle = sand
  g.fillRect(0, 0, w, h)

  // The shallow water above the shore, thin at its lower edge so it fades into the sand.
  const water = g.createLinearGradient(0, 0, 0, h * 0.36)
  water.addColorStop(0, '#05090c')
  water.addColorStop(0.55, '#08121a')
  water.addColorStop(1, 'rgba(13, 24, 32, 0.4)')
  g.beginPath()
  g.moveTo(0, 0)
  for (let i = 0; i <= 48; i += 1) {
    const x = (i / 48) * w
    g.lineTo(x, shore(x, t))
  }
  g.lineTo(w, 0)
  g.closePath()
  g.fillStyle = water
  g.fill()

  // The wet sheen the water leaves, fading both ways so no edge shows.
  const sheen = g.createLinearGradient(0, h * 0.19, 0, h * 0.68)
  sheen.addColorStop(0, 'rgba(150, 178, 190, 0)')
  sheen.addColorStop(0.16, 'rgba(150, 178, 190, 0.12)')
  sheen.addColorStop(0.5, 'rgba(120, 150, 164, 0.04)')
  sheen.addColorStop(1, 'rgba(120, 150, 164, 0)')
  g.fillStyle = sheen
  g.fillRect(0, h * 0.19, w, h * 0.49)

  // A soft band of sky light on the water, so the top half is not a flat sheet.
  const skyLight = g.createLinearGradient(0, h * 0.02, 0, h * 0.2)
  skyLight.addColorStop(0, 'rgba(120, 160, 180, 0)')
  skyLight.addColorStop(0.55, 'rgba(120, 160, 180, 0.05)')
  skyLight.addColorStop(1, 'rgba(120, 160, 180, 0)')
  g.fillStyle = skyLight
  g.fillRect(0, h * 0.02, w, h * 0.18)

  // A thin line of light along the water's edge.
  g.beginPath()
  for (let i = 0; i <= 48; i += 1) {
    const x = (i / 48) * w
    if (i === 0) g.moveTo(x, shore(x, t))
    else g.lineTo(x, shore(x, t))
  }
  g.lineWidth = Math.max(1, h * 0.0016)
  g.strokeStyle = 'rgba(190, 218, 228, 0.2)'
  g.stroke()

  // Foam lines sliding up the sand and back, thinner and dimmer toward the bottom, each one broken
  // into pieces so it reads as foam rather than a ruled line.
  g.lineCap = 'round'
  const strokePiece = (line, piece, base, pass) => {
    g.beginPath()
    const steps = Math.max(8, Math.round((piece.to - piece.from) * 120))
    for (let i = 0; i <= steps; i += 1) {
      const f = piece.from + ((piece.to - piece.from) * i) / steps
      const wobble =
        Math.sin(f * Math.PI * 3.1 + t * 0.3 + line.phase) * line.amp +
        Math.sin(f * Math.PI * 7.3 - t * 0.17) * line.amp * 0.45 +
        Math.sin(f * Math.PI * 13.7 + t * 0.11) * line.amp * 0.2
      const y = h * (base + piece.lift + wobble)
      if (i === 0) g.moveTo(f * w, y)
      else g.lineTo(f * w, y)
    }
    const soft = pass === 0
    const strength = line.alpha * piece.alpha
    g.lineWidth = Math.max(1, h * line.thick * (soft ? 5 : pass === 1 ? 2.4 : 1))
    g.strokeStyle = soft
      ? 'rgba(180, 210, 222, ' + (strength * 0.1).toFixed(3) + ')'
      : 'rgba(212, 236, 245, ' + (strength * (pass === 1 ? 0.4 : 1)).toFixed(3) + ')'
    g.stroke()
  }
  for (const line of lines) {
    const tide = Math.sin(t * line.pace * Math.PI * 2 + line.phase) * line.drift
    const base = 0.27 + line.band * 0.57 + tide * 0.028
    for (const piece of line.segments) {
      for (let pass = 0; pass < 3; pass += 1) strokePiece(line, piece, base, pass)
    }
  }

  // Dry flecks of foam left behind on the sand.
  for (const fleck of flecks) {
    g.beginPath()
    g.ellipse(
      fleck.x * w,
      h * (0.27 + fleck.y * 0.69),
      fleck.r * h * 2.4,
      fleck.r * h,
      0,
      0,
      Math.PI * 2,
    )
    g.fillStyle = 'rgba(206, 230, 238, ' + fleck.alpha.toFixed(3) + ')'
    g.fill()
  }

  // The far water darkens toward the top, so the picture does not end in a hard edge.
  const top = g.createLinearGradient(0, 0, 0, h * 0.16)
  top.addColorStop(0, 'rgba(2, 4, 6, 0.85)')
  top.addColorStop(1, 'rgba(2, 4, 6, 0)')
  g.fillStyle = top
  g.fillRect(0, 0, w, h * 0.16)

  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const CONFETTI_SLOW = page(
  'Slow confetti',
  'body { background: #0a0a10; }',
  '<canvas id="c"></canvas>',
  `// A slow drift of small squares turning over a deep dark room. The far pieces are blurred, so the
// drift has depth instead of one flat layer.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0
let h = 0
const pieces = []
const palette = ['#f472b6', '#facc15', '#38bdf8', '#a78bfa', '#34d399', '#fb923c', '#f87171', '#e2e8f0']

function make(start) {
  const depth = Math.random()
  return {
    x: Math.random(),
    y: start ? Math.random() * 1.08 : -0.06,
    depth: depth,
    size: 0.004 + depth * 0.008 + Math.random() * 0.004,
    speed: 0.004 + depth * 0.008 + Math.random() * 0.006,
    turn: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.5,
    sway: Math.random() * Math.PI * 2,
    swaySpeed: 0.3 + Math.random() * 0.5,
    colour: palette[Math.floor(Math.random() * palette.length)],
    alpha: 0.22 + depth * 0.45,
  }
}

function size() {
  const scale = devicePixelRatio || 1
  w = Math.floor(innerWidth * scale)
  h = Math.floor(innerHeight * scale)
  c.width = w
  c.height = h
  pieces.length = 0
  for (let i = 0; i < 118; i += 1) pieces.push(make(true))
}
addEventListener('resize', size)
size()

function frame(now) {
  const t = now * 0.001
  const back = g.createLinearGradient(0, 0, 0, h)
  back.addColorStop(0, '#0c0c14')
  back.addColorStop(0.5, '#12121c')
  back.addColorStop(1, '#07070c')
  g.fillStyle = back
  g.fillRect(0, 0, w, h)

  // A soft pool of light behind the drift.
  const halo = g.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.75)
  halo.addColorStop(0, 'rgba(70, 80, 120, 0.11)')
  halo.addColorStop(1, 'rgba(70, 80, 120, 0)')
  g.fillStyle = halo
  g.fillRect(0, 0, w, h)

  const unit = Math.min(w, h)
  const draw = (piece, soft) => {
    const x = piece.x * w + Math.sin(t * piece.swaySpeed + piece.sway) * w * 0.012
    const y = piece.y * h
    const size = piece.size * unit
    g.save()
    g.translate(x, y)
    g.rotate(piece.turn)
    g.globalAlpha = soft ? piece.alpha * 0.55 : piece.alpha
    g.fillStyle = piece.colour
    g.fillRect(-size * 0.5, -size * 0.7, size, size * 1.4)
    g.restore()
  }

  for (const piece of pieces) {
    piece.y += piece.speed * 0.016
    piece.turn += piece.spin * 0.016
    if (piece.y > 1.08) Object.assign(piece, make(false))
  }

  g.filter = 'blur(' + Math.max(1, unit * 0.0022).toFixed(1) + 'px)'
  for (const piece of pieces) if (piece.depth < 0.34) draw(piece, true)
  g.filter = 'none'
  for (const piece of pieces) if (piece.depth >= 0.34) draw(piece, false)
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
