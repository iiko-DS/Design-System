# Read-Итого → build-_mob: application pitfalls (2026-09, Checkbox group / Input number session)

Companion to the numbered pitfalls in SKILL.md (esp. #5, #9, #12–16). New lessons from the
"it sees the Итого but doesn't apply it" and "it builds the wrong stuff" rounds.

## 1. `0 → 12px` was silently dropped — the `px?` regex trap
Intent: make `px` optional on the left of a change-pair. Naive regex:
```js
/(\d+(?:\.\d+)?)\s*px?\s*(?:→|->|>=)\s*(\d+(?:\.\d+)?)\s*px/
```
`px?` means "literal `p` then optional `x`" — NOT "optional `px`". So `0 → 12px` (no `px` after `0`)
fails to match; the vertical padding change is dropped and `paddingTop/Bottom` stays 0.
CORRECT:
```js
/(\d+(?:\.\d+)?)\s*(?:px)?\s*(?:→|->|>=)\s*(\d+(?:\.\d+)?)\s*px/
```
Always eyeball the regex on the REAL frame text, including bare numbers, in Python before shipping.

## 2. `getAvailableLibraryStylesAsync()` hangs big files / "Loading 56 pages"
Pitfall #14 covers `figma.teamLibrary.*` for COMPONENT lookup. It ALSO applies to TEXT STYLE lookup:
a `textStyleForPx` fallback of `await figma.teamLibrary.getAvailableLibraryStylesAsync()` makes Figma
load the whole DS library, showing «Loading 56 pages for plugin» and hanging.
FIX: map known DS sizes → exact style ids (`{16:35:1159, 14:35:1237, 12:35:1387, 10:36:1640,
8:41:3349, 18:53206:99, 20:35:733, 24:29:122, 34:35:616}`); use `figma.getLocalTextStyles()` only.
If a size isn't in the map, SKIP the text — never hunt the library.

## 3. Build only the SELECTED component's `_mob` — no recursive parts build
A `partMasters`-style recursion (walk nested INSTANCEs → if a part has a recommendations frame,
recursively `buildMobRecursive(part)`) makes building `Input number` ALSO produce `Input_mob`
(because `Input` is nested inside it). User feedback: **«Не нужно собирать то чего не просят или то
что уже есть.»**
- Build ONLY the user-selected component set.
- Nested instances are swapped to their EXISTING `_mob` by `swapComponent` (found on the part's own
  page), never auto-created.
- Don't rebuild an `_mob` that already exists unless the user is explicitly iterating on that component.

## 4. Per-text font size must come from the WHOLE Итого, incl. «Без изменений»
The «Без изменений» section is NOT "do nothing" — it pins target font sizes. Verified on Input:
```
• Font size Input text M/S: 16px — уже соответствует минимуму iOS
• Font size Label: 12px — допустимо для caption
• Font size Support text: 12px — допустимо для caption
```
A parser that only reads `Xpx → Ypx` pairs skips these, so the plugin applied ONE blanket size
(16) to every text → Label stayed 16 instead of 12. Root of «Почему в инпуте лейбл 16 а не 12?».
FIX — build a fontMap from BOTH forms, then apply per text node by matching its name/content:
```
Font size <Element>: <N>px
<Element> font: <X>px → <Y>px   (target = Y)
```
Normalize the element keyword (lowercase, strip `m/s`, `xs`, `l`, `tip`, etc.) so
`Input text M/S` → `input text`, `Label` → `label`. Fall back to a per-variant blanket size only
for texts with no keyword match (works for Banners: `основной`/`tip` map to the same single text).

## 5. Recommendation-frame naming is NOT uniform
Frames/titles seen across components:
- `📱 Mobile Recommendations — X`
- `Recommendations: X Mobile`
- `📱 Рекомендации по мобильной адаптации: X`
The distilled block header can be `✅ Итого` OR `✅ Summary of All Changes`.
Match frames via `/recommend|рекомендац|mobile adaptation|mobile recommendation/i` PLUS the
component-name check; stop reading the Итого at `Sources:`/`Источники:`/`Apple Human`/`Material Design`.
If no frame is found, surface «фрейм рекомендаций не найден» — do NOT silently no-op (that ships an
unmodified/stale clone and the user thinks the build "did nothing").

## 6. Audit: what a generic plugin CAN vs CANNOT auto-apply
Reliably applies: vertical/horizontal padding, gap (`itemSpacing`), text size (via `textStyleId`),
full-width, corner radius, min height, nested-instance swap to `_mob`.
Cannot safely auto-apply (be explicit, don't over-claim):
- values on a NESTED child (`Checkbox label` pad-left, `Checkbox group` gap on a different node than
  the label) — the generic `applyChanges` targets the top node only;
- icon size that is a variable / inside a nested component — better handled by the `_mob` swap;
- STATE changes («убрать Hover», «добавить State=Focus», Press/Disabled feedback) — these are NEW
  variants requiring design work, not a property write.
Present an applied-vs-not table to the user instead of claiming "всё собрано".
