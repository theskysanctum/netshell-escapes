'use strict'

// The wallpaper host: its own process, holding one bottom-most window per display. The panel is not
// part of it — the panel can close, crash or be restarted and the wallpaper stays exactly where it is.
// Everything the panel needs is a small HTTP surface on loopback.

const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const { app, BrowserWindow, desktopCapturer, ipcMain, Menu, screen, session } = require('electron')

const windows = require('./windows')
const presence = require('./presence')

const PORT = 8790
const MAX_BODY = 64 * 1024

let wallpaper = null
// The plain record of what is showing, without the window in it: the page asks for this when it
// loads, so a reloaded wallpaper page draws the same wallpaper instead of a blank screen.
let activeInfo = null
// Whether the user has turned the ears on in the panel. Nothing here starts a capture by itself: the
// panel's button sets this, and the wallpaper page follows it.
let listening = false
// A parallax scene and an X-ray picture follow the pointer. The window ignores the mouse, so the
// position is read here and sent to the page.
let pointerTimer = null
const POINTER_MS = 33

function followsPointer(type) {
  return type === 'parallax' || type === 'xray'
}

function stopPointer() {
  if (pointerTimer) clearInterval(pointerTimer)
  pointerTimer = null
}

function startPointer() {
  stopPointer()
  const area = screen.getPrimaryDisplay().bounds
  pointerTimer = setInterval(() => {
    if (!wallpaper || !wallpaper.window || wallpaper.window.isDestroyed()) return
    const point = screen.getCursorScreenPoint()
    wallpaper.window.webContents.send('desktop:pointer', {
      x: Math.min(1, Math.max(0, (point.x - area.x) / Math.max(1, area.width))),
      y: Math.min(1, Math.max(0, (point.y - area.y) / Math.max(1, area.height))),
    })
  }, POINTER_MS)
}

function stateFile() {
  return path.join(app.getPath('userData'), 'state.json')
}

function readState() {
  try {
    return JSON.parse(fs.readFileSync(stateFile(), 'utf8'))
  } catch {
    return {}
  }
}

function writeState(next) {
  try {
    fs.mkdirSync(app.getPath('userData'), { recursive: true })
    fs.writeFileSync(stateFile(), `${JSON.stringify(next, null, 2)}\n`, 'utf8')
  } catch {
    // The wallpaper still shows for this session.
  }
}

function snapshot() {
  return {
    active: wallpaper
      ? { id: wallpaper.id, title: wallpaper.title, type: wallpaper.type }
      : null,
  }
}

