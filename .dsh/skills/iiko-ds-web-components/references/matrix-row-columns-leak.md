# `#matrix-root` rules leak across pages → matrix row collapses to 2 columns

Session-specific reproduction of the bug behind the report «Данные наезжают друг на друга. Тут раньше
был скролл» on the button variants tab. Use alongside `references/variants-tab-and-scroll.md` (that one's
"one real overflow bug" was the fixed 48px type-label column — THIS is a second, distinct cause).

## The leak

`button.html` (and `index.html`, `component-template.html`) link `components/badge.css`:

    button.html:16  <link rel="stylesheet" href="components/badge.css?v=116">

`badge.css` (lines 47–52) sets page-specific matrix rules for badge (2 types `point`/`counter`):

```css
#matrix-root .matrix-types { padding-top: 16px; }
#matrix-root .matrix-row { grid-template-columns: repeat(2, 1fr); }
```

`#matrix-root .matrix-row` = ID + class → specificity higher than the base `.matrix-row
{ grid-template-columns: repeat(3,1fr) }` in `showcase.css`. Because badge.css is loaded on button.html too,
the `repeat(2,1fr)` WINS on button. Button's matrix row has **3 states** (default / hover / press = 3 cells),
so it collapses to 2 columns:

- 3rd cell wraps to a new implicit grid row → overlaps the next row (button rects intersect: top 586 vs 590,
  32px vertical overlap; `overlapsDetected: 2`).
- 2 columns fit the container → `scrollWidth−clientWidth = 0` → no overflow → **scrollbar gone**.

## Confirmed symptom before fix (button, 1280px)

```
rowGridComputed: "128px 128px"      ← 2 columns, but 3 cells => wrap/overlap
cols: 2
overlapsDetected: 2                  ← button boxes overlapping vertically
bodyOverX: 0, bodyOverflowX: "auto"  ← fits => no scrollbar
matchedRules: [ #matrix-root .matrix-row => repeat(2,1fr) ]  ← the winning rule
```

Contrast — the healthy components use INLINE column counts, so they were immune:

- checkbox buildMatrix: `<div class="matrix-row" style="grid-template-columns:repeat(3,1fr)">` → `43.86px ×3`
- radio (radio_js.js:381): `style="grid-template-columns:repeat(cols,1fr)"` (cols = states.length)
- input: `.matrix-card` with inline `overflow-x:auto` + inner inline grid.

Only **button** relied on the CSS class for its row grid → only it broke.

## The fix (chose scoping, option a)

`components/badge.css`:

```css
.page-badge #matrix-root .matrix-types { padding-top: 16px; }
.page-badge #matrix-root .matrix-row { grid-template-columns: repeat(2, 1fr); }
```

`badge.html`:

```html
<body class="page-badge">
```

Now the badge rules match only on the badge page; button falls back to base `repeat(3,1fr)`.

## Verified after fix

```
rowGridComputed: "128px 128px 128px"  ← 3 columns again
cols: 3
overlapsDetected: 0                   ← overlap gone
bodyOverX: 727, bodyOverflowX: "auto" ← content overflows => horizontal scroll returns
bodyHasPageBadge: true (badge.html)   ← badge still scoped to 2 cols
```

No JS/console errors after the change.

## Rule of thumb for new component pages

Set the matrix-row column count INLINE in `buildMatrix` (`style="grid-template-columns:repeat(N,1fr)"`,
N = cells in the row) the way checkbox/radio/input already do — it is self-contained and cannot leak across
pages. If you add a page-wide `#matrix-root ...` selector in a component CSS file, EXPECT it to leak into
every other page that links that file; scope it under a body page-class instead.
