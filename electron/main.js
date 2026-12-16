'use strict'

// NetStar Escapes' panel. It owns the library, the editor and the creator, and nothing else: the wallpaper
// lives in the host process (electron/host.js), which it starts on demand and then talks to over
// loopback. Closing the panel leaves the wallpaper running, which is the point of splitting them.

const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const { spawn } = require('node:child_process')
const { app, BrowserWindow, desktopCapturer, dialog, ipcMain, Menu, screen, session, shell } = require('electron')

const library = require('./library')
const { PORT } = require('./host')
const windows = require('./windows')

let panel = null
// The panel window stays hidden until the page has wired its buttons and says so, because a window
// that is drawn but not yet listening loses the first press the user makes in it.
let panelShown = false
// A close that comes from quitting is let through; any other close puts the panel away.
let quitting = false

app.on('before-quit', () => {
  quitting = true
})

function showPanel() {
  if (panelShown || !panel || panel.isDestroyed()) return
  panelShown = true
  panel.show()
}

// --- The panel's own preferences: the accent colour, and nothing else yet -------------------------

const DEFAULT_ACCENT = '#7dd3fc'

// NetStar Shell's settings are read for two things: the accent, so Escapes opens in the shell's own colour
// rather than one of its own, and the forced view, so the panel draws the layout the launcher is in.
function launcherSettings() {
  try {
    const file = path.join(app.getPath('appData'), 'netstar-shell', 'settings.json')
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return {}
  }
}

function hexColour(value) {
  const text = String(value || '').toLowerCase()
  return /^#[0-9a-f]{6}$/.test(text) ? text : ''
}

function launcherLook() {
  const settings = launcherSettings()
  const style = String(settings.viewStyle || 'auto')
  return {
    accent: hexColour(settings.accent) || hexColour(settings.palette) || DEFAULT_ACCENT,
    viewStyle: style === 'consoleui' || style === 'menu' ? style : 'auto',
  }
}

// What the panel is told about its own prefs: an accent picked here wins, otherwise the launcher's
// accent is used, and the launcher's forced view comes along for the layout.
function panelPrefs() {
  const saved = readPrefs()
  const look = launcherLook()
  const chosen = Boolean(saved.accentChosen) && hexColour(saved.accent)
  return {
    accent: chosen ? hexColour(saved.accent) : look.accent,
    accentChosen: Boolean(chosen),
    viewStyle: look.viewStyle,
  }
}

function prefsFile() {
  return path.join(app.getPath('userData'), 'prefs.json')
}

function readPrefs() {
  try {
    return JSON.parse(fs.readFileSync(prefsFile(), 'utf8'))
  } catch {
    return {}
  }
}

function savePrefs(patch) {
  const saved = readPrefs()
  const next = { ...saved }
  if (patch && patch.accent !== undefined) {
    const accent = hexColour(patch.accent)
    if (accent) {
      next.accent = accent
      // A pick made here is remembered as a pick, so the launcher's accent no longer overrides it.
      next.accentChosen = true
    }
  }
  try {
    fs.mkdirSync(app.getPath('userData'), { recursive: true })
    fs.writeFileSync(prefsFile(), `${JSON.stringify(next, null, 2)}\n`, 'utf8')
  } catch {
    // the accent still applies for this session
  }
  return panelPrefs()
}

// --- The host, over loopback -----------------------------------------------------------------------

function request(method, route, body, timeoutMs = 1500) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : ''
    const call = http.request(
      {
        host: '127.0.0.1',
        port: PORT,
        path: route,
        method,
        timeout: timeoutMs,
        headers: payload
          ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) }
          : {},
      },
      (response) => {
        const chunks = []
        response.on('data', (chunk) => chunks.push(chunk))
        response.on('end', () => {
          try {
            resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
          } catch (error) {
            reject(error)
          }
        })
      },
    )
    call.on('timeout', () => call.destroy(new Error('the wallpaper host did not answer')))
    call.on('error', reject)
    if (payload) call.write(payload)
    call.end()
  })
}

async function hostRunning() {
  try {
    const pong = await request('GET', '/ping', null, 700)
    return Boolean(pong && pong.ok)
  } catch {
    return false
  }
}

// Starting the host is the panel's only job on the desktop: it outlives this process on purpose.
async function ensureHost() {
  if (await hostRunning()) return true
  const child = spawn(process.execPath, [app.getAppPath(), '--host'], {
    detached: true,
    stdio: 'ignore',
    windowsHide: false,
  })
  child.unref()
  for (let attempt = 0; attempt < 40; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 250))
    if (await hostRunning()) return true
  }
  return false
}

