'use strict'

const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('netscapesDesktop', {
  info: () => ipcRenderer.invoke('desktop:info'),
  onWallpaper: (callback) => ipcRenderer.on('desktop:wallpaper', (_event, info) => callback(info)),
  onReload: (callback) => ipcRenderer.on('desktop:reload', () => callback()),
  // The panel's Enable audio and Stop audio buttons reach the page through this.
  onAudioListen: (callback) => ipcRenderer.on('desktop:audio-listen', (_event, on) => callback(Boolean(on))),
})
