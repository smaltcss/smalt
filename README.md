<img src="logo.svg" width="72" height="72" alt="">

# Smalt

**Smalt** (Romanian *smalț*, glaze) is a thin, durable finish for plain HTML: a small UI kit that uses native browser features instead of JavaScript wherever it can. No dependencies, and no build step to use it.

[See the demo](https://smaltcss.com/)

Built for my own projects and shared as is. Use it freely; support is not guaranteed.

## Use it

To try it, paste this into the `<head>` of any page:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/smalt@0.0.2/dist/smalt.min.css">
<script src="https://cdn.jsdelivr.net/npm/smalt@0.0.2/dist/smalt.min.js" defer></script>
```

For a real project, copy the two files from `dist/` and serve them yourself:

```html
<link rel="stylesheet" href="smalt.min.css">
<script src="smalt.min.js" defer></script>
```

Or run `npm install smalt` and import both through your bundler:

```js
import "smalt/css";
import "smalt";
```

The CSS works alone. The script adds tabs, toasts, the photo viewer, the theme button, arrow keys in menus, cleaner form errors, and fallbacks for older browsers.

To load only some parts, use the files in `dist/css/`. Always load `tokens.css` first, then `base.css`.

## Make it yours

One color drives the theme, greys included. It is darkened or lightened as needed so text stays readable.

```css
:root { --accent: #0a7d5a; }
```

Every other token (spacing, radius, type, shadows, motion) is in `src/css/00-tokens.css`. The kit's CSS lives in cascade layers, so any normal CSS you write overrides it without `!important`.

Light and dark follow the system. Force one with `<html data-theme="dark">`, or add a button with `data-theme-toggle`. To avoid a flash when a saved theme loads, put this in the `<head>`:

```html
<script>try { const t = localStorage.getItem("theme"); if (t) document.documentElement.dataset.theme = t; } catch {}</script>
```

## Components

`src/demo.html` has working markup for all of these.

| Part | Markup |
|---|---|
| Layout | `.page` `.container` `.stack` `.cluster` `.grid` `.split`; see [Layout](#layout) |
| Header, footer | `.site-header` with a `.brand` link, `.site-footer`, and a `.skip` link to the main content |
| Navigation | `<nav class="nav menu" popover>` with a `.nav-toggle` button; always visible from 50rem up |
| Button | `.btn`, plus `.primary` `.danger` `.quiet` `.sm` `.lg`, and `.caret` for a small arrow; `aria-busy="true"` shows a spinner |
| Form | `.field` around a label, `.input`, `.hint` and `.error`; `.check` for checkbox, radio and `role="switch"` |
| Card | `.card` > `.card-body`. With a picture, `.card` > `.card-row` > `.card-media` and `.card-body`; they go side by side when there is room |
| Table | Plain `<table>`; wrap it in `.scroll-x` so wide ones scroll on phones |
| Badge, alert | `.badge` `.alert`, plus `.info` `.success` `.warning` `.danger` |
| Tabs | `role="tablist"`, `role="tab"` with `aria-controls`, `role="tabpanel"` |
| Accordion | `.accordion` around `<details name="…">` |
| Dialog | `<dialog class="dialog" closedby="any">`, opened by `<button commandfor="id" command="show-modal">`; see [Modals](#modals) |
| Photo gallery | `.gallery` around one `<a href="large"><img></a>` per photo; see [Photo gallery](#photo-gallery) |
| Dropdown | `<div class="menu" popover role="menu">`, with `role="menuitem"` buttons, opened by `<button popovertarget="id">` |
| Tooltip | `.has-tip` around the control and `<span class="tip" role="tooltip" id="…">`; point the control's `aria-describedby` at it |
| Toast | `Smalt.toast("Saved", { type: "success" })`; errors stay until dismissed |

## Layout

| Class | What it does | Setting |
|---|---|---|
| `.page` | Header, content and footer; the footer stays at the bottom | |
| `.container` | Centers the content and limits its width | |
| `.stack` | Things on top of each other | `--gap` |
| `.cluster` | Things in a row that wraps | `--gap` |
| `.grid` | Equal columns, as many as fit | `--gap`, `--min` (narrowest column, 16rem) |
| `.split` | Content with a side column, stacked on narrow screens | `--gap`, `--aside` (side column width, 20rem) |

Change a setting where you need it: `<div class="grid" style="--min: 12rem">`.

Small helpers: `.lead` and `.muted` for text, `.end` to align text to the end, `.push` to move an item to the far side of a row, `.sr-only` for text only screen readers get.

## JavaScript

Most things need none. These are there when you do:

| Call | What it does |
|---|---|
| `Smalt.toast(message, { type, duration })` | Shows a toast. `type` is `info`, `success`, `warning` or `danger`; `duration` is in ms, and 0 keeps it open. Returns a function that removes it |
| `Smalt.setTheme("dark")` | Switches to `dark` or `light` and remembers it |
| `Smalt.init(element)` | Run it after adding tabs to the page. Nothing else needs it |

## Modals

A modal is a normal `<dialog>`. A button opens it by `id`, with no script of yours:

```html
<button class="btn" type="button" commandfor="hours" command="show-modal">Opening hours</button>

<dialog class="dialog" id="hours" closedby="any" aria-labelledby="hours-title">
  <h2 id="hours-title">Opening hours</h2>
  <p>Tuesday to Saturday, 10:00 to 18:00.</p>
  <div class="dialog-actions">
    <button class="btn primary" type="button" commandfor="hours" command="close">Close</button>
  </div>
</dialog>
```

- Escape closes it, and focus returns to the button that opened it.
- `closedby="any"` also closes it on a click outside. Leave it out for forms, so nothing typed is lost.
- Put `autofocus` on the safe choice when the action is hard to undo.
- For a form, use `<form method="dialog">`. Submitting checks the fields, then closes the dialog.
- From JavaScript, use the browser's own `dialog.showModal()` and `dialog.close()`.

[See a message, a confirmation and a form](https://smaltcss.com/#modals).

## Photo gallery

```html
<div class="gallery" role="group" aria-label="Summer album">
  <a href="lake-large.jpg" data-caption="By the lake">
    <img src="lake-small.jpg" width="1600" height="900" alt="Blue ridges behind a lake" loading="lazy">
  </a>
  <!-- one link per photo -->
</div>
```

- Always set `width` and `height`. They keep each photo's shape and stop the page from jumping while photos load.
- The link opens the large photo in a viewer: swipe, use the arrow keys, or the buttons. Without JavaScript it is a normal link.
- `data-caption` is optional. `alt` describes the photo for people who cannot see it.
- Set `--row` on the gallery to change the photo height, for example `style="--row: 16rem"`.
- If you load the CSS in parts, the viewer needs `overlay.css` and `button.css` as well as `gallery.css`.

## Load data

Smalt has no AJAX feature of its own, because the browser has `fetch()`. Whatever you add to the page is styled, and works, right away; only new tabs need `Smalt.init(element)`.

This switches a gallery between two albums, each a JSON file. [See it working](https://smaltcss.com/#data).

`demo/album-day.json`, with one entry per photo:

```json
[
  {
    "large": "demo/lake.svg",
    "small": "demo/lake.svg",
    "width": 1600,
    "height": 900,
    "alt": "Drawing of blue ridges",
    "caption": "By the lake"
  }
]
```

```html
<label class="check">
  <input type="checkbox" role="switch" id="evening"> Show the evening album
</label>
<p class="muted" id="album-status" role="status"></p>
<div class="gallery" id="album-photos" role="group" aria-label="Album"></div>
```

```js
const evening = document.getElementById("evening");
const photos = document.getElementById("album-photos");

const loadAlbum = async () => {
  const wanted = evening.checked;
  const file = wanted ? "demo/album-evening.json" : "demo/album-day.json";
  try {
    const response = await fetch(file, { cache: "no-cache" });
    if (!response.ok) throw new Error(response.status);
    const list = await response.json();
    if (evening.checked !== wanted) return; // switched again meanwhile
    const links = list.map((photo) => {
      const link = document.createElement("a");
      const img = new Image(photo.width, photo.height);
      link.href = photo.large;
      link.dataset.caption = photo.caption;
      img.alt = photo.alt;
      img.src = photo.small;
      link.append(img);
      return link;
    });
    photos.replaceChildren(...links);
    document.getElementById("album-status").textContent = links.length + " photos from " + file;
  } catch {
    Smalt.toast("Could not load the album.", { type: "danger" });
  }
};

evening.addEventListener("change", loadAlbum);
addEventListener("DOMContentLoaded", loadAlbum);
```

- To add, remove or reorder photos, edit the JSON file.
- Put the script in the page itself or in a file loaded with `defer`, after `smalt.min.js`.
- It needs a web server, even a local one such as `python3 -m http.server`. Opening the HTML file directly will not work.
- A page can read a JSON file but not save to it. For that, `fetch()` from a server or a hosted database instead.

### Build the JSON from a folder

[`album.mjs`](album.mjs) writes that file for you. It needs Node and nothing else. Copy it next to your page, then run it from there:

```bash
node album.mjs photos
```

This creates `photos/album.json`, with the size of every JPEG, PNG, WebP, GIF and SVG in the folder. Add a second name to write somewhere else: `node album.mjs photos summer.json`.

- `lake-small.jpg` is used as the small version of `lake.jpg` or `lake-large.jpg`. Without one, the page loads the full photo.
- Captions come from the file name: `by-the-lake.jpg` becomes "By the lake". Names like `IMG_1234` get none.
- `alt` starts empty, because only you know what is in the photo. The script lists the ones still missing.
- Run it again after adding or removing photos. Your descriptions, captions and order stay; a renamed photo counts as a new one.

On a Mac, this makes a small version of every `.jpg` in `photos`:

```bash
for f in photos/*.jpg; do case "$f" in *-small.jpg) ;; *) sips -Z 800 "$f" --out "${f%.jpg}-small.jpg" ;; esac; done
```

## Design rules

- Familiar structure: header, visible navigation, content, footer.
- Things you can click look clickable.
- Motion only explains a change, lasts 200 ms or less, and is off for people who ask for reduced motion. No scroll effects.
- Text sits on solid surfaces.

## Browsers

Made for current Chrome, Edge, Safari and Firefox. It relies on `light-dark()`, relative colors, `:has()`, container queries and popovers. Tested in Chromium and in Safari 27 on macOS. Not yet tested in Firefox, on iOS, or with screen readers.

## Build

```bash
node build.mjs
```

Edit files in `src/`. `dist/` and `index.html` are generated, and the version in the snippets comes from `package.json`.
