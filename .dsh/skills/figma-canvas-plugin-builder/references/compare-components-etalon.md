# compare-components: verified etalon + render spec (2026-09, iiko DS file)

Source of truth = the existing in-app Figma-agent frame **`62026:452`** ("Comparison: Hint
container_mob vs MD3 Rich Tooltip vs iOS Popover") in file `CJBjyS1OnRXqiOqaXYVCVd`. This is a
generic comparison-table frame; clone it for the compare-components skill, replacing the column
data with the target component.

## Verified visual values (read from the frame, not invented)

- **Container**: HORIZONTAL auto-layout, `#F7F7F7` fill, `#D9D9D9` stroke w1, radius 16,
  `itemSpacing 48`, `padding 32`. Name: `Comparison: <Component> vs MD3 vs iOS`.
- **Columns** (3): `width 400 FIXED`, height AUTO, `itemSpacing 6`, fills none, `clipsContent false`.
  -> At the CANVAS level, give each column `layoutAlign="INHERIT"` + `layoutSizingVertical="HUG"`.
     Do NOT use `layoutAlign="STRETCH"` on children of a HORIZONTAL container (collapses to 0 —
     this was the empty `400×0` frame bug). Do NOT manually equalize column heights (measuring
     right after appendChild returns 0 and freezes the frame).
- **Column header**: title Roboto Bold 20 `#1A1A1A`; subtitle Roboto Regular 12 `#808080`.
- **Links** (columns 2–3): Roboto Medium 11 `#007AFF`, underline + hyperlink, in a HORIZONTAL
  frame `itemSpacing 16`. Column 1 (no links): invisible spacer ~13px to align the headers.
  Apply links via the two-pass approach (build full string, then setRange* per segment).
- **Divider**: Rectangle 1px `#D9D9D9` opacity 0.5, `layoutSizingHorizontal= FILL`.
- **Section title**: Roboto Bold 10 `#666666`, normal case (not UPPERCASE).
- **Param row**: HORIZONTAL `SPACE_BETWEEN`, `itemSpacing 12`, `layoutSizingHorizontal FILL`.
  Label Roboto Medium 12 `#737373`. Value Roboto Medium 12 `#262626` (or `#14b557` green when
  matching) `RIGHT`.
- **Note (action item)**: Roboto Regular 11, **`#8c8c8c`** (this is what the frame actually uses —
  NOT `#616161`), textAutoResize HEIGHT, fill width, Russian text.
- **Preview section**: white `#FFFFFF` container radius 8, wrap, `itemSpacing/counterAxisSpacing 10`,
  `padding 16`, stroke `#D9D9D9`, CENTER/CENTER.
  - our component: real instances from the file.
  - MD3: chips, `padding 16/6`, radius 8; outlined = `#79747E` stroke w1; elevated = `#E8DEF8`
    fill; Ellipse 18×18 `#65558F` + label 14 Medium `#1D1B20`.
  - iOS: tags, `padding 12/5`, radius 14 capsule, fill = color at opacity 0.12; Ellipse 16×16
    colored; label 13 Medium `#262626`. Circle colors: `#007AFF` Primary, `#34C759` Success,
    `#FF9500` Warning.

## Data capture for a target component (Button_mob example)

Read via `GET /v1/files/{key}/nodes?ids=<set>&depth=...` and `component_set`. For Button_mob
(component set `61827:103096`): 138×44, radius 8, padding 16/12/16/12, itemSpacing 8, fill
`#448AFF` (alias `Brand/Accent/Default`), icons 20×20 with vector 12×12 (mismatch — same pattern
as Input Timepicker), text 16/500. Production matches: height 44px == iOS 44pt, and 16px
horizontal padding == iOS 16pt.

## GitHub Pages delivery (verified 2026-09)

Standing rule: always give the result as a GitHub Pages LINK, never a MEDIA file.
- Pages will NOT serve a PRIVATE repo (`/pages` GET = 404; POST `/pages` = 422 "Your current plan
  does not support GitHub Pages for this repository").
- After the user flips the repo public, you must actually CREATE the Pages site:
  `POST /repos/OWNER/REPO/pages` `{"source":{"branch":"main","path":"/"}}` -> 201 `status:"building"`.
  Visibility change alone does NOT enable Pages.
- Build takes ~30s: page 404s for a few polls, then 200.
- Push a file with `PUT /repos/OWNER/REPO/contents/<file>` (works with the fine-grained token);
  updating an EXISTING file requires the `sha` (PUT without sha on existing = 422 "sha wasn't
  supplied") — GET the file first, take `sha`, then PUT content+sha.
