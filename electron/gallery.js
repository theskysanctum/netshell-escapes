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

// The two lists the panel's tags and the wallpaper page's drawing both read: the scenes that answer
// the sound, and the ones that also name what is playing. The page keeps its own copy, since it is a
// document of its own; the test beside this file checks that the two copies agree.
const REACTIVE = [
  'aurora',
  'starfield',
  'waves',
  'pulse',
  'quiet-clock',
  'rain-room',
  'deep-sea',
  'lava-lamp',
  'snowfall',
  'clock-dial',
  'plasma-ball',
  'warp-tunnel',
  'calm-sea',
  'campfire',
  'jellyfish',
  'ribbon-waves',
  'orbit-rings',
  'candle-light',
  'koi-pond',
  'butterfly-field',
  'moonrise',
  'string-lights',
  'star-map',
  'lanterns',
  'meteors',
  'misty-mountains',
  'snowy-peaks',
  'aurora-ridge',
  'ocean-cliffs',
  'city-skyline',
  'pine-valley',
  'night-city',
  'winter-forest',
  'ocean-tide',
  'mountain-dusk',
]

const AWARE = [
  'quiet-clock',
  'aurora',
  'starfield',
  'rain-room',
  'deep-sea',
  'calm-sea',
  'campfire',
  'koi-pond',
  'moonrise',
  'string-lights',
  'star-map',
  'lanterns',
  'misty-mountains',
  'city-skyline',
  'ocean-cliffs',
  'winter-forest',
  'ocean-tide',
  'mountain-dusk',
]

module.exports = { ENTRIES, REACTIVE, AWARE }