async function hostState() {
  try {
    return await request('GET', '/state')
  } catch {
    return { active: null }
  }
}

async function showOnDesktop(entry) {
  if (!(await ensureHost())) throw new Error('the wallpaper host would not start')
  return request('POST', '/apply', {
    id: entry.id,
    title: entry.title,
    type: entry.type,
    url: entry.url,
    // A parallax scene brings its layers and an X-ray one brings the picture under the pointer. A
    // layer without a URL is dropped, so a redraw never paints an empty picture.
    layers:
      entry.type === 'parallax'
        ? (entry.layers || []).map((layer) => (typeof layer === 'string' ? layer : layer && layer.url)).filter(Boolean)
        : [],
    reveal: entry.revealUrl || '',
    fit: entry.fit || 'cover',
    // The audio settings and the accent travel with the wallpaper: the host applies the effect, and
    // the glow is drawn in the same colour the panel is using.
    audio: entry.audio || null,
    accent: panelPrefs().accent,
  })
}

async function snapshot() {
  const state = await hostState()
  return { active: state.active || null }
}

// A wallpaper that is on the desktop is drawn again from what just changed.
async function redrawIfActive(entry) {
  if (!entry) return
  const state = await hostState()
  if (state.active && state.active.id === entry.id) await showOnDesktop(entry)
}

async function tellPanel() {
  if (!panel || panel.isDestroyed()) return
  panel.webContents.send('library:state', await snapshot())
}

// --- The panel window ------------------------------------------------------------------------------

// The panel is a desk window in the desktop layout and a television window in the console one, so
// the forced view decides how much room it takes. It never opens larger than the screen it is on.
function panelSize() {
  const area = screen.getPrimaryDisplay().workArea
  const tv = launcherLook().viewStyle === 'consoleui'
  const width = Math.min(area.width - 80, tv ? 1560 : 1180)
  const height = Math.min(area.height - 80, tv ? 920 : 780)
  return { width: Math.max(940, width), height: Math.max(620, height) }
}

// Escapes hears the PC through Electron's display-media loopback: the request is answered with the
// first screen as an unused video source and the desktop's own sound. The panel starts it when the
// user asks for the meter, and the desktop page starts its own in the host process.
function allowLoopbackAudio() {
  session.defaultSession.setDisplayMediaRequestHandler(
    async (request, callback) => {
      try {
        const sources = await desktopCapturer.getSources({ types: ['screen'] })
        callback({ video: sources[0], audio: 'loopback' })
      } catch (error) {
        callback({})
      }
    },
    { useSystemPicker: false },
  )
}

