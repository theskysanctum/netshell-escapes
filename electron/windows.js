'use strict'

// The wallpaper is the lowest window on the desktop: nothing is parented, nothing is embedded. It is
// pushed to the bottom of the Z order and never activated, so every other window — the panel, folders,
// games — paints over it, and it comes back into view when they are gone.

const koffi = require('koffi')

const DWMWA_BORDER_COLOR = 34
// Windows' own "no colour" value: the border is drawn, but it is drawn invisible.
const DWMWA_COLOR_NONE = 0xfffffffe

const HWND_BOTTOM = 1
const SWP_NOSIZE = 0x0001
const SWP_NOMOVE = 0x0002
const SWP_NOACTIVATE = 0x0010
const SWP_FRAMECHANGED = 0x0020
const GWL_EXSTYLE = -20
const WS_EX_TOOLWINDOW = 0x00000080
const WS_EX_NOACTIVATE = 0x08000000

let api = null
let dwm = null

function load() {
  if (api) return api
  const user32 = koffi.load('user32.dll')
  api = {
    setWindowPos: user32.func(
      'bool SetWindowPos(uint64 hWnd, uint64 after, int32 x, int32 y, int32 cx, int32 cy, uint32 flags)',
    ),
    getWindowLong: user32.func('int32 GetWindowLongW(uint64 hWnd, int32 index)'),
    setWindowLong: user32.func('int32 SetWindowLongW(uint64 hWnd, int32 index, int32 value)'),
    getWindow: user32.func('uint64 GetWindow(uint64 hWnd, uint32 command)'),
    isWindow: user32.func('bool IsWindow(uint64 hWnd)'),
  }
  return api
}

// Electron hands out the native handle as a pointer-sized buffer.
function handleOf(window) {
  if (!window || window.isDestroyed()) return 0
  const buffer = window.getNativeWindowHandle()
  if (buffer.length >= 8) return Number(buffer.readBigUInt64LE(0))
  return Number(buffer.readUInt32LE(0))
}

// Done again after every show, because showing a window can lift it above the wallpaper.
function toBottom(window) {
  const handle = handleOf(window)
  if (!handle) return false
  try {
    return load().setWindowPos(handle, HWND_BOTTOM, 0, 0, 0, 0, SWP_NOSIZE | SWP_NOMOVE | SWP_NOACTIVATE)
  } catch {
    return false
  }
}

// Electron's skipTaskbar only takes the window out of the taskbar's own list. The window itself
// still looks like a program to anything that enumerates windows — Alt+Tab, and a shell that draws
// its own taskbar, where NetStar Shell's bar listed the wallpaper as an open app beside the real ones.
// The tool-window style is what Windows itself uses to keep a window out of both, so the window
// wears it before it is ever shown.
//
// The wallpaper goes further and never activates either, since it sits under everything. The panel
// is a window the user types in, so `keepFocus` gives it the tool-window style alone: off the
// taskbar and out of Alt+Tab, still able to take the keyboard when it is opened.
function hideFromSwitcher(window, { keepFocus = false } = {}) {
  const handle = handleOf(window)
  if (!handle) return false
  try {
    const api = load()
    const wanted = keepFocus ? WS_EX_TOOLWINDOW : WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE
    const style = Number(api.getWindowLong(BigInt(handle), GWL_EXSTYLE))
    api.setWindowLong(BigInt(handle), GWL_EXSTYLE, (style | wanted) | 0)
    // A window that already exists only takes a new extended style on a frame change.
    return api.setWindowPos(
      BigInt(handle),
      0n,
      0,
      0,
      0,
      0,
      SWP_NOSIZE | SWP_NOMOVE | SWP_NOACTIVATE | SWP_FRAMECHANGED,
    )
  } catch {
    return false
  }
}

// Windows 11 draws a hairline border around every window, and on a frameless dark window it reads as
// a white line along the top and the left edge of the screen. The DWM border colour is set to the
// system's own "no colour" value, which keeps the border from being painted at all. Windows 10 has no
// such attribute, so a failure here is left alone.
function dropBorder(window) {
  const handle = handleOf(window)
  if (!handle) return false
  try {
    if (!dwm) {
      const dwmapi = koffi.load('dwmapi.dll')
      dwm = {
        setAttribute: dwmapi.func(
          'long DwmSetWindowAttribute(uint64 hWnd, uint32 attribute, void *value, uint32 size)',
        ),
      }
    }
    const value = Buffer.alloc(4)
    value.writeUInt32LE(DWMWA_COLOR_NONE, 0)
    return dwm.setAttribute(BigInt(handle), DWMWA_BORDER_COLOR, value, 4) === 0
  } catch {
    return false
  }
}

module.exports = { toBottom, handleOf, hideFromSwitcher, dropBorder }
