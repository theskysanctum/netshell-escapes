'use strict'

// The panel: the library, the editor, the creator, and the accent picker that repaints all three.

const api = window.netstarEscapes
const theme = window.NetStar

const cardsEl = document.getElementById('cards')
const catalogEl = document.getElementById('catalog')
const catalogCardsEl = document.getElementById('catalog-cards')
const catalogSearchEl = document.getElementById('catalog-search')
const catalogKindEl = document.getElementById('catalog-kind')
const catalogTagEl = document.getElementById('catalog-tag')
const catalogNoneEl = document.getElementById('catalog-none')
const emptyEl = document.getElementById('library-empty')
const statusEl = document.getElementById('status')
const messageEl = document.getElementById('message')
const stopButton = document.getElementById('stop')
const accentsEl = document.getElementById('accents')
const tabs = [...document.querySelectorAll('.tab')]
const views = {
  library: document.getElementById('view-library'),
  editor: document.getElementById('view-editor'),
  create: document.getElementById('view-create'),
}

const editorEl = document.getElementById('editor')
const editorEmpty = document.getElementById('editor-empty')
const editorTitle = document.getElementById('editor-title')
const editorKind = document.getElementById('editor-kind')
const editorFile = document.getElementById('editor-file')
const editorText = document.getElementById('editor-text')
const editorSave = document.getElementById('editor-save')
const editorApply = document.getElementById('editor-apply')
const editorFolder = document.getElementById('editor-folder')
const assetBox = document.getElementById('editor-asset')
const assetNote = document.getElementById('asset-note')
const assetPick = document.getElementById('asset-pick')
const assetPath = document.getElementById('asset-path')

// The sound: what the PC is playing, measured by src/audio.js. The meter shows it, the editor's
// preview and the desktop draw it, and a wallpaper of the user's own reads it from window.escapesAudio.
const audio = window.EscapesAudio
const audioMeter = document.getElementById('audio-meter')
const audioLabel = document.getElementById('audio-label')
const audioEnable = document.getElementById('audio-enable')
const audioStop = document.getElementById('audio-stop')
const audioBars = [...document.querySelectorAll('#audio-meter .meter i')]
const previewWrap = document.getElementById('editor-preview-wrap')
const previewFrame = document.getElementById('editor-preview')
const audioPanel = document.getElementById('editor-audio')
const audioOn = document.getElementById('audio-on')
const audioBand = document.getElementById('audio-band')
const audioEffect = document.getElementById('audio-effect')
const audioStrength = document.getElementById('audio-strength')

const AUDIO_DEFAULT = { on: false, band: 'level', effect: 'glow', strength: 55 }

function audioConfigOf(entry) {
  return { ...AUDIO_DEFAULT, ...((entry && entry.audio) || {}) }
}

const createForm = document.getElementById('create-form')
const createTitle = document.getElementById('create-title')
const createType = document.getElementById('create-type')
const createTemplate = document.getElementById('create-template')
const templateField = document.getElementById('template-field')
const createNote = document.getElementById('create-note')

const KINDS = {
  html: {
    label: 'Web',
    icon: 'i-code',
    note: 'One HTML file: canvas, CSS, anything the web can draw.',
  },
  image: { label: 'Image', icon: 'i-image', note: 'A single picture, scaled to fill the screen.' },
  video: { label: 'Video', icon: 'i-video', note: 'A looping video, muted so it never makes a sound.' },
  exe: { label: 'Application', icon: 'i-app', note: 'A program started with the wallpaper.' },
  parallax: {
    label: 'Parallax',
    icon: 'i-layers',
    note: 'A stack of pictures: the pointer moves the front ones more than the back.',
  },
  xray: {
    label: 'X-ray',
    icon: 'i-scan',
    note: 'One picture covers the screen, another shows in a soft circle under the pointer.',
  },
}

// Whether a wallpaper still wants a picture, and what to say about it.
function wantsArt(entry) {
  if (entry.type === 'image' || entry.type === 'video') return !entry.file
  if (entry.type === 'parallax') return (entry.layers || []).length < 2
  if (entry.type === 'xray') return !(entry.file && entry.reveal)
  return false
}

