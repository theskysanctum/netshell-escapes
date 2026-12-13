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

function render(info) {
  stopEffect()
  stopPointer()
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
  window.netscapesDesktop.info().then(render)
} else {
  note('Netscapes: the wallpaper bridge is missing.')
}