// One window covering the primary display: frameless, never focused, never in the taskbar, and the
// pointer passes straight through it so the desktop behind stays usable.
function wallpaperWindow() {
  if (wallpaper && wallpaper.window && !wallpaper.window.isDestroyed()) return wallpaper.window
  const area = screen.getPrimaryDisplay().bounds
  const window = new BrowserWindow({
    x: area.x,
    y: area.y,
    width: area.width,
    height: area.height,
    frame: false,
    show: false,
    skipTaskbar: true,
    movable: false,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    focusable: false,
    hasShadow: false,
    backgroundColor: '#04060a',
    webPreferences: {
      preload: path.join(__dirname, 'desktop-preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  })
  // Out of the taskbar and out of Alt+Tab, not just out of the taskbar's list: a shell that draws
  // its own taskbar enumerates the window and would offer the wallpaper as an open program.
  windows.hideFromSwitcher(window)
  // The wallpaper covers the screen, so Windows' own window border would show as a hairline along the
  // top and the left edge of the desktop.
  windows.dropBorder(window)
  window.loadFile(path.join(__dirname, '..', 'src', 'desktop', 'index.html'))
  window.setIgnoreMouseEvents(true)
  return window
}

function show(info) {
  const window = wallpaperWindow()
  const send = () => window.webContents.send('desktop:wallpaper', info)
  if (window.webContents.isLoading()) window.webContents.once('did-finish-load', send)
  else send()
  window.showInactive()
  // A wallpaper that arrives while the user is already listening starts hearing at once.
  if (listening) window.webContents.send('desktop:audio-listen', true)
  windows.toBottom(window)
  wallpaper = { ...info, window }
  if (followsPointer(info.type)) startPointer()
  else stopPointer()
  activeInfo = info
  // The whole wallpaper is remembered, so a host started without the panel can draw it again — its
  // audio settings and the accent the glow is drawn in come along with it.
  const remembered = {
    id: info.id,
    title: info.title,
    type: info.type,
    url: info.url,
    fit: info.fit,
    audio: info.audio || null,
    accent: info.accent || '',
  }
  writeState({ activeId: info.id, wallpaper: remembered })
  return { ok: true, state: snapshot() }
}

// The one switch for the wallpaper's ears. The panel sends it; the page starts or stops its own
// capture, and the numbers go to rest when it stops.
function setListening(on) {
  listening = Boolean(on)
  if (wallpaper && wallpaper.window && !wallpaper.window.isDestroyed()) {
    wallpaper.window.webContents.send('desktop:audio-listen', listening)
  }
  return { ok: true, listening, state: snapshot() }
}

function hide() {
  stopPointer()
  if (wallpaper && wallpaper.window && !wallpaper.window.isDestroyed()) wallpaper.window.hide()
  wallpaper = null
  activeInfo = null
  writeState({})
  return { ok: true, state: snapshot() }
}

function reply(response, status, body) {
  const text = JSON.stringify(body)
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(text),
  })
  response.end(text)
}

function listen() {
  const server = http.createServer((request, response) => {
    const url = new URL(request.url || '/', 'http://127.0.0.1')
    if (request.method === 'GET' && url.pathname === '/ping') {
      reply(response, 200, { ok: true, pid: process.pid })
      return
    }
    if (request.method === 'GET' && url.pathname === '/state') {
      reply(response, 200, snapshot())
      return
    }
    // Whether the wallpaper is hearing anything: the panel asks when it comes back, so its meter can
    // pick the sound up again without turning the wallpaper's ears on a second time.
    if (request.method === 'GET' && url.pathname === '/audio') {
      reply(response, 200, { ok: true, listening })
      return
    }
    if (request.method === 'POST' && url.pathname === '/audio') {
      const chunks = []
      let size = 0
      request.on('data', (chunk) => {
        size += chunk.length
        if (size > MAX_BODY) {
          request.destroy()
          return
        }
        chunks.push(chunk)
      })
      request.on('end', () => {
        try {
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
          reply(response, 200, setListening(body && body.on))
        } catch (error) {
          reply(response, 400, { ok: false, error: error.message })
        }
      })
      return
    }
    if (request.method === 'POST' && url.pathname === '/stop') {
      reply(response, 200, hide())
      return
    }
    if (request.method === 'POST' && url.pathname === '/apply') {
      const chunks = []
      let size = 0
      request.on('data', (chunk) => {
        size += chunk.length
        if (size > MAX_BODY) {
          request.destroy()
          return
        }
        chunks.push(chunk)
      })
      request.on('end', () => {
        try {
          const info = JSON.parse(Buffer.concat(chunks).toString('utf8'))
          if (!info || !info.type || !info.id) throw new Error('a wallpaper needs an id and a kind')
          reply(response, 200, show(info))
        } catch (error) {
          reply(response, 400, { ok: false, error: error.message })
        }
      })
      return
    }
    reply(response, 404, { ok: false, error: 'no such route' })
  })
  server.on('error', (error) => {
    // Another host already owns the port; this one has nothing to do.
    if (error.code === 'EADDRINUSE') app.quit()
  })
  server.listen(PORT, '127.0.0.1')
  return server
}

// The wallpaper window is where the sound is measured: the host answers its own display-media request
// with the first screen and the desktop's loopback audio.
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

function start() {
  Menu.setApplicationMenu(null)
  // The host is not a window manager: hiding the wallpaper must not end the process.
  app.on('window-all-closed', () => {})
  app.whenReady().then(() => {
    allowLoopbackAudio()
    ipcMain.handle('desktop:info', () => activeInfo)
    listen()
    // The PC's own numbers and the track Windows says is playing go to the wallpaper page, which
    // hands them to the scene. Neither is read while no wallpaper window is up.
    presence.start(() => (wallpaper && wallpaper.window ? wallpaper.window : null))
    const saved = readState()
    if (saved.wallpaper && saved.wallpaper.url) show(saved.wallpaper)
  })
}

module.exports = { start, PORT }
