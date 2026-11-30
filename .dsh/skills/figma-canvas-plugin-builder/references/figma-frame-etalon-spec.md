# Reference "Mobile Recommendations" frame — exact etalon values

Captured 2026-09-07 from node `62076:96709` ("Mobile Recommendations - Hint container"),
the frame produced by the in-app Figma agent. Copy these values verbatim when building a
same-look recommendations/report frame.

## Outer frame
- width 900, `layoutMode VERTICAL`, `counterAxisSizingMode FIXED`, `layoutSizingHorizontal FIXED`, `layoutSizingVertical HUG` (auto height)
- fill `#FAF7FF`, cornerRadius 16, itemSpacing 24, paddingBottom 32 (NO side padding on root)

## Header (Frame, 900×~123)
- fill `#8F5CED`, padding L/R 32, T/B 24, itemSpacing 8
- Title: 22px / 700 / white — "📱 Рекомендации по мобильной адаптации: <Компонент>"
- Subtitle: 14px / 400 / white
- Sources line: 12px / 400 / white — "Справочно:  Apple HIG  ·  Material Design 3  ·  WCAG 2.2"
  - each guide name: fontName Medium(500), `textDecoration "UNDERLINE"`, fill white, `hyperlink {type:"URL", value}` (stored in text node `styleOverrideTable`)

## Card wrappers
- Every section = wrapper frame width 900 with paddingLeft 32 / paddingRight 32; inner content card width 836 = 900 − 2×32.

## "⚠️ Ключевая проблема" card (836×~125)
- fill `#FFF2E6`, stroke `#ED9A3B` weight 1, radius 12, padding L/R 20, T/B 16, itemSpacing 8
- Title: 16px / 600 / `#212121`
- Body: 13px / 400 / `#505050`, lineHeight ~18px

## Section cards (e.g. "1. Размеры и Touch Target", "2. Паддинги", …)
- fill `#FFFFFF`, stroke `#E6E6E6` weight 1, radius 12, padding L/R 24, T/B 20, itemSpacing 16
- Section title: 16px / 600 / `#212121`
- Each item = a VERTICAL sub-frame (width = card inner), itemSpacing 4, three stacked lines:
  - Parameter: 14px / 500 / `#212121`   (no bullet)
  - Value:     13px / 400 / `#2962DA`   ("Desktop: X → Mobile: Y")
  - Justification: 13px / 400 / `#787878`, lineHeight ~18px

## "✅ Итого" card (836×~730)
- fill `#EBFAED` (no stroke), radius 12, padding L/R 24, T/B 24, itemSpacing 16
- Title: 18px / 700 / `#212121`
- Each category: heading 14px / 600 / `#212121` with emoji prefix (📐 Размеры, 🎯 Состояния, 🔄 Трансформация, 🆕 Новые паттерны, 🟢 Без изменений)
- Bullet lines: 13px / 400 / `#323232`, joined with `\n` inside one text node, lineHeight ~16px

## Font
- Reference uses **Inter** (Bold / Semi Bold / Medium / Regular). Roboto is the common fallback;
  always `figma.loadFontAsync` the real font before setting fontName.

## Notes
- Item rows in sections are plain (no bullet); bullets only appear in the "Итого" summary block.
- Range hyperlinks: inspect a reference TEXT node's `styleOverrideTable` — it stores each segment's
  `hyperlink`, `fontFamily/fontStyle (Medium)`, `textDecoration "UNDERLINE"`, `fills`. Mirror that
  with setRange* on a fully-assembled string (do NOT mutate `characters` mid-loop, it resets overrides).
