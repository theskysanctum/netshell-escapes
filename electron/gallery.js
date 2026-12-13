'use strict'

// What the catalog offers: the five wallpapers that were shipped first, the Web scenes written for
// it, and the parallax and X-ray scenes whose pictures art.js draws when they are added. Every entry
// gives its kind, so the card in the panel says what it is.

const templates = require('./templates')
const art = require('./art')

const WEB = [
  require('./scenes/web-a'),
  require('./scenes/web-b'),
  require('./scenes/web-c'),
  require('./scenes/web-d'),
  require('./scenes/web-e'),
  require('./scenes/web-f'),
]

function build() {
  const entries = {}
  for (const [id, entry] of Object.entries(templates.BUILT_IN)) {
    entries[id] = { title: entry.title, type: 'html', html: entry.html }
  }
  for (const group of WEB) {
    for (const [id, entry] of Object.entries(group)) {
      entries[id] = { title: entry.title, type: 'html', html: entry.html }
    }
  }
  for (const [id, entry] of Object.entries(art.PARALLAX)) {
    entries[id] = { title: entry.title, type: 'parallax' }
  }
  for (const [id, entry] of Object.entries(art.XRAY)) {
    entries[id] = { title: entry.title, type: 'xray' }
  }
  return entries
}

const ENTRIES = build()

module.exports = { ENTRIES }