let prefs = { accent: theme.DEFAULT_ACCENT, accentChosen: false, viewStyle: 'auto' }
let wallpapers = []
let catalogEntries = []
let snapshot = { active: null }
let editing = null
let dirty = false
// The card the arrows and the pad stand on, in the console layout. -1 is nothing chosen yet.
let padIndex = -1

const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`

function escapeHtml(text) {
  return String(text).replace(
    /[&<>"']/g,
    (character) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character],
  )
}

function paintTheme() {
  theme.applyTheme(prefs)
  document.body.dataset.showing = String(Boolean(snapshot.active))
  for (const dot of accentsEl.querySelectorAll('.accent-dot')) {
    dot.setAttribute('aria-pressed', String(dot.dataset.accent === prefs.accent))
  }
}

// --- The two layouts ----------------------------------------------------------------------------

function queryView() {
  const value = new URLSearchParams(window.location.search).get('view')
  return value === 'console' || value === 'desktop' ? value : ''
}

// The launcher's own rule: consoleui draws the TV layout, menu and auto draw the desktop one. The
// ?view= query wins over both, which is how the two layouts are looked at while building them.
function applyView(style) {
  const name = queryView() || (style === 'consoleui' ? 'console' : 'desktop')
  document.body.dataset.view = name
  document.body.classList.toggle('view-console', name === 'console')
  document.body.classList.toggle('view-desktop', name === 'desktop')
  padIndex = -1
  clearPadFocus()
}

function buildAccents() {
  for (const accent of theme.ACCENTS) {
    const dot = document.createElement('button')
    dot.type = 'button'
    dot.className = 'accent-dot'
    dot.dataset.accent = accent
    dot.style.background = accent
    dot.style.color = accent
    dot.title = accent
    dot.setAttribute('aria-label', `Accent ${accent}`)
    dot.addEventListener('click', async () => {
      prefs = { ...prefs, accent }
      paintTheme()
      try {
        prefs = await api.setPrefs({ accent })
      } catch {
        // the accent still applies for this session
      }
      paintTheme()
    })
    accentsEl.append(dot)
  }
}

function say(text, tone) {
  messageEl.textContent = text || ''
  messageEl.hidden = !text
  messageEl.dataset.tone = tone || 'info'
}

function setView(name) {
  for (const tab of tabs) tab.setAttribute('aria-selected', String(tab.dataset.view === name))
  for (const [key, view] of Object.entries(views)) view.hidden = key !== name
  padIndex = -1
  clearPadFocus()
  // Leaving the editor takes its live preview away, so a frame is not left running behind a tab.
  if (name !== 'editor') stopPreview()
}

// --- The arrows and the pad, for the console layout -------------------------------------------------

function padCards() {
  const shown = Object.values(views).find((section) => !section.hidden)
  return shown ? [...shown.querySelectorAll('.card')] : []
}

function clearPadFocus() {
  for (const card of document.querySelectorAll('.card.pad-focus')) card.classList.remove('pad-focus')
}

function focusPad(index) {
  const cards = padCards()
  if (cards.length === 0) {
    padIndex = -1
    return
  }
  padIndex = Math.max(0, Math.min(cards.length - 1, index))
  clearPadFocus()
  const card = cards[padIndex]
  card.classList.add('pad-focus')
  card.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
}

// The card nearest the one under the arrows in the direction pressed. A sideways step weighs the
// height difference, a step up or down weighs the width difference, so a grid steps the way it looks.
function nextPad(direction) {
  const cards = padCards()
  const from = cards[padIndex]
  if (!from) return -1
  const source = from.getBoundingClientRect()
  const originX = source.left + source.width / 2
  const originY = source.top + source.height / 2
  const sideways = direction === 'left' || direction === 'right'
  let best = -1
  let bestScore = Infinity
  cards.forEach((card, index) => {
    if (card === from) return
    const box = card.getBoundingClientRect()
    const dx = box.left + box.width / 2 - originX
    const dy = box.top + box.height / 2 - originY
    const ahead =
      direction === 'left' ? dx < -4 : direction === 'right' ? dx > 4 : direction === 'down' ? dy > 4 : dy < -4
    if (!ahead) return
    const score = sideways ? Math.abs(dx) + Math.abs(dy) * 2.5 : Math.abs(dy) + Math.abs(dx) * 2.5
    if (score < bestScore) {
      bestScore = score
      best = index
    }
  })
  return best
}

function addToLibrary() {
  const trigger = cardsEl.querySelector('.card.pad-focus [data-action="apply"]')
  if (trigger) trigger.click()
}

document.addEventListener('keydown', (event) => {
  // A key event can target the document itself, which has no closest().
  if (event.target instanceof Element && event.target.closest('input, textarea, select')) return
  if (event.key === 'Escape') {
    // Escape steps back to the library from either of the other sections, the way a console's B
    // button leaves a screen.
    if (!views.editor.hidden || !views.create.hidden) {
      event.preventDefault()
      setView('library')
    }
    return
  }
  const cards = padCards()
  if (cards.length === 0) return
  const steps = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }
  if (steps[event.key]) {
    event.preventDefault()
    if (padIndex < 0) {
      focusPad(0)
      return
    }
    const next = nextPad(steps[event.key])
    if (next >= 0) focusPad(next)
    return
  }
  if (padIndex < 0) return
  const card = cards[padIndex]
  if (!card) return
  if (event.key === 'Enter') {
    event.preventDefault()
    addToLibrary()
  }
  if (event.key.toLowerCase() === 'e') {
    const edit = card.querySelector('[data-action="edit"]')
    if (edit) {
      event.preventDefault()
      edit.click()
    }
  }
})

// --- The audio meter ---------------------------------------------------------------------------

let lastAudioWord = ''
let meterFrame = 0

function paintMeter() {
  if (!audio) return
  const data = audio.data
  const values = [data.bass, data.mid, data.treble, data.level, data.treble]
  audioBars.forEach((bar, index) => {
    bar.style.setProperty('--v', Math.max(0.04, Math.min(1, values[index] || 0)).toFixed(3))
  })
  const live = data.listening && (data.level > 0.02 || data.bass > 0.02)
  const word = !data.listening
    ? data.error
      ? 'Audio: not available'
      : 'Audio: off'
    : live
      ? 'Audio: live'
      : 'Audio: waiting for sound'
  if (word !== lastAudioWord) {
    lastAudioWord = word
    audioLabel.textContent = word
    if (audioMeter) audioMeter.dataset.live = String(live)
  }
  // One button at a time: Enable audio while nothing is listening, Stop audio while it is.
  audioEnable.hidden = data.listening
  if (audioStop) audioStop.hidden = !data.listening
  meterFrame = requestAnimationFrame(paintMeter)
}

// The meter loop that starts below paints every frame, so a press only has to start the capture.
function startMeter() {
  if (!audio) return
  // The wallpaper hears through the host, so the panel's own capture is asked for at the same time.
  api.listen(true).catch(() => {})
  audio.start().catch(() => {})
}

function stopMeter() {
  if (!audio) return
  audio.stop()
  api.listen(false).catch(() => {})
  if (editing) runPreviewEffect()
}

if (audio) {
  meterFrame = requestAnimationFrame(paintMeter)
  audioEnable.addEventListener('click', startMeter)
  if (audioStop) audioStop.addEventListener('click', stopMeter)
  // A press that arrived before these lines ran is kept by the preload, so the first press of Enable
  // audio starts the meter instead of being thrown away.
  const earlyPress = typeof api.takeEarlyPress === 'function' ? api.takeEarlyPress() : ''
  if (earlyPress === 'audio-enable') startMeter()
  if (earlyPress === 'audio-stop') stopMeter()
  // The panel's own capture is only for its meter. A panel put away stops that capture, and the
  // wallpaper goes on hearing through the host — closing this window is no reason to still the
  // desktop. Shown again, the meter picks the sound back up if the wallpaper's ears are still on.
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) {
      audio.stop()
      return
    }
    try {
      const state = await api.audioState()
      if (state && state.listening && !audio.data.listening) await audio.start()
    } catch {
      // the meter stays as it is
    }
  })
  // Leaving for good — the app is quitting — puts the wallpaper's ears down with the panel.
  window.addEventListener('beforeunload', () => {
    api.listen(false).catch(() => {})
  })
}

function renderStatus() {
  const line = snapshot.active
    ? `Showing ${snapshot.active.title} on the desktop`
    : 'Nothing showing'
  statusEl.innerHTML = `<span class="dot" aria-hidden="true"></span>${escapeHtml(line)}`
  stopButton.disabled = !snapshot.active
}

function previewBody(entry) {
  if (entry.url && entry.type === 'image') {
    return `<img src="${escapeHtml(entry.url)}" alt="" />`
  }
  // A parallax card shows its back layer and an X-ray card its base picture.
  if (entry.url && (entry.type === 'parallax' || entry.type === 'xray')) {
    return `<img src="${escapeHtml(entry.url)}" alt="" />`
  }
  if (entry.url && entry.type === 'video') {
    return `<video src="${escapeHtml(entry.url)}" muted loop autoplay playsinline></video>`
  }
  return `<div class="swatch">${escapeHtml(String(entry.title).slice(0, 2))}</div>`
}

function cardHtml(entry) {
  const kind = KINDS[entry.type] || KINDS.html
  const active = Boolean(snapshot.active && snapshot.active.id === entry.id)
  let note
  if (entry.type === 'exe') {
    note = entry.file ? 'Runs its own program' : 'No program chosen yet'
  } else if (entry.type === 'parallax') {
    const count = (entry.layers || []).length
    note =
      count >= 2
        ? `${count} layers — ${kind.note}`
        : count === 1
          ? 'One picture so far — a scene needs at least two'
          : 'No pictures chosen yet'
  } else if (entry.type === 'xray') {
    note = entry.file && entry.reveal ? kind.note : 'Choose both pictures to finish it'
  } else {
    note = entry.file ? kind.note : `No ${entry.type === 'video' ? 'video' : 'image'} chosen yet`
  }

  const id = escapeHtml(entry.id)
  const actions = [`<button class="btn btn-primary" data-action="apply" data-id="${id}">${icon('i-play')}Show it</button>`]
  if (wantsArt(entry)) {
    const what =
      entry.type === 'parallax' ? 'Choose pictures' : entry.type === 'xray' ? 'Choose picture' : `Choose ${entry.type}`
    actions.push(
      `<button class="btn btn-icon" data-action="asset" data-id="${id}" title="${what}" aria-label="${what}">${icon('i-photo-add')}</button>`,
    )
  }
  if (entry.type === 'exe') {
    actions.push(
      `<button class="btn btn-icon" data-action="exe" data-id="${id}" title="Choose program" aria-label="Choose program">${icon('i-app')}</button>`,
    )
  }
  if (entry.type === 'html' || entry.file) {
    actions.push(`<button class="btn btn-icon" data-action="edit" data-id="${id}" title="Edit" aria-label="Edit">${icon('i-edit')}</button>`)
  }
  actions.push(`<button class="btn btn-icon btn-danger" data-action="delete" data-id="${id}" title="Delete" aria-label="Delete">${icon('i-trash')}</button>`)

  // The Store's row: picture, name, kind, detail, keys. The console layout turns the same markup
  // into a plate, so one builder serves both.
  return `
    <article class="card" data-active="${active}" data-id="${escapeHtml(entry.id)}">
      <div class="card-preview">${previewBody(entry)}</div>
      <h3 class="card-title">${escapeHtml(entry.title)}</h3>
      <span class="badge">${icon(kind.icon)}${escapeHtml(kind.label)}</span>
      <p class="card-note">${escapeHtml(note)}</p>
      <div class="card-actions">${actions.join('')}</div>
    </article>`
}

function renderCards() {
  cardsEl.innerHTML = wallpapers.map(cardHtml).join('')
  emptyEl.hidden = wallpapers.length > 0
  // The grid is drawn again, so the card under the arrows is marked again in its new place.
  if (padIndex >= 0) focusPad(padIndex)
}

// What NetStar Escapes ships with, offered below the library and added one at a time. A scene that is
// already in the library is not offered again, and with nothing left to add the section goes away.
// A card carries the wallpaper's words, so a feature reads at a glance: the sound reaction and the
// line that names the track stand out in the accent, and the themes stay quiet.
function tagsHtml(entry) {
  const tags = Array.isArray(entry.tags) ? entry.tags : []
  if (!tags.length) return ''
  const feature = ['audio reactive', 'now playing', 'system stats']
  return tags
    .map((tag) => `<span class="tag${feature.includes(tag) ? ' tag-feature' : ''}">${escapeHtml(tag)}</span>`)
    .join('')
}

function catalogCardHtml(entry) {
  const kind = KINDS[entry.type] || KINDS.html
  return `
    <article class="card" data-id="${escapeHtml(entry.id)}">
      <div class="card-preview"><div class="swatch">${escapeHtml(String(entry.title).slice(0, 2))}</div></div>
      <h3 class="card-title">${escapeHtml(entry.title)}</h3>
      <span class="badge">${icon(kind.icon)}${escapeHtml(kind.label)}</span>
      <p class="card-note card-tags">${tagsHtml(entry)}</p>
      <div class="card-actions">
        <button class="btn btn-primary" data-catalog="${escapeHtml(entry.id)}">${icon('i-create')}Add to library</button>
      </div>
    </article>`
}

// The catalog is long, so it takes a search and a kind: the list is filtered as you type, and what
// is left is what the grid draws.
let catalogSearch = ''
let catalogKind = ''
let catalogTag = ''
let catalogTagWords = []

// The tag list is the words the catalog itself holds, in the order electron/tags.js gives them: the
// features first, so it opens with the ones the app gives rather than a long run of themes.
function fillTagOptions() {
  const found = new Set()
  for (const entry of catalogEntries) for (const tag of entry.tags || []) found.add(tag)
  const features = ['audio reactive', 'now playing', 'system stats'].filter((tag) => found.has(tag))
  const themes = [...found].filter((tag) => !features.includes(tag)).sort()
  const words = [...features, ...themes]
  if (words.join('|') === catalogTagWords.join('|')) return
  catalogTagWords = words
  const keep = catalogTag
  catalogTagEl.innerHTML =
    '<option value="">Any tag</option>' +
    words.map((tag) => `<option value="${escapeHtml(tag)}">${escapeHtml(tag)}</option>`).join('')
  // A chosen tag stays chosen while the list is drawn again.
  catalogTagEl.value = words.includes(keep) ? keep : ''
  catalogTag = catalogTagEl.value
}

function renderCatalog() {
  const available = catalogEntries.filter((entry) => !entry.installed)
  const wanted = catalogSearch.trim().toLowerCase()
  fillTagOptions()
  const shown = available.filter((entry) => {
    if (catalogKind && entry.type !== catalogKind) return false
    if (catalogTag && !(entry.tags || []).includes(catalogTag)) return false
    // The search reads the tags too, so "rain" or "now playing" finds a scene by what it is.
    const haystack = `${entry.title} ${entry.id} ${(entry.tags || []).join(' ')}`.toLowerCase()
    return !wanted || haystack.includes(wanted)
  })
  catalogEl.hidden = available.length === 0
  catalogCardsEl.innerHTML = shown.map(catalogCardHtml).join('')
  catalogNoneEl.hidden = shown.length > 0 || available.length === 0
}

catalogSearchEl.addEventListener('input', () => {
  catalogSearch = catalogSearchEl.value
  renderCatalog()
})

catalogKindEl.addEventListener('change', () => {
  catalogKind = catalogKindEl.value
  renderCatalog()
})

catalogTagEl.addEventListener('change', () => {
  catalogTag = catalogTagEl.value
  renderCatalog()
})

async function refresh() {
  wallpapers = await api.list()
  catalogEntries = await api.catalog()
  snapshot = await api.state()
  renderCards()
  renderCatalog()
  renderStatus()
  paintTheme()
}

async function applyWallpaper(entry) {
  await api.apply(entry.id)
  await refresh()
  say(`${entry.title} is on the desktop.`)
}

async function pickAsset(entry, role) {
  const updated = await api.pickAsset(entry.id, role)
  if (!updated) return null
  await refresh()
  if (editing && editing.id === entry.id) await openEditor({ ...entry, ...updated })
  if (entry.type === 'parallax') say(`${updated.title} now has ${(updated.layers || []).length} layers.`)
  else if (entry.type === 'xray') say(`${updated.title} has ${updated.file && updated.reveal ? 'both pictures' : 'one picture'} now.`)
  else say(`${entry.title} now has its ${entry.type}.`)
  return updated
}

async function pickExecutable(entry) {
  const updated = await api.pickExe(entry.id)
  if (!updated) return null
  await refresh()
  if (editing && editing.id === entry.id) await openEditor({ ...entry, ...updated })
  say(`${entry.title} will run ${updated.file}`)
  return updated
}

catalogCardsEl.addEventListener('click', async (event) => {
  const trigger = event.target.closest('[data-catalog]')
  if (!trigger) return
  try {
    // A parallax or X-ray wallpaper has its pictures drawn while it is added, which takes a moment:
    // the panel says so instead of sitting still.
    const wanted = catalogEntries.find((item) => item.id === trigger.dataset.catalog)
    if (wanted && wanted.type !== 'html') say(`Adding ${wanted.title} — drawing its pictures.`)
    const entry = await api.install(trigger.dataset.catalog)
    await refresh()
    say(`${entry.title} was added to your library.`)
  } catch (error) {
    say(String(error.message || error), 'error')
  }
})

cardsEl.addEventListener('click', async (event) => {
  const trigger = event.target.closest('[data-action]')
  if (!trigger) return
  const entry = wallpapers.find((item) => item.id === trigger.dataset.id)
  if (!entry) return
  try {
    if (trigger.dataset.action === 'apply') await applyWallpaper(entry)
    if (trigger.dataset.action === 'asset')
      await pickAsset(entry, entry.type === 'xray' && entry.file && !entry.reveal ? 'reveal' : '')

    if (trigger.dataset.action === 'exe') await pickExecutable(entry)
    if (trigger.dataset.action === 'edit') await openEditor(entry)
    if (trigger.dataset.action === 'delete') {
      if (!window.confirm(`Delete "${entry.title}"? Its folder is removed.`)) return
      await api.remove(entry.id)
      if (editing && editing.id === entry.id) closeEditor()
      await refresh()
      say(`Deleted ${entry.title}.`)
    }
  } catch (error) {
    say(String(error.message || error), 'error')
  }
})

function markDirty() {
  if (dirty) return
  dirty = true
  editorSave.innerHTML = `${icon('i-save')}Save •`
}

function setSaveLabel(label) {
  editorSave.innerHTML = `${icon('i-save')}${escapeHtml(label)}`
}

// The preview is the wallpaper itself, in a frame, with the same audio effect the desktop draws.
let previewFrameId = 0
let previewRaf = 0

function stopPreview() {
  cancelAnimationFrame(previewRaf)
  previewRaf = 0
  if (audio && previewFrame) audio.detach(previewFrame)
  previewWrap.hidden = true
  previewFrame.hidden = true
  previewFrame.removeAttribute('src')
}

function showPreview(entry) {
  previewWrap.hidden = false
  previewFrame.hidden = false
  if (audio) audio.attach(previewFrame)
  const stamp = (previewFrameId += 1)
  previewFrame.src = `${entry.url}${entry.url.includes('?') ? '&' : '?'}preview=${stamp}`
  previewFrame.addEventListener('load', () => audio && audio.attach(previewFrame), { once: true })
  runPreviewEffect()
}

function runPreviewEffect() {
  cancelAnimationFrame(previewRaf)
  previewRaf = 0
  if (!audio || !editing || previewFrame.hidden) return
  const config = { ...audioConfigOf(editing), accent: prefs.accent }
  const step = () => {
    audio.applyEffect(previewFrame, config)
    previewRaf = requestAnimationFrame(step)
  }
  previewRaf = requestAnimationFrame(step)
}

function loadAudioControls(entry) {
  const config = audioConfigOf(entry)
  audioOn.checked = Boolean(config.on)
  audioBand.value = config.band
  audioEffect.value = config.effect
  audioStrength.value = String(config.strength)
  audioPanel.hidden = entry.type === 'exe'
}

let audioSaveTimer = 0
async function saveAudio() {
  if (!editing) return
  const config = {
    on: audioOn.checked,
    band: audioBand.value,
    effect: audioEffect.value,
    strength: Number(audioStrength.value),
  }
  editing = { ...editing, audio: config }
  wallpapers = wallpapers.map((item) => (item.id === editing.id ? { ...item, audio: config } : item))
  runPreviewEffect()
  try {
    // The manifest is written, and the host redraws the wallpaper if it is the one on the desktop.
    const saved = await api.update(editing.id, { audio: config })
    editing = { ...editing, ...saved }
  } catch (error) {
    say(String(error.message || error), 'error')
  }
}

function queueAudioSave() {
  clearTimeout(audioSaveTimer)
  audioSaveTimer = setTimeout(saveAudio, 220)
}

for (const control of [audioOn, audioBand, audioEffect]) control.addEventListener('change', saveAudio)
audioStrength.addEventListener('input', queueAudioSave)

async function openEditor(entry) {
  editing = entry
  dirty = false
  setSaveLabel('Save')
  editorTitle.textContent = entry.title
  editorKind.textContent = `${(KINDS[entry.type] || KINDS.html).label} wallpaper`
  editorEmpty.hidden = true
  editorEl.hidden = false
  setView('editor')

  const isText = entry.type === 'html'
  editorText.hidden = !isText
  editorFile.parentElement.hidden = !isText
  assetBox.hidden = isText
  stopPreview()
  loadAudioControls(entry)
  // An image, a video or a scene has a picture worth showing beside its settings; an application
  // wallpaper is a window of its own, so there is nothing to preview.
  if (entry.type !== 'exe' && entry.url && entry.file) showPreview(entry)
  if (!isText) {
    if (entry.type === 'parallax') {
      const layers = entry.layers || []
      assetNote.textContent =
        'A parallax scene is a folder of pictures. They are stacked in name order, back layer first, and the pointer moves the front ones more.'
      assetPick.innerHTML = `${icon('i-layers')}${layers.length ? 'Choose another folder…' : 'Choose folder…'}`
      assetPath.textContent = layers.length
        ? `${layers.length} layers: ${layers.map((layer) => layer.name).join(', ')}`
        : 'Nothing chosen yet'
      return
    }
    if (entry.type === 'xray') {
      const needsReveal = Boolean(entry.file)
      assetNote.textContent =
        'The first picture covers the screen. The second one shows only in a soft circle that follows the pointer.'
      assetPick.innerHTML = `${icon('i-scan')}${needsReveal ? 'Choose the X-ray picture…' : 'Choose the base picture…'}`
      assetPath.textContent = entry.file
        ? `${entry.file}${entry.reveal ? ` + ${entry.reveal}` : ' — the X-ray picture is still missing'}`
        : 'Nothing chosen yet'
      return
    }
    assetNote.textContent =
      entry.type === 'exe'
        ? 'An application wallpaper runs a program of yours, and puts its window at the bottom of the desktop.'
        : `This wallpaper draws a ${entry.type} of yours.`
    assetPick.innerHTML = `${icon('i-photo-add')}${entry.type === 'exe' ? 'Choose program…' : `Choose ${entry.type}…`}`
    assetPath.textContent = entry.file || 'Nothing chosen yet'
    return
  }

  const files = await api.files(entry.id)
  editorFile.innerHTML = ''
  for (const name of files) {
    const option = document.createElement('option')
    option.value = name
    option.textContent = name
    editorFile.append(option)
  }
  const preferred = files.includes(entry.file) ? entry.file : files[0]
  if (preferred) {
    editorFile.value = preferred
    editorText.value = await api.read(entry.id, preferred)
  } else {
    editorText.value = ''
  }
}

function closeEditor() {
  editing = null
  dirty = false
  stopPreview()
  editorEl.hidden = true
  editorEmpty.hidden = false
}

async function saveFile() {
  if (!editing || editing.type !== 'html' || !editorFile.value) return
  try {
    await api.write(editing.id, editorFile.value, editorText.value)
    dirty = false
    setSaveLabel('Save')
    await refresh()
    // The preview draws the file that was just written, not the one it was opened with.
    if (editing && editing.url && editing.file) showPreview(editing)
    say(`Saved ${editorFile.value}.`)
  } catch (error) {
    say(String(error.message || error), 'error')
  }
}

tabs.forEach((tab) => tab.addEventListener('click', () => setView(tab.dataset.view)))

stopButton.addEventListener('click', async () => {
  try {
    await api.stop()
    await refresh()
    say('Wallpaper stopped.')
  } catch (error) {
    say(String(error.message || error), 'error')
  }
})

editorFile.addEventListener('change', async () => {
  if (!editing || !editorFile.value) return
  if (dirty && !window.confirm('Leave the unsaved changes?')) return
  editorText.value = await api.read(editing.id, editorFile.value)
  dirty = false
  setSaveLabel('Save')
})
editorText.addEventListener('input', markDirty)
editorSave.addEventListener('click', saveFile)
editorApply.addEventListener('click', async () => {
  if (!editing) return
  try {
    await api.apply(editing.id)
    await refresh()
    say(`${editing.title} is on the desktop.`)
  } catch (error) {
    say(String(error.message || error), 'error')
  }
})
editorFolder.addEventListener('click', () => editing && api.openFolder(editing.id))
assetPick.addEventListener('click', async () => {
  if (!editing) return
  try {
    if (editing.type === 'exe') await pickExecutable(editing)
    else await pickAsset(editing, editing.type === 'xray' && editing.file && !editing.reveal ? 'reveal' : '')
  } catch (error) {
    say(String(error.message || error), 'error')
  }
})

document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
    event.preventDefault()
    if (!views.editor.hidden) saveFile()
  }
})

function syncCreateFields() {
  const type = createType.value
  templateField.hidden = type !== 'html'
  createNote.textContent = (KINDS[type] || KINDS.html).note
}

createType.addEventListener('change', syncCreateFields)

createForm.addEventListener('submit', async (event) => {
  event.preventDefault()
  const title = createTitle.value.trim() || 'Untitled'
  try {
    const entry = await api.create({
      title,
      type: createType.value,
      template: createType.value === 'html' ? createTemplate.value : '',
    })
    createTitle.value = ''
    await refresh()
    if (entry.type === 'html') {
      await openEditor(entry)
    } else {
      setView('library')
      const hint =
        entry.type === 'parallax'
          ? 'choose a folder of pictures'
          : entry.type === 'xray'
            ? 'choose both pictures'
            : `press "Choose ${entry.type}" on its card`
      say(`Created ${entry.title} — ${hint}.`)
    }
  } catch (error) {
    say(String(error.message || error), 'error')
  }
})

api.onState(async (next) => {
  snapshot = next
  renderStatus()
  renderCards()
  paintTheme()
})

// The launcher can change its accent or its forced view while this panel is open. Both are read
// again when the panel comes back to the front, so the two windows keep the same look.
window.addEventListener('focus', async () => {
  try {
    const look = await api.look()
    applyView(look.viewStyle)
    if (!prefs.accentChosen && look.accent && look.accent !== prefs.accent) {
      prefs = { ...prefs, accent: look.accent }
      paintTheme()
    }
  } catch {
    // the look stays as it is
  }
})

async function boot() {
  try {
    prefs = { ...prefs, ...(await api.prefs()) }
  } catch {
    // the default accent is fine
  }
  buildAccents()
  applyView(prefs.viewStyle)
  paintTheme()
  syncCreateFields()
  try {
    await refresh()
  } catch (error) {
    say(String(error.message || error), 'error')
  }
}

// The window is shown only once this runs, so the first press on any button is heard: the panel is
// drawn and every button is wired before the user can reach it.
boot().finally(() => {
  document.documentElement.dataset.ready = 'true'
  api.ready()
})
