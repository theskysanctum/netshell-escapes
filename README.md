# NetStar Escapes

A Wallpaper Engine replacement for Windows: web pages, images, videos and applications drawn on the
lowest window of the desktop, with a library, an editor and a creator in one panel.

The editor and the creator are built in, so a wallpaper is something you make in the app rather than
a package you download.

## What it does

- **Web wallpapers** — an HTML file drawn full screen: canvas, CSS, SVG, anything the browser can do.
  Most of the catalog is made of these; each is copied into your library only when you add it from
  the Library tab.
- **Image wallpapers** — a single picture, scaled to fill the screen.
- **Video wallpapers** — a looping, muted video.
- **Parallax scenes** — a folder of pictures stacked back to front. The pointer moves each layer by
  its own depth, so the front ones travel further than the ones behind them.
- **X-ray pictures** — one picture covers the screen and a second one shows in a soft circle that
  follows the pointer.
- **Application wallpapers** — a program of yours, started with the wallpaper.
- **Editor** — opens a wallpaper's own files in the panel, saves with Ctrl+S, and redraws the
  wallpaper as you save.
- **Creator** — makes a new wallpaper from a template (or a blank canvas), or an empty image, video
  or application wallpaper to point at your own file.

## Look and theme

The panel is themed the way NetStar Shell and NetStar Remote are: **dark surfaces, white line icons, and one
accent colour expanded into six shades**. The accent picker sits in the header; picking a different
accent repaints the tabs, buttons, badges, focus rings, hover glows and the empty desktop at once, and
the choice is saved to `%APPDATA%\netstar-escapes\prefs.json`, so the next launch opens in it.

`src/theme.js` derives the palette from the one hex colour, and everything else reads the variables
it sets:

| Token | What it is |
| --- | --- |
| `--accent`, `--accent-secondary`, `--accent-line` | the accent, 52% of the way to black, 85% |
| `--accent-ink` | soft white or near black, whichever reads on the accent |
| `--shade-100` … `--shade-600` | the six shades: three lifted with soft white, the accent itself, two sunk into black |
| `--bg`, `--surface`, `--surface-2`, `--surface-3` | near black through lifted grey |
| `--ink`, `--ink-dim`, `--ink-mute` | soft white through grey |
| `--font`, `--mono` | the UI and code stacks |

The six accents offered are ice `#7dd3fc`, violet `#a78bfa`, mint `#34d399`, amber `#fbbf24`, rose
`#fb7185` and azure `#60a5fa`. Icons are an inline SVG sprite drawn with `currentColor`, so they are
white on dark surfaces and take the accent's ink on a primary button without a second asset.

## Two processes, on purpose

```
netstar-escapes --host     the wallpaper host: one bottom-most window per display, and a loopback API
netstar-escapes --open     the panel: library, editor, creator, and a client of that API
```

NetStar Shell starts Escapes with `--background` when the launcher opens, so the wallpaper is drawn before
anyone opens the panel. The panel starts the host too if it is not already running (`POST /apply`,
`POST /stop`, `GET /state` on `127.0.0.1:8790`).

**The panel opens only when the launcher asks.** NetStar Shell's tile starts the folder with `--open`, and a
second press brings the panel that is already there back to the front. A start with no switch — a
double-click, a shortcut, a script — brings the wallpaper host up and ends without a window, so Escapes
never puts a panel on the screen that nobody asked for.

Closing the panel **puts it away**: the window is hidden, not ended. **The wallpaper stays up**, and
it goes on reacting to sound, because both are the host's and the host is detached from the panel.
Opening Escapes again — its tile in the launcher, or the app once more — brings that same panel back
instead of starting a second copy beside it.

That split is also what makes the editor honest: saving a file tells the host to redraw from the new
file, and the panel does not have to hold a window on the desktop to do it.

## Parallax and X-ray

Both kinds follow the pointer. The wallpaper window ignores the mouse, so the **host** reads the
position with `screen.getCursorScreenPoint()` and sends it to the page about thirty times a second;
the page glides to it, so the scene moves smoothly instead of jumping.

A parallax scene is made from a folder: every picture in it is copied as `layer-01`, `layer-02` and
so on, in name order. The first is the back of the scene, and each one in front of it moves further
for the same pointer travel. The layers are drawn a little larger than the screen, so an edge never
comes into view.

An X-ray wallpaper is two pictures: the base that covers the screen, and the reveal that is shown
through a soft circle of about 190 pixels, centred on the pointer.

## Sound on the scene

**Enable audio** in the panel opens the desktop's sound, and thirty-five of the catalog's wallpapers
answer it. Each one gets a quiet light that rises from the bottom edge, a vignette that eases on the
beat, or a wash of colour that drifts across the picture, picked from its id so the same scene always
answers the same way. With the room quiet the picture is left exactly as it is.

**Eighteen of the thirty-five also carry a line of words** in the corner. It says the artist and the
track while a player holds the sound, read from the Windows media session. When nothing is playing it
says what this PC is doing instead: `CPU 12% · RAM 46%`. A player that is open but paused counts as
nothing playing, so the numbers come back.

The line is the wallpaper's, not yours to edit: it is drawn by the host and hidden for every wallpaper
that is not on the list.

## The catalog

The catalog holds **70 wallpapers** in three kinds, with a search box and a kind filter above the
grid, so the long list is easy to walk.

