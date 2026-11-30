# Variants tab — scroll + overflow (verification recipe & data)

From the iiko DS web component pages session. Use to confirm the «Варианты компонента» tab
(`tab-variants`) horizontal-scroll behaviour without taking screenshots (RULES.md rule 7).

## How to probe (browser_console)

Serve the page, open it, click the «Варианты компонента» tab
(`.comp-tab[data-panel="tab-variants"]`), then run:

```js
// 1) Per-matrix scroll state (button/checkbox/badge/radio use .matrix-body)
document.querySelectorAll('#matrix-root .matrix-body').forEach(b => {
  console.log({
    overX: b.scrollWidth - b.clientWidth,      // >0 => content overflows => scrolls
    scrollbarVisible: b.offsetWidth - b.clientWidth, // >0 => horizontal scrollbar rendered
    overflowX: getComputedStyle(b).overflowX,  // 'auto' expected
  });
});
```

For `input.html` the scroll container is `.matrix-card` (inline `style="overflow-x:auto"`), not
`.matrix-body`:

```js
document.querySelectorAll('#tab-variants .matrix-card').forEach(c => {
  console.log({ overX: c.scrollWidth - c.clientWidth,
                scrollbarVisible: c.offsetWidth - c.clientWidth });
});
```

## Full scan — any element overflowing WITHOUT a scroll rule

Detects the real «не умещается» cases (e.g. the fixed 48px type-label column) vs. content that already
scrolls inside an auto container:

```js
document.getElementById('tab-variants').querySelectorAll('*').forEach(el => {
  const over = el.scrollWidth - el.clientWidth;
  const ox = getComputedStyle(el).overflowX;
  if (over > 2 && ox !== 'auto' && ox !== 'scroll')
    console.log('OVERFLOW-NO-SCROLL:', (el.className || el.tagName).slice(0,40), over);
});
```

## What was measured (this table = ground truth)

| Component | Scroll container | overX | scrollbar | Result |
|---|---|---|---|---|
| button | `.matrix-body` | ~360px | yes (~15px) | ✅ scrolls |
| input   | `.matrix-card` (inline) | ~909px | yes | ✅ scrolls |
| checkbox| `.matrix-body` | 0 | n/a | fits, no scroll needed |
| badge   | `.matrix-body` | 0 | n/a | fits |
| radio   | `.matrix-body` | 0 | n/a | fits — BUT type-label column overflows ~19px |

## Two overflow causes — check BOTH

**Cause 1 — fixed 48px type-label column.** `.matrix-types { width: 48px }` is fixed; long type labels
(radio: `Selected`/`Deselected`; checkbox: `Selected`/`Deselected`/`Indeterminate`) overflow it ~19px
(overflow: visible → clipped/overlap). Button/input types (`filled/outlined/text`) are short, so no visible
issue. Fix direction: make `.matrix-types` width by content (`min-width: auto` or drop the fixed width) or
clamp/truncate the label.

**Cause 2 — `#matrix-root` rule leaked from another page.** A component-specific
`#matrix-root .matrix-row { grid-template-columns: repeat(2,1fr) }` in a CSS file that button.html links,
wins over the base `.matrix-row { repeat(3,1fr) }` (higher specificity), collapsing the row from 3 columns to
2 → buttons wrap/overlap AND (because 2 cols fit the container) the horizontal scrollbar disappears. This is
the cause behind a "данные наезжают / тут раньше был скролл" report. Diagnose by checking
`getComputedStyle(row).gridTemplateColumns` column count vs number of cells, and walking
`document.styleSheets` for a `.matrix-row` rule. Full recipe: `references/matrix-row-columns-leak.md`.
