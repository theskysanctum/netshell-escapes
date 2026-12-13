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
  // This PC's numbers, and the track Windows says is playing. A wallpaper that shows one of them
  // listens here; the host sends them while a wallpaper window is up.
  onStats: (callback) => ipcRenderer.on('desktop:stats', (_event, stats) => callback(stats)),
  onNowPlaying: (callback) => ipcRenderer.on('desktop:nowplaying', (_event, track) => callback(track)),
})
