'use strict'

const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('netscapesDesktop', {
  info: () => ipcRenderer.invoke('desktop:info'),
  onWallpaper: (callback) => ipcRenderer.on('desktop:wallpaper', (_event, info) => callback(info)),
  onReload: (callback) => ipcRenderer.on('desktop:reload', () => callback()),
  // Where the pointer is, as 0 to 1 across the screen: a parallax scene and an X-ray picture follow
  // it. The window ignores the mouse, so the host reads the position for the page.
  onPointer: (callback) => ipcRenderer.on('desktop:pointer', (_event, point) => callback(point)),
  // The panel's Enable audio and Stop audio buttons reach the page through this.
  onAudioListen: (callback) => ipcRenderer.on('desktop:audio-listen', (_event, on) => callback(Boolean(on))),
})
