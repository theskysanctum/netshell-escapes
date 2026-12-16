'use strict'

// The wallpaper library. Every wallpaper is a folder under the app's user data: a wallpaper.json
// that says what to draw, and whatever that needs beside it — an index.html, an image, a video.
// Application wallpapers keep their exe path there instead, since the program stays where it was
// installed.

const fs = require('node:fs')
const fsp = require('node:fs/promises')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { app } = require('electron')
const templates = require('./templates')
const gallery = require('./gallery')
const art = require('./art')
const tags = require('./tags')

const TYPES = new Set(['html', 'image', 'video', 'exe', 'parallax', 'xray'])
const PICTURES = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.avif']
const ASSETS = {
  image: PICTURES,
  video: ['.mp4', '.webm', '.m4v', '.mov', '.mkv'],
  parallax: PICTURES,
  xray: PICTURES,
}

function root() {
  return path.join(app.getPath('userData'), 'wallpapers')
}

function folderOf(id) {
  return path.join(root(), String(id))
}

function manifestOf(id) {
  return path.join(folderOf(id), 'wallpaper.json')
}

function slug(title) {
  const base =
    String(title || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'wallpaper'
  let id = base
  let next = 2
  while (fs.existsSync(folderOf(id))) {
    id = `${base}-${next}`
    next += 1
  }
  return id
}

function fileUrl(id, name) {
  return name ? pathToFileURL(path.join(folderOf(id), String(name))).href : ''
}

function urlOf(entry) {
  if (!entry || !entry.file) return ''
  if (entry.type === 'exe') return entry.file
  return fileUrl(entry.id, entry.file)
}

// A parallax wallpaper has a stack of pictures and an X-ray one has a second picture to reveal, so
// their entries carry more than one URL.
async function withArt(entry, id) {
  const out = { ...entry, id, url: urlOf({ ...entry, id }) }
  if (entry.type === 'parallax') {
    out.layers = await Promise.all(
      (entry.layers || []).map(async (name) => ({ name, url: fileUrl(id, name) })),
    )
  }
  if (entry.type === 'xray') out.revealUrl = fileUrl(id, entry.reveal)
  return out
}

async function writeManifest(id, entry) {
  await fsp.writeFile(manifestOf(id), `${JSON.stringify(entry, null, 2)}\n`, 'utf8')
}

async function readManifest(id) {
  try {
    return JSON.parse(await fsp.readFile(manifestOf(id), 'utf8'))
  } catch {
    return null
  }
}

// The catalog is what NetStar Escapes ships with. Nothing from it is copied into the library on its own:
// each scene arrives when it is asked for, and one the user never wanted is not sitting on their
// disk. A scene already in the library reads as installed, so it is not offered twice.
async function catalog() {
  await fsp.mkdir(root(), { recursive: true })
  return Object.entries(gallery.ENTRIES)
    .map(([id, entry]) => ({
      id,
      title: entry.title,
      type: entry.type,
      // The words the panel searches and shows, so a scene with the sound reaction is found by it.
      tags: tags.tagsFor(id),
      installed: fs.existsSync(manifestOf(id)),
    }))
    .sort((a, b) => String(a.title).localeCompare(String(b.title)))
}

// One catalog scene, downloaded into the library on request.
async function install(id) {
  const key = String(id || '')
  const shipped = gallery.ENTRIES[key]
  if (!shipped) throw new Error('that wallpaper is not in the catalog')
  if (fs.existsSync(manifestOf(key))) throw new Error('that wallpaper is already in your library')
  await fsp.mkdir(folderOf(key), { recursive: true })
  const entry = {
    id: key,
    title: shipped.title,
    type: shipped.type,
    file: '',
    fit: 'cover',
    createdAt: new Date().toISOString(),
  }
  if (shipped.type === 'html') {
    await fsp.writeFile(path.join(folderOf(key), 'index.html'), shipped.html, 'utf8')
    entry.file = 'index.html'
  } else {
    // A parallax scene and an X-ray picture bring their own art: it is drawn here, so the wallpaper
    // works the moment it is added and nothing has to be picked first.
    const files = art.pictures(key) || {}
    const names = Object.keys(files)
    for (const name of names) await fsp.writeFile(path.join(folderOf(key), name), files[name])
    if (shipped.type === 'parallax') {
      entry.layers = names
      entry.file = names[0] || ''
    } else {
      entry.file = names[0] || ''
      entry.reveal = names[1] || ''
    }
  }
  await writeManifest(key, entry)
  return { ...entry, url: urlOf(entry) }
}

async function list() {
  await fsp.mkdir(root(), { recursive: true })
  const entries = []
  for (const name of await fsp.readdir(root())) {
    if (name.startsWith('.')) continue
    const stat = await fsp.stat(path.join(root(), name)).catch(() => null)
    if (!stat || !stat.isDirectory()) continue
    const entry = await readManifest(name)
    if (!entry) continue
    entries.push(await withArt(entry, name))
  }
  entries.sort((a, b) => String(a.title).localeCompare(String(b.title)))
  return entries
}

async function get(id) {
  const entry = await readManifest(id)
  return entry ? withArt(entry, String(id)) : null
}

async function create({ title = 'Untitled', type = 'html', template = 'blank' } = {}) {
  const kind = TYPES.has(type) ? type : 'html'
  const id = slug(title)
  await fsp.mkdir(folderOf(id), { recursive: true })
  const entry = {
    id,
    title: String(title).trim() || 'Untitled',
    type: kind,
    file: '',
    fit: 'cover',
    createdAt: new Date().toISOString(),
  }
  if (kind === 'html') {
    const chosen = templates.CREATOR[template] || templates.CREATOR.blank
    entry.file = 'index.html'
    await fsp.writeFile(path.join(folderOf(id), 'index.html'), chosen.html, 'utf8')
  }
  // A parallax wallpaper stacks pictures and an X-ray one needs a second picture behind the first.
  if (kind === 'parallax') entry.layers = []
  if (kind === 'xray') entry.reveal = ''
  await writeManifest(id, entry)
  return { ...entry, url: urlOf(entry) }
}

async function update(id, patch) {
  const entry = await readManifest(id)
  if (!entry) throw new Error('no such wallpaper')
  const next = { ...entry, ...patch, id: String(id) }
  await writeManifest(id, next)
  // The same art URLs as get(): a redraw after a settings change needs the layers and the X-ray
  // picture, not just the file name they were written under.
  return withArt(next, String(id))
}

async function remove(id) {
  await fsp.rm(folderOf(id), { recursive: true, force: true })
}

async function files(id) {
  const names = await fsp.readdir(folderOf(id)).catch(() => [])
  return names.filter((name) => !name.startsWith('.') && name !== 'wallpaper.json').sort()
}

// Only a plain file name inside the wallpaper's own folder is ever opened: a name with a path in it
// is refused rather than quietly flattened to its last part.
function safeName(name) {
  const raw = String(name || '')
  if (!raw || raw.startsWith('.') || /[\\/]/.test(raw) || raw.includes('..')) {
    throw new Error('that file cannot be edited')
  }
  return raw
}

async function readText(id, name) {
  return fsp.readFile(path.join(folderOf(id), safeName(name)), 'utf8')
}

async function writeText(id, name, text) {
  await fsp.writeFile(path.join(folderOf(id), safeName(name)), String(text ?? ''), 'utf8')
  return true
}

// An image or a video lives beside its wallpaper, so the wallpaper folder is the whole thing and
// moving it cannot lose its art.
async function importAsset(id, source) {
  const entry = await readManifest(id)
  if (!entry) throw new Error('no such wallpaper')
  const allowed = ASSETS[entry.type]
  if (!allowed) throw new Error('this wallpaper does not take art from a file')
  const extension = path.extname(source).toLowerCase()
  if (!allowed.includes(extension)) {
    throw new Error(`a ${entry.type} wallpaper needs ${allowed.join(', ')}`)
  }
  const name = `asset${extension}`
  await fsp.copyFile(source, path.join(folderOf(id), name))
  return update(id, { file: name })
}

async function setExecutable(id, target) {
  const entry = await readManifest(id)
  if (!entry) throw new Error('no such wallpaper')
  if (!/\.exe$/i.test(String(target))) throw new Error('an application wallpaper needs an .exe')
  if (!fs.existsSync(target)) throw new Error('that file is not there')
  return update(id, { file: target })
}

// A parallax wallpaper takes a whole folder of pictures at once: they are sorted by name, and the
// first one is the back of the scene. Only picture files are copied, and each keeps its own name.
async function importLayers(id, sources) {
  const entry = await readManifest(id)
  if (!entry) throw new Error('no such wallpaper')
  if (entry.type !== 'parallax') throw new Error('this wallpaper is not a parallax one')
  const pictures = (sources || []).filter((source) => PICTURES.includes(path.extname(source).toLowerCase()))
  if (pictures.length < 2) {
    const held = pictures.length === 1 ? 'one picture' : 'no pictures'
    throw new Error(`That folder holds ${held}. A parallax scene needs at least two pictures.`)
  }
  const names = []
  const sorted = pictures.slice().sort((a, b) => path.basename(a).localeCompare(path.basename(b)))
  for (const [index, source] of sorted.entries()) {
    const name = `layer-${String(index + 1).padStart(2, '0')}${path.extname(source).toLowerCase()}`
    await fsp.copyFile(source, path.join(folderOf(id), name))
    names.push(name)
  }
  return withArt(await writeManifestAndUpdate(id, { layers: names, file: names[0] }), String(id))
}

// The panel picks a folder; the pictures in it become the layers, in name order.
async function importLayersFromFolder(id, folder) {
  const names = await fsp.readdir(folder).catch(() => [])
  return importLayers(id, names.map((name) => path.join(folder, name)))
}

// The X-ray picture is the one under the pointer; the base picture is the ordinary file.
async function importReveal(id, source) {
  const entry = await readManifest(id)
  if (!entry) throw new Error('no such wallpaper')
  if (entry.type !== 'xray') throw new Error('this wallpaper is not an X-ray one')
  const extension = path.extname(source).toLowerCase()
  if (!PICTURES.includes(extension)) throw new Error(`an X-ray wallpaper needs ${PICTURES.join(', ')}`)
  const name = `reveal${extension}`
  await fsp.copyFile(source, path.join(folderOf(id), name))
  return withArt(await writeManifestAndUpdate(id, { reveal: name }), String(id))
}

async function writeManifestAndUpdate(id, patch) {
  const entry = await readManifest(id)
  const next = { ...entry, ...patch, id: String(id) }
  await writeManifest(id, next)
  return next
}

module.exports = {
  catalog,
  install,
  list,
  get,
  create,
  update,
  remove,
  files,
  read: readText,
  write: writeText,
  importAsset,
  importLayers,
  importLayersFromFolder,
  importReveal,
  setExecutable,
  folder: folderOf,
  TYPES,
}
