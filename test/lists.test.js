'use strict'

// The wallpaper page draws the sound reaction and the now-playing line, and it cannot import a file
// from electron/: it is a document in a page of its own. So it keeps its own copy of the two lists,
// and this check keeps that copy in step with gallery.js, which the catalog's tags are built from.

const test = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const path = require('node:path')

const { ENTRIES, REACTIVE, AWARE } = require('../electron/gallery')
const tags = require('../electron/tags')

const PAGE = path.join(__dirname, '..', 'src', 'desktop', 'desktop.js')

function pageList(name) {
  const text = fs.readFileSync(PAGE, 'utf8')
  const start = text.indexOf(`const ${name} = new Set([`)
  assert.ok(start >= 0, `the page has no ${name} list`)
  const end = text.indexOf('])', start)
  assert.ok(end > start, `the page's ${name} list has no end`)
  return (text.slice(start, end).match(/'[a-z0-9-]+'/g) || []).map((one) => one.slice(1, -1))
}

test('the page answers the sound on the same scenes gallery.js lists', () => {
  assert.deepEqual(pageList('REACTIVE'), REACTIVE)
})

test('the page names the track on the same scenes gallery.js lists', () => {
  assert.deepEqual(pageList('AWARE'), AWARE)
})

test('the two feature tags follow those lists', () => {
  const ids = Object.keys(ENTRIES)
  const audio = ids.filter((id) => tags.tagsFor(id).includes(tags.AUDIO_TAG)).sort()
  const aware = ids.filter((id) => tags.tagsFor(id).includes(tags.NOW_PLAYING_TAG)).sort()
  assert.deepEqual(audio, [...REACTIVE].sort())
  assert.deepEqual(aware, [...AWARE].sort())
})

test('every catalog scene has a tag, and every tag names a scene', () => {
  for (const id of Object.keys(ENTRIES)) {
    assert.ok(tags.tagsFor(id).length > 0, `${id} has no tag`)
  }
  for (const id of Object.keys(tags.THEMES)) {
    assert.ok(ENTRIES[id], `${id} is tagged but is not in the catalog`)
  }
})

test('the feature lists hold the numbers the pages print', () => {
  assert.equal(REACTIVE.length, 35)
  assert.equal(AWARE.length, 18)
})