- **50 Web scenes** — the five shipped first (Aurora, Starfield, Waves, Pulse, Quiet clock) and 45
  more, each one HTML file of canvas work: rain on a window, a campfire, a deep sea, a
  snow globe, a pixel city, a star map, a meteor shower, and so on. They live in `electron/scenes/`, one file per
  group of scenes.
- **12 parallax scenes** — `electron/art.js` draws three pictures for each: a sky, a far ridge and a
  near ridge, in the colours of that scene (misty mountains, snowy peaks, desert dunes, ocean cliffs,
  a city skyline, an aurora ridge and the rest).
- **8 X-ray pictures** — the same scene drawn twice: night and day city, winter and summer forest,
  desert night and noon, ocean night and day, a dark and a lit cave, dusk and dawn peaks, a foggy and
  a sunny meadow, space and its planet. The second one shows in the circle under the pointer.

Each card carries tags: **audio reactive** and **now playing** for the scenes that have those features,
and plain ones such as rain, night, space or fire for the rest. The catalog's search reads them, and
the tag list beside it shows one tag at a time, with the two features at the top.

The parallax and X-ray pictures are drawn the moment a wallpaper is added, so the catalog brings no
picture files with it and nothing is downloaded. They are 1920 by 1080, the size most screens show,
and every edge is smoothed by a second pass down each row, so a ridge or a rooftop is a clean line
and not a stair. The random numbers come from the wallpaper's id, so every machine gets the same
picture. Adding one of those takes a few seconds while the pictures are drawn, and the panel says so;
a Web scene is copied at once.

## How a wallpaper is drawn

The host's window is frameless, unfocusable, out of the taskbar, and pushed to the bottom of the
Z order with `SetWindowPos(HWND_BOTTOM)`. Nothing is parented into Explorer and nothing is embedded,
so it behaves the same under any shell: every other window paints over it, and it shows again when
they are gone. The pointer passes through it (`setIgnoreMouseEvents`), so whatever is behind stays
clickable.

## Wallpaper folders

Everything lives in `%APPDATA%\netstar-escapes\wallpapers\<id>\`:

```
aurora/
  wallpaper.json    what to draw
  index.html        the page, for a web wallpaper
```

`wallpaper.json`:

```json
{
  "id": "aurora",
  "title": "Aurora",
  "type": "html",
  "file": "index.html",
  "fit": "cover",
  "createdAt": "2026-11-28T00:00:00.000Z"
}
```

`type` is `html`, `image`, `video` or `exe`. For the media kinds `file` names a file in the same
folder; for `exe` it is the full path to the program. Because a wallpaper folder holds its own art,
copying the folder copies the whole wallpaper.

The catalog's wallpapers are not installed on first run: each is copied into that folder when you
add it from the Library tab, and the rest stay out of your disk until you ask for them. Once there
they are ordinary folders, edited, renamed or deleted like your own.

## Audio

Escapes can move a wallpaper with whatever the PC is playing. It listens to the default output
through Electron's display-media loopback (the video track is dropped at once), measures it with a
Web Audio `AnalyserNode`, and keeps the result in `src/audio.js`: the level, three bands (bass, mid,
treble), a beat flag and a 32-step spectrum.

Two ways to use it:

- **The editor's audio row.** Turn on *React to audio*, pick a band and an effect (Glow, Scale or
  Opacity) and set the strength. The choice is saved in the wallpaper's `wallpaper.json` under
  `audio`, and the host applies it to the frame (or the image, or the video) on the desktop. The
  editor's live preview shows the same thing.
- **`window.escapesAudio`.** A web wallpaper that wants more reads the numbers itself: the host
  sends `{ type: 'escapes:audio', level, bass, mid, treble, beat, spectrum }` into the frame on every
  animation frame. The catalog's **Pulse** scene is the example.

Listening is opt-in. Only the panel's **Enable audio** button starts the capture, and nothing else
does — not a click in the library, not a wallpaper, not a saved effect. **Stop audio** puts it down
and the wallpaper returns to plain. Closing the panel does not stop it: the wallpaper keeps moving,
and the panel's own meter picks the sound up again when the panel is back. Only **Stop audio**, or
leaving the app, ends the listening.

With no sound the numbers sit at 0 and the wallpaper holds still. The panel's meter shows
*Audio: live*, *Audio: waiting for sound* or *Audio: off*.

```json
"audio": { "on": true, "band": "bass", "effect": "glow", "strength": 70 }
```

## Running it

```sh
npm install
npm start
```

`npm run dev` does the same with a remote debugging port on 9333.

Electron comes from `devDependencies`, and `koffi` (the FFI to `user32`) from `dependencies`.

## Limits worth knowing

- **One display.** The host draws on the primary display; per-monitor wallpapers are not in yet.
- **It is a window, not the desktop wallpaper.** Windows' own wallpaper draw is untouched, so this
  window is visible whenever nothing else covers the screen, and hidden behind anything that does.
- **Application wallpapers are experimental.** The program is started and stopped with the wallpaper;
  it is not moved onto the lowest window like the web, image and video kinds.
- **Wallpapers run local HTML with scripts.** They are frame-loaded from disk with no Node access —
  they cannot reach the app's APIs — but a wallpaper you did not write is still code you are running.
