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

function note(text) {
  const element = document.createElement('p')
  element.className = 'note'
  element.textContent = text
  stage.append(element)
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
