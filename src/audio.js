'use strict'

// Escapes' ears. One place listens to what the PC is playing — the loopback of the default output, so
// music, a film or a game is heard the same way — and turns it into a handful of numbers: the overall
// level, three bands, a beat flag and a small spectrum. The panel reads them for its meter, the
// desktop page reads them to move the wallpaper, and a wallpaper that asks for them gets the same
// numbers in window.escapesAudio.
//
// Nothing here writes a sound anywhere: the stream is opened, measured and thrown away, and the only
// thing that leaves this file is numbers.

;(() => {
  const BANDS = {
    bass: [1, 8],
    mid: [9, 40],
    treble: [41, 120],
  }
  const SPECTRUM = 32
  const BEAT_GAP = 180

  const state = {
    level: 0,
    bass: 0,
    mid: 0,
    treble: 0,
    beat: false,
    spectrum: new Uint8Array(SPECTRUM),
    available: false,
    listening: false,
    error: '',
  }

  let context = null
  let analyser = null
  let stream = null
  let source = null
  let timeData = null
  let freqData = null
  let frame = 0
  let starting = null
  let levelAverage = 0
  let lastBeat = 0
  const listeners = new Set()
  const frames = new Set()

  function clamp(value) {
    return Math.max(0, Math.min(1, value))
  }

  // The stream: Electron's display-media loopback on Windows. The video track is stopped at once —
  // the screen is not what this file wants — and the audio track is the whole point.
  async function openStream() {
    const streamFrom = async (media) => {
      for (const track of media.getVideoTracks()) track.stop()
      const audio = media.getAudioTracks()
      if (audio.length === 0) {
        for (const track of media.getTracks()) track.stop()
        throw new Error('the capture had no audio track')
      }
      return new MediaStream(audio)
    }
    try {
      const media = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
      return await streamFrom(media)
    } catch (first) {
      // Older Chromium paths take the desktop as a "mandatory" source instead of a display request.
      try {
        const media = await navigator.mediaDevices.getUserMedia({
          audio: { mandatory: { chromeMediaSource: 'desktop' } },
          video: { mandatory: { chromeMediaSource: 'desktop' } },
        })
        return await streamFrom(media)
      } catch (second) {
        state.error = String((first && first.message) || (second && second.message) || 'no audio')
        throw second
      }
    }
  }

  function measure() {
    if (!analyser) return
    analyser.getByteTimeDomainData(timeData)
    let sum = 0
    for (let i = 0; i < timeData.length; i += 1) {
      const value = (timeData[i] - 128) / 128
      sum += value * value
    }
    const rms = Math.sqrt(sum / timeData.length)
    // A wallpaper should move to music, not to the noise floor of a silent room, so the quiet half of
    // the scale is folded away and the rest is stretched over 0..1.
    state.level = clamp((rms - 0.008) * 3.4)

    analyser.getByteFrequencyData(freqData)
    const band = ([from, to]) => {
      const end = Math.min(to, freqData.length - 1)
      let total = 0
      let count = 0
      for (let i = from; i <= end; i += 1) {
        total += freqData[i]
        count += 1
      }
      return count ? clamp((total / count / 255) * 1.35) : 0
    }
    state.bass = band(BANDS.bass)
    state.mid = band(BANDS.mid)
    state.treble = band(BANDS.treble)

    for (let i = 0; i < SPECTRUM; i += 1) {
      const from = Math.floor((i / SPECTRUM) * 120) + 1
      const to = Math.max(from, Math.floor(((i + 1) / SPECTRUM) * 120))
      let peak = 0
      for (let bin = from; bin <= to; bin += 1) peak = Math.max(peak, freqData[bin] || 0)
      state.spectrum[i] = peak
    }

    // A beat is a jump in the overall level above the last second's average, so a drum is heard even
    // when the bass band is already at the top of its range. The average leans on the last half
    // second, so a quiet passage does not leave a loud one flagged as a beat forever.
    levelAverage = levelAverage * 0.94 + state.level * 0.06
    const now = performance.now()
    const hit = state.level > Math.max(0.06, levelAverage * 1.3) && state.level - levelAverage > 0.02
    if (hit && now - lastBeat > BEAT_GAP) {
      lastBeat = now
      state.beat = true
      setTimeout(() => {
        state.beat = false
      }, 130)
    }
  }

  // The wallpaper page is a frame of its own, so the numbers travel by message. A wallpaper that wants
  // more than the frame effect can read window.escapesAudio once the first message arrives.
  function message(data) {
    for (const element of frames) {
      const view = element && element.contentWindow
      if (!view) continue
      try {
        view.postMessage({ type: 'escapes:audio', ...data }, '*')
      } catch {
        // a frame that went away mid-frame is simply skipped
      }
    }
  }

  function tick() {
    measure()
    const snapshot = {
      level: state.level,
      bass: state.bass,
      mid: state.mid,
      treble: state.treble,
      beat: state.beat,
      spectrum: Array.from(state.spectrum),
      available: true,
    }
    message(snapshot)
    for (const listener of listeners) {
      try {
        listener(state)
      } catch {
        // a listener that throws must not stop the meter
      }
    }
    frame = requestAnimationFrame(tick)
  }

  async function start() {
    if (state.listening) return true
    if (starting) return starting
    starting = (async () => {
      try {
        stream = await openStream()
        context = new (window.AudioContext || window.webkitAudioContext)()
        if (context.state === 'suspended') await context.resume()
        analyser = context.createAnalyser()
        analyser.fftSize = 1024
        analyser.smoothingTimeConstant = 0.62
        source = context.createMediaStreamSource(stream)
        source.connect(analyser)
        timeData = new Uint8Array(analyser.fftSize)
        freqData = new Uint8Array(analyser.frequencyBinCount)
        state.listening = true
        state.available = true
        state.error = ''
        // A track that ends — the output device changed, the capture was stopped elsewhere — leaves
        // the numbers at rest instead of freezing the last frame of music.
        const [track] = stream.getAudioTracks()
        if (track) {
          track.addEventListener('ended', () => {
            state.listening = false
            state.level = 0
            state.bass = 0
            state.mid = 0
            state.treble = 0
          })
        }
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(tick)
        return true
      } catch (error) {
        state.error = String((error && error.message) || error)
        state.listening = false
        return false
      } finally {
        starting = null
      }
    })()
    return starting
  }

  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    if (stream) for (const track of stream.getTracks()) track.stop()
    if (source) {
      try {
        source.disconnect()
      } catch {
        // already gone
      }
    }
    if (context) {
      try {
        context.close()
      } catch {
        // already gone
      }
    }
    stream = null
    context = null
    analyser = null
    source = null
    state.listening = false
    state.level = 0
    state.bass = 0
    state.mid = 0
    state.treble = 0
    state.beat = false
  }

  // --- The frame effect ----------------------------------------------------------------------------
  //
  // One effect per wallpaper, chosen in the editor: the frame (or the image, or the video) is scaled,
  // glowed or faded by one band of the sound. It is applied here so the panel's preview and the
  // desktop draw the same thing from the same numbers.

  const REST = { transform: '', opacity: '', filter: '' }

  function effectValue(config) {
    if (!config || !config.on) return 0
    const strength = clamp(Number(config.strength) / 100 || 0)
    const band = config.band === 'bass' || config.band === 'mid' || config.band === 'treble' ? config.band : 'level'
    const value = band === 'level' ? state.level : state[band]
    // The square root lifts the quiet half of the scale, where most music sits, so a normal track
    // moves the wallpaper instead of only a loud one.
    return clamp(Math.sqrt(clamp(value)) * strength)
  }

  function applyEffect(target, config) {
    if (!target) return
    // With the ears off there is no effect at all: the wallpaper is drawn plain rather than frozen at
    // the quiet end of a reaction the user has not asked for yet.
    const value = state.listening ? effectValue(config) : 0
    if (!config || !config.on || !state.listening) {
      target.style.transform = REST.transform
      target.style.opacity = REST.opacity
      target.style.filter = REST.filter
      return
    }
    const effect = config.effect === 'scale' || config.effect === 'opacity' ? config.effect : 'glow'
    if (effect === 'scale') {
      target.style.transform = `scale(${(1 + value * 0.06).toFixed(4)})`
      target.style.opacity = ''
      target.style.filter = ''
      return
    }
    if (effect === 'opacity') {
      target.style.opacity = String((0.72 + value * 0.28).toFixed(3))
      target.style.transform = ''
      target.style.filter = ''
      return
    }
    target.style.transform = ''
    target.style.opacity = ''
    const colour = String((config && config.accent) || '#ffffff')
    target.style.filter = value > 0.01 ? `drop-shadow(0 0 ${(value * 34).toFixed(1)}px ${colour})` : ''
  }

  window.EscapesAudio = {
    start,
    stop,
    data: state,
    attach: (element) => {
      if (element) frames.add(element)
    },
    detach: (element) => {
      frames.delete(element)
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    applyEffect,
  }
})()
