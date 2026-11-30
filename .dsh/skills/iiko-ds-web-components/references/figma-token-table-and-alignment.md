# Figma token table («Токены» → «Figma» sub-tab) & row alignment

Session-specific detail for the iiko-ds-web `tokens-figma` sub-tab — a hierarchy table of Button
variables styled exactly like Figma's variable tree.

## Goal & data source
- Columns: `Переменная | Алиас | Значение | Пример` (Значение AFTER Алиас, like the Варианты token table).
- Tree: `Button → Стиль → Тип → Состояние → Свойство` (215 Button variables + group rows).
- Data STRICTLY 1:1 from Figma (`FIGMA` map + `FIGMA_ALIAS` = the `var` field of each variable). Layout
  1:1 from the live figma.site computed DOM. Nothing invented. Row heights / alignment are OUR CSS, not Figma's.

## JS: `buildFigmaTable()` (button.html ≈ line 1824)
- Builds flat rows from `FIGMA` into a tree, then renders one `<table class="token-table figma-table">`.
- Group rows (folder): if all children are leaf vars → it's a **state group**; render 4 cells
  (name | alias | value | button). Otherwise render `colspan="3"` name + empty «Пример».
- The example button (once per state group, NOT per property row) via `stateButton(style,type,state,group)`.
- `buildFigmaTable()` runs on load (≈ line 1920).
- Folding: `.figma-group .fold-tri` click toggles child rows (`.collapsed`).

## Recurring bug this session: «разделители не совпадают / строчки разъехались»
Diagnosed THREE stacked causes (the column-width theory was a red herring that cost ~2h):
1. Button rows (36px button + padding) were 49px; value rows 37px → 12px stagger.
2. Long aliases (e.g. `Button/Negative/Lite default transparent`) wrapped to a 2nd line → 55px rows.
3. `.fold-tri` inline-block + group border contributed 1px on the root «Button» row.

### Working fix (bulletproof) — put in showcase.css `.figma-table`
```css
.figma-table tbody tr { height: 44px; }
.figma-table th, .figma-table td { padding: 3px 10px; vertical-align: middle; }
.figma-table .tok-alias, .figma-table .tok-val { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.figma-table .tok-example { position: relative; height: 44px; }
.figma-table .tok-example button { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); margin: 0; }
.figma-table .fold-tri { font-size: 0; line-height: 0; }
```
The absolute button **cannot** affect row height; `height:44px` clamps every row; nowrap stops alias wrap.
Verify with a probe: `[...rows].map(r=>Math.round(r.height))` → mostly `[44]`; button rows show
`Math.round((btnCenter)-(rowCenter)) === 0`.

### The real gotcha: GitHub Pages CDN caches CSS by the `?v` key
- Changes to `showcase.css`/`tokens.css` do NOT appear if `button.html` still references an OLD `?v` key
  (the CDN serves the cached asset at that key). Bump to a **fresh** key: `sed -i 's/showcase.css?v=NN/showcase.css?v=NN+1/g' button.html`.
- Add the no-cache meta trio to `<head>` so the page stops being cached after one fresh load.
- Incognito clears only browser cache, NOT the CDN — so «проверил в инкогнито, всё равно старое» is EXPECTED
  when the `?v` key is stale. The user saw old in incognito precisely because the CDN was serving the old asset.
- Verify the real deployed content via the GitHub contents API (`GET /repos/{OWNER}/{REPO}/contents/<file>`),
  not `raw.githubusercontent.com` (which can lag a few seconds).

## Self-screenshot (only when user says «пришли скрин»)
RULES.md rule 7: no self-screenshots for verification (use browser_console/DOM). Exception: user explicitly
asks for a screenshot. Then:
1. Temp copy with the tab activated via injected click script:
   ```python
   src = open('button.html').read()
   inject = '<script>window.addEventListener("load",()=>setTimeout(()=>{let t=document.querySelector(\'.comp-tab[data-panel="tab-tokens"]\');t&&t.click();setTimeout(()=>{let f=document.querySelector(\'.comp-tab[data-panel="tokens-figma"]\');f&&f.click();},60);},60);</script>'
   open('.shot-figma.html','w').write(src.replace('</body>', inject+'</body>'))
   ```
2. Capture: `/tmp/chrome-shell/chrome-headless-shell-linux64/chrome-headless-shell --headless --no-sandbox
   --disable-gpu --window-size=1500,1200 --virtual-time-budget=9000 --hide-scrollbars
   --screenshot=/tmp/figma.png "file:///opt/data/iiko-ds-web/.shot-figma.html"`
3. Check content with OCR: `uvx --from rapidocr-onnxruntime python -c "from rapidocr_onnxruntime import RapidOCR; ocr=RapidOCR(); print(ocr('/tmp/figma.png'))"` — confirm headers `Переменная|Алиас|Значение|Пример` and that each state row pairs a value (#448AFF) with the button.
4. **DELIVER with `MEDIA: /path` on its own line** — inline `@image:/path` does NOT render in Hermes TUI.
   Copy to the attachments folder `cp /tmp/figma.png /opt/data/images/figma-final.png` then output `MEDIA: /opt/data/images/figma-final.png`.

## Publish / verify commands
```bash
# bump version in button.html (CSS links + any ?v)
sed -i 's/?v=NN/?v=NN+1/g' /opt/data/iiko-ds-web/button.html
# publish (uses .ds-web-sync-state sha256 sync)
cd /opt/data && python3 scripts/publish_ds_web.py
# if a parallel session overwrote the file so the publish sees "no changes" but GitHub is stale:
#   force a PUT via GitHub contents API with the current GitHub file sha.
# verify deployed content via API (not raw):
curl -s -H "Authorization: token $(cat /opt/data/.gh-token)" \
  https://api.github.com/repos/Anders7Rusk/iiko-ds-web/contents/showcase.css | python3 -c "import sys,json,base64; print(base64.b64decode(json.load(sys.stdin)['content']).decode()[:200])"
```
