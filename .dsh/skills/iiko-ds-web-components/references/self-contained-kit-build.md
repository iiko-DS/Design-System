# Self-contained DS kit (iiko-ds-kit.html) — build recipe

Verified 2026-08-28. Build script: `/opt/data/scripts/build_kit.py`, output
`/opt/data/iiko-ds-web/iiko-ds-kit.html` (~208 KB, 213 581 bytes).

## Why this exists

User needs to hand the iiko DS to people who have NO Figma access and NO token
files. Deliverable must be self-contained: tokens + components + fonts + icons in
one HTML file, works offline (no Google Fonts link, no Material Icons CDN).
User explicitly chose "один самодостаточный HTML-файл" over zip-package or a
link to the existing catalog.

## What the file contains

1. `@font-face` Roboto 400/500, woff2 base64 — latin + cyrillic subsets.
2. `tokens.css` verbatim (all `--ds-*` vars).
3. `components/button.css`, `input.css`, `selection.css`, `badge.css` verbatim.
4. Override CSS: checkbox/radio glyphs → SVG data-URI backgrounds; button/input
   icon sizing for inline `<svg>`.
5. Showcase: Button matrix (3 sizes × 5 styles × 3 types + disabled = 60),
   icon buttons, groups, Input variants, Checkbox/Radio states, Badge counter/point.
6. JS: click-to-copy, indeterminate demo, prototype export (Blob + a.download).

## Font embedding — the ONE critical pitfall

WRONG (font silently fails, no console error):
```css
src: url(data:font/woff2;base64,AAAA…latin…BBBB…cyrillic…) format('woff2');
```
RIGHT (comma-separated src entries):
```css
src: url(data:font/woff2;base64,…latin…) format('woff2'),
     url(data:font/woff2;base64,…cyrillic…) format('woff2');
```
Two base64 blobs concatenated inside one `url()` = one broken URL. Symptom:
`document.fonts.status` stays `loading` and `document.fonts.check('16px Roboto')`
is false; `body` falls back to Arial. Verify on every build:
```js
await document.fonts.ready; await new Promise(r=>setTimeout(r,300));
document.fonts.status;            // 'loaded'
document.fonts.check('16px Roboto');
```

## Font source

Google Fonts css2 API returned nothing in this environment; jsdelivr @fontsource
worked:
```
https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/files/roboto-latin-400-normal.woff2     (21884 B)
https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/files/roboto-cyrillic-400-normal.woff2  (12108 B)
https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/files/roboto-latin-500-normal.woff2     (22200 B)
https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/files/roboto-cyrillic-500-normal.woff2  (12352 B)
```
No `unicode-range` needed when both subsets are listed in `src` — the browser
picks glyphs from whichever face has them.

## SVG icons instead of Material Icons font

`selection.css` uses `::before { content:'check_box_outline_blank' }` etc. — a
font ligature that dies without the CDN. Replacement:

- Per-state hex colors extracted from `tokens.css`:
  `re ^\s*--ds-color-(checkbox|radio)-[^:]+:\s*([^;]+);` (e.g.
  `--ds-color-checkbox-normal-deselected-icon-color: #616161`).
- Build `url("data:image/svg+xml,…")` with the Material path (Apache 2.0) and
  `fill='<hex>'`, URL-encode the whole SVG (`urllib.parse.quote(svg, safe="")`).
- CSS per state: `.ds-checkbox__box { background: <blank> center/20px 20px no-repeat }`,
  `.ds-checkbox__input:checked ~ .ds-checkbox__box { background-image: <check> }`,
  error/disable variants likewise; kill the font glyph with
  `.ds-checkbox__box::before, .ds-radio__box::before { content: none !important; }`.
- Button/input icons: inline `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">`
  so the icon inherits the text color per state (XS buttons → 16px).

## Click-to-copy + export

- Every example wrapped in `<div class="ex">`; one document-level click handler:
  `wrap.querySelector('.ds-btn-group, … .ds-btn, .ds-input, .ds-checkbox, .ds-radio, .ds-badge')`
  → `copyText(target.outerHTML)`; toast `#toast` (fixed bottom, `.show` class, 1.6 s).
- Serving buttons («Скачать прототип (.html)», «Очистить прототип») must be plain
  `<button>` OUTSIDE any `.ex` — otherwise clicking them also copies their HTML.
- Export: gather `document.querySelectorAll('style')` textContent → new DOCTYPE +
  `<style>` + `proto-area.innerHTML` → `Blob` + `a.download='prototype.html'`.

## Verification (browser_console, no screenshots)

1. `browser_navigate file:///opt/data/iiko-ds-web/iiko-ds-kit.html` — no js_errors.
2. Fonts: `document.fonts.status`, `fonts.check('16px Roboto')` (both weights).
3. Icons: `getComputedStyle(document.querySelector('.ds-checkbox__box')).backgroundImage`
   starts with `url("data:image/svg+xml` (length ≈ 390).
4. Copy: dispatch `new MouseEvent('click',{bubbles:true})` on an `.ex`, wait 200 ms,
   assert `#toast` has class `show` and text «Скопировано». Note: clipboard write is
   async — check the toast AFTER a delay, not synchronously.
5. Export: monkey-patch `URL.createObjectURL` to capture the Blob, stub
   `HTMLAnchorElement.prototype.click` to record `this.download`, click `#dl-proto`,
   `await blob.text()` and assert it contains `--ds-color-button-accent-default`,
   `.ds-btn`, `@font-face` and the prototype-area content.
6. Placeholder check: `grep -o '__[A-Z_]*__'` on the built file must return nothing
   (BEM double-underscores like `.ds-btn__label` are fine — only ALL-CAPS placeholders).

## Measured results

- Matrix: 60 `.ds-btn` in `.matrix`, 91 `.ex` total.
- Export blob: `prototype.html`, ~184 KB, contains tokens + components + fonts + injected blocks.
- Kit file: 213 581 bytes; builds in <1 s.
