'use strict'

// Draws one wallpaper: an image, a looping video, or a web page in a frame. Application wallpapers
// are their own program windows, so this page only names them.
//
// A wallpaper with an audio reaction is moved here: the sound is measured in this page, the numbers
// are sent into the frame, and the frame (or the picture, or the video) is scaled, glowed or faded by
// the band the user picked in the editor.

const stage = document.getElementById('stage')
const audio = window.EscapesAudio
let current = null
let media = null
let effectFrame = 0
// Where the pointer is, and where the scene has caught up to. The second pair is what is drawn, so
// the scene glides to the pointer instead of jumping with every sample.
const pointer = { x: 0.5, y: 0.5 }
const shown = { x: 0.5, y: 0.5 }
let pointerFrame = 0

function note(text) {
  const element = document.createElement('p')
  element.className = 'note'
  element.textContent = text
  stage.append(element)
}

// A picture that cannot be read leaves the reason on the screen instead of a blank scene.
function broken(text) {
  if (!current) return
  stopPointer()
  stopEffect()
  media = null
  stage.textContent = ''
  note(text)
}

function stopPointer() {
  if (pointerFrame) cancelAnimationFrame(pointerFrame)
  pointerFrame = 0
}

// One loop for both kinds: a parallax stack moves each layer by its own depth, and an X-ray picture
// moves its soft circle to the pointer.
function runPointer() {
  stopPointer()
  if (!media || !current) return
  const draw = () => {
    shown.x += (pointer.x - shown.x) * 0.12
    shown.y += (pointer.y - shown.y) * 0.12
    if (current.type === 'parallax') {
      const width = innerWidth
      const height = innerHeight
      for (const layer of media.querySelectorAll('img')) {
        const depth = Number(layer.dataset.depth || '0.5')
        const dx = (shown.x - 0.5) * depth * width * -0.06
        const dy = (shown.y - 0.5) * depth * height * -0.045
        layer.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(1.06)`
      }
    } else if (current.type === 'xray') {
      const reveal = media.querySelector('.xray-reveal')
      if (reveal) {
        reveal.style.setProperty('--xray-x', `${(shown.x * 100).toFixed(3)}%`)
        reveal.style.setProperty('--xray-y', `${(shown.y * 100).toFixed(3)}%`)
      }
    }
    pointerFrame = requestAnimationFrame(draw)
  }
  pointerFrame = requestAnimationFrame(draw)
}

function stopEffect() {
  if (effectFrame) cancelAnimationFrame(effectFrame)
  effectFrame = 0
  if (media && audio) audio.applyEffect(media, null)
}

// One loop for the effect: the analyser is read elsewhere, this only puts its numbers on the element.
function runEffect(config) {
  stopEffect()
  if (!audio || !media || !config || !config.on) return
  // The capture itself is the panel's to start: this only draws the numbers once they arrive.
  const step = () => {
    audio.applyEffect(media, config)
    effectFrame = requestAnimationFrame(step)
  }
  effectFrame = requestAnimationFrame(step)
}

// --- The sound on the scene, and what this PC is doing -------------------------------------------
//
// Thirty-five of the catalog's wallpapers answer the sound the panel measures, each in one of three
// quiet ways: a light that rises from the bottom edge, a vignette that eases on the beat, or a wash of
// colour that drifts across the picture. Eighteen of those also say what is playing, and say what this
// PC is doing instead when no player holds the sound.
const REACTIVE = new Set([
  // The five shipped first.
  'aurora',
  'starfield',
  'waves',
  'pulse',
  'quiet-clock',
  // Web scenes.
  'rain-room',
  'deep-sea',
  'lava-lamp',
  'snowfall',
  'clock-dial',
  'plasma-ball',
  'warp-tunnel',
  'calm-sea',
  'campfire',
  'jellyfish',
  'ribbon-waves',
  'orbit-rings',
  'candle-light',
  'koi-pond',
  'butterfly-field',
  'moonrise',
  'string-lights',
  'star-map',
  'lanterns',
  'meteors',
  // Parallax scenes.
  'misty-mountains',
  'snowy-peaks',
  'aurora-ridge',
  'ocean-cliffs',
  'city-skyline',
  'pine-valley',
  // X-ray pictures.
  'night-city',
  'winter-forest',
  'ocean-tide',
  'mountain-dusk',
])

// Half of those, rounded up: the ones that also carry a line of words.
const AWARE = new Set([
  'quiet-clock',
  'aurora',
  'starfield',
  'rain-room',
  'deep-sea',
  'calm-sea',
  'campfire',
  'koi-pond',
  'moonrise',
  'string-lights',
  'star-map',
  'lanterns',
  'misty-mountains',
  'city-skyline',
  'ocean-cliffs',
  'winter-forest',
  'ocean-tide',
  'mountain-dusk',
])

let veil = null
let veilCtx = null
let awareLine = null
let reactFrame = 0
let reactLook = 'edge'
let reactHue = 200
let reactLevel = 0
let reactPulse = 0
let stats = null
let track = null

function hashOf(text) {
  let hash = 0
  for (const char of String(text)) hash = (hash * 31 + char.codePointAt(0)) % 1000003
  return hash
}

function stopReact() {
  if (reactFrame) cancelAnimationFrame(reactFrame)
  reactFrame = 0
  if (veil && veil.parentNode) veil.parentNode.removeChild(veil)
  if (awareLine && awareLine.parentNode) awareLine.parentNode.removeChild(awareLine)
  veil = null
  veilCtx = null
  awareLine = null
  reactLevel = 0
  reactPulse = 0
}

// Each wallpaper keeps its own look and its own faint colour, taken from its id, so the same scene
// always answers the sound the same way.
function mountReact(info) {
  stopReact()
  if (!info) return
  const id = String(info.id || '')
  if (REACTIVE.has(id)) {
    const hash = hashOf(id)
    reactLook = ['edge', 'corner', 'wash'][hash % 3]
    reactHue = hash % 360
    veil = document.createElement('canvas')
    veil.id = 'react'
    veil.setAttribute('aria-hidden', 'true')
    document.body.append(veil)
    veilCtx = veil.getContext('2d')
    reactFrame = requestAnimationFrame(paintReact)
  }
  if (AWARE.has(id)) {
    awareLine = document.createElement('p')
    awareLine.id = 'aware'
    awareLine.setAttribute('aria-live', 'off')
    document.body.append(awareLine)
    paintAware()
  }
}

function paintReact(now) {
  reactFrame = requestAnimationFrame(paintReact)
  if (!veil || !veilCtx) return
  const width = innerWidth
  const height = innerHeight
  const scale = Math.min(2, devicePixelRatio || 1)
  if (veil.width !== Math.floor(width * scale) || veil.height !== Math.floor(height * scale)) {
    veil.width = Math.floor(width * scale)
    veil.height = Math.floor(height * scale)
  }
  veilCtx.setTransform(scale, 0, 0, scale, 0, 0)
  const data = audio && audio.data ? audio.data : null
  const listening = Boolean(data && data.listening)
  const wanted = listening ? Math.min(1, Math.sqrt(Math.max(0, Number(data.level) || 0))) : 0
  reactLevel += (wanted - reactLevel) * 0.06
  if (listening && data.beat) reactPulse = 1
  reactPulse *= 0.9
  veilCtx.clearRect(0, 0, width, height)
  // Silence draws nothing at all, so a quiet room leaves the picture exactly as it is.
  if (reactLevel < 0.002 && reactPulse < 0.01) return
  const light = 'hsla(' + reactHue + ', 72%, 64%, '
  if (reactLook === 'edge') {
    const radius = height * (0.5 + reactLevel * 0.3)
    const glow = veilCtx.createRadialGradient(width * 0.5, height + radius * 0.3, 0, width * 0.5, height + radius * 0.3, radius)
    glow.addColorStop(0, light + (0.05 + reactLevel * 0.11).toFixed(3) + ')')
    glow.addColorStop(1, light + '0)')
    veilCtx.fillStyle = glow
    veilCtx.fillRect(0, 0, width, height)
    return
  }
  if (reactLook === 'corner') {
    const radius = Math.max(width, height) * 0.85
    const shade = veilCtx.createRadialGradient(width * 0.5, height * 0.5, 0, width * 0.5, height * 0.5, radius)
    shade.addColorStop(0.4, 'rgba(0, 0, 0, 0)')
    shade.addColorStop(1, 'rgba(0, 0, 0, ' + (0.18 - reactLevel * 0.1).toFixed(3) + ')')
    veilCtx.fillStyle = shade
    veilCtx.fillRect(0, 0, width, height)
    return
  }
  // A wash that drifts with the top band, slow enough that it never reads as movement of its own.
  const treble = data && Number.isFinite(data.treble) ? Math.min(1, Math.sqrt(data.treble)) : 0
  const x = width * (0.5 + Math.sin(now * 0.00006) * 0.32)
  const wash = veilCtx.createLinearGradient(x - width * 0.4, 0, x + width * 0.4, height)
  wash.addColorStop(0, light + '0)')
  wash.addColorStop(0.5, light + (0.03 + treble * 0.05).toFixed(3) + ')')
  wash.addColorStop(1, light + '0)')
  veilCtx.fillStyle = wash
  veilCtx.fillRect(0, 0, width, height)
}

// The line says the track while a player holds the sound, and this PC's own numbers otherwise.
function paintAware() {
  if (!awareLine) return
  if (track && track.playing && track.title) {
    awareLine.textContent = (track.artist ? track.artist + ' — ' : '') + track.title
    awareLine.hidden = false
    return
  }
  if (stats) {
    awareLine.textContent = 'CPU ' + stats.cpu + '% · RAM ' + stats.memory + '%'
    awareLine.hidden = false
    return
  }
  awareLine.textContent = ''
  awareLine.hidden = true
}

function render(info) {
  stopEffect()
  stopPointer()
  stopReact()
  current = info || null
  stage.textContent = ''
  media = null
  if (!info) {
    note('No wallpaper is showing.')
    return
  }
  if (info.type === 'image') {
    const image = document.createElement('img')
    image.src = info.url
    image.alt = info.title
    stage.append(image)
    media = image
  } else if (info.type === 'video') {
    const video = document.createElement('video')
    video.src = info.url
    video.loop = true
    video.muted = true
    video.autoplay = true
    video.playsInline = true
    stage.append(video)
    video.play().catch(() => {
      // A video that cannot autoplay still shows its first frame.
    })
    media = video
  } else if (info.type === 'parallax') {
    const layers = (Array.isArray(info.layers) ? info.layers : []).filter(Boolean)
    // A scene without its stack has nothing to draw: say so instead of showing a black screen.
    if (layers.length < 2) {
      note('This parallax scene needs at least two pictures. Choose its folder in Escapes.')
      return
    }
    // Back picture first, so the list order is the stack order.
    const wrap = document.createElement('div')
    wrap.className = 'parallax'
    layers.forEach((src, index) => {
      const image = document.createElement('img')
      image.src = src
      image.alt = ''
      image.addEventListener('error', () => broken('A picture of this scene could not be read. Choose its folder again in Escapes.'))
      // The back layer barely moves; each layer in front of it moves more.
      const depth = 0.25 + (index / Math.max(1, layers.length - 1)) * 0.75
      image.dataset.depth = String(depth)
      image.style.zIndex = String(index + 1)
      wrap.append(image)
    })
    stage.append(wrap)
    media = wrap
    runPointer()
  } else if (info.type === 'xray') {
    // Both pictures are needed: the one that covers the screen and the one under the pointer.
    if (!info.url || !info.reveal) {
      note('This X-ray picture needs both pictures. Choose the missing one in Escapes.')
      return
    }
    const wrap = document.createElement('div')
    wrap.className = 'xray'
    const base = document.createElement('img')
    base.src = info.url
    base.alt = ''
    base.addEventListener('error', () => broken('The picture that covers the screen could not be read. Choose it again in Escapes.'))
    wrap.append(base)
    const probe = new Image()
    probe.addEventListener('error', () => broken('The picture under the pointer could not be read. Choose it again in Escapes.'))
    probe.src = info.reveal
    const reveal = document.createElement('div')
    reveal.className = 'xray-reveal'
    reveal.style.backgroundImage = `url("${String(info.reveal).replace(/"/g, '%22')}")`
    wrap.append(reveal)
    stage.append(wrap)
    media = wrap
    runPointer()
  } else if (info.type === 'html') {
    const frame = document.createElement('iframe')
    frame.src = info.url
    frame.allow = 'autoplay'
    stage.append(frame)
    media = frame
    // The numbers go in by message, since the frame is a document of its own.
    if (audio) audio.attach(frame)
  } else {
    note(`${info.title} runs as its own program.`)
  }
  // The glow is drawn in the accent the panel is using, so the two windows wear one colour.
  runEffect(info.audio ? { ...info.audio, accent: info.accent } : null)
  // The scene has its sound layer on top of it, and its line of words when it carries one.
  mountReact(info)
}

// A saved edit is picked up without swapping windows: the frame is reloaded from disk. The frame is
// detached first, so the numbers stop going into a document that is going away.
function reload() {
  if (!current || current.type !== 'html') return
  const frame = stage.querySelector('iframe')
  if (!frame) return
  if (audio) audio.detach(frame)
  frame.src = `${current.url}?v=${Date.now()}`
  frame.addEventListener('load', () => audio && audio.attach(frame), { once: true })
}

if (window.netscapesDesktop) {
  window.netscapesDesktop.onWallpaper(render)
  // The host reads the pointer for the page, since the window itself ignores the mouse.
  if (typeof window.netscapesDesktop.onPointer === 'function') {
    window.netscapesDesktop.onPointer((point) => {
      if (!point) return
      pointer.x = Number(point.x) || 0
      pointer.y = Number(point.y) || 0
    })
  }
  window.netscapesDesktop.onReload(reload)
  // Enable audio and Stop audio in the panel are the only switches: nothing on this page opens a
  // capture on its own, and a wallpaper cannot ask for one.
  if (audio && typeof window.netscapesDesktop.onAudioListen === 'function') {
    window.netscapesDesktop.onAudioListen((on) => {
      if (on) {
        audio.start().catch(() => {})
        return
      }
      audio.stop()
      if (current && current.audio) runEffect(current.audio)
    })
  }
  // The PC's numbers and what is playing, sent by the host while a wallpaper is up.
  if (typeof window.netscapesDesktop.onStats === 'function') {
    window.netscapesDesktop.onStats((next) => {
      stats = next || null
      paintAware()
    })
  }
  if (typeof window.netscapesDesktop.onNowPlaying === 'function') {
    window.netscapesDesktop.onNowPlaying((next) => {
      track = next || null
      paintAware()
    })
  }
  window.netscapesDesktop.info().then(render)
} else {
  note('Netscapes: the wallpaper bridge is missing.')
}
