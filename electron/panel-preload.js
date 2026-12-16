'use strict'

const { contextBridge, ipcRenderer } = require('electron')

// This script runs before the page's own scripts, so it hears a press that arrives while the panel is
// still being wired. The page asks for it once, and acts on it as if it had been pressed afterwards.
let earlyPress = ''
window.addEventListener(
  'click',
  (event) => {
    const target = event.target
    if (!target || typeof target.closest !== 'function') return
    const button = target.closest('#audio-enable, #audio-stop')
    if (button) earlyPress = button.id
  },
  true,
)

// A handler that throws arrives here as "Error invoking remote method 'library:apply': Error: the
// real message". The page only needs the handler's own words, so the wrapper is taken off.
const call = async (channel, ...args) => {
  try {
    return await ipcRenderer.invoke(channel, ...args)
  } catch (error) {
    const text = String((error && error.message) || error)
      .replace(/^Error invoking remote method '[^']*':\s*/, '')
      .replace(/^Error:\s*/, '')
    throw new Error(text)
  }
}

contextBridge.exposeInMainWorld('netstarEscapes', {
  // The page's buttons are wired: the window may be shown.
  ready: () => ipcRenderer.send('panel:ready'),
  // An audio press made before the page was wired, taken once and then forgotten.
  takeEarlyPress: () => {
    const id = earlyPress
    earlyPress = ''
    return id
  },
  prefs: () => call('prefs:get'),
  setPrefs: (patch) => call('prefs:set', patch),
  // The launcher's accent and view, re-read when the panel comes back to the front.
  look: () => call('shell:look'),
  // Enable audio and Stop audio: the wallpaper is moved by the host, so its ears are switched there.
  listen: (on) => call('audio:listen', Boolean(on)),
  // Whether the wallpaper is still hearing, which it is after the panel is put away.
  audioState: () => call('audio:state'),
  list: () => call('library:list'),
  catalog: () => call('catalog:list'),
  install: (id) => call('catalog:install', id),
  state: () => call('library:state'),
  apply: (id) => call('library:apply', id),
  stop: () => call('library:stop'),
  create: (input) => call('library:create', input),
  update: (id, patch) => call('library:update', id, patch),
  remove: (id) => call('library:remove', id),
  files: (id) => call('files:list', id),
  read: (id, name) => call('files:read', id, name),
  write: (id, name, text) => call('files:write', id, name, text),
  pickAsset: (id, role) => call('asset:pick', id, role),
  pickExe: (id) => call('exe:pick', id),
  openFolder: (id) => call('app:open-folder', id),
  onState: (callback) => ipcRenderer.on('library:state', (_event, state) => callback(state)),
})
