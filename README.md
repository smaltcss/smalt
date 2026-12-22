<img src="logo.svg" width="72" height="72" alt="">

# Smalt

**Smalt** (Romanian *smalț*, glaze) is a thin, durable finish for plain HTML: a small UI kit that uses native browser features instead of JavaScript wherever it can. No dependencies, and no build step to use it.

[See the demo](https://smaltcss.com/)

Built for my own projects and shared as is. Use it freely; support is not guaranteed.

## Use it

To try it, paste this into the `<head>` of any page:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/smalt@0.0.1/dist/smalt.min.css">
<script src="https://cdn.jsdelivr.net/npm/smalt@0.0.1/dist/smalt.min.js" defer></script>
```

For a real project, run `npm install smalt`, or copy the two files from `dist/` and serve them yourself:

```html
<link rel="stylesheet" href="smalt.min.css">
<script src="smalt.min.js" defer></script>
```

The CSS works alone. The script adds tabs, toasts, the theme button, arrow keys in menus, cleaner form errors, and fallbacks for older browsers.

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
| Layout | `.page` `.container` `.stack` `.cluster` `.grid` `.split`, `.site-header` `.site-footer` |
| Navigation | `<nav class="nav menu" popover>` with a `.nav-toggle` button; always visible from 50rem up |
| Button | `.btn`, plus `.primary` `.danger` `.quiet` `.sm` `.lg`; `aria-busy="true"` shows a spinner |
| Form | `.field` around a label, `.input`, `.hint` and `.error`; `.check` for checkbox, radio and `role="switch"` |
| Card | `.card` > `.card-body`; wrap in `.card-row` to go side by side when there is room |
| Badge, alert | `.badge` `.alert`, plus `.info` `.success` `.warning` `.danger` |
| Tabs | `role="tablist"`, `role="tab"` with `aria-controls`, `role="tabpanel"` |
| Accordion | `.accordion` around `<details name="…">` |
| Dialog | `<dialog class="dialog" closedby="any">`, opened by `<button commandfor="id" command="show-modal">` |
| Dropdown | `<div class="menu" popover role="menu">`, opened by `<button popovertarget="id">` |
| Tooltip | `.has-tip` around the control and `<span class="tip" role="tooltip">` |
| Toast | `Smalt.toast("Saved", { type: "success" })`; errors stay until dismissed |

After adding tabs to the page with JavaScript, call `Smalt.init(element)`.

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

Edit files in `src/`. `dist/` and `index.html` are generated.
