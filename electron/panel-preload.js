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

contextBridge.exposeInMainWorld('netscapes', {
  // The page's buttons are wired: the window may be shown.
  ready: () => ipcRenderer.send('panel:ready'),
  // An audio press made before the page was wired, taken once and then forgotten.
  takeEarlyPress: () => {
    const id = earlyPress
    earlyPress = ''
    return id
  },
  prefs: () => ipcRenderer.invoke('prefs:get'),
  setPrefs: (patch) => ipcRenderer.invoke('prefs:set', patch),
  // The launcher's accent and view, re-read when the panel comes back to the front.
  look: () => ipcRenderer.invoke('shell:look'),
  // Enable audio and Stop audio: the wallpaper is moved by the host, so its ears are switched there.
  listen: (on) => ipcRenderer.invoke('audio:listen', Boolean(on)),
  // Whether the wallpaper is still hearing, which it is after the panel is put away.
  audioState: () => ipcRenderer.invoke('audio:state'),
  list: () => ipcRenderer.invoke('library:list'),
  catalog: () => ipcRenderer.invoke('catalog:list'),
  install: (id) => ipcRenderer.invoke('catalog:install', id),
  state: () => ipcRenderer.invoke('library:state'),
  apply: (id) => ipcRenderer.invoke('library:apply', id),
  stop: () => ipcRenderer.invoke('library:stop'),
  create: (input) => ipcRenderer.invoke('library:create', input),
  update: (id, patch) => ipcRenderer.invoke('library:update', id, patch),
  remove: (id) => ipcRenderer.invoke('library:remove', id),
  files: (id) => ipcRenderer.invoke('files:list', id),
  read: (id, name) => ipcRenderer.invoke('files:read', id, name),
  write: (id, name, text) => ipcRenderer.invoke('files:write', id, name, text),
  pickAsset: (id, role) => ipcRenderer.invoke('asset:pick', id, role),
  pickExe: (id) => ipcRenderer.invoke('exe:pick', id),
  openFolder: (id) => ipcRenderer.invoke('app:open-folder', id),
  onState: (callback) => ipcRenderer.on('library:state', (_event, state) => callback(state)),
})
