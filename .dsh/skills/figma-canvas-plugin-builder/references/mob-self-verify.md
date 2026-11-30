# Self-verifying a built `_mob` component via Figma REST API

The user's standing rule for read-transform Figma plugins: **«Проверяй всё сам»** — verify the RESULT yourself through the
Figma REST API instead of re-asking them for logs/screenshots on every iteration. Re-asking is itself a failure
(«Мне зачем логи. Сделай так чтобы компонент собирался нормально!»). This recipe is how you confirm a built
`_mob` component is correct WITHOUT seeing the canvas.

## 1. Find the freshly built `_mob` node

```bash
TOKEN=$(cat /opt/data/.figma-token)         # token path for the iiko DS file
curl -s -H "X-Figma-Token: $TOKEN" \
  "https://api.figma.com/v1/files/<FILE_KEY>/nodes?ids=<PAGE_ID>&depth=1" -o page.json
# pick the COMPONENT_SET whose name ends with "_mob" AND was just (re)created — id changes each build
```

The plugin deletes the old `_mob` set and creates a new one each run, so the `node_id` changes — always re-read the page
and take the current `_mob` id, don't reuse a stale one.

## 2. Fetch it deep and compare against «Итого»

```bash
curl -s -H "X-Figma-Token: $TOKEN" \
  "https://api.figma.com/v1/files/<FILE_KEY>/nodes?ids=<MOB_ID>&depth=6" -o mob.json
```

Walk the first variant and assert, per the component's «✅ Итого» block:
- `paddingTop/Bottom/Left/Right` — e.g. 16/16/16/16 (vertical 12→16).
- `itemSpacing` (gap) — e.g. 8.
- `cornerRadius` — the design-system value (12 for a banner in a container, NOT the edge-to-edge 0).
- `absoluteBoundingBox.height` — must be ≥ the tallest content. For a banner with 44px buttons: 16+44+16 = **76px**.
  A height of 60 with 44px buttons = content overflows = broken layout (see umbrella pitfall 15).
- Main TEXT node: `style.text / styles.text` is the applied text-style id — must be the TARGET style
  (e.g. `35:1159` Body M 16, not `35:1237` Body S 14). `fontSize` on a style-bound text node reads `null` in REST —
  check the style id, not the number (see umbrella pitfall 9).
- Nested instances: their `name` should carry `_mob` (e.g. `Button group_mob`) when a `_mob` version exists;
  otherwise a desktop-sized instance was left behind.

| Правило «Итого» | Должно | Проверка через REST |
|---|---|---|
| Шрифт текста | Body M 16 (`35:1159`) | `style.text` == target style id |
| Верт. паддинг | 16 | `paddingTop/Bottom == 16` |
| Радиус | 12 (не 0) | `cornerRadius == 12` |
| Высота | 76 (16+44+16) | `height >= 76`; 60 = сломано |
| Кнопки | `Button group_mob` | instance `name` содержит `_mob` |

## 3. Common causes this catches (before the user sees them)

- **Font stuck at 14 / padding at 14**: the «Итого» block was parsed as ONE node — the text node held multiple bullets
  separated by `\n`, so `classifyParam` applied only the first match. Fix = `characters.split("\n")` per node (pitfall 12).
- **`Loading N pages for plugin` dialog / hang**: code called `getMainComponentAsync()` / `figma.teamLibrary.*` /
  `importComponentByKeyAsync()`. Remove them; use sync `inst.mainComponent` (pitfall 14).
- **Height frozen, buttons overflow**: `counterAxisSizingMode="FIXED"` on a HORIZONTAL auto-layout froze the cross
  axis = height. Set `"AUTO"` (pitfall 15).
- **Instance didn't swap**: the `_mob` was looked for on the wrong page. `Button_mob` is on `Button_DS`, etc. — search
  the component's OWN page (pitfall 13).

## 4. "Nothing changed" → verify the plugin version FIRST

If the freshly built component reproduces the same old defect, the #1 cause is the **id-cache**: Figma served the stale
`code.js` because the manifest `id` wasn't bumped. Check `manifest.json` id was changed (or the old plugin uninstalled)
before blaming the logic. Keep ONE permanent id and edit code; re-import of the SAME manifest updates in place without
uninstall — do NOT churn many plugin versions, the user explicitly hates it.
