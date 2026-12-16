'use strict'

// Catalog scenes for NetStar Escapes: one HTML file each, drawn with canvas alone. The folder is kept
// apart from templates.js because the catalog is long, and every scene here has to stand by itself:
// no pictures, no sound, no network, so a copy of the file is the whole wallpaper.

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

const BINARY_RAIN = page(
  'Binary rain',
  'body { background: #030705; }',
  '<canvas id="c"></canvas>',
  `// Columns of digits falling in the dark, each with a bright head.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0, fontSize = 16
let drops = []
function size() {
  const s = devicePixelRatio || 1
  w = innerWidth
  h = innerHeight
  c.width = Math.floor(w * s)
  c.height = Math.floor(h * s)
  g.setTransform(s, 0, 0, s, 0, 0)
  fontSize = Math.max(12, Math.round(w / 92))
  const columns = Math.max(1, Math.floor(w / (fontSize * 1.55)))
  drops = []
  for (let i = 0; i < columns; i += 1) {
    drops.push({ x: i * fontSize * 1.55 + fontSize, y: Math.random() * h, speed: 16 + Math.random() * 30 })
  }
  g.font = fontSize + 'px monospace'
  g.textAlign = 'center'
  g.fillStyle = '#030705'
  g.fillRect(0, 0, w, h)
}
addEventListener('resize', size)
size()
let last = 0
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0)
  last = now
  g.fillStyle = 'rgba(3, 7, 5, 0.12)'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < drops.length; i += 1) {
    const drop = drops[i]
    drop.y += drop.speed * dt
    if (drop.y > h + fontSize * 5) {
      drop.y = -fontSize * (2 + Math.random() * 18)
      drop.speed = 16 + Math.random() * 30
    }
    for (let k = 0; k < 9; k += 1) {
      const y = drop.y - k * fontSize * 1.3
      if (y < -fontSize) continue
      const digit = Math.random() < 0.5 ? '0' : '1'
      const alpha = k === 0 ? 0.95 : Math.max(0, 0.46 - k * 0.05)
      g.fillStyle = k === 0 ? 'rgba(206, 255, 224, 0.95)' : 'rgba(42, 190, 112, ' + alpha.toFixed(3) + ')'
      g.fillText(digit, drop.x, y)
    }
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const CALM_SEA = page(
  'Calm sea',
  'body { background: #04060c; }',
  '<canvas id="c"></canvas>',
  `// A still sea at night: a low moon, a path of light on the water, and slow waves.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0
function size() {
  const s = devicePixelRatio || 1
  w = innerWidth
  h = innerHeight
  c.width = Math.floor(w * s)
  c.height = Math.floor(h * s)
  g.setTransform(s, 0, 0, s, 0, 0)
}
addEventListener('resize', size)
size()
function stamp(x, y, r) {
  const glow = g.createRadialGradient(x, y, r * 0.3, x, y, r * 5)
  glow.addColorStop(0, 'rgba(198, 224, 255, 0.42)')
  glow.addColorStop(1, 'rgba(198, 224, 255, 0)')
  g.fillStyle = glow
  g.beginPath()
  g.arc(x, y, r * 5, 0, Math.PI * 2)
  g.fill()
}
function frame(now) {
  const t = now * 0.00006
  const horizon = h * 0.55
  const mx = w * 0.74
  const my = h * 0.2
  const mr = Math.max(16, Math.min(w, h) * 0.045)
  const sky = g.createLinearGradient(0, 0, 0, horizon)
  sky.addColorStop(0, '#04060e')
  sky.addColorStop(0.7, '#0a1524')
  sky.addColorStop(1, '#122338')
  g.fillStyle = sky
  g.fillRect(0, 0, w, horizon)
  stamp(mx, my, mr)
  g.fillStyle = 'rgba(238, 246, 255, 0.95)'
  g.beginPath()
  g.arc(mx, my, mr, 0, Math.PI * 2)
  g.fill()
  const sea = g.createLinearGradient(0, horizon, 0, h)
  sea.addColorStop(0, '#0b1a2b')
  sea.addColorStop(1, '#02050a')
  g.fillStyle = sea
  g.fillRect(0, horizon, w, h - horizon)
  const gx = g.createLinearGradient(0, horizon, 0, h)
  gx.addColorStop(0, 'rgba(150, 190, 235, 0.16)')
  gx.addColorStop(1, 'rgba(150, 190, 235, 0)')
  g.fillStyle = gx
  g.fillRect(0, horizon, w, h - horizon)
  // The moon's path: a soft column of light, made of short strokes that widen and dim as they come
  // toward the viewer, so it reads as light on water rather than one thin line.
  g.globalCompositeOperation = 'lighter'
  // A soft glow spreading down the water from the moon, drawn as a stretched circle so its sides
  // fade out instead of ending on a straight edge.
  g.save()
  g.translate(mx, horizon)
  g.scale(1, 2.4)
  const pathGlow = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.2)
  pathGlow.addColorStop(0, 'rgba(190, 216, 250, 0.26)')
  pathGlow.addColorStop(0.5, 'rgba(160, 194, 240, 0.1)')
  pathGlow.addColorStop(1, 'rgba(140, 176, 232, 0)')
  g.fillStyle = pathGlow
  g.beginPath()
  g.arc(0, 0, w * 0.2, 0, Math.PI * 2)
  g.fill()
  g.restore()
  for (let i = 0; i < 64; i += 1) {
    const depth = i / 63
    const y = horizon + depth * (h - horizon)
    const sway = Math.sin(t * 1.5 + i * 0.42) * (2 + depth * 24)
    const width = (w * 0.012 + depth * w * 0.15) * (0.7 + 0.5 * Math.abs(Math.sin(i * 1.7 + t * 2)))
    const alpha = 0.34 * (1 - depth * 0.85)
    g.fillStyle = 'rgba(214, 232, 255, ' + alpha.toFixed(3) + ')'
    g.fillRect(mx + sway - width / 2, y, width, 1.4 + depth * 2.2)
    // A second, dimmer stroke beside it keeps the column from looking like one ribbon.
    g.fillStyle = 'rgba(180, 208, 246, ' + (alpha * 0.45).toFixed(3) + ')'
    g.fillRect(mx + sway - width * 0.9, y + 2, width * 0.7, 1.2 + depth * 1.6)
  }
  g.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 24; i += 1) {
    const y = horizon + ((i + 1) / 25) * (h - horizon)
    g.beginPath()
    for (let x = 0; x <= w; x += 26) {
      const yy = y + Math.sin(x * 0.006 + t * 1.4 + i) * (2 + i * 0.3)
      if (x === 0) g.moveTo(x, yy)
      else g.lineTo(x, yy)
    }
    g.strokeStyle = 'rgba(120, 168, 214, ' + (0.04 + i * 0.003).toFixed(3) + ')'
    g.lineWidth = 1
    g.stroke()
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const CAMPFIRE = page(
  'Campfire',
  'body { background: #070403; }',
  '<canvas id="c"></canvas>',
  `// A small fire in the dark, with slow flame shapes and embers going up.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0
const embers = []
let last = 0
function ember() {
  embers.push({
    x: w * 0.5 + (Math.random() - 0.5) * w * 0.1,
    y: h * 0.87,
    vy: -(20 + Math.random() * 70),
    drift: (Math.random() - 0.5) * 26,
    life: 1,
    size: 1 + Math.random() * 2.2,
  })
}
function size() {
  const s = devicePixelRatio || 1
  w = innerWidth
  h = innerHeight
  c.width = Math.floor(w * s)
  c.height = Math.floor(h * s)
  g.setTransform(s, 0, 0, s, 0, 0)
  g.fillStyle = '#070403'
  g.fillRect(0, 0, w, h)
}
addEventListener('resize', size)
size()
for (let i = 0; i < 60; i += 1) {
  ember()
  embers[embers.length - 1].y -= Math.random() * h * 0.45
}
// One flame: wide at the foot, drawn to a point at the top, warm at the base and pale at the tip.
function tongue(cx, base, width, height, phase, alpha) {
  const tipX = cx + Math.sin(phase) * width * 0.6
  const tipY = base - height
  g.beginPath()
  g.moveTo(cx - width, base)
  g.bezierCurveTo(cx - width * 0.95, base - height * 0.45, tipX - width * 0.5, base - height * 0.72, tipX, tipY)
  g.bezierCurveTo(tipX + width * 0.5, base - height * 0.7, cx + width * 0.95, base - height * 0.4, cx + width, base)
  g.closePath()
  const fill = g.createLinearGradient(0, base, 0, tipY)
  fill.addColorStop(0, 'rgba(255, 120, 30, ' + alpha.toFixed(3) + ')')
  fill.addColorStop(0.5, 'rgba(255, 176, 64, ' + (alpha * 0.95).toFixed(3) + ')')
  fill.addColorStop(1, 'rgba(255, 240, 190, ' + (alpha * 0.8).toFixed(3) + ')')
  g.fillStyle = fill
  g.fill()
}
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0)
  last = now
  const cx = w * 0.5
  const base = h * 0.88
  g.globalCompositeOperation = 'source-over'
  g.fillStyle = 'rgba(7, 4, 3, 0.18)'
  g.fillRect(0, 0, w, h)
  const t = now * 0.001
  // A warm pool of light on the ground, and a modest halo above it: the fire lights the clearing,
  // it is not a lamp.
  g.save()
  g.translate(cx, base)
  g.scale(1, 0.24)
  const pool = g.createRadialGradient(0, 0, 0, 0, 0, Math.max(160, w * 0.13))
  pool.addColorStop(0, 'rgba(255, 132, 44, 0.2)')
  pool.addColorStop(0.5, 'rgba(255, 96, 28, 0.08)')
  pool.addColorStop(1, 'rgba(255, 80, 20, 0)')
  g.fillStyle = pool
  g.beginPath()
  g.arc(0, 0, Math.max(160, w * 0.13), 0, Math.PI * 2)
  g.fill()
  g.restore()
  g.globalCompositeOperation = 'lighter'
  const halo = g.createRadialGradient(cx, base - h * 0.04, 10, cx, base - h * 0.04, Math.max(120, h * 0.17))
  halo.addColorStop(0, 'rgba(255, 140, 52, 0.26)')
  halo.addColorStop(1, 'rgba(255, 90, 24, 0)')
  g.fillStyle = halo
  g.beginPath()
  g.arc(cx, base - h * 0.04, Math.max(120, h * 0.17), 0, Math.PI * 2)
  g.fill()
  g.globalCompositeOperation = 'source-over'
  // Two logs lying across each other, dark with a warm top edge, so the fire sits on something.
  const logLength = Math.min(120, w * 0.09)
  for (const lean of [-0.22, 0.2]) {
    g.save()
    g.translate(cx, base + 6)
    g.rotate(lean)
    g.fillStyle = 'rgba(30, 17, 10, 0.95)'
    g.fillRect(-logLength / 2, -5, logLength, 10)
    g.fillStyle = 'rgba(255, 132, 52, 0.3)'
    g.fillRect(-logLength / 2, -5, logLength, 2)
    g.restore()
  }
  // Separate tongues with pointed tips: a wide, dim outer ring, then a bright core.
  for (let i = 0; i < 6; i += 1) {
    const offset = Math.sin(t * 1.9 + i * 1.7) * 16 + (i - 2.5) * 11
    const height = 60 + 40 * Math.abs(Math.sin(t * 1.25 + i * 0.9))
    tongue(cx + offset, base - 2, 8 + (i % 2) * 3, height, t * 2 + i, 0.8)
  }
  for (let i = 0; i < 3; i += 1) {
    const offset = Math.sin(t * 2.4 + i * 2.1) * 7
    tongue(cx + offset, base - 2, 5, 40 + 22 * Math.abs(Math.sin(t * 1.7 + i)), t * 3 + i, 0.92)
  }
  for (let i = embers.length - 1; i >= 0; i -= 1) {
    const e = embers[i]
    e.y += e.vy * dt
    e.x += e.drift * dt
    e.life -= dt * 0.45
    if (e.y < base - h * 0.7 || e.life <= 0) {
      embers.splice(i, 1)
      continue
    }
    g.fillStyle = 'rgba(255, ' + Math.round(150 + 80 * e.life) + ', 84, ' + (0.55 * e.life).toFixed(3) + ')'
    g.beginPath()
    g.arc(e.x, e.y, e.size * (0.6 + e.life), 0, Math.PI * 2)
    g.fill()
  }
  if (embers.length < 120 && Math.random() < 0.55) ember()
  g.globalCompositeOperation = 'source-over'
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const LIGHTNING = page(
  'Lightning',
  'body { background: #04060a; }',
  '<canvas id="c"></canvas>',
  `// Heavy clouds that hold still, and a bolt that flashes now and then.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0
let sky = null
let flash = 0
let flashStart = -1
let bolt = []
let branches = []
let next = 0
let last = 0
function paintSky() {
  const off = document.createElement('canvas')
  off.width = Math.max(1, Math.floor(w))
  off.height = Math.max(1, Math.floor(h))
  const sg = off.getContext('2d')
  const grad = sg.createLinearGradient(0, 0, 0, off.height)
  grad.addColorStop(0, '#06080e')
  grad.addColorStop(0.55, '#0b1019')
  grad.addColorStop(1, '#04060a')
  sg.fillStyle = grad
  sg.fillRect(0, 0, off.width, off.height)
  const span = Math.min(off.width, off.height)
  // Cloud masses, not fog: a few large soft shapes with a lit top and a dark underside, and gaps of
  // night sky between them, so the sky has shape to flash against.
  for (let i = 0; i < 11; i += 1) {
    const x = off.width * (0.04 + (i / 10) * 0.92) + (Math.random() - 0.5) * off.width * 0.1
    const y = off.height * (0.06 + Math.random() * 0.24)
    const r = span * (0.16 + Math.random() * 0.26)
    // The gradient ends inside the ellipse, so no round edge shows where a cloud stops.
    const rg = sg.createRadialGradient(x, y - r * 0.2, r * 0.05, x, y, r * 0.62)
    rg.addColorStop(0, 'rgba(96, 108, 138, 0.55)')
    rg.addColorStop(0.45, 'rgba(58, 66, 90, 0.34)')
    rg.addColorStop(1, 'rgba(8, 10, 16, 0)')
    sg.fillStyle = rg
    sg.beginPath()
    sg.ellipse(x, y, r, r * 0.62, 0, 0, Math.PI * 2)
    sg.fill()
  }
  for (let i = 0; i < 6; i += 1) {
    const x = off.width * (0.1 + (i / 5) * 0.8)
    const y = off.height * (0.26 + Math.random() * 0.12)
    const r = span * (0.2 + Math.random() * 0.14)
    const rg = sg.createRadialGradient(x, y, 0, x, y, r * 0.5)
    rg.addColorStop(0, 'rgba(4, 5, 9, 0.5)')
    rg.addColorStop(1, 'rgba(4, 5, 9, 0)')
    sg.fillStyle = rg
    sg.beginPath()
    sg.ellipse(x, y, r, r * 0.5, 0, 0, Math.PI * 2)
    sg.fill()
  }
  // A little grain keeps the dark gradient from banding on a wide screen.
  for (let i = 0; i < 2600; i += 1) {
    const x = Math.random() * off.width
    const y = Math.random() * off.height
    sg.fillStyle = 'rgba(150, 168, 210, ' + (0.02 + Math.random() * 0.03).toFixed(3) + ')'
    sg.fillRect(x, y, 1.4, 1.4)
  }
  // A dim glow along the bottom, as if a town sits under the storm, so the lower half is not empty.
  const town = sg.createRadialGradient(off.width * 0.5, off.height * 1.02, 0, off.width * 0.5, off.height * 1.02, off.width * 0.55)
  town.addColorStop(0, 'rgba(96, 116, 158, 0.3)')
  town.addColorStop(0.5, 'rgba(60, 74, 108, 0.12)')
  town.addColorStop(1, 'rgba(20, 26, 40, 0)')
  sg.fillStyle = town
  sg.fillRect(0, 0, off.width, off.height)
  const haze = sg.createLinearGradient(0, off.height * 0.55, 0, off.height)
  haze.addColorStop(0, 'rgba(30, 36, 52, 0)')
  haze.addColorStop(1, 'rgba(42, 50, 70, 0.26)')
  sg.fillStyle = haze
  sg.fillRect(0, off.height * 0.55, off.width, off.height * 0.45)
  return off
}
function size() {
  const s = devicePixelRatio || 1
  w = innerWidth
  h = innerHeight
  c.width = Math.floor(w * s)
  c.height = Math.floor(h * s)
  g.setTransform(s, 0, 0, s, 0, 0)
  sky = paintSky()
}
addEventListener('resize', size)
size()
function strike(now) {
  flash = 1
  flashStart = now
  bolt = []
  let x = w * (0.25 + Math.random() * 0.5)
  let y = -h * 0.02
  bolt.push({ x: x, y: y })
  while (y < h * 0.72) {
    y += 16 + Math.random() * 46
    x += (Math.random() - 0.5) * 90
    bolt.push({ x: x, y: y })
  }
  // Two or three branches off the main bolt, so it forks the way a real one does.
  branches = []
  for (let b = 0; b < 3; b += 1) {
    const from = bolt[Math.floor(bolt.length * (0.2 + Math.random() * 0.5))]
    let bx = from.x
    let by = from.y
    const side = Math.random() < 0.5 ? -1 : 1
    const arm = [{ x: bx, y: by }]
    for (let step = 0; step < 5; step += 1) {
      by += 14 + Math.random() * 30
      bx += side * (10 + Math.random() * 34)
      arm.push({ x: bx, y: by })
    }
    branches.push(arm)
  }
  next = now + 2600 + Math.random() * 3600
}
function path(points) {
  g.beginPath()
  for (let i = 0; i < points.length; i += 1) {
    if (i === 0) g.moveTo(points[i].x, points[i].y)
    else g.lineTo(points[i].x, points[i].y)
  }
}
function drawBolt(alpha) {
  if (!bolt.length) return
  g.globalCompositeOperation = 'lighter'
  g.lineJoin = 'round'
  g.shadowColor = 'rgba(196, 218, 255, 0.9)'
  g.shadowBlur = 28
  g.strokeStyle = 'rgba(190, 210, 255, ' + (alpha * 0.5).toFixed(3) + ')'
  g.lineWidth = 16
  path(bolt)
  g.stroke()
  g.strokeStyle = 'rgba(246, 250, 255, ' + alpha.toFixed(3) + ')'
  g.lineWidth = 3
  g.stroke()
  // The branches are thinner and dimmer than the trunk.
  g.strokeStyle = 'rgba(214, 230, 255, ' + (alpha * 0.6).toFixed(3) + ')'
  g.lineWidth = 2
  for (const arm of branches) {
    path(arm)
    g.stroke()
  }
  g.shadowBlur = 0
  g.globalCompositeOperation = 'source-over'
}
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0)
  last = now
  if (!next) next = now + 400
  if (now > next) strike(now)
  // The sky flash is short, but the bolt itself stays on screen for a moment after it, so the scene
  // reads as a strike and not as a blink.
  const since = flashStart >= 0 ? now - flashStart : 9999
  flash = since < 900 ? Math.max(0, 1 - since / 900) : 0
  const boltAlpha = since < 1600 ? Math.max(0.45, 1 - since / 1600) : 0
  g.drawImage(sky, 0, 0, w, h)
  if (boltAlpha > 0) {
    drawBolt(boltAlpha)
    g.fillStyle = 'rgba(150, 178, 235, ' + (flash * 0.07).toFixed(3) + ')'
    g.fillRect(0, 0, w, h)
    if (bolt.length) {
      const top = bolt[0]
      const reach = Math.max(220, w * 0.36)
      const glow = g.createRadialGradient(top.x, top.y + h * 0.12, 0, top.x, top.y + h * 0.12, reach)
      glow.addColorStop(0, 'rgba(172, 196, 250, ' + (flash * 0.2).toFixed(3) + ')')
      glow.addColorStop(1, 'rgba(120, 150, 220, 0)')
      g.fillStyle = glow
      g.fillRect(0, 0, w, h)
    }
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const BLACK_HOLE = page(
  'Black hole',
  'body { background: #030408; }',
  '<canvas id="c"></canvas>',
  `// A dark disc with a thin bright ring, and dust that turns around it very slowly.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0
let stars = null
let dust = []
function paintStars() {
  const off = document.createElement('canvas')
  off.width = Math.max(1, Math.floor(w))
  off.height = Math.max(1, Math.floor(h))
  const sg = off.getContext('2d')
  const grad = sg.createLinearGradient(0, 0, 0, off.height)
  grad.addColorStop(0, '#04050b')
  grad.addColorStop(0.5, '#06070f')
  grad.addColorStop(1, '#020307')
  sg.fillStyle = grad
  sg.fillRect(0, 0, off.width, off.height)
  for (let i = 0; i < 260; i += 1) {
    const x = Math.random() * off.width
    const y = Math.random() * off.height
    const r = Math.random() < 0.9 ? 0.7 : 1.4
    sg.fillStyle = 'rgba(214, 226, 255, ' + (0.25 + Math.random() * 0.5).toFixed(3) + ')'
    sg.beginPath()
    sg.arc(x, y, r, 0, Math.PI * 2)
    sg.fill()
  }
  return off
}
function size() {
  const s = devicePixelRatio || 1
  w = innerWidth
  h = innerHeight
  c.width = Math.floor(w * s)
  c.height = Math.floor(h * s)
  g.setTransform(s, 0, 0, s, 0, 0)
  stars = paintStars()
  dust = []
  for (let i = 0; i < 340; i += 1) {
    dust.push({
      a: Math.random() * Math.PI * 2,
      r: 0.35 + Math.random() * 1.6,
      s: 0.4 + Math.random() * 0.9,
      w: 0.4 + Math.random() * 1.3,
      tilt: Math.random() * Math.PI,
    })
  }
}
addEventListener('resize', size)
size()
let last = 0
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0)
  last = now
  g.globalCompositeOperation = 'source-over'
  g.drawImage(stars, 0, 0, w, h)
  const cx = w * 0.5
  const cy = h * 0.5
  const disc = Math.min(w, h) * 0.17
  g.save()
  g.translate(cx, cy)
  g.rotate(-0.38)
  const ring = g.createLinearGradient(-disc * 1.7, 0, disc * 1.7, 0)
  ring.addColorStop(0, 'rgba(255, 140, 50, 0.04)')
  ring.addColorStop(0.32, 'rgba(255, 190, 105, 0.9)')
  ring.addColorStop(0.5, 'rgba(255, 255, 236, 1)')
  ring.addColorStop(0.68, 'rgba(255, 180, 96, 0.85)')
  ring.addColorStop(1, 'rgba(255, 110, 34, 0.04)')
  g.strokeStyle = ring
  g.lineWidth = Math.max(3, disc * 0.1)
  g.beginPath()
  g.ellipse(0, 0, disc * 1.55, disc * 0.5, 0, 0, Math.PI * 2)
  g.stroke()
  g.restore()
  g.globalCompositeOperation = 'lighter'
  for (let i = 0; i < dust.length; i += 1) {
    const p = dust[i]
    p.a += p.w * dt * 0.22
    const r = disc * (1 + p.r)
    const x = cx + Math.cos(p.a) * r
    const y = cy + Math.sin(p.a) * r * 0.34
    const alpha = Math.min(0.5, 0.1 + p.s * 0.28)
    g.fillStyle = 'rgba(255, 212, 158, ' + alpha.toFixed(3) + ')'
    g.beginPath()
    g.arc(x, y, 1 + p.s * 1.7, 0, Math.PI * 2)
    g.fill()
  }
  g.globalCompositeOperation = 'source-over'
  g.fillStyle = '#000004'
  g.beginPath()
  g.arc(cx, cy, disc, 0, Math.PI * 2)
  g.fill()
  g.strokeStyle = 'rgba(255, 238, 202, 0.55)'
  g.lineWidth = Math.max(1, disc * 0.018)
  g.beginPath()
  g.arc(cx, cy, disc * 1.03, 0, Math.PI * 2)
  g.stroke()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const JELLYFISH = page(
  'Jellyfish',
  'body { background: #02060f; }',
  '<canvas id="c"></canvas>',
  `// Soft jellyfish that drift upward on a dark blue field, their bells pulsing slowly.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0
let sea = null
const jellies = []
function paintSea() {
  const off = document.createElement('canvas')
  off.width = Math.max(1, Math.floor(w))
  off.height = Math.max(1, Math.floor(h))
  const sg = off.getContext('2d')
  const grad = sg.createLinearGradient(0, 0, 0, off.height)
  grad.addColorStop(0, '#040a18')
  grad.addColorStop(0.55, '#061426')
  grad.addColorStop(1, '#010309')
  sg.fillStyle = grad
  sg.fillRect(0, 0, off.width, off.height)
  const halo = sg.createRadialGradient(off.width * 0.5, off.height * 0.2, 0, off.width * 0.5, off.height * 0.2, off.width * 0.75)
  halo.addColorStop(0, 'rgba(40, 110, 180, 0.16)')
  halo.addColorStop(1, 'rgba(4, 10, 24, 0)')
  sg.fillStyle = halo
  sg.fillRect(0, 0, off.width, off.height)
  return off
}
function size() {
  const s = devicePixelRatio || 1
  w = innerWidth
  h = innerHeight
  c.width = Math.floor(w * s)
  c.height = Math.floor(h * s)
  g.setTransform(s, 0, 0, s, 0, 0)
  sea = paintSea()
  jellies.length = 0
  for (let i = 0; i < 3; i += 1) {
    jellies.push({
      x: (0.22 + i * 0.3) * w + (Math.random() - 0.5) * w * 0.12,
      y: Math.random() * h,
      r: Math.min(w, h) * (0.06 + Math.random() * 0.05),
      speed: 6 + Math.random() * 10,
      phase: Math.random() * 6,
      brand: 0.9 + Math.random() * 0.2,
    })
  }
}
addEventListener('resize', size)
size()
function tentacles(x, y, r, phase, alpha) {
  g.strokeStyle = 'rgba(150, 226, 255, ' + (alpha * 0.4).toFixed(3) + ')'
  g.lineWidth = Math.max(1, r * 0.045)
  for (let k = -2; k <= 2; k += 1) {
    const sx = x + k * r * 0.34
    g.beginPath()
    g.moveTo(sx, y + r * 0.14)
    for (let step = 1; step <= 6; step += 1) {
      const yy = y + r * 0.14 + step * r * 0.4
      const xx = sx + Math.sin(phase + step * 0.65 + k) * r * 0.24
      g.lineTo(xx, yy)
    }
    g.stroke()
  }
}
function bell(x, y, r, phase, alpha, tint) {
  const glow = g.createRadialGradient(x, y, r * 0.2, x, y, r * 2.3)
  glow.addColorStop(0, 'rgba(120, 226, 255, ' + (alpha * 0.42).toFixed(3) + ')')
  glow.addColorStop(1, 'rgba(50, 130, 210, 0)')
  g.fillStyle = glow
  g.beginPath()
  g.arc(x, y, r * 2.3, 0, Math.PI * 2)
  g.fill()
  g.beginPath()
  g.arc(x, y, r, Math.PI, Math.PI * 2)
  g.quadraticCurveTo(x + r * 0.62, y + r * 0.34, x + Math.sin(phase * 2) * r * 0.18, y + r * 0.15)
  g.quadraticCurveTo(x - r * 0.62, y + r * 0.34, x - r, y)
  g.closePath()
  const body = g.createLinearGradient(x, y - r, x, y + r * 0.3)
  body.addColorStop(0, 'rgba(230, 250, 255, ' + (alpha * tint).toFixed(3) + ')')
  body.addColorStop(1, 'rgba(110, 200, 255, ' + (alpha * 0.32).toFixed(3) + ')')
  g.fillStyle = body
  g.fill()
}
let last = 0
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0)
  last = now
  g.globalCompositeOperation = 'source-over'
  g.drawImage(sea, 0, 0, w, h)
  g.globalCompositeOperation = 'lighter'
  const t = now * 0.001
  for (let i = 0; i < jellies.length; i += 1) {
    const j = jellies[i]
    j.y -= j.speed * dt
    j.x += Math.sin(t * 0.3 + j.phase) * 12 * dt
    if (j.y < -j.r * 4) {
      j.y = h + j.r * 4
      j.x = 0.15 * w + Math.random() * w * 0.7
    }
    const pulse = 1 + Math.sin(t * 1.1 + j.phase) * 0.07
    const alpha = 0.5 + Math.sin(t * 0.7 + j.phase) * 0.12
    tentacles(j.x, j.y + j.r * 0.1 * pulse, j.r * pulse, t * 1.2 + j.phase, alpha)
    bell(j.x, j.y, j.r * pulse, t * 0.9 + j.phase, alpha, j.brand)
  }
  g.globalCompositeOperation = 'source-over'
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const RIBBON_WAVES = page(
  'Ribbon waves',
  'body { background: #04050a; }',
  '<canvas id="c"></canvas>',
  `// Long thin ribbons of colour that fold across a dark field, very slowly.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0
function size() {
  const s = devicePixelRatio || 1
  w = innerWidth
  h = innerHeight
  c.width = Math.floor(w * s)
  c.height = Math.floor(h * s)
  g.setTransform(s, 0, 0, s, 0, 0)
}
addEventListener('resize', size)
size()
const COUNT = 9
function ribbon(index, time) {
  const lane = index / (COUNT - 1)
  const yc = h * (0.12 + lane * 0.76)
  const amp = h * (0.04 + 0.035 * Math.sin(index * 1.7))
  const hue = 188 + index * 21
  const thickness = 9 + (index % 3) * 5
  const points = []
  for (let x = -40; x <= w + 40; x += 12) {
    const y =
      yc +
      Math.sin(x * 0.0024 + time * (0.5 + index * 0.07) + index) * amp +
      Math.sin(x * 0.0011 - time * 0.34 + index * 2.1) * amp * 0.85
    points.push({ x: x, y: y })
  }
  const band = g.createLinearGradient(0, yc - amp - thickness, 0, yc + amp + thickness)
  band.addColorStop(0, 'hsla(' + hue + ', 92%, 62%, 0.02)')
  band.addColorStop(0.5, 'hsla(' + hue + ', 96%, 70%, 0.32)')
  band.addColorStop(1, 'hsla(' + (hue + 16) + ', 92%, 58%, 0.02)')
  g.beginPath()
  for (let i = 0; i < points.length; i += 1) {
    if (i === 0) g.moveTo(points[i].x, points[i].y - thickness)
    else g.lineTo(points[i].x, points[i].y - thickness)
  }
  for (let i = points.length - 1; i >= 0; i -= 1) g.lineTo(points[i].x, points[i].y + thickness)
  g.closePath()
  g.fillStyle = band
  g.fill()
  g.strokeStyle = 'hsla(' + (hue + 10) + ', 98%, 86%, 0.32)'
  g.lineWidth = 0.9
  g.stroke()
}
function frame(now) {
  const t = now * 0.0001
  g.globalCompositeOperation = 'source-over'
  g.fillStyle = '#04050a'
  g.fillRect(0, 0, w, h)
  g.globalCompositeOperation = 'lighter'
  for (let i = 0; i < COUNT; i += 1) ribbon(i, t)
  g.globalCompositeOperation = 'source-over'
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

const DUNE_SHADOWS = page(
  'Dune shadows',
  'body { background: #1b1626; }',
  '<canvas id="c"></canvas>',
  `// Warm sand curves with shadow bands that slide across them, slow and still.
const c = document.getElementById('c')
const g = c.getContext('2d')
let w = 0, h = 0
function size() {
  const s = devicePixelRatio || 1
  w = innerWidth
  h = innerHeight
  c.width = Math.floor(w * s)
  c.height = Math.floor(h * s)
  g.setTransform(s, 0, 0, s, 0, 0)
}
addEventListener('resize', size)
size()
const dunes = [
  { base: 0.56, amp: 0.05, freq: 0.0021, phase: 1.2, top: '#b4865c', bottom: '#6d4a2c', shade: 0.12 },
  { base: 0.66, amp: 0.06, freq: 0.0017, phase: 3.4, top: '#d3a16b', bottom: '#85562f', shade: 0.16 },
  { base: 0.78, amp: 0.07, freq: 0.0013, phase: 0.6, top: '#e6b782', bottom: '#9c6537', shade: 0.2 },
  { base: 0.92, amp: 0.08, freq: 0.001, phase: 2.2, top: '#f0c996', bottom: '#a9713f', shade: 0.24 },
]
function curve(dune, time, shift) {
  const path = new Path2D()
  path.moveTo(0, h)
  for (let x = 0; x <= w; x += 16) {
    const y =
      h * dune.base +
      Math.sin(x * dune.freq + dune.phase + time * 0.06) * h * dune.amp +
      Math.sin(x * dune.freq * 2.3 - dune.phase) * h * dune.amp * 0.35 +
      shift
    path.lineTo(x, y)
  }
  path.lineTo(w, h)
  path.closePath()
  return path
}
function sun() {
  const sx = w * 0.68
  const sy = h * 0.54
  const r = Math.max(30, Math.min(w, h) * 0.07)
  const glow = g.createRadialGradient(sx, sy, r * 0.4, sx, sy, r * 4)
  glow.addColorStop(0, 'rgba(255, 214, 150, 0.55)')
  glow.addColorStop(1, 'rgba(255, 180, 110, 0)')
  g.fillStyle = glow
  g.beginPath()
  g.arc(sx, sy, r * 4, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = 'rgba(255, 232, 190, 0.9)'
  g.beginPath()
  g.arc(sx, sy, r, 0, Math.PI * 2)
  g.fill()
}
function frame(now) {
  const time = now * 0.001
  const sky = g.createLinearGradient(0, 0, 0, h * 0.7)
  sky.addColorStop(0, '#1b1626')
  sky.addColorStop(0.55, '#5c3a4c')
  sky.addColorStop(1, '#c07a52')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  sun()
  for (let i = 0; i < dunes.length; i += 1) {
    const dune = dunes[i]
    const sand = g.createLinearGradient(0, h * dune.base - h * 0.1, 0, h)
    sand.addColorStop(0, dune.top)
    sand.addColorStop(1, dune.bottom)
    g.fillStyle = sand
    g.fill(curve(dune, time, 0))
    g.fillStyle = 'rgba(48, 26, 14, ' + dune.shade.toFixed(2) + ')'
    g.fill(curve(dune, time, -h * 0.02 - i * 2))
    g.strokeStyle = 'rgba(255, 220, 176, 0.06)'
    g.lineWidth = 1
    g.stroke(curve(dune, time, 0))
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)`,
)

module.exports = {
  'binary-rain': { title: 'Binary rain', html: BINARY_RAIN },
  'calm-sea': { title: 'Calm sea', html: CALM_SEA },
  campfire: { title: 'Campfire', html: CAMPFIRE },
  lightning: { title: 'Lightning', html: LIGHTNING },
  'black-hole': { title: 'Black hole', html: BLACK_HOLE },
  jellyfish: { title: 'Jellyfish', html: JELLYFISH },
  'ribbon-waves': { title: 'Ribbon waves', html: RIBBON_WAVES },
  'dune-shadows': { title: 'Dune shadows', html: DUNE_SHADOWS },
}