function panelWindow() {
  panel = new BrowserWindow({
    ...panelSize(),
    center: true,
    minWidth: 940,
    minHeight: 620,
    // NetStar Shell's bar names a program by its window title, so the panel keeps this one instead of
    // taking the page's own title: the bar then draws Escapes' glyph beside it.
    title: 'NetStar Escapes',
    backgroundColor: '#070910',
    show: false,
    // The panel is NetStar Escapes' own settings window, not a program the desktop should offer beside
    // the others, so it stays off the taskbar the way the wallpaper does.
    skipTaskbar: true,
    webPreferences: {
      preload: path.join(__dirname, 'panel-preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })
  // skipTaskbar only hides it from the Windows taskbar's own list. A shell that draws its own —
  // NetStar Shell's bar — enumerates windows instead, so the panel needs the tool-window style too.
  // It keeps activation, because this is the window the user works in.
  windows.hideFromSwitcher(panel, { keepFocus: true })
  // The same hairline Windows 11 paints on an unfocused window: the panel is dark, so it shows.
  windows.dropBorder(panel)
  panel.on('page-title-updated', (event) => event.preventDefault())
  panelShown = false
  panel.loadFile(path.join(__dirname, '..', 'src', 'panel', 'index.html'))
  // The page asks for the window once its buttons work, so the first press of Enable audio starts
  // the meter. If the page never asks — a script that failed — the window still appears.
  const reveal = setTimeout(showPanel, 4000)
  // Closing the panel puts it away rather than ending Escapes: it runs beside NetStar Shell, so its tile
  // brings the same panel back in a moment. The wallpaper's ears stay as they are — a panel that is
  // not on screen is no reason for the desktop to stop moving — and the page stops its own meter on
  // its way out.
  panel.on('close', (event) => {
    if (quitting) return
    event.preventDefault()
    panel.hide()
  })
  panel.on('closed', () => {
    clearTimeout(reveal)
    panel = null
  })
  panel.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
  return panel
}

// Turns the wallpaper's ears on or off in the host. A host that is not up is started first, so the
// button works on a fresh desktop too.
async function setListening(on) {
  try {
    await ensureHost()
    return await request('POST', '/audio', { on: Boolean(on) })
  } catch {
    return { ok: false }
  }
}

function registerIpc() {
  // The panel page has finished wiring its buttons: the window can be shown now.
  ipcMain.on('panel:ready', () => showPanel())
  ipcMain.handle('prefs:get', () => panelPrefs())
  ipcMain.handle('prefs:set', (_event, patch) => savePrefs(patch))
  // The launcher's own look, read again when the panel comes back to the front: a new accent, or a
  // changed Force view, is picked up without a restart.
  ipcMain.handle('shell:look', () => launcherLook())
  // The panel's Enable audio and Stop audio buttons: the wallpaper's ears are the host's, so the
  // request goes on to it. Listening never starts by itself.
  ipcMain.handle('audio:listen', (_event, on) => setListening(on))
  // The wallpaper keeps hearing after the panel goes away, so a panel that comes back asks whether
  // it is still on and starts its meter again instead of showing "Audio: off".
  ipcMain.handle('audio:state', async () => {
    try {
      await ensureHost()
      const state = await request('GET', '/audio')
      return { ok: true, listening: Boolean(state && state.listening) }
    } catch {
      return { ok: false, listening: false }
    }
  })
  ipcMain.handle('library:list', () => library.list())
  // The catalog is offered, not installed: a scene is copied into the library only when it is asked
  // for.
  ipcMain.handle('catalog:list', () => library.catalog())
  ipcMain.handle('catalog:install', (_event, id) => library.install(String(id)))
  ipcMain.handle('library:state', () => snapshot())
  ipcMain.handle('library:apply', async (_event, id) => {
    const entry = await library.get(String(id))
    if (!entry) throw new Error('that wallpaper is gone')
    // A parallax scene needs its stack of pictures and an X-ray one needs both of its two. The
    // message says what is missing and what to press, so the desktop is never left blank.
    const count = entry.type === 'parallax' ? (entry.layers || []).length : 0
    const unready =
      entry.type === 'parallax'
        ? count < 2
          ? `${entry.title} needs at least two pictures. Choose a folder of pictures first.`
          : ''
        : entry.type === 'xray'
          ? entry.file && entry.reveal
            ? ''
            : `${entry.title} needs both pictures. Choose the missing one first.`
          : entry.file
            ? ''
            : entry.type === 'image' || entry.type === 'video'
              ? `Choose ${entry.type === 'image' ? 'an image' : 'a video'} for ${entry.title} first.`
              : `${entry.title} has nothing to draw yet.`
    if (unready) throw new Error(unready)
    const result = await showOnDesktop(entry)
    if (!result || !result.ok) throw new Error((result && result.error) || 'the wallpaper could not be shown')
    await tellPanel()
    return result.state
  })
  ipcMain.handle('library:stop', async () => {
    try {
      await request('POST', '/stop')
    } catch {
      // Nothing was showing.
    }
    await tellPanel()
    return snapshot()
  })
  ipcMain.handle('library:create', (_event, input) => library.create(input || {}))
  // A wallpaper's own settings — its audio reaction — live in its manifest.
  ipcMain.handle('library:update', async (_event, id, patch) => {
    const entry = await library.update(String(id), patch || {})
    const state = await hostState()
    if (state.active && state.active.id === String(id)) await showOnDesktop(entry)
    return entry
  })
  ipcMain.handle('library:remove', async (_event, id) => {
    const state = await hostState()
    if (state.active && state.active.id === String(id)) {
      try {
        await request('POST', '/stop')
      } catch {
        // already gone
      }
    }
    await library.remove(String(id))
    return library.list()
  })
  ipcMain.handle('files:list', (_event, id) => library.files(String(id)))
  ipcMain.handle('files:read', (_event, id, name) => library.read(String(id), String(name)))
  ipcMain.handle('files:write', async (_event, id, name, text) => {
    await library.write(String(id), String(name), text)
    // A wallpaper that is on the desktop is redrawn from the file that just changed.
    const state = await hostState()
    if (state.active && state.active.id === String(id)) {
      const entry = await library.get(String(id))
      if (entry && entry.file) await showOnDesktop(entry)
    }
    return true
  })
  ipcMain.handle('asset:pick', async (_event, id, role) => {
    const entry = await library.get(String(id))
    if (!entry) throw new Error('that wallpaper is gone')

    // A parallax wallpaper takes a whole folder at once, and its pictures are the layers.
    if (entry.type === 'parallax') {
      const picked = await dialog.showOpenDialog(panel, {
        title: 'Choose a folder of pictures — the first by name is the back layer',
        properties: ['openDirectory'],
      })
      if (picked.canceled || !picked.filePaths[0]) return null
      const updated = await library.importLayersFromFolder(String(id), picked.filePaths[0])
      await redrawIfActive(updated)
      return updated
    }

    // An X-ray wallpaper has two pictures: the one that covers the screen, then the one under the
    // pointer. The first press fills whichever is still missing.
    if (entry.type === 'xray') {
      const reveal = role === 'reveal' || (Boolean(entry.file) && !entry.reveal)
      const picked = await dialog.showOpenDialog(panel, {
        title: reveal ? 'Choose the picture under the pointer' : 'Choose the picture that covers the screen',
        properties: ['openFile'],
        filters: [{ name: 'Picture', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'avif'] }],
      })
      if (picked.canceled || !picked.filePaths[0]) return null
      const updated = reveal
        ? await library.importReveal(String(id), picked.filePaths[0])
        : await library.importAsset(String(id), picked.filePaths[0])
      await redrawIfActive(updated)
      return updated
    }

    const filters =
      entry.type === 'video'
        ? [{ name: 'Video', extensions: ['mp4', 'webm', 'm4v', 'mov', 'mkv'] }]
        : [{ name: 'Image', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'avif'] }]
    const picked = await dialog.showOpenDialog(panel, {
      title: entry.type === 'video' ? 'Choose the video' : 'Choose the image',
      properties: ['openFile'],
      filters,
    })
    if (picked.canceled || !picked.filePaths[0]) return null
    const updated = await library.importAsset(String(id), picked.filePaths[0])
    const state = await hostState()
    if (state.active && state.active.id === String(id)) await showOnDesktop(updated)
    return updated
  })
  ipcMain.handle('exe:pick', async (_event, id) => {
    const picked = await dialog.showOpenDialog(panel, {
      title: 'Choose the program to run as a wallpaper',
      properties: ['openFile'],
      filters: [{ name: 'Programs', extensions: ['exe'] }],
    })
    if (picked.canceled || !picked.filePaths[0]) return null
    return library.setExecutable(String(id), picked.filePaths[0])
  })
  ipcMain.handle('app:open-folder', (_event, id) => {
    shell.openPath(library.folder(String(id)))
    return true
  })
}

// --- Startup ---------------------------------------------------------------------------------------

if (process.argv.includes('--host')) {
  require('./host').start()
} else if (process.argv.includes('--background')) {
  // Started by NetStar Shell as the launcher opens. The wallpaper host restores whatever was on the
  // desktop, and this process ends without ever creating the panel: no window, no taskbar entry.
  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null)
    await ensureHost()
    app.quit()
  })
} else if (!process.argv.includes('--open')) {
  // Nobody asked for the panel. NetStar Shell's tile is the one ask, and it starts this folder with
  // --open: a double-click, a shortcut or a script brings the wallpaper host up and then ends, so the
  // window only appears when the launcher opened it.
  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null)
    await ensureHost()
    app.quit()
  })
} else if (!app.requestSingleInstanceLock()) {
  // Another Escapes is already running — its panel hidden or on screen — and it is the one that
  // shows the window. This copy has nothing to do.
  app.quit()
} else {
  // The second launch is the tile pressed again: the panel that is already there comes back, so
  // Escapes needs no second copy and the wallpaper host keeps the one it has.
  app.on('second-instance', () => {
    if (!panel || panel.isDestroyed()) {
      panelWindow()
      return
    }
    if (panelShown) panel.show()
    panel.focus()
  })

  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null)
    allowLoopbackAudio()
    registerIpc()
    await ensureHost()
    panelWindow()
  })

  app.on('window-all-closed', () => {
    app.quit()
  })
}
