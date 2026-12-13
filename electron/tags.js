'use strict'

// The words a wallpaper can be found by. Two of them come from what the app gives it: the sound
// reaction, and the line that names the track or the PC's numbers. The rest say what the picture is,
// so "rain", "night" or "space" finds a scene the title alone would hide. The catalog's search reads
// them, and each card shows its own.

const { REACTIVE, AWARE } = require('./gallery')

const THEMES = {
  // The five shipped first.
  aurora: ['sky', 'night', 'colour'],
  starfield: ['space', 'night', 'stars'],
  waves: ['water', 'calm'],
  pulse: ['music', 'abstract', 'dark'],
  'quiet-clock': ['time', 'calm', 'minimal'],

  // Web scenes.
  'rain-room': ['rain', 'water', 'indoor'],
  'deep-sea': ['water', 'dark', 'nature'],
  'lava-lamp': ['abstract', 'colour', 'calm'],
  'neon-grid': ['city', 'retro', 'abstract'],
  snowfall: ['snow', 'weather', 'calm'],
  'clock-dial': ['time', 'minimal'],
  'plasma-ball': ['abstract', 'colour', 'energy'],
  'warp-tunnel': ['space', 'motion', 'retro'],
  'binary-rain': ['retro', 'code', 'motion'],
  'calm-sea': ['water', 'calm', 'nature'],
  campfire: ['fire', 'night', 'calm'],
  lightning: ['weather', 'storm', 'night'],
  'black-hole': ['space', 'dark', 'motion'],
  jellyfish: ['water', 'nature', 'calm'],
  'ribbon-waves': ['abstract', 'motion', 'colour'],
  'dune-shadows': ['desert', 'nature', 'calm'],
  'orbit-rings': ['space', 'abstract', 'motion'],
  'dawn-fields': ['nature', 'sunrise', 'calm'],
  'snowy-pines': ['snow', 'nature', 'winter'],
  'candle-light': ['fire', 'calm', 'indoor'],
  'koi-pond': ['water', 'nature', 'calm'],
  'circuit-walk': ['code', 'motion', 'abstract'],
  'butterfly-field': ['nature', 'colour', 'calm'],
  'sand-ripples': ['desert', 'nature', 'minimal'],
  moonrise: ['night', 'sky', 'calm'],
  'glass-bubbles': ['abstract', 'motion', 'light'],
  'tide-lines': ['water', 'minimal', 'calm'],
  'confetti-slow': ['party', 'colour', 'motion'],
  'ember-rise': ['fire', 'night', 'motion'],
  'string-lights': ['light', 'night', 'party'],
  'pixel-city': ['city', 'retro', 'night'],
  'snow-globe': ['winter', 'snow', 'calm'],
  'feather-fall': ['calm', 'minimal', 'motion'],
  hummingbird: ['nature', 'motion', 'colour'],
  'ink-cloud': ['abstract', 'water', 'motion'],
  'paper-boat': ['water', 'calm', 'minimal'],
  'smoke-rings': ['abstract', 'motion', 'calm'],
  'star-map': ['space', 'stars', 'night'],
  lanterns: ['night', 'water', 'warm'],
  'ice-crystals': ['winter', 'snow', 'abstract'],
  'cave-water': ['water', 'dark', 'nature'],
  'laser-fan': ['abstract', 'light', 'retro'],
  'rain-street': ['rain', 'city', 'night'],
  'orbit-clock': ['time', 'space', 'minimal'],
  meteors: ['space', 'night', 'stars'],

  // Parallax scenes.
  'misty-mountains': ['mountains', 'nature', 'calm'],
  'snowy-peaks': ['mountains', 'snow', 'winter'],
  'aurora-ridge': ['sky', 'night', 'colour'],
  'volcanic-ridge': ['fire', 'mountains', 'dark'],
  'canyon-layers': ['desert', 'mountains', 'calm'],
  'rolling-hills': ['nature', 'calm'],
  'desert-dunes': ['desert', 'nature', 'calm'],
  'dune-night': ['desert', 'night', 'calm'],
  'pine-valley': ['forest', 'nature', 'calm'],
  'forest-path': ['forest', 'nature', 'calm'],
  'ocean-cliffs': ['water', 'ocean', 'nature'],
  'city-skyline': ['city', 'night', 'sky'],

  // X-ray pictures.
  'night-city': ['city', 'night'],
  'winter-forest': ['winter', 'snow', 'forest'],
  'desert-heat': ['desert', 'nature'],
  'ocean-tide': ['water', 'ocean', 'calm'],
  'cave-dark': ['dark', 'nature', 'water'],
  'mountain-dusk': ['mountains', 'night', 'calm'],
  'meadow-fog': ['nature', 'calm'],
  'space-void': ['space', 'dark', 'stars'],
}

// The two that come from the app itself, so a search for them finds every scene that has the feature.
const AUDIO_TAG = 'audio reactive'
const NOW_PLAYING_TAG = 'now playing'
const STATS_TAG = 'system stats'

function tagsFor(id) {
  const key = String(id || '')
  const tags = []
  if (REACTIVE.includes(key)) tags.push(AUDIO_TAG)
  if (AWARE.includes(key)) tags.push(NOW_PLAYING_TAG, STATS_TAG)
  for (const tag of THEMES[key] || []) if (!tags.includes(tag)) tags.push(tag)
  return tags
}

// Every tag the catalog holds, in the order a list reads best: the two features first, then the
// themes in the alphabet.
function allTags(ids) {
  const found = new Set()
  for (const id of ids || Object.keys(THEMES)) for (const tag of tagsFor(id)) found.add(tag)
  const features = [AUDIO_TAG, NOW_PLAYING_TAG, STATS_TAG].filter((tag) => found.has(tag))
  const themes = [...found].filter((tag) => !features.includes(tag)).sort()
  return [...features, ...themes]
}

module.exports = { tagsFor, allTags, THEMES, AUDIO_TAG, NOW_PLAYING_TAG, STATS_TAG }
