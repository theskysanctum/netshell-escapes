'use strict'

// What the PC is playing, read from the Windows media session. PowerShell is the only door to the
// WinRT session, so it is asked in a process of its own, out of sight and on a short leash: a player
// that hangs must not hold the host. Every failure reads as "nothing is playing", which is the case
// the wallpaper answers with the computer's own numbers instead.

const { execFile } = require('node:child_process')
const path = require('node:path')

const SCRIPT = path.join(__dirname, 'nowplaying.ps1')
const TIMEOUT = 5000
const MAX_BUFFER = 64 * 1024

let busy = false

function parse(text) {
  const line = String(text || '')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .pop()
  if (!line) return null
  let info = null
  try {
    info = JSON.parse(line)
  } catch {
    return null
  }
  if (!info || !info.found) return null
  return {
    playing: Boolean(info.playing),
    title: String(info.title || ''),
    artist: String(info.artist || ''),
    app: String(info.app || ''),
  }
}

// One question at a time: a poll that arrives while the last one is still out is dropped rather than
// piling a second PowerShell on top of it.
function read() {
  if (busy) return Promise.resolve(null)
  busy = true
  return new Promise((resolve) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', SCRIPT],
      { windowsHide: true, timeout: TIMEOUT, maxBuffer: MAX_BUFFER },
      (error, stdout) => {
        busy = false
        if (error) {
          resolve(null)
          return
        }
        resolve(parse(stdout))
      },
    )
  })
}

module.exports = { read, parse }
