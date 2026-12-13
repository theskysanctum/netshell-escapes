'use strict'

// The catalog's parallax scenes and X-ray pictures bring their own art: it is drawn here, at the
// moment a wallpaper is added, so nothing is shipped beside the app and nothing is downloaded.
// Every picture is the same on every machine, because the random numbers come from the id alone.
//
// A parallax scene is three pictures stacked back to front, each with a clear background above its
// land so the one behind it shows. An X-ray wallpaper is two pictures of the same scene: the base
// that covers the screen, and the same scene in another light, shown under the pointer.

const zlib = require('node:zlib')

// A full HD picture, so it is drawn at the size most screens show and never blown up, and every edge
// is smoothed by the two passes polygon() makes down each row.
const WIDTH = 1920
const HEIGHT = 1080

function seedOf(text) {
  let hash = 2166136261
  for (let index = 0; index < String(text).length; index += 1) {
    hash ^= String(text).charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function randomOf(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function hex(text) {
  const value = parseInt(String(text).slice(1), 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

// One picture: flat RGBA numbers, blended by hand. Everything is a straight alpha between 0 and 1.
class Picture {
  constructor() {
    this.data = new Float32Array(WIDTH * HEIGHT * 4)
  }

  blend(x, y, colour, alpha) {
    if (alpha <= 0 || x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT) return
    const at = (y * WIDTH + x) * 4
    const data = this.data
    const keep = 1 - alpha
    data[at] = data[at] * keep + (colour[0] / 255) * alpha
    data[at + 1] = data[at + 1] * keep + (colour[1] / 255) * alpha
    data[at + 2] = data[at + 2] * keep + (colour[2] / 255) * alpha
    data[at + 3] = data[at + 3] * keep + alpha
  }

  // A colour that runs down the whole picture, from the stops the palette gives.
  sky(stops) {
    const bands = stops.map(([at, colour]) => [at, hex(colour)])
    for (let y = 0; y < HEIGHT; y += 1) {
      const t = y / (HEIGHT - 1)
      let low = bands[0]
      let high = bands[bands.length - 1]
      for (let index = 0; index < bands.length - 1; index += 1) {
        if (t >= bands[index][0] && t <= bands[index + 1][0]) {
          low = bands[index]
          high = bands[index + 1]
        }
      }
      const span = high[0] - low[0] || 1
      const mix = Math.min(1, Math.max(0, (t - low[0]) / span))
      const colour = [0, 1, 2].map((channel) => low[1][channel] + (high[1][channel] - low[1][channel]) * mix)
      for (let x = 0; x < WIDTH; x += 1) this.blend(x, y, colour, 1)
    }
  }

  // A soft round light, such as a sun behind haze.
  glow(cx, cy, radius, colour, alpha) {
    // Whole pixels only: a fractional centre puts every pixel on a fractional index, and a typed
    // array drops those writes, which moved a sun and left a streak beside it.
    const centreX = Math.round(cx)
    const centreY = Math.round(cy)
    const span = Math.ceil(radius)
    const tint = hex(colour)
    for (let y = Math.max(0, centreY - span); y < Math.min(HEIGHT, centreY + span); y += 1) {
      for (let x = Math.max(0, centreX - span); x < Math.min(WIDTH, centreX + span); x += 1) {
        const away = Math.hypot(x - centreX, y - centreY) / radius
        if (away >= 1) continue
        const fall = Math.pow(1 - away, 2.4)
        this.blend(x, y, tint, alpha * fall)
      }
    }
  }

  disc(cx, cy, radius, colour, alpha) {
    const centreX = Math.round(cx)
    const centreY = Math.round(cy)
    const span = Math.ceil(radius) + 1
    const tint = hex(colour)
    for (let y = Math.max(0, centreY - span); y < Math.min(HEIGHT, centreY + span); y += 1) {
      for (let x = Math.max(0, centreX - span); x < Math.min(WIDTH, centreX + span); x += 1) {
        const away = Math.hypot(x - centreX, y - centreY)
        if (away > radius + 1) continue
        const edge = Math.min(1, Math.max(0, radius + 0.5 - away))
        this.blend(x, y, tint, alpha * edge)
      }
    }
  }

  // One row of a shape, with the two end pixels blended by how much of them the shape covers.
  fillRow(y, cuts, tint, alpha) {
    cuts.sort((one, other) => one - other)
    for (let cut = 0; cut + 1 < cuts.length; cut += 2) {
      const from = cuts[cut]
      const to = cuts[cut + 1]
      if (to <= 0 || from >= WIDTH || to <= from) continue
      const first = Math.floor(from)
      const last = Math.floor(to)
      if (first === last) {
        this.blend(first, y, tint, alpha * Math.min(1, to - from))
        continue
      }
      if (first >= 0) this.blend(first, y, tint, alpha * Math.min(1, first + 1 - from))
      for (let x = Math.max(0, first + 1); x < last; x += 1) this.blend(x, y, tint, alpha)
      if (last < WIDTH) this.blend(last, y, tint, alpha * Math.min(1, to - last))
    }
  }

  // A filled shape from a list of points, even-odd rule. Two passes down each row keep a sloped edge
  // from stair-stepping, which is what made the ridges look drawn rather than painted.
  polygon(points, colour, alpha) {
    const tint = hex(colour)
    let top = HEIGHT - 1
    let bottom = 0
    for (const [, y] of points) {
      if (y < top) top = Math.max(0, Math.floor(y))
      if (y > bottom) bottom = Math.min(HEIGHT - 1, Math.ceil(y))
    }
    for (let y = top; y <= bottom; y += 1) {
      for (let pass = 0; pass < 2; pass += 1) {
        const line = y + 0.25 + pass * 0.5
        const cuts = []
        for (let index = 0; index < points.length; index += 1) {
          const a = points[index]
          const b = points[(index + 1) % points.length]
          if ((a[1] <= line && b[1] > line) || (b[1] <= line && a[1] > line)) {
            cuts.push(a[0] + ((line - a[1]) / (b[1] - a[1])) * (b[0] - a[0]))
          }
        }
        if (cuts.length) this.fillRow(y, cuts, tint, alpha * 0.5)
      }
    }
  }

  // A band that fades out downwards, to soften where a ridge meets the haze.
  fade(top, bottom, colour, alphaTop, alphaBottom) {
    const tint = hex(colour)
    const from = Math.max(0, Math.floor(top))
    const to = Math.min(HEIGHT - 1, Math.ceil(bottom))
    for (let y = from; y <= to; y += 1) {
      const t = (y - from) / Math.max(1, to - from)
      const alpha = alphaTop + (alphaBottom - alphaTop) * t
      for (let x = 0; x < WIDTH; x += 1) this.blend(x, y, tint, alpha)
    }
  }
}

// A ridge line: gentle rolling land, with more points on the near layers so they read as closer.
function ridge(random, options) {
  const { base, amp, points = 5, octaves = 3, sharp = 0, step = 4 } = options
  const anchors = []
  for (let octave = 0; octave < octaves; octave += 1) {
    const count = points + octave * 3
    anchors.push(Array.from({ length: count + 2 }, () => random()))
  }
  const line = []
  for (let x = 0; x <= WIDTH; x += step) {
    const t = x / WIDTH
    let sum = 0
    let weight = 1
    let total = 0
    for (let octave = 0; octave < octaves; octave += 1) {
      const picks = anchors[octave]
      const at = t * (picks.length - 2)
      const index = Math.floor(at)
      const part = at - index
      const smooth = part * part * (3 - 2 * part)
      sum += (picks[index] * (1 - smooth) + picks[index + 1] * smooth) * weight
      total += weight
      weight /= 2
    }
    let value = sum / total
    if (sharp) value = Math.pow(value, 1 + sharp)
    line.push([x, HEIGHT * (base + (value - 0.5) * 2 * amp)])
  }
  return line
}

function land(picture, line, colour, alpha) {
  picture.polygon([...line, [WIDTH, HEIGHT + 2], [0, HEIGHT + 2]], colour, alpha)
}

// A row of pines, drawn as triangles so the sky shows between them.
function pines(picture, random, options) {
  const { y, height, colour, alpha, gap = 26, jitter = 0.5, tintSecond } = options
  for (let x = -20; x < WIDTH + 20; x += gap) {
    const tall = height * (0.55 + random() * 0.9)
    const wide = gap * (1.1 + random() * 0.5)
    const foot = y + (random() - 0.5) * height * jitter
    picture.polygon(
      [
        [x, foot],
        [x + wide / 2, foot - tall],
        [x + wide, foot],
      ],
      colour,
      alpha,
    )
    if (tintSecond) {
      picture.polygon(
        [
          [x + wide * 0.15, foot],
          [x + wide * 0.5, foot - tall * 0.75],
          [x + wide * 0.8, foot],
        ],
        tintSecond,
        alpha,
      )
    }
  }
}

// Stars: small dots of light, denser near the top of the sky.
function stars(picture, random, count, alpha) {
  for (let index = 0; index < count; index += 1) {
    const x = Math.floor(random() * WIDTH)
    const y = Math.floor(Math.pow(random(), 1.4) * HEIGHT * 0.62)
    const bright = alpha * (0.35 + random() * 0.65)
    const size = random() > 0.92 ? 2 : 1
    for (let dy = 0; dy < size; dy += 1) {
      for (let dx = 0; dx < size; dx += 1) {
        picture.blend(x + dx, y + dy, [255, 250, 235], bright)
      }
    }
  }
}

// A band of light under the shiny surface: the sun or moon path on water.
function reflection(picture, random, options) {
  const { horizon, colour, alpha, spread = 0.35 } = options
  const tint = hex(colour)
  for (let y = horizon; y < HEIGHT; y += 1) {
    const depth = (y - horizon) / Math.max(1, HEIGHT - horizon)
    const width = WIDTH * (0.04 + depth * spread) * (0.7 + random() * 0.5)
    const centre = WIDTH * 0.5 + (random() - 0.5) * WIDTH * 0.04
    const row = alpha * (1 - depth * 0.85) * (0.5 + random() * 0.6)
    for (let x = Math.floor(centre - width / 2); x < centre + width / 2; x += 1) {
      picture.blend(x, y, tint, row * (0.4 + random() * 0.6))
    }
  }
}

// --- The scenes ----------------------------------------------------------------------------------

function skyOf(picture, palette) {
  picture.sky(palette.sky)
  if (palette.stars) stars(picture, randomOf(seedOf(palette.id)), palette.stars, 0.85)
}

function sceneMountains(layers, random, palette) {
  const [back, middle, front] = layers
  skyOf(back, palette)
  if (palette.sun) {
    const [x, y, radius, colour, alpha] = palette.sun
    back.glow(WIDTH * x, HEIGHT * y, WIDTH * radius * 3.2, colour, alpha * 0.5)
    back.disc(WIDTH * x, HEIGHT * y, WIDTH * radius, colour, alpha)
  }
  if (palette.sea) reflection(back, random, { horizon: HEIGHT * palette.sea, colour: palette.reflect || '#cfe3ee', alpha: 0.4 })
  if (palette.far) {
    land(middle, ridge(random, palette.far), palette.far.colour, palette.far.alpha || 1)
    if (palette.haze) middle.fade(HEIGHT * (palette.far.base - palette.far.amp), HEIGHT, palette.haze, 0.0, 0.5)
  }
  if (palette.near) {
    land(front, ridge(random, palette.near), palette.near.colour, 1)
  }
}

function sceneForest(layers, random, palette) {
  const [back, middle, front] = layers
  skyOf(back, palette)
  if (palette.sun) {
    const [x, y, radius, colour, alpha] = palette.sun
    back.glow(WIDTH * x, HEIGHT * y, WIDTH * radius * 3, colour, alpha * 0.45)
    back.disc(WIDTH * x, HEIGHT * y, WIDTH * radius, colour, alpha)
  }
  if (palette.far) {
    land(middle, ridge(random, { base: palette.far.base, amp: palette.far.amp, points: 3 }), palette.far.colour, 1)
    pines(middle, random, { y: HEIGHT * (palette.far.base + 0.02), height: HEIGHT * 0.1, colour: palette.far.tree, alpha: 1, gap: 22 })
  }
  if (palette.near) {
    land(front, ridge(random, { base: palette.near.base, amp: palette.near.amp, points: 4 }), palette.near.colour, 1)
    pines(front, random, { y: HEIGHT * (palette.near.base + 0.04), height: HEIGHT * 0.19, colour: palette.near.tree, alpha: 1, gap: 44 })
  }
}

function sceneDunes(layers, random, palette) {
  const [back, middle, front] = layers
  skyOf(back, palette)
  if (palette.sun) {
    const [x, y, radius, colour, alpha] = palette.sun
    back.glow(WIDTH * x, HEIGHT * y, WIDTH * radius * 3.6, colour, alpha * 0.55)
    back.disc(WIDTH * x, HEIGHT * y, WIDTH * radius, colour, alpha)
  }
  if (palette.far) {
    land(middle, ridge(random, { base: palette.far.base, amp: palette.far.amp, points: 3, octaves: 2, sharp: 0.6 }), palette.far.colour, 1)
    middle.fade(HEIGHT * (palette.far.base - 0.02), HEIGHT, palette.far.shadow || '#000000', 0, 0.22)
  }
  if (palette.near) {
    land(front, ridge(random, { base: palette.near.base, amp: palette.near.amp, points: 2, octaves: 2, sharp: 0.8 }), palette.near.colour, 1)
    front.fade(HEIGHT * (palette.near.base - 0.04), HEIGHT, palette.near.shadow || '#000000', 0, 0.3)
  }
}

function sceneOcean(layers, random, palette) {
  const [back, middle, front] = layers
  skyOf(back, palette)
  if (palette.sun) {
    const [x, y, radius, colour, alpha] = palette.sun
    back.glow(WIDTH * x, HEIGHT * y, WIDTH * radius * 3.4, colour, alpha * 0.5)
    back.disc(WIDTH * x, HEIGHT * y, WIDTH * radius, colour, alpha)
  }
  const horizon = HEIGHT * (palette.horizon || 0.62)
  back.fade(horizon, HEIGHT, palette.sea, 0.85, 0.95)
  reflection(back, random, { horizon, colour: palette.reflect || '#dfeef5', alpha: 0.5 })
  if (palette.near) {
    land(front, ridge(random, palette.near), palette.near.colour, 1)
  }
  if (palette.far) {
    land(middle, ridge(random, palette.far), palette.far.colour, 1)
  }
}

function blocks(picture, random, options) {
  const { foot, colour, alpha, minHeight, maxHeight, windows } = options
  let x = -40
  while (x < WIDTH + 40) {
    const width = 34 + random() * 92
    const height = HEIGHT * (minHeight + random() * (maxHeight - minHeight))
    const top = foot - height
    picture.polygon(
      [
        [x, foot],
        [x, top],
        [x + width, top],
        [x + width, foot],
      ],
      colour,
      alpha,
    )
    if (windows && random() > 0.15) {
      // Windows are small blocks, not single dots: a dot is lost when the picture is scaled down.
      for (let wy = top + 16; wy < foot - 16; wy += 28) {
        for (let wx = x + 10; wx < x + width - 16; wx += 22) {
          if (random() > 0.5) {
            const lit = windows.alpha * (0.35 + random() * 0.65)
            for (let dy = 0; dy < 3; dy += 1) {
              for (let dx = 0; dx < 5; dx += 1) {
                picture.blend(Math.round(wx + dx), Math.round(wy + dy), hex(windows.colour), lit)
              }
            }
          }
        }
      }
    }
    x += width + 6 + random() * 14
  }
}

function sceneCity(layers, random, palette) {
  const [back, middle, front] = layers
  skyOf(back, palette)
  if (palette.sun) {
    const [x, y, radius, colour, alpha] = palette.sun
    back.glow(WIDTH * x, HEIGHT * y, WIDTH * radius * 3.4, colour, alpha * 0.4)
    back.disc(WIDTH * x, HEIGHT * y, WIDTH * radius, colour, alpha)
  }
  if (palette.far) {
    blocks(middle, random, {
      foot: HEIGHT * (palette.far.base || 0.86),
      colour: palette.far.colour,
      alpha: 1,
      minHeight: palette.far.minHeight || 0.12,
      maxHeight: palette.far.maxHeight || 0.3,
      windows: palette.far.windows,
    })
  }
  if (palette.near) {
    blocks(front, random, {
      foot: HEIGHT + 4,
      colour: palette.near.colour,
      alpha: 1,
      minHeight: palette.near.minHeight || 0.24,
      maxHeight: palette.near.maxHeight || 0.52,
      windows: palette.near.windows,
    })
  }
}

function sceneAurora(layers, random, palette) {
  const [back, middle, front] = layers
  skyOf(back, palette)
  const bands = palette.ribbons || [
    { colour: '#3ee8b0', base: 0.24, amp: 0.1, alpha: 0.34 },
    { colour: '#4cc9ff', base: 0.34, amp: 0.12, alpha: 0.26 },
  ]
  for (const band of bands) {
    const line = ridge(random, { base: band.base, amp: band.amp, points: 3, octaves: 2 })
    const tint = hex(band.colour)
    for (let index = 0; index < line.length - 1; index += 1) {
      const [x, y] = line[index]
      const height = HEIGHT * (0.18 + random() * 0.2)
      for (let step = 0; step < height; step += 1) {
        const fade = 1 - step / height
        const alpha = band.alpha * fade * 0.9
        middle.blend(Math.round(x), Math.round(y + step), tint, alpha)
        // A softer edge beside each curtain, so it glows instead of reading as a line.
        middle.blend(Math.round(x) + 1, Math.round(y + step), tint, alpha * 0.35)
        middle.blend(Math.round(x) - 1, Math.round(y + step), tint, alpha * 0.35)
      }
    }
  }
  if (palette.near) land(front, ridge(random, palette.near), palette.near.colour, 1)
}

function sceneCave(layers, random, palette) {
  const [back, middle, front] = layers
  back.sky(palette.sky)
  // A shaft of light, wider at the bottom.
  const top = palette.shaft
  if (top) {
    const tint = hex(top.colour)
    for (let y = 0; y < HEIGHT * 0.8; y += 1) {
      const spread = WIDTH * (0.03 + (y / HEIGHT) * 0.16)
      const centre = WIDTH * top.x + (y / HEIGHT) * WIDTH * 0.08
      const alpha = top.alpha * (1 - y / (HEIGHT * 0.85))
      for (let x = Math.floor(centre - spread); x < centre + spread; x += 1) {
        back.blend(x, y, tint, alpha * 0.5)
      }
    }
  }
  // Rock walls on both sides, drawn down from the top corners.
  const left = [[0, 0]]
  const right = [[WIDTH, 0]]
  for (let y = 0; y <= HEIGHT; y += 20) {
    left.push([WIDTH * (0.06 + random() * 0.1), y])
    right.push([WIDTH * (0.94 - random() * 0.1), y])
  }
  middle.polygon([...left, [0, HEIGHT + 2]], palette.rock, 1)
  middle.polygon([...right, [WIDTH, HEIGHT + 2]], palette.rock, 1)
  middle.fade(0, HEIGHT * 0.3, palette.rock, 0.85, 0)
  // The pool at the bottom.
  const pool = HEIGHT * (palette.pool || 0.72)
  front.fade(pool, HEIGHT, palette.water, 0.9, 1)
  if (top) {
    reflection(front, random, { horizon: pool + 10, colour: top.colour, alpha: 0.35, spread: 0.12 })
  }
}

function sceneSpace(layers, random, palette) {
  const [back, middle, front] = layers
  back.sky(palette.sky)
  stars(back, random, palette.starCount || 520, 1)
  if (palette.planet) {
    const [x, y, radius, light, dark] = palette.planet
    const cx = WIDTH * x
    const cy = HEIGHT * y
    const size = WIDTH * radius
    for (let py = Math.max(0, Math.floor(cy - size)); py < Math.min(HEIGHT, cy + size); py += 1) {
      for (let px = Math.max(0, Math.floor(cx - size)); px < Math.min(WIDTH, cx + size); px += 1) {
        const away = Math.hypot(px - cx, py - cy)
        if (away > size) continue
        const mix = Math.min(1, Math.max(0, (px - (cx - size)) / (size * 2)))
        const colour = [0, 1, 2].map((channel) => {
          const from = hex(dark)[channel]
          const to = hex(light)[channel]
          return from + (to - from) * mix
        })
        back.blend(px, py, colour, Math.min(1, size + 0.5 - away))
      }
    }
    if (palette.ring) {
      const tint = hex(palette.ring)
      for (let angle = 0; angle < Math.PI * 2; angle += 0.0015) {
        const rx = size * 1.75
        const ry = size * 0.42
        const px = Math.round(cx + Math.cos(angle) * rx)
        const py = Math.round(cy + Math.sin(angle) * ry)
        back.blend(px, py, tint, 0.5)
        back.blend(px, py + 1, tint, 0.22)
      }
    }
  }
  if (palette.front) {
    land(front, ridge(random, palette.front), palette.front.colour, 1)
  }
}

// --- The catalog's art-based entries --------------------------------------------------------------

const MOUNTAINS = sceneMountains
const FOREST = sceneForest
const DUNES = sceneDunes
const OCEAN = sceneOcean
const CITY = sceneCity
const AURORA = sceneAurora
const CAVE = sceneCave
const SPACE = sceneSpace

// Twelve parallax scenes: three pictures each, the first the back of the scene.
const PARALLAX = {
  'misty-mountains': {
    title: 'Misty mountains',
    scene: MOUNTAINS,
    palette: {
      sky: [[0, '#0d1a28'], [0.55, '#2b4459'], [1, '#93b6c8']],
      sun: [0.28, 0.22, 0.045, '#fbf6e8', 0.65],
      haze: '#a8c6d4',
      far: { base: 0.58, amp: 0.1, points: 4, colour: '#557488', alpha: 1 },
      near: { base: 0.76, amp: 0.14, points: 5, sharp: 0.8, colour: '#16222e' },
    },
  },
  'snowy-peaks': {
    title: 'Snowy peaks',
    scene: MOUNTAINS,
    palette: {
      sky: [[0, '#0a1424'], [0.5, '#35506e'], [1, '#cfe0ec']],
      sun: [0.68, 0.2, 0.05, '#fdf6e3', 0.7],
      haze: '#dbe8f2',
      far: { base: 0.55, amp: 0.16, points: 5, sharp: 1.1, colour: '#8ba8c0', alpha: 1 },
      near: { base: 0.78, amp: 0.18, points: 6, sharp: 1.2, colour: '#2a3d51' },
    },
  },
  'aurora-ridge': {
    title: 'Aurora ridge',
    scene: AURORA,
    palette: {
      sky: [[0, '#04070f'], [0.6, '#0b1a2b'], [1, '#16324a']],
      stars: 240,
      ribbons: [
        { colour: '#43e6a8', base: 0.26, amp: 0.09, alpha: 0.5 },
        { colour: '#4cc9ff', base: 0.38, amp: 0.11, alpha: 0.34 },
        { colour: '#a78bfa', base: 0.5, amp: 0.08, alpha: 0.22 },
      ],
      near: { base: 0.8, amp: 0.09, points: 4, colour: '#060b13' },
    },
  },
  'volcanic-ridge': {
    title: 'Volcanic ridge',
    scene: MOUNTAINS,
    palette: {
      sky: [[0, '#170a0b'], [0.5, '#3f201a'], [1, '#b4552f']],
      sun: [0.5, 0.62, 0.055, '#ffb27a', 0.5],
      haze: '#6b3a26',
      far: { base: 0.62, amp: 0.12, points: 4, sharp: 0.9, colour: '#3a1f1c', alpha: 1 },
      near: { base: 0.8, amp: 0.13, points: 5, sharp: 1, colour: '#110708' },
    },
  },
  'canyon-layers': {
    title: 'Canyon layers',
    scene: MOUNTAINS,
    palette: {
      sky: [[0, '#2a1a14'], [0.55, '#7b4b31'], [1, '#d9a06b']],
      sun: [0.62, 0.35, 0.035, '#ffe3b0', 0.55],
      haze: '#c98d5c',
      far: { base: 0.6, amp: 0.06, points: 3, colour: '#8a563a', alpha: 1 },
      near: { base: 0.8, amp: 0.08, points: 4, sharp: 0.5, colour: '#2f1c14' },
    },
  },
  'rolling-hills': {
    title: 'Rolling hills',
    scene: MOUNTAINS,
    palette: {
      sky: [[0, '#0d1a26'], [0.5, '#29455c'], [1, '#9dc0a8']],
      sun: [0.32, 0.3, 0.04, '#f6f1d6', 0.5],
      haze: '#b9d3bd',
      far: { base: 0.66, amp: 0.07, points: 3, colour: '#3a6150', alpha: 1 },
      near: { base: 0.84, amp: 0.08, points: 3, colour: '#16281f' },
    },
  },
  'desert-dunes': {
    title: 'Desert dunes',
    scene: DUNES,
    palette: {
      sky: [[0, '#1b2a44'], [0.5, '#8a6a4d'], [1, '#e6c89a']],
      sun: [0.7, 0.36, 0.045, '#ffe9c0', 0.75],
      far: { base: 0.66, amp: 0.05, colour: '#b0855c', shadow: '#5b3f27' },
      near: { base: 0.85, amp: 0.06, colour: '#6b4a30', shadow: '#2b1c10' },
    },
  },
  'dune-night': {
    title: 'Dunes at night',
    scene: DUNES,
    palette: {
      sky: [[0, '#05080f'], [0.55, '#101c2c'], [1, '#2b3a53']],
      sun: [0.24, 0.24, 0.035, '#e8eef8', 0.8],
      far: { base: 0.66, amp: 0.05, colour: '#29374c', shadow: '#060a12' },
      near: { base: 0.85, amp: 0.06, colour: '#0d1520', shadow: '#000000' },
    },
  },
  'pine-valley': {
    title: 'Pine valley',
    scene: FOREST,
    palette: {
      sky: [[0, '#0a1219'], [0.5, '#22374a'], [1, '#8fb0a6']],
      sun: [0.5, 0.28, 0.035, '#e9f2e3', 0.55],
      far: { base: 0.6, amp: 0.06, colour: '#2c443a', tree: '#22372e' },
      near: { base: 0.82, amp: 0.05, colour: '#0b1512', tree: '#0a1210' },
    },
  },
  'forest-path': {
    title: 'Forest path',
    scene: FOREST,
    palette: {
      sky: [[0, '#101a12'], [0.5, '#2a3d2a'], [1, '#9aa86a']],
      sun: [0.6, 0.3, 0.03, '#fff3c4', 0.6],
      far: { base: 0.62, amp: 0.05, colour: '#2b3f2a', tree: '#243521' },
      near: { base: 0.84, amp: 0.04, colour: '#111a11', tree: '#0e160e' },
    },
  },
  'ocean-cliffs': {
    title: 'Ocean cliffs',
    scene: OCEAN,
    palette: {
      sky: [[0, '#0b1622'], [0.45, '#2b4a63'], [1, '#a9c4cd']],
      sun: [0.66, 0.3, 0.04, '#fdf1d8', 0.7],
      horizon: 0.63,
      sea: '#183246',
      reflect: '#eadfc4',
      far: { base: 0.6, amp: 0.08, points: 4, colour: '#1d3446', alpha: 1 },
      near: { base: 0.8, amp: 0.1, points: 5, sharp: 0.9, colour: '#0a1119' },
    },
  },
  'city-skyline': {
    title: 'City skyline',
    scene: CITY,
    palette: {
      sky: [[0, '#0b1020'], [0.5, '#332a4a'], [1, '#b98a7a']],
      sun: [0.24, 0.4, 0.03, '#ffd9a8', 0.5],
      far: { base: 0.88, colour: '#2a2740', minHeight: 0.1, maxHeight: 0.26, windows: { colour: '#ffd9a0', alpha: 0.5 } },
      near: { colour: '#0d0e18', minHeight: 0.22, maxHeight: 0.48, windows: { colour: '#ffd9a0', alpha: 0.75 } },
    },
  },
}

// Eight X-ray pictures: the same scene twice, once as the base and once as the reveal.
const XRAY = {
  'night-city': {
    title: 'Night and day city',
    scene: CITY,
    base: {
      sky: [[0, '#070b16'], [0.5, '#16213a'], [1, '#3d4a66']],
      stars: 110,
      sun: [0.2, 0.22, 0.02, '#ffe6b0', 0.6],
      far: { base: 0.88, colour: '#1a1f33', minHeight: 0.1, maxHeight: 0.26, windows: { colour: '#ffd9a0', alpha: 0.6 } },
      near: { colour: '#080a12', minHeight: 0.22, maxHeight: 0.48, windows: { colour: '#ffcf8a', alpha: 0.9 } },
    },
    reveal: {
      sky: [[0, '#6fa8cf'], [0.55, '#a8cbe0'], [1, '#e4eef4']],
      sun: [0.2, 0.22, 0.025, '#fffdf2', 0.9],
      far: { base: 0.88, colour: '#9aacbb', minHeight: 0.1, maxHeight: 0.26 },
      near: { colour: '#5d6c7c', minHeight: 0.22, maxHeight: 0.48 },
    },
  },
  'winter-forest': {
    title: 'Winter and summer forest',
    scene: FOREST,
    base: {
      sky: [[0, '#0b1420'], [0.5, '#22384a'], [1, '#93b0c2']],
      sun: [0.5, 0.24, 0.03, '#eaf4ff', 0.5],
      far: { base: 0.6, amp: 0.05, colour: '#33465a', tree: '#2b3c4e' },
      near: { base: 0.84, amp: 0.04, colour: '#0d161f', tree: '#0a121a' },
    },
    reveal: {
      sky: [[0, '#7fb2d0'], [0.5, '#c6dcea'], [1, '#eef6e6']],
      sun: [0.5, 0.24, 0.03, '#fffde8', 0.9],
      far: { base: 0.6, amp: 0.05, colour: '#3f6b4a', tree: '#2f5d3c' },
      near: { base: 0.84, amp: 0.04, colour: '#1d3a25', tree: '#16301c' },
    },
  },
  'desert-heat': {
    title: 'Desert night and noon',
    scene: DUNES,
    base: {
      sky: [[0, '#04080f'], [0.55, '#0f1b29'], [1, '#283747']],
      sun: [0.26, 0.24, 0.035, '#e8eef8', 0.8],
      far: { base: 0.66, amp: 0.05, colour: '#26344a', shadow: '#050a12' },
      near: { base: 0.85, amp: 0.06, colour: '#0c131d', shadow: '#000000' },
    },
    reveal: {
      sky: [[0, '#3f8fd0'], [0.55, '#a9d1e8'], [1, '#f3e2bd']],
      sun: [0.26, 0.24, 0.04, '#fffdf0', 1],
      far: { base: 0.66, amp: 0.05, colour: '#d3ab74', shadow: '#8d6a3f' },
      near: { base: 0.85, amp: 0.06, colour: '#b0814b', shadow: '#6b4a28' },
    },
  },
  'ocean-tide': {
    title: 'Ocean night and day',
    scene: OCEAN,
    base: {
      sky: [[0, '#050b14'], [0.45, '#122133'], [1, '#31465c']],
      sun: [0.3, 0.24, 0.04, '#eaf2fa', 0.8],
      horizon: 0.63,
      sea: '#0a1826',
      reflect: '#cfe0ee',
      far: { base: 0.58, amp: 0.06, points: 3, colour: '#16293a', alpha: 1 },
      near: { base: 0.82, amp: 0.05, points: 3, colour: '#050b12' },
    },
    reveal: {
      sky: [[0, '#4f9ad2'], [0.5, '#a5cde4'], [1, '#e9f4f7']],
      sun: [0.3, 0.24, 0.035, '#fffdf0', 0.95],
      horizon: 0.63,
      sea: '#2f6f92',
      reflect: '#fdf6de',
      far: { base: 0.58, amp: 0.06, points: 3, colour: '#4d7f96', alpha: 1 },
      near: { base: 0.82, amp: 0.05, points: 3, colour: '#1c3d4d' },
    },
  },
  'cave-dark': {
    title: 'Dark and lit cave',
    scene: CAVE,
    base: {
      sky: [[0, '#04060a'], [1, '#0a0f14']],
      rock: '#020406',
      water: '#04080c',
      pool: 0.74,
      shaft: { x: 0.52, colour: '#4a7288', alpha: 0.45 },
    },
    reveal: {
      sky: [[0, '#122430'], [1, '#26485a']],
      rock: '#16262f',
      water: '#24566a',
      pool: 0.74,
      shaft: { x: 0.52, colour: '#dff2fa', alpha: 0.9 },
    },
  },
  'mountain-dusk': {
    title: 'Dusk and dawn peaks',
    scene: MOUNTAINS,
    base: {
      sky: [[0, '#1a1230'], [0.5, '#4a2c45'], [1, '#b06a5a']],
      sun: [0.72, 0.5, 0.03, '#ffcc9a', 0.5],
      haze: '#9a6a72',
      far: { base: 0.58, amp: 0.16, points: 5, sharp: 1.1, colour: '#5a4459', alpha: 1 },
      near: { base: 0.8, amp: 0.17, points: 6, sharp: 1.2, colour: '#1c1424' },
    },
    reveal: {
      sky: [[0, '#2b3f66'], [0.5, '#7c8fb0'], [1, '#f3d9c0']],
      sun: [0.72, 0.5, 0.035, '#fff2d0', 0.9],
      haze: '#e6d2c8',
      far: { base: 0.58, amp: 0.16, points: 5, sharp: 1.1, colour: '#8a9db8', alpha: 1 },
      near: { base: 0.8, amp: 0.17, points: 6, sharp: 1.2, colour: '#3f4d66' },
    },
  },
  'meadow-fog': {
    title: 'Foggy and sunny meadow',
    scene: DUNES,
    base: {
      sky: [[0, '#1b2430'], [0.6, '#43525e'], [1, '#8e9aa2']],
      sun: [0.5, 0.42, 0.02, '#cfd8dd', 0.4],
      far: { base: 0.7, amp: 0.04, colour: '#5f6b70', shadow: '#39434a' },
      near: { base: 0.88, amp: 0.04, colour: '#39434a', shadow: '#1d252b' },
    },
    reveal: {
      sky: [[0, '#3f8fd0'], [0.6, '#a9d1e8'], [1, '#eaf5cf']],
      sun: [0.5, 0.42, 0.035, '#fffde8', 0.95],
      far: { base: 0.7, amp: 0.04, colour: '#7aa85f', shadow: '#4d7a3a' },
      near: { base: 0.88, amp: 0.04, colour: '#4d7a3a', shadow: '#2c4d20' },
    },
  },
  'space-void': {
    title: 'Space and planet',
    scene: SPACE,
    base: {
      sky: [[0, '#02030a'], [1, '#070b18']],
      starCount: 620,
    },
    reveal: {
      sky: [[0, '#050814'], [1, '#0d1730']],
      starCount: 160,
      planet: [0.5, 0.5, 0.085, '#d8b48a', '#3a2218'],
      ring: '#c9b5a0',
      front: { base: 0.94, amp: 0.02, points: 2, colour: '#1a120c' },
    },
  },
}

// --- Writing the pictures -----------------------------------------------------------------------

// The CRC every PNG chunk ends with, made here so an older Node without zlib.crc32 still writes a
// picture a browser will open.
const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n += 1) {
    let value = n
    for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
    table[n] = value >>> 0
  }
  return table
})()

function crc32(buffer) {
  let value = 0xffffffff
  for (let index = 0; index < buffer.length; index += 1) {
    value = CRC_TABLE[(value ^ buffer[index]) & 255] ^ (value >>> 8)
  }
  return (value ^ 0xffffffff) >>> 0
}

function png(picture) {
  const rows = HEIGHT
  const raw = Buffer.alloc((WIDTH * 4 + 1) * rows)
  for (let y = 0; y < rows; y += 1) {
    const at = y * (WIDTH * 4 + 1)
    raw[at] = 0
    for (let x = 0; x < WIDTH; x += 1) {
      const from = (y * WIDTH + x) * 4
      const alpha = picture.data[from + 3]
      const to = at + 1 + x * 4
      if (alpha <= 0) {
        raw[to] = 0
        raw[to + 1] = 0
        raw[to + 2] = 0
        raw[to + 3] = 0
        continue
      }
      const scale = Math.min(1, alpha)
      raw[to] = Math.round(Math.min(1, picture.data[from] / scale) * 255)
      raw[to + 1] = Math.round(Math.min(1, picture.data[from + 1] / scale) * 255)
      raw[to + 2] = Math.round(Math.min(1, picture.data[from + 2] / scale) * 255)
      raw[to + 3] = Math.round(scale * 255)
    }
  }
  const chunk = (kind, data) => {
    const length = Buffer.alloc(4)
    length.writeUInt32BE(data.length, 0)
    const body = Buffer.concat([Buffer.from(kind, 'ascii'), data])
    const crc = Buffer.alloc(4)
    crc.writeUInt32BE(crc32(body), 0)
    return Buffer.concat([length, body, crc])
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(WIDTH, 0)
  header.writeUInt32BE(HEIGHT, 4)
  header[8] = 8
  header[9] = 6
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function layerSet() {
  return [new Picture(), new Picture(), new Picture()]
}

function flatten(layers) {
  const out = new Picture()
  for (const layer of layers) {
    for (let index = 0; index < layer.data.length; index += 4) {
      const alpha = layer.data[index + 3]
      if (alpha <= 0) continue
      out.data[index] = out.data[index] * (1 - alpha) + layer.data[index]
      out.data[index + 1] = out.data[index + 1] * (1 - alpha) + layer.data[index + 1]
      out.data[index + 2] = out.data[index + 2] * (1 - alpha) + layer.data[index + 2]
      out.data[index + 3] = out.data[index + 3] * (1 - alpha) + alpha
    }
  }
  return out
}

// The files a catalog entry needs, as name to buffer. A parallax scene gets three pictures and an
// X-ray picture gets the two that are drawn one over the other.
function pictures(id) {
  const key = String(id)
  const scene = PARALLAX[key]
  if (scene) {
    const layers = layerSet()
    const random = randomOf(seedOf(key))
    scene.scene(layers, random, { ...scene.palette, id: key })
    const files = {}
    layers.forEach((layer, index) => {
      files[`layer-${String(index + 1).padStart(2, '0')}.png`] = png(layer)
    })
    return files
  }
  const pair = XRAY[key]
  if (!pair) return null
  const random = randomOf(seedOf(key))
  const baseLayers = layerSet()
  pair.scene(baseLayers, random, { ...pair.base, id: `${key}-base` })
  const revealRandom = randomOf(seedOf(key))
  const revealLayers = layerSet()
  pair.scene(revealLayers, revealRandom, { ...pair.reveal, id: `${key}-reveal` })
  return {
    'asset.png': png(flatten(baseLayers)),
    'reveal.png': png(flatten(revealLayers)),
  }
}

module.exports = { PARALLAX, XRAY, pictures }
