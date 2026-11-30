---
name: iiko-ds-web-components
description: "Use for iiko DS: pages, shared CSS/token base, screenshot→prototype."
---
> ⚠️ Прежняя раскладка: пути `C:\Users\asukharev\GitHub\DS`, `iiko-ds-web`, `iiko-ds-mobile`, `iiko-ds-prototypes` и `/opt/data/*` относятся к другой машине и другой структуре. Актуальные пути и git-политика — в скилле `iiko-local-environment`; перед использованием любого пути проверять, что он существует.


# iiko DS web component pages (showcase)

Use when working on the iiko design-system web component pages under `/opt/data/iiko-ds-web/` — editing
`button.html`, `badge.html`, `checkbox.html`, `radio.html`, `input.html` (Form field+Input), the master
`component-template.html`, or their shared CSS/JS. Companion to `iiko-work-rules` (process/protocol). Process
lives in `/opt/data/iiko-ds-web/RULES.md` — read first, ALWAYS (rule №8 = «закон»: data 1:1 from Figma).
Обновление ОДНОГО компонента («обновил Card_DS»), баг «токен привязан, но ≠ значения узла» —
`references/component-update-by-request.md`. Сборка/ИИ-потребление самой `iiko-ds-spec.md` —
`references/spec-build-and-ai-consumption.md`.
**Стратегия «научиться собирать лучше»** (цикл обучения) — `references/prototype-assembly-lessons.md` (дополнение, НЕ инструкция).
**ГЛАВНАЯ инструкция — ОДНА, всегда: `iiko-ds-spec.md`** (https://anders7rusk.github.io/iiko-ds-web/iiko-ds-spec.md).
**Закон «инструкция одна» + реальный кейс ошибки** — `references/instruction-and-data-source.md`, читать ПЕРВЫМ перед любой сборкой.
**Готовый промпт юзера + проверка «прочитал ли ИИ»** — `references/prototype-build-prompt.md`.
Порядок при сборке прототипа: ① `instruction-and-data-source.md` (закон) → ② `iiko-ds-spec.md` (данные: правила + карточка
нужного компонента + CSS) → ③ `prototype-assembly-lessons.md` (сводка прошлых ошибок) → **④ ПОКАЗАТЬ ЮЗЕРУ ОТЧЁТ О ПРОЧИТАННОМ
(закон + какие классы/токены применишь + что спросишь по СТОП) и ждать «ок» → ⑤ только потом вёрстка**. НЕ начинать сборку,
пока не показан отчёт о чтении. Файл уроков и RULES.md — НЕ источники данных, их записи сверять со спекой.

## ⚙️ ШАГ 0 — обязательно, для ЛЮБОЙ задачи (не пропускать)

Перед любым действием в этой теме: **НАЙТИ И ПОЛНОСТЬЮ ПРОЧИТАТЬ референс-док, относящийся к ТЕКУЩЕЙ задаче**,
и следовать его нумерованным шагам ПО ПОРЯДКУ, не изобретая свой подход на месте.

- Аудит «значения в спеке = значения из Figma» / проверка текста −> `references/component-values-audit.md` (семантический маппинг, script, checklist).
- Обновление одного компонента (юзер пишет «обновил Card_DS») −> `references/component-update-by-request.md`.
- Сборка/потребление `/opt/data/iiko-ds-web/iiko-ds-spec.md` −> `references/spec-build-and-ai-consumption.md`.
- Прототип/вёрстка −> порядок ①–⑤ ниже.
- Структура CSS ДС по страницам Figma (`components/<Page>_DS/*.css`), пересборка, питфоллы −> `references/css-structure-by-figma-pages.md`.

**ЗАПРЕЩЕНО, пока не выполнено «шаг 0»:**
- ❌ ходить в сырые данные/деревья/API/спеку/страницы ВНЕ быстрых ссылок референса (не исследовать вслепую);
- ❌ строить свой скрипт/подход, если в референсе уже есть готовый скрипт/шаги;
- ❌ «согласна», «понял», «исправлю», «сверюсь» ВМЕСТО действия по шагам;
- ❌ начинать действовать до короткого плана в чат (RULES §1) и «ок» юзера.

Правило «_DS»: обрабатывать ТОЛЬКО страницы/компоненты с суффиксом `_DS` (106 в каталоге `iiko-ds-spec.md`);
всё без `_DS` (Draft/Decor/UI components/Logo/Images/служебные) — ИГНОРИРОВАТЬ (см. `references/ds-page-suffix-filter.md`).

## Project layout

- Component pages are copies of `component-template.html`; **`button.html` is the эталон-инстанс**.
- Shared: `showcase.css`, `tokens.css`, `sidebar.js`. `radio/radio_js.js` builds the radio matrix.
- Прототипы: `prototypes/<screen>.html`; иконки: `icons/<name>.svg` (выгружаются из файла иконок ДС).
  Скрипты скилла: `scripts/fetch_ds_icons.py` (иконки по именам), `scripts/inject_icons.py` (вставка по
  `data-icon`), `scripts/show_node.py` (параметры узла Figma пер-вариант),
  `scripts/gen_selection_icons.py` (иконки Checkbox/Radio → `components/selection-icons.css`),
  `scripts/audit_css_coverage.py` (покрытие каталога классами: реальные пробелы vs алиасы —
  `references/css-library-coverage-audit.md`), `scripts/audit_variant_axes.py` (есть ли составные
  селекторы у компонентов с 2+ осями вариантов), `scripts/audit_css_quality.py` (макетные габариты,
  `__label`, состояния, комбинации), `scripts/gen_gallery.py` (витрина библиотеки страницами по 16 для
 визуального обхода — `references/css-library-visual-audit.md`),
 `scripts/spec_details.py` (карточка компонента для спеки: размеры-поведение, модификаторы,
 состояния, HTML-скелет, CSS — подключается в `build_spec.py`). Проверка «в спеке закрыты ВСЕ
 компоненты» (CSS / ссылка на ручной файл / пометка «не требуется») —
 `references/spec-completeness-closure.md`. Шрифт в спеку — `scripts/gen_font_css.py`;
 аудит «файл можно отдавать?» + самотест сборкой из спеки —
 `references/spec-self-test-and-embedding.md`. Единый аудит готовности и описания компонентов в Figma —
  `references/figma-component-descriptions.md` (согласованный формат описания: смысл по-русски на сет,
  значения латиницей `h36 · p8/12 · g8 · r8 · i20 · bg#448AFF · t14/500 · s…` на вариант, легенда,
  и «когда юзер выбрал форму — зафиксировать, не менять и не предлагать вариации повторно»).
  ⚠️ Пересекается с `references/figma-source-hygiene.md` (там же раздел про формат описания + скрипты
  `audit_figma_hygiene.py`/`audit_figma_descriptions.py`) — при консолидации слить в одно место.
  Там же — **фронт-маппинг**: каждый компонент ДС соответствует Angular-компоненту Resto UI
  (`frontend-common.iiko.ru`, пакет `@iiko/ui-kit`, селекторы `restoButton`/`restoIconButton`,
  параметры `type`/`color`/`size`, URL `/<name>`). В описание добавляется строка «Фронт: <селектор> —
  <ссылка>».
- **Два файла Figma:** ДС `CJBjyS1OnRXqiOqaXYVCVd` (компоненты и токены) и иконки
  `skjpVJUl8ir0JazrrPAMOW` («Icons (New)»). Иконки НЕЛЬЗЯ достать из файла ДС — только из файла иконок
  (`references/ds-icons-figma-file.md`, `scripts/fetch_ds_icons.py`, `scripts/inject_icons.py`).
- `RULES.md` rule 8 governs the "закон": page = copy of master + fill 1:1 from Figma; Figma is the
  Токены sub-tab (Варианты/Размеры/Figma); button.html = reference instance. **`RULES.md` §9 — СТОП-правило:
  пробел в ДС → остановиться и спросить; состав экрана только из референса.**

## Page tab architecture (every component page)

- Top-level tabs: Компонент, Описание, Анатомия, Поведение, Токены (input page also has Figma).
- The **Компонент** tab (`tab-component`) holds two sub-tabs:
  - `tab-interactive` — «Интерактивный компонент» (live props sandbox + code panel).
  - `tab-variants` — «Варианты компонента» = **interactive matrix** (built into `#matrix-root`).
- The **Токены** tab (`tab-tokens`) holds sub-tabs `tokens-variants` / `tokens-sizes` / `tokens-figma`
  (token tables; NOT the interactive matrix — don't confuse them).

## Variants matrix structure (tab-variants)

- Container: `.card > .matrix-layout` (grid `minmax(0,1fr) 360px`) → `#matrix-root` + `.matrix-insp` inspector.
- Per style block: `.matrix-block > .matrix-headwrap > .matrix-body` → `.matrix-types` (fixed **48px**
  label column) + `.matrix-size` columns (flex `0 0 auto`, don't shrink) → `.matrix-card` → state grid.
- Built per-page by JS (`buildMatrix`) into `#matrix-root`, NOT static HTML.

## Horizontal scroll on the variants tab (key behavior)

- **button/checkbox/badge/radio**: `.matrix-body { overflow-x: auto; padding-bottom: 16px }`
  (showcase.css ≈ line 854) — the size-row scrolls when it overflows.
- **input**: builds `.matrix-card` directly with inline `style="overflow-x:auto"` (different structure —
  card itself scrolls).
- Net: the variants matrix ALREADY scrolls horizontally when content overflows; verified live — button
 overflows ~360px (scrollbar renders, offsetWidth−clientWidth ≈ 15px), input ~909px (card scrolls).
 Do NOT re-add scroll rules that already exist; just confirm/verify — BUT first confirm the row hasn't been
 COLLAPSED to fewer columns by a leaked `#matrix-root` rule (see the pitfall below). A collapse makes content
 FIT (no overflow → no scrollbar) yet still looks broken (buttons overlapping), which reads exactly like "тут
 раньше был скролл, данные наезжают".

## Pitfall — type-label column overflow

`.matrix-types { width: 48px }` is fixed. Long type labels (radio: `Selected`/`Deselected`; checkbox:
`Selected`/`Deselected`/`Indeterminate`) **overflow it ~19px** (overflow: visible → clipped/overlap).
Button/input use short types (`filled/outlined/text`) so no visible issue. If the user reports «контент не
умещается» in the variants tab, diagnose THIS before assuming scroll is missing. Likely fix: make
`.matrix-types` width by content (min-width / auto) or clamp the label — keeps the row scrollable, not a
second scroll rule.

## Pitfall — `#matrix-root` rules LEAK across pages (row collapses → wrap/overlap + scroll GONE)

**Root cause class (the big one).** `components/*.css` are loaded cumulatively on EVERY component page
(button.html links `components/badge.css`; index.html and component-template.html link it too). So a
component-specific rule like:

```css
#matrix-root .matrix-row { grid-template-columns: repeat(2, 1fr); }   /* badge.html needs 2 cols */
```

is MORE SPECIFIC (ID+class) than the base `.matrix-row { grid-template-columns: repeat(3,1fr) }` in
showcase.css, so it WINS on every page that loads badge.css — not just badge.html. On any page whose matrix
row needs 3+ cells (button: default/hover/press = 3 cells per row) the collapse happens:

- `grid-template-columns` becomes `128px 128px` (**2 cols**) → the 3rd cell wraps into a new implicit grid row
  and **overlaps** the next row («данные наезжают друг на друга»); button bounding boxes intersect (top ≈586 vs
  590, 32px vertical overlap).
- 2 cols FIT the container, so there's **no horizontal overflow → the scrollbar disappears** (the "тут раньше
  был скролл" report). The scroll wasn't missing from CSS — it was removed by the leak.

**Diagnose (browser_console, no screenshots):** (1) detect button overlap via `getBoundingClientRect`;
(2) read `getComputedStyle(row).gridTemplateColumns` — if it has FEWER `px` columns than cells in the row,
the column count is wrong; (3) find the leaking rule by walking stylesheets:

```js
// overlap among this card's buttons
const btns=[...card.querySelectorAll('.ds-btn')]; let o=0; const r=btns.map(b=>b.getBoundingClientRect());
for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const a=r[i],b=r[j];
  if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)o++;}
// which .matrix-row rule actually wins
[...document.styleSheets].forEach(sh=>{let x;try{x=sh.cssRules}catch(e){return}if(!x)return;
  for(const rl of x) if(rl.selectorText && rl.selectorText.includes('.matrix-row'))
    console.log(rl.selectorText,'=>',rl.style.gridTemplateColumns);});
// → [.page-badge #matrix-root .matrix-row => repeat(2, 1fr)]  (the leak; only matches when body has .page-badge)
```

**Fix (pick ONE):**
- **(a) Scope** the component rule under a page class: in `badge.css` → `.page-badge #matrix-root .matrix-row
  {...}` (and `.page-badge #matrix-root .matrix-types {...}`), plus `<body class="page-badge">` in badge.html.
  Keeps badge=2 cols (rule still matches on badge page), restores base 3 cols everywhere else.
- **(b) Inline** the column count in the page's `buildMatrix`: `style="grid-template-columns:repeat(N,1fr)"` on
  each `.matrix-row` (N = number of cells). **checkbox/radio/input already do this — that's why they were
  IMMUNE to the leak.** Prefer (b) for new pages: self-contained, cannot leak.

After fix, button shows `128px 128px 128px` (3 cols), `overlaps=0`, and `bodyOverX≈727` with `overflow-x:auto`
→ horizontal scroll returns. Full recipe: `references/matrix-row-columns-leak.md`.

## The «разъезжается / строчки разъехались / разделители не совпадают» trap (BIGGEST time-waster)

When the user reports rows staggering / separators not aligning / «сделай ровно» — ALWAYS check
**ROW HEIGHTS / vertical alignment first, NEVER column widths.** In this session I burned ~2h changing
column widths (`26/30/20/24%`, content-fit `width:auto`, padding 4px) when the real cause was rows of
different heights (button rows 49px vs value rows 37px, plus long aliases wrapping to 55px rows). That
was the wrong axis. Start here:

1. Measure per-row `getBoundingClientRect().height` — look for a spread (e.g. `[44,45,57]`).
2. The tall element is whatever makes its row bigger: the example button (36px) in `.tok-example`, or a
   long `tok-alias` wrapping to 2 lines, or `.fold-tri`/border adding 1px.
3. **Bulletproof fix (works regardless of content/font):** take the tall element OUT of flow so it cannot
   affect row height, and force a uniform row height:
   ```css
   .figma-table tbody tr { height: 44px; }
   .figma-table th, .figma-table td { padding: 3px 10px; vertical-align: middle; }
   .figma-table .tok-example { position: relative; height: 44px; }
   .figma-table .tok-example button { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); margin: 0; }
   .figma-table .tok-alias, .figma-table .tok-val { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
   .figma-table .fold-tri { font-size: 0; line-height: 0; }
   ```
   The absolute button physically cannot push the row taller; `height:44px` clamps every row; nowrap stops
   alias wrap from creating 55px rows. Verify: `new Set(rows.map(r=>Math.round(r.height)))` → `[44]` (a single
   `45px` for the root «Button» group header is acceptable/negligible), and every button row shows
   `Math.round(btnCenter - rowCenter) === 0`.
4. Do NOT chase column-width percentages first. Only after rows are even, tune widths.

## Versions & the GitHub Pages CDN cache (why «я смотрел в инкогнито, всё равно старое»)

- GitHub Pages serves the base page (`/button.html`) with `Cache-Control: max-age=600` and caches it by URL.
  The CSS/JS are referenced as `showcase.css?v=NNN` / `tokens.css?v=NNN`.
- **Incremental CSS/JS fixes don't appear because the CDN serves the STALE cached asset at the OLD `?v` key.**
  A `?v` key is a cache key — if the button.html still references `?v=116` (reused/old key), you get the old CSS.
- **When a change isn't showing up: bump the `?v` to a FRESH number you've never used** (`sed` the link in
  button.html) — this forces the CDN to fetch the new file. Reusing a key = stale forever.
- Add to `<head>` of the page:
  `<meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">` +
  `<meta http-equiv="Pragma" content="no-cache">` + `<meta http-equiv="Expires" content="0">` so the page
  stops being cached after one fresh load.
- Incognito bypasses ONLY the browser cache — it does NOT bypass the GitHub Pages CDN cache. So «проверил в
  инкогнито и всё равно старое» is expected when the `?v` key is stale; the culprit is the CDN, not the browser.
- `raw.githubusercontent.com` can lag a few seconds behind the true blob; to verify what's really deployed,
  read the GitHub contents API (`GET /repos/{OWNER}/{REPO}/contents/<file>`), not raw.
- Publish: `cd /opt/data && python3 scripts/publish_ds_web.py` (uses sha256 sync-state to skip unchanged).
  **Publishing is AUTOMATIC** (RULES.md rule 4) — run it, do NOT ask the user for confirmation.
  If a parallel session overwrote your file so the state thinks it's uploaded but GitHub has old content, force
  a PUT via the contents API with the current GitHub file `sha`.
- **«Мне нужно чтобы макет открывался сразу в браузере» = публиковать и отдавать ССЫЛКУ, не локальный путь.**
  Прототипы кладём в `/opt/data/iiko-ds-web/prototypes/<screen>.html` и добавляем в список `DEFAULT`
  скрипта `publish_ds_web.py` — вместе с новыми `components/*.css` (иначе страница уедет, а стили нет,
  и по ссылке будет «голый» HTML). Ссылка: `https://anders7rusk.github.io/iiko-ds-web/prototypes/<screen>.html`.
- **После публикации Pages пересобирается 30–60 с — свежий URL сначала отдаёт 404, это НЕ ошибка.**
  Дождаться билда: `GET /repos/{owner}/{repo}/pages/builds/latest` → `status == "built"`, затем проверить
  `curl -o /dev/null -w "%{http_code}"` = 200 для страницы И для каждого `components/*.css`, и только потом
  подтверждать юзеру. Финальная проверка — открыть СЕТЕВОЙ (не `file://`) URL и снять computed-стили:
  `getPropertyValue('--ds-color-button-accent-default')` = `#448aff`, высоты табов/инпутов, фон/рамка панели.

- **publish_ds_web.py 409 «<file> does not match <sha>»** = that file's `file_sha` in `.ds-web-sync-state`
  is stale vs what GitHub actually has (the file changed locally or on GitHub out-of-band). The script
  `sys.exit(1)`s on the FIRST 409, so later files never upload. Fix: for every entry in `.ds-web-sync-state`,
  refresh `file_sha` from GitHub — `GET /repos/{owner}/{repo}/contents/<rel>` → `response.sha` — write back,
  then re-run. Or delete the one stale entry so the script re-reads it. Re-run until it completes.

## Data 1:1 from Figma — source-correct build rules (RULES.md rule 8 applied at build time)

These are the concrete ways the «ничего не выдумывать» law bites when constructing a component page.
A future session must START here.

- **Icons = SVG-vector from Figma, NEVER the material-icons font** — even when the glyph looks identical.
  The user explicitly rejected `material-icons` text glyphs («иконки должны быть SVG из Figma, не шрифт»),
  and complained the rendered glyph was «залитая», not the Figma outline. Material icons render as a font
  ligature with an inline/style colour that differs from Figma's vector (filled vs outline). Build an inline
  `<svg>` from the Figma path with `fill="currentColor"` so it inherits the per-state colour
  (#616161 / #FF5252 / #9E9E9E).

- **Read the INSTANCE `componentId` from the `componentId` FIELD, NOT by splitting the id string.**
  Figma instance ids look like `I<containerId>;<libraryComponentId>` — the segment after `;` is NOT the
  component id. `componentId: "56968:11854"` (field) vs parsing `id: "I53504:5401;54025:273"` (gives the
  wrong `54025:273`). Always `n.get('componentId')`.

- **Library icon components in the DS file expose NO vector path — иконки живут в ОТДЕЛЬНОМ файле Figma.**
  В основном файле ДС (`CJBjyS1OnRXqiOqaXYVCVd`) иконка-инстанс ссылается на внешнюю библиотеку: `children`
  пусты даже при `depth=10`, `fillGeometry` = заглушка-квадрат `M0 0L24 0L24 24L0 24L0 0Z`, а
  `/v1/images/{ds_key}?ids=…&format=svg` возвращает `images: {id: null}` для ВСЕХ иконок («нет ссылки»).
  **Рабочий источник — файл иконок ДС `skjpVJUl8ir0JazrrPAMOW` («Icons (New)», 1193 иконки, дал юзер.)**
  Оттуда `/v1/components` (имя → node_id) + `/v1/images/{icons_key}?ids=…&format=svg` отдаёт настоящие
  ссылки. Скрипты: `scripts/fetch_ds_icons.py` (по именам → `iiko-ds-web/icons/<name>.svg`) и
  `scripts/inject_icons.py` (подстановка в разметку по маркеру `data-icon="<name>"`). Имена в Figma
  совпадают с Material Symbols (`info`, `schedule`, `arrow_drop_up/down`, `keyboard_arrow_down`, `apps`,
  `help`, `attach_money`, `date_range`) — юзер подтвердил, что все иконки взяты с
  `fonts.google.com/icons`, так что этот источник допустим КАК ФОЛБЭК, но сначала файл иконок.
  ⚠️ SVG из файла иконок приходят с зашитым `fill="#616161"` — перекрашивать токеном через
  `.ds-<comp>__icon svg path { fill: currentColor }`, а не правкой SVG. Полный рецепт и список выгруженных
  иконок: `references/ds-icons-figma-file.md`.
  ⚠️ **Не скачивать иконки из внешних CDN (jsdelivr/Material) «пока нет доступа»** — юзер это отклонил
  («иконки не бери извне — я дам доступ к библиотеке иконок Figma»); по СТОП-правилу надо спросить и ждать.

- **The variants matrix must contain ONLY the real COMPONENT_SET combinations, not the full cross-product.**
  Verify the actual variant list (children of the COMPONENT_SET / `GET .../components`) per size BEFORE
  building. `Size × Variant × State` is NOT always complete. Input example: `Variant=Empty` has only
  **5 states** (Default/Hover/Error/Error+Hover/Disable — NO Focus/Focus+Placeholder/Focus+Value);
  `Variant=Populated` has all 8; S/XS = `No label up` × 8 → **29 variants total, not 32**. Render the
  missing combos as a non-clickable placeholder (`—`), don't invent them.

- **When the user says «в фигме такой иконки/варианта нет» — DON'T argue from memory.** Re-pull the
  COMPONENT_SET variant list (and render the icon) and show the proof (counts, ids, node names). Be ready
  to show the exact source: node id, `componentPropertyDefinitions`, variant names, PNG render.

- **The «Свойства компонента» properties panel is ADAPTIVE — do NOT dump every `componentPropertyDefinition`
  as a static control.** Figma's instance inspector shows/hides controls based on the current state, so the base
  set is a SUBSET of the 14 properties. Input base panel (Support OFF) = Size, Variant, State, Element left,
  Element right, Support, **Label text** (that's 7 — no Label/Input text/Hint text toggles). Sub-controls
  reveal when their parent triggers ON — and there are **TWO independent conditional axes**, not one:
  - **`Support=ON`** adds **2 toggles** (Support text, Hint text) + their text fields (defaults ON,
    «Support text» / «Hint text»).
  - **`Variant=Populated`** adds **`Label`** + **`Input text`** toggles + the `Input text` text field (in Populated
    Figma has real Label and Input-text layers; in Empty there's only a `Label` text inside the field, so no
    Label/Input-text controls). `Variant=Populated` also swaps the preview's field value to the `Input text`
    text-control; Empty keeps `Label text`.
  Implement EACH group as its own hidden block (`#sup-toggles`/`#sup-texts` for Support; `#pop-toggles`/
  `#pop-texts` for Variant, `display:none`) revealed on `change`/`click` of its parent (the Support switch; the
  Variant select), then re-render the preview reading sub-values ONLY when that parent is active. The user's
  acceptance test for Support is literal: «при активном саппорт открываются ещё 2 тогла»; for Variant it's
  «опять не все вытащил» — i.e. both axes must reveal their groups. Over-doing it (all 12+ controls always
  visible) reads as «настроек больше, чем в фигме».

See `references/input-form-field-figma-data.md` for the Input-specific verified facts (29 variants,
icon component ids, icon SVG workflow) and the publish-409 fix.

## Self-contained prototyping kit (iiko-ds-kit.html) — deliver to users WITHOUT Figma access

When the user wants to hand the DS to someone with no Figma/token access («отдать файл / выложить в общий доступ, чтобы юзер делал прототипы»), build a self-contained artifact. **NOTE — the user corrected the direction in-session:** «Не совсем так. Мне нужен файл где будут собраны все компоненты и токены… любой юзер ссылаясь на этот файл как на инструкцию собирает где угодно в любом ИИ прототип… общая база компонентов и токенов из одного файла». The PRIMARY deliverable is a single **reference/base file** (the Markdown spec below); the interactive HTML kit is the visual companion. Tokens alone are NOT enough to build prototypes — the deliverable needs tokens + component CSS + icons + a guide in one package.

- Build script: `/opt/data/scripts/build_kit.py` → `/opt/data/iiko-ds-web/iiko-ds-kit.html` (~208 KB). Re-run after `tokens.css` is regenerated from DS.json.
- Contents: Roboto 400/500 woff2 base64 (latin+cyrillic), `tokens.css` inline, `components/button|input|selection|badge.css` inline, SVG icons, showcase (matrix of variants, click-to-copy), prototype-export button.
- **Font embedding — the gotcha that silently breaks the file**: multiple base64 blobs must be COMMA-SEPARATED `src: url(data:font/woff2;base64,…) format('woff2'), url(data:font/woff2;base64,…) format('woff2')`. Concatenating two blobs into ONE `url()` makes the font fail to load with NO console error — symptom is `document.fonts.check('16px Roboto') === false`. Always verify fonts on the built file.
- **Icons without the Material Icons CDN**: `selection.css` draws checkbox/radio glyphs via `::before { content:'check_box' }` (font ligature). For an offline file, override with SVG data-URI background-images and extract the per-state hex colors FROM `tokens.css` by regex (`^\s*--ds-color-(checkbox|radio)-…:\s*([^;]+);`) so normal/error/disable × selected/indet stay token-true. Button icons: inline `<svg fill="currentColor">` (Material paths, Apache 2.0).
- **Click-to-copy UX**: wrap every example in `.ex`; one document-level click handler copies `target.outerHTML` (first `.ds-*` element inside the wrapper). Serving buttons («Скачать прототип»/«Очистить») must NOT sit inside `.ex` wrappers or clicking them also copies HTML.
- **Verify the built file** (rule 7, no screenshots): open `file://…`, then in browser_console check `document.fonts.status==='loaded'` + `fonts.check`, computed `backgroundImage` of `.ds-checkbox__box` (data-URI present), toast after a synthetic `MouseEvent('click')` on an `.ex`, and test the export by monkey-patching `URL.createObjectURL` to capture the Blob and reading `.text()` — assert it contains tokens, `.ds-btn` CSS, `@font-face`, and the injected prototype content.
- Font source fallback: if the Google Fonts css2 API returns nothing, fetch woff2 subsets from jsdelivr: `https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/files/roboto-{latin|cyrillic}-{400|500}-normal.woff2` (~12–22 KB each).
- Full recipe with measured results: `references/self-contained-kit-build.md`.

## Spec file (iiko-ds-spec.md) — the ACTUAL deliverable for «любой человек / любой ИИ»

The user's requirement (after correction): one file that any person or ANY AI references «как на инструкцию» to build prototypes — shared base → visually consistent components everywhere. Format: **Markdown** (embeddable into any AI prompt, renders on GitHub, easy to parse). The HTML kit stays as the visual companion.

⚠️ **Никаких чисел в назначении файла.** Было «20 разных людей/ИИ ссылаются на один файл» — юзер поправил:
«Людей может быть сколько угодно. Поэтому цифра 20 это так для примера было». Формулировка: «сколько угодно
людей и ИИ ссылаются на один этот файл».

⚠️ **Раздел «Как думать при сборке: порядок работы опытного разработчика»** (переменная `THINKING` в
`build_spec.py`) — требование юзера: «ИИ должен думать как разработчик высокой квалификации, когда смотрит
на дизайн скриншота или текстовое описание, и сразу понимать, что и как использовать, как правильно
распланировать, с чего начать». 8 шагов: понять тип экрана → разложить на зоны → сопоставить блоки с
компонентами ДС → определить данные/состояния → спланировать раскладку до кода → собирать
скелет→компоненты→иконки→отступы → ничего не добавлять от себя → проверить как на код-ревью.
**Ставится СРАЗУ после «Общих правил», в начале файла** (ИИ читает спеку с обрезкой — методика должна
попасть в первые экраны), НЕ в конец. И второе требование юзера: **раздел общий, без привязки к текущей
задаче** — «Если они как условные, ок. Если привязка к тому что сейчас делаем, не нужно». Значит никаких
`Stepper button`/`Card view`/наших пикселей в примерах: «где шаги — компоненты шагов», «рамка вокруг группы —
контейнер-карточка», плюс явная оговорка «ориентиры выбора носят условный характер, проверять по каталогу».

- Build script: `/opt/data/scripts/build_spec.py` → `/opt/data/iiko-ds-web/iiko-ds-spec.md`. Re-run after `tokens.css` regenerates. **Финальный размер ~304 КБ / ~8200 строк** — с момента объединения в один файл спека включает и весь CSS (см. «Один файл вместо двух» ниже); до объединения было ~136 КБ.
- Structure: общие правила → **all 1074 tokens as tables** (палитра / семантика / компонентные по 21 компоненту / size / space / radius / stroke / типографика / тени) → **каталог всех 111 компонентов Figma с вариантами** → реализованные компоненты (Button/Input/Checkbox/Radio/Badge: варианты 1:1, семантика стилей из каталога, HTML-фрагменты, полный CSS) → SVG-иконки → каркас прототипа + чек-лист.
- **Каталог компонентов — из Figma API, НЕ из локальной выгрузки**: `ds_components_full.json` содержит только 10 сетов (для страниц каталога). Быстрый реестр: `GET /v1/files/{key}/component_sets` → один батч `nodes?ids=<все id>&depth=2` → `componentPropertyDefinitions`; **значения VARIANT в этом ответе НЕ в `variantProperties` детей (там None)** — парсить из ИМЁН детей (`Size=M, Type=Outlined, State=Default` → split по `, `). Результат: `/opt/data/figma_catalog.json` (имя, node_id, описание, props, variants_count). Дубли имён (Button ×2, Divider ×2) различать по node_id.
- ⚠️ **Каталог собран с ВСЕХ страниц файла, включая страницу `Draft` — черновые сеты попадают в него**
  **под теми же именами, что и канонические, и `gen_components_css.py` берёт черновик как эталон → неверный вид.**
  Замер 2026-09-02: **`Button New`** (`16321:6498`, страница **Draft**, 🔴 Не готово, 2 варианта `btn-36` 95×36 pad 10/16,
  `btn-28`; без radius/типов/стилей) и каноническая **`Button`** (`17022:63091`, страница **Button**, 🔵 Готово, **153**
  варианта, pad 12/8, gap 8, radius 8, токены `--Button-M-size-*`) — разные узлы. Автоген взял `Button New` → класс
  `.ds-button-new` вышел 42px/отступ 16/radius 0/тёмный текст на синем, хотя `Button` в ДС 36px/12/8/r8/белый текст.
  **Правило: выбирать канонический узел по `page` (рабочая страница) и `status` (🔵), исключать `page='Draft'` / 🔴.**
  Дубли имён (замер: **Button ×2** `17022:63091`/`16953:14851`(кнопка-иконка, тоже Draft), **Chips Input ×2**,
  **Control Panel ×2**, **Divider ×2**, **Elements ×2**) различать по node_id И по странице/статусу, а не только по id.
  Полная таблица и верные данные кнопки: `references/figma-draft-vs-canonical-component.md`.
- ⚠️ **Каталог строится только со страниц, чьё имя оканчивается на `_DS`** (юзер добавил суффикс к каждой
  компонентной странице: `Button_DS`, `Select_DS`, `Chips_DS`…; «Button_DS только так», «где стоит `_DS` —
  обрабатываешь, где не стоит — не смотришь»). Это канонический фильтр исходника, НАДЁЖНЕЕ эвристики по
  `page`/`status`. Всё без `_DS` (`Draft`, `Decor components`, `UI components`, `Logo`, `Images`,
  `UI-KIT Mobile`, `Skills`, `MCP`, группы-заголовки) — игнорировать. Имена страниц Figma приходят с эмодзи
  и ведущими/хвостовыми пробелами (`' 🟡Table_DS '`, `'     Backdrop_DS '`) — сравнивать по нормализации
  (убрать всё кроме букв/цифр/пробела, lowercase; суффикс снимать после `.strip()`). Пустые `_DS`-страницы
  («созданы позднее») — не пробел. Замер: **121 → 106** компонентов, выброшено 15 (Draft + Decor components);
  полный рецепт + код фильтра: `references/ds-page-suffix-filter.md`.
- ⚠️ **`/component_sets` отдаёт ТОЛЬКО ОПУБЛИКОВАННЫЕ сеты (111) — этого НЕ хватает.** Так потерялись `Card view`, `Textarea`, `Datepicker`, `Chrome Header desktop`, `Picture`, `Status Bar` и др. Юзер поймал это словами «что значит не попал? **ВСЕ компоненты должны быть в файле**». **Рабочий путь — ТРИ шага, а НЕ общий `depth=4`:** (1) `scripts/scan_all_components.py` — sweep всех страниц `depth=2` (117 узлов, быстро); (2) `scripts/scan_extra.py` — точечный `depth=3` по страницам с вложенными компонентами (замер добора: `🟡Table +13`, `Expansion panel +3`, `Form field+Input +1`, `🟡Chips input +2`, `Autocomplete +1`); (3) `scripts/merge_catalog.py` — мердж всех источников с дедупом по `node_id` + докачка отсутствующих деревьев (`depth=6`, батчи по 6) → **121 компонент, у всех есть дерево**. ⚠️ `scripts/scan_deep.py` (общий рекурсивный `depth=4`) **ПОДВИСАЕТ**: дошёл до 19/46 за ~20 мин и встал на тяжёлых страницах (мегабайтные ответы) — процесс пришлось убить (`process action=kill`), не ждать его и не выдавать как метод. `Paginator / Progress bar / Spinner / Bottom Sheet` — страницы есть, компонентов в них нет (это не потеря, классы не выдумывать). Полный рецепт и замеры: `references/ds-full-catalog-deep-scan.md`.
- ⚠️ **Статусы готовности (🔵 Готово / 🟣 Частично / 🔴 Не готово) в спеку НЕ выводить** — юзер отклонил прямо: «с пометками статуса — это не нужно. Просто весь набор компонентов и токенов к ним что есть в фигме». Группы страниц использовать только как внутреннюю навигацию (какую страницу добирать сканом).
- **Каждому компоненту в каталоге — ЕГО токены** (финальное требование юзера: «просто весь набор компонентов и токенов **к ним**»). В `build_spec.py` для компонента подбираются компонентные токены по первому слову имени, сматченному с группами `--ds-color-<группа>-*` (`Card view` → `--ds-color-card-*`, 5 шт; `Chips` → `--ds-color-chips-*`, 50 шт), и печатаются подсписком под вариантами. Пометки `✅` и статусы из каталога убраны. Со встроенными токенами по компонентам спека ≈ **536 КБ / ~11 600 строк** (без них было ~310 КБ).
- **Verification is mandatory — set-diff tokens.css vs spec, 0 lost**: `tok_css = set(re.findall(r'^\s*(--ds-[a-z0-9-]+):', css, re.M))`, `tok_md = set(re.findall(r'`(--ds-[a-z0-9-]+)`', md))`; `tok_css - tok_md` must be empty.

### Карточка компонента в спеке = варианты + токены + РАЗМЕРЫ + РАЗМЕТКА + CSS (требование юзера)

Финальная формулировка: «У меня должен быть файл с инструкцией и полным списком всех компонентов **со
всеми размерами, токенами, css и прочее**, чтобы я его отдавал для сбора прототипов». Одних вариантов и
токенов НЕ хватает — ИИ должен из карточки собрать компонент, не листая файл. Состав карточки:

1. варианты (оси VARIANT) и прочие свойства;
2. токены компонента (`--ds-color-<группа>-*`);
3. **Размеры и параметры** — высота/ширина/паддинги/gap/радиус/рамка/фон, где **ширина описывается
   ПОВЕДЕНИЕМ**: «по контенту (hug)» / «на всю ширину (fill)» / «`Npx` (фикс.)», высота — «минимум `N`,
   растёт по контенту» при `min-height`. Числа без пояснения поведения юзер считает неверными;
4. **Модификаторы** (`--filled`, `--s`…) и **состояния** (`:hover`, `:active`, `:disabled`) списком;
5. **Разметка** — готовый HTML-скелет из реальных классов блока (`__icon` → `<span>` с комментарием
   «SVG-иконка ДС», `__label`/`__title`/`__text` → `<span>Текст</span>`, остальное → `<div>`);
6. **CSS компонента** в `<details><summary>` — полный блок из `components.css`.

Реализация: `/opt/data/scripts/spec_details.py` (`build_details(name, nid, CSS_BY_NODE, MANUAL_MAP, …)`),
вызывается из `build_spec.py` → `component_details()`. Для компонентов из `SKIP_MANUAL` карточка ссылается
на ручной файл (`components/<file>.css` в разделе «Полные CSS-стили»), а не молчит.
Размер спеки с полными карточками: **~900 КБ / ~21 800 строк** (было ~613 КБ до размеров/разметки/CSS).

⚠️ **Порядок вычислений в `build_spec.py`.** `CATALOG_MD = catalog_md()` стояло СРАЗУ после определения
функции — то есть ДО `CSS_BY_NODE`, `MANUAL_MAP` и `component_details` → `NameError` на ровном месте.
Модульные переменные считаются в момент присваивания: держать `CATALOG_MD = catalog_md()` НИЖЕ всех
зависимостей (после блока «CSS и разметка по каждому компоненту»), а на месте старого присваивания
оставить `CATALOG_MD = None` с комментарием. Патчить такие файлы мелкими кусками — большой `patch`
роняет стрим (см. Pitfalls 10).
- Semantics tables for button styles come 1:1 from `button.html` (`<h3>…variant</h3>` + `<p class="desc">`) — do not paraphrase.

### Pitfalls parsing tokens.css into Markdown (all three hit this session)

1. **Indented comments break finditer+lookahead.** `/* ── Title ── */` comments are INDENTED (`  /* ──`), so a lookahead `(?=/\* ──|\})` never matches the next comment and the FIRST section swallows the whole `:root` (tables come out empty). Use `re.split(r"\n\s*/\* ── ([^─]+?) ──+ \*/", css)` and walk pairs (titles at odd indexes). Note `──+`: the decorative dashes after a title are MANY, not exactly two.
2. **`by_title` keys are the FULL section titles** («Палитра (Base Color)», «Семантические цвета (Color)», «Цвета компонентов (Component)», «Типографика (Typography)», «Тени (Shadows)») — NOT the short English names. `get("Base Color")` returns empty → header-only empty tables.
3. **Grouping `--ds-color-*` by component**: `'--ds-color-button-accent-default'.split('-')` → `['', '', 'ds', 'color', 'button', …]` — the leading `--` makes `parts[3] === 'color'` for EVERY token (everything collapses into one «Прочее — --ds-color-color-*» group). Correct key: `n.split('--ds-color-')[1].split('-')[0]`. Order groups by component frequency (button 262, input 80, chips 50, sidenav 36, checkbox 34…).

Full recipe: `references/spec-md-build.md`. Каталог всех 111 компонентов из Figma (команды + измеренные данные): `references/spec-catalog-figma.md`.

## Вариант 2 — ФИНАЛЬНАЯ архитектура (решение юзера 2026-08-28): общая CSS-база, ИИ пишет структуру сам

После обсуждения «собрать HTML всех 111 компонентов vs дать общую базу» юзер выбрал вариант 2
(«все будут пользоваться гермесом/любым ИИ, ИИ сам собирает структуру HTML как он это делает, но
использует НАШИ токены и CSS»). **Любой ИИ (DeepSeek/сторонний) пишет HTML-структуру прототипа сам,
а оформление наследуется из общей базы = tokens.css + components/*.css** → у всех N юзеров прототипы
выглядят одинаково, даже если разметка у каждого своя. Полный HTML всех 111 отклонён: автогенерация
разметки даёт «структурную кашу» (вложенные INSTANCE/слоты не раскрываются автоматически), ручная —
недели, и ИИ всё равно пишет свою структуру.

Состав базы:
- `tokens.css` — 1074 токена (как раньше).
- `components/components.css` (~104 КБ, 95 классов) — **CSS-библиотека компонентов, сгенерирована из
  Figma-деревьев** скриптом `/opt/data/scripts/gen_components_css.py`. **Генератор v2 — «комбинации по
  осям», читать `references/components-css-generation.md` ПЕРЕД любой правкой генератора.** Кратко:
  - **база `.ds-<slug>` = ИНВАРИАНТ** (только свойства с одинаковым значением у ВСЕХ вариантов) +
    габариты базового размера. Фон/рамка/тень/цвет в базу НЕ попадают, если различаются между вариантами.
  - оси делятся: `Size` → `--s`/`--xs` (+ размер слота иконки), `State` → псевдоклассы,
    всё остальное (`Style`, `Type`, `Variant`, `Content`, `Mode`, `Level`…) → **составные селекторы**
    `.ds-x--text.ds-x--neutral`, построенные по РЕАЛЬНЫМ вариантам; состояния считаются от Default
    ТОЙ ЖЕ комбинации.
  - «макетные» высоты с доски Figma (>100px: `Sidenav View` 1024, `Menu` 418, `Dialog view` 364…)
    в CSS НЕ пишутся — значение уходит подсказкой в комментарий `/* height из макета Figma: … —
    размер примера, задавайте по месту */`, иначе контейнеры в прототипе приколочены к размеру примера.
  - **95 из 121**: минус пустышка «Expansion table panel» и минус 25 сетов из `SKIP_MANUAL` (ручной,
    выверенный CSS; автоген перекрыл бы его одинаковыми слагами). В `SKIP_MANUAL` сейчас:
    Button/Button group, **Button icon/Button icon group**, Input, Checkbox/Checkbox group,
    Radio button/Radio button group, Badge, Tabs, Tab element, Divider, Banners, Expansion panel,
    Card view/header/content/footer, Stepper, Step, Stepper line, Stepper button, Slide toggle.
- ⚠️ **ПОРЯДОК ПОДКЛЮЧЕНИЯ: `components.css` (автоген) СНАЧАЛА, ручные файлы ПОСЛЕ.** Специфичность
  одинаковая (один класс) — решает порядок. В первой версии прототипа `components.css` стоял последним и
  перекрывал выверенный ручной CSS; в `build_spec.py` (`full_css_md`) было `RULES_CSS + COMPONENTS_CSS` —
  тоже неверно, исправлено на `COMPONENTS_CSS + RULES_CSS`.
- **Три аудита после КАЖДОЙ регенерации** (без них регресс не виден):
  `scripts/audit_css_coverage.py` → «РЕАЛЬНО НЕ ДОСОБРАНО: 0»;
  `scripts/audit_variant_axes.py` → «2+ оси БЕЗ комбинаций (ПРОБЛЕМА): 0»;
  `scripts/audit_css_quality.py` (макетные габариты, `__label`, состояния, комбинации).
  Единый аудит готовности: `scripts/audit_ds_ready.py` (5 критериев за один прогон — отвечать на «всё
  готово?» ТОЛЬКО после него). Гигиена исходника Figma: `scripts/audit_figma_hygiene.py` (имена/дубли/оси)
  и `scripts/audit_figma_descriptions.py` (описания и их дубли) — все три лежат в `/opt/data/scripts/`,
  смысл и замеры в `references/figma-source-hygiene.md`.
  ⚠️ Аудиты и `build_spec.py` режут `components.css` по ЗАГОЛОВКАМ блоков  `re.split(r"\n/\* (?=[^\n]*\[\d+:\d+\])")` — делить просто по `\n/* ` нельзя: в файле есть
  комментарии-подсказки про макетную высоту, и блок теряет свой базовый класс (15 компонентов молча
  выпадали из карты классов и из аудита).
- **Четвёртый слой — ВИЗУАЛЬНЫЙ обход всей библиотеки (витрина постранично).** Скриптовые аудиты не видят
  «пусто/наезжает/невидимый текст». `scripts/gen_gallery.py` строит из `components.css` витрину карточек
  «компонент → базовый класс + до 4 модификаторов», каждая с `__icon`+`__label`.
  ⚠️ **Бить на страницы по ~16 компонентов** (`PER_PAGE`): одна страница на 97 компонентов даёт такой
  снапшот, что `browser_navigate` роняет стрим («stream stalled»). 5 страниц × 16 открываются нормально.
  Смотреть через `browser_vision` — **предварительно спросив юзера про скрин** (правило §7).
  Что даёт: в этой сессии обход поймал наложение текста у 7 слот-компонентов и подтвердил, что ещё
  8 «подозрительных» — норма, а не баг. Итоги обхода и разбор «дефект vs особенность ДС»:
  `references/css-library-visual-audit.md`.
- **Размеры берутся из РЕЖИМА авто-лейаута Figma, а не из габаритов эталона.** Требование юзера:
  «Размеры могут меняться, например ширина в зависимости от контента. Это нужно учесть». У КАЖДОГО узла
  есть поля `layoutSizingHorizontal` / `layoutSizingVertical` со значениями `HUG` / `FILL` / `FIXED` —
  это и есть закон, эвристики по bbox вторичны. Маппинг в `node_css()`:
  | Figma | CSS |
  |---|---|
  | `HUG` по горизонтали | **`width: fit-content`** (иначе в flex-колонке прототипа растянется на 100% — см. Pitfall 46). Внутри при этом flex-контейнер, так что текст задаёт ширину |
  | `FILL` по горизонтали | `width: 100%` |
  | `FIXED` по горизонтали | `width: <токен/px>` |
  | `HUG` по вертикали | **`min-height`** из bbox — габарит макета сохранён, но растёт по контенту |
  | `FILL` по вертикали | `height: 100%` |
  | `FIXED` по вертикали | `height: <токен/px>` |
  Замер после внедрения (ДС iiko, 2026-08-31): **83 компонента — ширина по контенту, 8 — фиксированная**
  (иконочные слоты), **38 — `min-height`, 17 — жёсткая высота**. Фолбэк, когда полей нет в ответе API:
  фиксировать ширину только «квадратам»/мелочи (`w <= 60 or abs(w-h) < 1`).
  ⚠️ **Побочка (наступал):** `HUG`-вертикаль убирает `height` → фильтр «пустышка без визуала» срубает
  компоненты. `min-height` обязан быть в списке значимых свойств рядом с `height` — иначе 10+ компонентов
  молча исчезают (`Chrome Header desktop`, `Elements`, `Sidenav control`, `Table 2 lvl`, `Title variant`).
  Всегда сверять счётчик «сгенерировано / всего» до и после правки размеров.
- **Слот-контейнеры: НЕ фиксировать `width`/`height` эталона.** `Element`, `Element cell`, `Elements`,
  `Element menu/select/step`, `Elementare cell`, `Icon size` — это СЛОТЫ, у которых варианты разной природы:
  `Content=Icon size` 20×20, `Content=Image size` 24×24, **`Content=Text default` 86×20**. Генератор брал
  габариты эталона (24×24) и приколачивал их к базовому классу → текст варианта с лейблом не влезал и
  НАЕЗЖАЛ на соседние элементы (видно только глазами, computed-стили «правильные»).
  Признак слота и фикс в `gen_components_css.py`: посчитать габариты всех вариантов и, если
  `max(width) > min(width) * 1.5` — не писать `width` (аналогично для `height`), размер задаёт контент.
- ⚠️ **Побочка этого фикса: фильтр «пустышка без визуала» начинает выкидывать рабочие компоненты.**
  Условие `if not (height or background or border-radius)` после снятия габаритов срубило 14 компонентов
  (`Element cell`, `Icon size`, `Input number`, `Scroll`, `Select item`, `Sidenav Footer`…). Считать
  значимыми ТАКЖЕ `border`, `padding`, `gap`, `box-shadow`, `color` — иначе слоты молча исчезают из
  библиотеки. После любой правки габаритов сверять счётчик «сгенерировано / всего» и список `пропущено`.
- **Одиночные `COMPONENT` (не COMPONENT_SET) тоже обязаны попадать в CSS.** Генератор искал эталон
  только среди `children` типа COMPONENT и молча пропускал одиночные узлы (`Chrome Header desktop`,
  `Content`, `Picture`, `Status Bar`, `Title variant`, `Input number_but icon`). Фикс — использовать
  сам узел как эталон: `if not comps and doc.get("type") == "COMPONENT": comps = [doc]` (95 → 101 класс).
- `components/button|input|selection|badge.css` — ручные, выверенные (точнее автогена).
- `components/button-icon.css` — **Button icon, снят пер-вариант** (`17123:81299`, 153 варианта:
  `Size × Style × Type × State`). Причина ручного файла — реальная жалоба юзера «у нас нет таких иконок с
  такими тенями или бордерами»: автоген слил `Style` и `Type` в один плоский список и **потерял
  `Type=Text` целиком**, а в базовый `.ds-btn-icon` попал эталон `Filled` → фон #448AFF, рамка и тень
  на кнопке «назад». Измерено: M 36×36 pad 8 (иконка 20) · S 28×28 pad 4 (20) · XS 24×24 pad 4 (16), r8;
  `Type=Text` — фон прозрачный, БЕЗ рамки и тени, hover #FAFAFA, press #EBEBEB; `Type=Outlined` — рамка
  1px #E0E0E0, фон #FFFFFF, без тени; `Type=Filled` — фон Style + тень `0 0 4px rgba(33,33,33,.12)`;
  иконка Neutral #616161 / Accent #448AFF / disable #9E9E9E. Все значения есть токенами
  `--ds-color-button-icon-<style>-<type>-*`. **Иконка-кнопка в шапке/заголовке экрана = `.ds-btn-icon`
  --m --neutral --text`, а не `.ds-btn--text`.**
- `components/navigation.css` — **Tabs (2 уровня) / Divider / Banners / field-label, написаны
  руками**: у составных навигационных компонентов автоген даёт артефакты (рамка вокруг `.ds-tabs`,
  белый `background` у `.ds-divider`, padding уровня сета у `.ds-tab-element`). Подключать ПОСЛЕ
  components.css. **Tabs Lvl=1 и Lvl=2 РАЗНЫЕ** (h32/16px/500 vs h28/14px/400) — см. ниже.
  Там же правила иконок в инпутах (закрывают жалобу «нет иконок у инпутов»):
  `.ds-input__icon svg { width:20px; height:20px; display:block }` +
  `.ds-input__icon svg path { fill: currentColor }` — SVG из файла иконок ДС приходят с ЗАШИТЫМ
  `fill="#616161"`, поэтому без правила на `path` они не перекрашиваются токеном, а без явных
  width/height могут вообще не отрисоваться в слоте. Контрол числа (Input number) = `.ds-input__stepper`:
  два SVG `arrow_drop_up` / `arrow_drop_down` столбиком по **20×12**, цвет `--ds-color-icon-primary`.
  Проверять в браузере не «есть ли тег», а видимость: у каждого SVG `getBoundingClientRect()` > 0
  (замер сессии: 20×20 у иконок, 20×12 у стрелок, `fill=rgb(97,97,97)`).
- `components/card.css` — **Card view** (`--filled` / `--outlined` рамка 1px #E0E0E0 / `--shadow`
  0 0 4px rgba(33,33,33,.12); r8) + `__header`/`__content` (pad 8/24)/`__footer`. Это штатный
  контейнер контента с рамкой (юзер: «Card view компонент там есть рамка»).
- `components/expansion.css` — **Expansion panel** `--info` (пунктир 1px #448AFF, фон #F5F9FF, h44,
  pad 12/16, r12) и Default (#E0E0E0 / #F8F9FC) + `__content` (pad 16), `--open`, состояния.
  ⚠️ **Рамка и радиус — на КОНТЕЙНЕРЕ `.ds-expansion`, а не на шапке.** Раскрытая панель в ДС
  (`Expansion group panel`, `Type ?=Expand`) = внешний узел 597×**96** r12 border 1px, внутри шапка
  597×44 + `Expansion content` 597×52 (pad 16) — т.е. рамка ОБВОДИТ шапку И контент. Если поставить
  рамку только на `__header`, контент выпадает из рамки и юзер пишет «плохо отображён экспандет панель».
  Шапке оставить `background: transparent` + `overflow: hidden` контейнеру, чтобы r12 обрезал контент.
  ⚠️ Светлая панель-пояснение на странице — это **Expansion panel**, НЕ `Banners` и НЕ самодельный
  `.ds-info-panel` (оба варианта юзер забраковал). `Hint` в ДС — тёмный тултип #424242, для панелей
  не подходит. Ориентиры выбора: раскрывается → Expansion panel; короткое уведомление в строку →
  Banners; тултип по ховеру → Hint; контейнер с рамкой → Card view Outlined.
- `components/selection-icons.css` — **обязателен любому прототипу с Checkbox/Radio.** `selection.css`
  рисует глифы шрифтовой лигатурой (`::before { content:'check_box' }`), поэтому без Material Icons контролы
  РЕНДЕРЯТСЯ ПУСТЫМИ (DOM корректен, глифа нет). Файл генерируется `scripts/gen_selection_icons.py`:
  берёт `icons/{check_box,check_box_outline_blank,indeterminate_check_box,radio_button_checked,
  radio_button_unchecked}.svg` из файла иконок ДС, перекрашивает `fill` в значение компонентного токена
  (`--ds-color-checkbox-*` / `--ds-color-radio-button-*`) и печатает 15 правил
  `background-image: url("data:image/svg+xml,…")` + гасит `::before`. Подключать ПОСЛЕ `selection.css`.
- `components/stepper.css` — **Stepper + Step** (выверено по Figma): Step h24 gap8, `--bg` → h32 r8 `#FAFAFA`,
  текст 14/400, `--selected` → текст `--ds-color-stepper-selected-text-color` + номер `.ds-step__num` 24×24
  r9999 залит акцентом с белой цифрой; `.ds-stepper__divider` 8×1 `--ds-color-stepper-divider-color`.
- `components/toggle.css` — **Slide toggle** (выверено по Figma): трек 34×20 r12, кнопка-кружок 16×16 r9999
  через `::after` + `translateX(14px)` при `:checked`; Off `#9E9E9E` (hover `#757575`) / On `#448AFF`
  (hover `#3969D5`) / disable `#E0E0E0`; `__title` 14/400, `__support` 12/16 с `padding-left:42px`
  (трек 34 + gap 8) — так подпись выравнивается по тексту, как в макете.
  `SKIP_MANUAL` уже содержит `Slide toggle`, `Step`, `Stepper line`, `Stepper button` — иначе автоген
  перекрыл бы ручные файлы одинаковыми слагами (`.ds-slide-toggle`, `.ds-step`).
  ⚠️ **Ловушка на будущее:** имя в `SKIP_MANUAL` БЕЗ ручного файла = компонент выпадает из ОБОИХ
  источников (так `Stepper button` полгода отсутствовал). Занёс имя — сразу напиши CSS.

### Состояние каталога: 0 пробелов (закрыто по требованию юзера «все компоненты должны быть закрыты»)

Юзер: «Нужно закрыть все… все компоненты должны быть закрыты, чтобы более точно воспроизводить прототип».
Итог замера `scripts/audit_css_coverage.py`: **97 автоген + 21 ручных = 118 базовых классов на 121
компонент, РЕАЛЬНО НЕ ДОСОБРАНО 0**; единственное исключение — `Expansion table panel` (0 вариантов
в Figma, генерить нечего, классы не выдумывать). Что было закрыто:

- **`.ds-stepper-button`** дописан в `components/stepper.css` (Figma `55419:7330`, 12 вариантов):
  обёртка flex gap 16 h36 + `__counter` (14/500 `--ds-color-text-primary`) + `__group` (gap 8).
  Состав пер-вариант: `Position=First` → одна кнопка «Далее» (`keyboard_arrow_right`); `Middle` →
  Button group «Назад»+«Далее»; `Last` → одна «Назад» (`keyboard_arrow_left`); `Content=Text` →
  `.ds-btn--m`, `Content=Icon` → `.ds-btn-icon` 36×36; `Type=Filled|Outlined` → `.ds-btn--filled|--outlined`
  accent. **Нижняя панель экрана «N из M + Назад/Далее» — это ЭТОТ компонент, а не самодельный футер.**
- **`.ds-divider`** добавлен в `navigation.css` (его вообще не было — существовал только
  `.ds-divider-line` без размеров): `--m` 1px / `--l` 2px, `--dashed` (dash 4/4), `--lite`/`--selected`
  /`--disable`, `:hover` #448AFF. Цвета: Solid Default/Lite #E0E0E0, Hover/Selected #448AFF,
  Disable #EBEBEB. Старый `.ds-divider-line` оставлен для совместимости.
- **Кривые слаги** `.ds-list-ontainer`/`.ds-select-ontainer` → `-container`; в `gen_components_css.py`
  и в аудите добавлен словарь `CYR2LAT` (транслит кириллических омоглифов ДО `re.sub(r"[^a-z0-9]+")`) —
  имена в Figma `List (Сontainer)`/`Select (Сontainer)` написаны с РУССКОЙ «С».
- **Дубли имён** подписаны node_id обоих сетов в комментариях CSS (`Chips Input` `52916:14622` vs
  `61382:55775`, `Control Panel`, `Elements`).
- **Карта классов в спеке** (`build_spec.py` → `class_map_md()`) дополнена таблицей «Ручные (выверенные
  по Figma) файлы — их классы»: раньше карта строилась ТОЛЬКО из `components.css`, поэтому `.ds-btn`,
  `.ds-card`, `.ds-stepper-button` в неё не попадали — ИИ читал карту и не знал о них.

⚠️ **Аудит сам врал: класс считался покрытым, если просто УПОМИНАЛСЯ В КОММЕНТАРИИ** («белый фон у
`.ds-divider`») → `Divider` числился готовым при отсутствии класса. Парсить только селекторы:
вырезать `/* … */`, затем `re.findall(r"([^{}]+)\{", css)` и искать `.ds-*` внутри. Полный замер,
таблица алиасов и все ловушки: `references/css-library-coverage-audit.md`.
- `iiko-ds-spec.md` — добавлен раздел **«Карта классов CSS-библиотеки»**: таблица «компонент → класс →
  модификаторы → псевдоклассы» (парсится из components.css: split по `\n/* `, первый селектор блока =
  базовый). Это то, что ИИ читает, чтобы знать, какие классы писать. Оглавление спеки поправлять при
  добавлении разделов.

### Один файл вместо двух (финальное решение юзера)

Юзер спросил «в чём различие spec.md и components.css?», затем «объединить в один файл сможем?» →
**спека самодостаточна**: в неё встроен раздел «Полные CSS-стили всех компонентов» (tokens.css + все
`components/*.css` в ```css-блоках), итог ~304 КБ / ~8200 строк. Отдаётся ОДИН файл: ИИ читает правила
+ карту классов и копирует CSS в `<style>` прототипа, скачивать ничего не надо; каркас прототипа в
спеке — без внешних `<link>`.

Отсюда правило подачи: **не размножать артефакты**. `iiko-ds-kit.html` (интерактивная витрина) юзер
сразу поставил под вопрос — «кажется этот файл не нужен, смысл от него какой» — он покрывает лишь 10
реализованных компонентов и в сценарии «юзер + ИИ» не участвует. Прежде чем строить второй артефакт —
спросить, нужен ли он; держать один канонический файл.

### «Могу отдавать файл?» → АУДИТ + САМОТЕСТ, а не заверение (2026-09-01)

Вопрос юзера «теперь я могу отдавать этот файл и компоненты будут в точности как в ДС?» закрывается
ЗАМЕРОМ по опубликованному файлу, иначе ответ — обещание. Полный рецепт, код проверок и разбор двух
пойманных багов: `references/spec-self-test-and-embedding.md`.

- **Четыре проверки файла**: битые токены (`var(--ds-*)` минус объявленные) = 0; **классы из примеров
  разметки минус селекторы CSS = 0**; `@font-face` ≥ 1 и `data:font/woff2` ≥ 1; inline `<svg>` есть.
  Замер ДС iiko после закрытия: 121 компонент · 2133 токена · 0 битых · 630 классов, 0 без CSS ·
  4 `@font-face` · 45 SVG.
- **САМОТЕСТ = собрать прототип ИЗ СВОЕГО ЖЕ файла** теми же шагами, что сделает чужой ИИ (вытащить
  `### font.css` / `### tokens.css` / `### Стили компонентов` + примеры разделов → одна страница →
  `browser_console`). Критерии: `performance.getEntriesByType('resource')` без `file:` = **0**
  (автономность), `document.fonts.check('500 14px Roboto')` = true, габариты совпадают с Figma, нет
  элементов с нулевым размером кроме скрытых `<input>`. Скрин не нужен — правило §7 не задето.
- Самотест поймал то, что не видно ни глазами, ни по computed: `.ds-btn__label` во ВСЕЙ разметке без
  правила в CSS, и **иконку Button icon шириной 0px** (рамка 1px съедала 2px из 36 → flex сжимал
  элемент с `min-width:auto`/`svg{width:100%}` до нуля; фикс — `flex-shrink: 0` на контейнере иконки).
- **Шрифт вшивать в СПЕКУ** (`scripts/gen_font_css.py` → `font.css`, Roboto 400/500 latin+cyrillic,
  каждый сабсет — свой `@font-face` с `unicode-range`), блок ставить ПЕРВЫМ, до `tokens.css`. Без него
  токены верные, а метрики уезжают на системном шрифте.
- **Иконки в генераторе спеки — только из файла иконок ДС.** В `build_spec.py` жил словарь из ~10
  вручную вписанных путей Material — та же выдумка, что самодельный `<path>` (Pitfall 14), только
  спрятанная в коде. Нужный набор считать по деревьям (`INSTANCE` с ребёнком `VECTOR` name=`icon`):
  на ДС iiko 27 уникальных, топ `add ×768`; недостающие догружать `scripts/fetch_ds_icons.py`.

### Сначала модель потребления, потом артефакт

Сессия трижды разворачивалась («Не совсем так», «Ещё раз», «Стоп») из-за того, что артефакт строился
до понимания, КТО и КАК его потребляет (сделал витрину с клик-копированием, а нужен был файл-инструкция
для ИИ). Для задач «отдать ДС людям» уточнять СРАЗУ: витрина для человека / файл-инструкция для ИИ /
пакет CSS для подключения в проект. Для «N юзеров × любой ИИ» верный ответ — общая CSS-база +
инструкция, а НЕ готовая разметка каждого компонента.

Рецепт генерации CSS-библиотеки (выгрузка деревьев, маппинг цветов на токены БЕЗ
`file_variables:read`, SKIP_MANUAL, артефакты составных компонентов, правила ширины/высоты,
уникализация slug, валидация): `references/components-css-generation.md`.
**Перевод генератора на «токены + дефолты, а не геометрию»** (правка 2026-09-02):
`bound_val()` = `var(--ds-token, default)` из `boundVariables`, канон — Dev Mode Code.
Ключевые баги: радиус — ключ `rectangleCornerRadii` (НЕ `topLeftRadius`, которого в узле
нет), порядок отступов `top right bottom left`, цвет без токена = честный hex, а НЕ
`token_for_color` (подбор чужого токена давал `expansion-panel-block-collaps-…` в
`select-form`), `fit-content` для HUG ставить ДО `drop_width` (иначе `chips`/`snackbar`
растягиваются на 1201px). Полный рецепт и замеры: `references/gen-components-bound-variables.md`.

### Привязка токенов: что реально доступно (не отвечать по памяти)

Юзер спрашивает «в смысле нет доступа к Variables? / ты не видишь список токенов?» —
**проверять командами**, факты замерены 2026-09-01 (`references/figma-variables-binding.md`):

| Данные | Статус |
|---|---|
| Список переменных (имя → значение) | ✅ **1743** — плагин выгрузки Variables (было 1074 в `DS.json`) |
| Привязка переменных к слоям | ✅ есть — **3809 узлов** с `boundVariables` в ОБЫЧНОМ files API |
| `VariableID:16750:115` → имя переменной | ✅ **ЗАКРЫТО 2026-09-01** плагином (было ❌) |
| `GET /v1/files/{key}/variables/local` | ❌ 403 (нет `file_variables:read`; API — **Enterprise-only**) |

**Разрыв закрыт: `templates/figma-variables-export-plugin.js` в скилле `figma-api`.** Плагин
(`figma.variables.getLocalVariablesAsync()`) отдаёт `id + name + values + aliasName + scopes +
codeSyntax` — юзер запускает его в Figma и присылает `ds-variables.json`. Дальше конвейер:

| Шаг | Скрипт | Замер (ДС iiko) |
|---|---|---|
| 1 | `scripts/gen_tokens_from_vars.py` | `tokens.css` из выгрузки — **1743** + 185 legacy = **1928** |
| 2 | `scripts/build_var_map.py` | `var_map.json`: `VariableID → --ds-*` — **1743/1743** |
| 3 | `scripts/gen_components_css.py` | `token_by_bound(node, 'fills'/'strokes'/'itemSpacing'/'padding*')` |
| 4 | `scripts/build_spec.py` | спека на обновлённом наборе |

Эффект: `padding`/`gap` берутся КОМПОНЕНТНЫМИ токенами Figma
(`--ds-chips-m-size-pad-left`, `--ds-chips-m-size-gap`) вместо угаданных `--ds-size-2x`.
Подбор по hex остаётся фолбэком, когда у узла нет привязки.

⚠️ **Две ловушки регенерации токенов** (обе наступил, детали — `figma-api`,
`references/variables-export-plugin.md`):
- **дубль слова в имени** — `--ds-size-size-8x`, `--ds-space-space-2x`; фикс `dedupe()`, контроль
  `re.search(r'--ds-(\w+)-\1-', t)` → 0. Не поймав сразу, закрепишь кривые имена, и `build_var_map`
  отчитается «1743/1743» по ним же, спрятав дефект;
- **потеря legacy-токенов** — 185 имён из прежнего `tokens.css` (напр.
  `--ds-color-chips-input-default-background`) в выгрузке отсутствуют, а на них завязаны ручные
  `components/*.css`. Дописывать блок совместимости и проверять: `used(var(--ds-*))` минус
  `defined(tokens.css)` по всем `components/*.css` и `prototypes/*.html` = **пусто**.

⚠️ **Никогда не заявлять «доступа нет» без свежей проверки** и не путать «нет Variables API»
с «нет данных о переменных»: список токенов есть всегда, а `boundVariables` лежит в тех же
деревьях, которые уже выгружены.

### Стили Figma (типографика / тени / цветовые) — отдельная выгрузка, плагин v2

Переменные покрывают цвет/отступ/радиус. Типографика (text-стили), тени (effect-стили) и
цветовые стили — это НЕ переменные, их Variables API/REST не даёт. Их выгружает плагин **v2**
(`+getLocalTextStyles/EffectStyles/PaintStyles/GridStylesAsync`) → `ds-full.json`. Полная цепочка
«слой → `styles.<kind>` → `key` из карты дерева → `style_map.json` → `--ds-font-*/--ds-shadow-*»,
скрипт `scripts/gen_style_tokens.py` (врезает блок в `tokens.css` между маркерами, идемпотентно),
замеры покрытия (2006 текстовых узлов, 97% со стилем) — `references/figma-styles-chain-plugin-v2.md`.
⚠️ **Плагин v2 отдаёт ТОЛЬКО стили самого файла ДС** — remote-стили чужих библиотек
(`remote: true`, на ДС iiko их 117 в 12 компонентах: `14-Body2/Normal/Regular`,
`M3/sys/light/secondary`, `White 100%`) уходят как `name` без значения; значения берутся из узла
(визуально верно), имя стиля теряется. Юзер решил «другие данные не подключать» — не расширять
плагин под чужие библиотеки.

## Скриншот экрана → компоненты ДС → прототип

Юзер кидает картинку экрана и просит «собери такой экран».

**Прототип-модалка (кейс 2026-09-02 «Подарок в день рождения»):** если референс — диалог со шапкой
(заголовок + ✕), табами, карточками и футером, НЕ тянуть автоген `.ds-dialog-view` (фикс 500px, без
паддингов — грубо). Контейнер собрать page-скелетом `.modal` на токенах диалога (`--ds-color-dialog-background`,
`--ds-dialog-border-radius`, `--ds-shadow-shadows-12-dp-m`), внутри — только классы `ds-*` + полевые скелеты
(селект/счётчик/таблица). Не забыть подключить `button.css` (там `.ds-btn`). Полный рецепт со всеми токенами
и вечными граблями: `references/prototype-modal-dialog.md`.

⚠️ **Сначала проверить, ВИДНА ли картинка — статус зависит от активной модели, а не от «в Hermes зрения нет».**
На vision-модели (2026-08-28, `deepseek-v4-flash-vision-exp`) вложение приходит РЕАЛЬНОЙ картинкой в контекст —
её видно и можно читать напрямую; на не-vision модели то же сообщение доходит как ПУТЬ к файлу. Раньше в этом
скилле стояло «зрения нет» — это оказалось НЕВЕРНО и стоило юзеру раздражения («Теперь ты видишь картинку?»,
«кажется его не сложно повторить с учётом того что у тебя модель стоит с vision»). Правило: посмотреть, пришло
ли изображение; если пришло — читать глазами и сказать прямо «вижу»; если пришёл только путь — сказать прямо, что
не вижу, и распознавать инструментами (ниже). Не спорить с юзером про vision и не выдавать догадку за факт.

**Инструментальное распознавание (фолбэк без зрения И как точная линейка при зрении)** —
OCR (`uvx --from rapidocr-onnxruntime rapidocr_onnxruntime -img …`, мелкое — кропом ×3) + попиксельный
анализ (`uvx --with pillow`): flood-fill областей `#F8F9FC` → Input'ы с координатами; прогоны `#E0E0E0`
→ рамки и Divider'ы; сгустки `#448AFF` → активные табы (полоса 2px), Filled-кнопки (заливка), Text-кнопки
(текст без фона); скан угла → радиус; Counter тёмных пикселей в bbox → цвета текста. Раскладку (колонки,
gap, отступы) считать из координат, не на глаз. Проверка собранного — ДВА слоя:
(1) факты через `browser_console` (`getComputedStyle`/`getBoundingClientRect`) + таблица «получилось / макет» —
делать ВСЕГДА;
(2) **ГЛАЗАМИ через `browser_vision`** — грузит рендер страницы прямо в контекст («Image loaded into your
context»).
⚠️ **Слой (2) — ТОЛЬКО ПОСЛЕ ВОПРОСА ЮЗЕРУ. Правило юзера (2026-08-28):** «Важное уточнение и правило когда
ты сам делаешь скрин того что сделал. **Всегда теперь спрашивай нужно делать скрин или нет.**» Раньше здесь
стояло «второй слой обязателен» — это отменено. Правило накрывает ЛЮБОЙ скрин своей работы: и `browser_vision`
для самопроверки, и `chrome-headless-shell` для отдачи в чат. Нет ответа → скрина нет: сдаём на слое (1) и
честно пишем, что глазами не смотрели. Зафиксировано в `RULES.md` §7.
**Практика (экономит раунд):** вопрос про скрин задавать в ТОМ ЖЕ `clarify`, что и «собирать?» — варианты
«Собирай; скрин самопроверки делай» / «Собирай; скрин НЕ делай» / «Сначала отвечу на пункты» / «Не собирать».
⚠️ **Слой (1) НЕ ловит целый класс дефектов.** В этой сессии радиокнопки в прототипе не отрисовались вообще,
хотя DOM был идеален: элементы на месте, `.ds-radio__box` 20×20, цвета из токенов — потому что `selection.css`
рисует глиф шрифтовой лигатурой `::before { content:'radio_button_unchecked' }`, а Material Icons в прототипе
не подключён. Никакая проверка computed-стилей этого не показывает — видно только глазами. Поэтому порядок:
собрал → **спросил «нужно делать скрин или нет?»** → (если да) `browser_vision` → сравнил с референсом →
починил → снова `browser_vision`. Если юзер сказал «скрин не делай» — сдаём на computed и оговариваем риск.
Обрезанный OCR-текст НЕ додумывать (правило №1) — поставить как распознано и спросить юзера.
Готовая таблица «признак → компонент» и проверенные значения: `references/screenshot-to-ds-components.md`.
Визуальная верификация, фикс невидимых чекбоксов/радио, измеренные Stepper/Slide toggle и экспорт логотипа:
`references/prototype-visual-verification.md`.

### Обязательный порядок: распознал → ОТЧЁТ → ВОПРОС → сборка

Юзер зафиксировал процесс: «Смотри и сканируй скриншоты, подбирай нужные компоненты. Можешь даже
заранее выводить инфу по тому что нашёл на скрине какие компоненты и вывести это юзеру и **только потом
спросить делать или нет**». Значит после распознавания — таблица «блок → компонент ДС → вариант →
параметры из Figma» + список пробелов, и **ждать ответа**. Сборка без отчёта в этой сессии получила
«Очень плохо» и полную переделку.

⚠️ **Юзер может снять эту церемонию явно.** Кейс 2026-09-02: на прямой запрос «Собери прототип» + референс, когда
я начал грузить RULES.md, юзер оборвал — «для создания прототипа RULES.md этот файл не нужен» — и сборка пошла сразу,
без отчёта и без вопроса. Разделяй два класса: (а) **внутренняя работа репозитория** (компонентные страницы,
регенерация токенов, аудиты, спека) — строго по RULES.md с отчётом и вопросами; (б) **сборка прототипа с нуля по
референсу** — если юзер прислал картинку/описание и явно написал «собери», работай сразу по `iiko-ds-spec.md` (+
карта классов + CSS-раздел), НЕ гоняй «отчёт → вопрос → собирать». Фразы «RULES.md не нужен», короткое «собери
прототип», прямая команда с референсом = прямое разрешение собирать без церемонии. При сомнении (задача выглядит
как внутренняя работа, а не «собери экран») — оставить полный порядок.

**Перед отчётом — проверить, нет ли такого экрана уже.** Задание может прийти ТЕКСТОМ (без картинки), и это
бывает пересказ уже собранного экрана: в этой сессии описание «Метро / 4 шага / Подтверждение заказа»
совпало 1:1 с готовым `prototypes/order-confirmation.html` (опубликован, HTTP 200). Поэтому шаг ноль —
`ls prototypes/` + быстрый просмотр разметки (`re.sub` вырезать `<style>`/`<svg>`, смотреть только классы
`ds-*`), и в отчёте прямо сказать: «такой экран есть, ссылка …» + спросить, обновлять его или делать новый
файл. Иначе тратим сессию на дубль.

**Текстовое описание = такой же референс, как скриншот:** состав и тексты берём буквально из описания
(нет шапки приложения в описании → не рисуем логотип/уведомления, даже если на прошлом экране они были),
вид — только из ДС. Пункты, где описание молчит (состояния тумблеров/чекбоксов, disabled у «Сохранить»,
нужен ли Divider), выносить в «пробелы — нужно решение», а не решать молча.

**Скриншот — это только пример структуры.** «Сделать нужно именно на наших компонентах. Если есть
различия в компонентах на скриншоте и у нас — придерживаться нашей дизайн системы»: состав блоков и
тексты из референса, все размеры/цвета/типографика — из ДС. Запрещено: самодельные `.app-header`,
`.icon-btn`, `.ds-info-panel`, `style="..."` в разметке, подгонка высот «как на скрине», дубль класса
рядом с уже существующим (`.ds-tab` при живом `.ds-tab-element`).

⚠️ **Ловушка «структура компонента ДС ≠ структура экрана».** Собрав контент в `Card view`, я дотащил и
`Card footer` с кнопками «Отмена/Сохранить» — потому что footer есть ВНУТРИ компонента Card view в Figma.
На референсе его не было → «Зачем то лишние кнопки ещё внизу… Не должно быть никакой самодеятельности…
Это закон». Правило: **состав экрана берётся ТОЛЬКО из референса; из компонента ДС берётся лишь ВИД тех
частей, которые на референсе есть.** Слоты компонента (footer/header/actions), не подтверждённые
референсом, не рендерить. Это же правило теперь раздел 9 в `RULES.md` (СТОП-правило при пробеле):
нет компонента/иконки/значения → остановиться и спросить, а не достроить самому.

**Параметры компонента читать из Figma-дерева пер-вариант, а не «по одному варианту на всех».**
Юзер: «Табы 2 уровня, но с разным шрифтом, смотри внимательнее» — и правда: Tab element **Lvl=1** =
h32 / pad 4-24 / **16px-500-lh24**, **Lvl=2** = h28 / pad 4-12 / **14px-400-lh20**. Сравнивать варианты
попарно скриптом `scripts/show_node.py` (печатает size/pad/gap/r/border+strokeDashes/fill/shadow и
`style.fontSize/fontWeight/lineHeightPx` у TEXT). Измеренные параметры Card view / Expansion panel /
Input / Input number / Button icon / Text UI: `references/reference-to-ds-prototype.md`.

⚠️ **Составной компонент часто = уже реализованный ДРУГОЙ компонент внутри. Прежде чем верстать по
слабому автоген-классу — открой дерево.** `Select form` (`57862:17226`, 22 варианта) внутри содержит
INSTANCE **`Input`**: `Input Frame` 48 h, pad 12, r12, border 1px #E0E0E0, fill #F8F9FC + `Input content`
(Label 12/16 + значение 16/24) + `Element right` = `arrow_drop_down`. Автоген `.ds-select-form` даёт только
контейнер h48 и `__icon` (ни лейбла, ни значения), поэтому «поле со списком» собирается на выверенном
`.ds-input--m` + `.ds-input__icon data-icon="arrow_drop_down"` — это и есть 1:1 по Figma, а не подмена
компонента. Тот же приём проверять для `Autocomplete form`, `Search`, `Input Datepicker`, `Timepicker`.

## Любой скрин своей работы — только ПОСЛЕ вопроса юзеру

**Правило юзера (2026-08-28, `RULES.md` §7): прежде чем снимать скрин того, что сделал, — СПРОСИТЬ
«нужно делать скрин или нет?» и дождаться ответа.** Это и `browser_vision` для самопроверки, и
`chrome-headless-shell` для отдачи в чат. Без ответа — не снимать; проверка идёт через DOM/computed/console.
Когда юзер сам просит («пришли мне скрин») — вопрос не нужен, но доставка не такая, как кажется.

- Capture (headless shell exists at `/tmp/chrome-shell/chrome-headless-shell-linux64/chrome-headless-shell`):
  1. Make a temp copy `.shot-<tab>.html` that injects a `<script>` clicking the target tab on load
     (e.g. `.comp-tab[data-panel="tab-tokens"]` then `.comp-tab[data-panel="tokens-figma"]`).
  2. `chrome-headless-shell --headless --no-sandbox --disable-gpu --window-size=1500,1200 --virtual-time-budget=9000 --hide-scrollbars --screenshot=/tmp/out.png "file:///opt/data/iiko-ds-web/.shot-<tab>.html"`.
  3. Verify content with OCR: `uvx --from rapidocr-onnxruntime python -c "from rapidocr_onnxruntime import RapidOCR; ..."`.
- **DELIVERY is the gotcha: inline `@image:/path` does NOT render in the Hermes TUI. Output the file as
  `MEDIA: /path/to/image.png` (own line).** The user receives it as an actual attachment. `//opt/data/images/...`
  is the folder used for attachments.

See `references/figma-token-table-and-alignment.md` for the figma token table specifics + the shot/publish/verify
commands used this session.

## Verify page behavior (RULES.md rule 7 — NO self-screenshots; use DOM/computed/console)

1. Start static server: `cd /opt/data/iiko-ds-web && python3 -m http.server 8412` (background=true).
2. `browser_navigate` → `http://localhost:8412/<component>.html`, click the «Варианты компонента»
   `.comp-tab[data-panel="tab-variants"]` tab.
3. Probe with `browser_console` (see `references/variants-tab-and-scroll.md`): for each `.matrix-body` read
   `scrollWidth−clientWidth` (overX) and `offsetWidth−clientWidth` (scrollbar present), and scan the panel
   for any element with `scrollWidth−clientWidth > 2` and `overflowX` not auto/scroll.

## Pitfalls

1. Confusing `tab-variants` (interactive matrix) with `tokens-variants` (token table) — different content.
2. Assuming scroll is broken when it's the 48px type-label column overflowing.
3. Editing the page instead of the shared `showcase.css` rule (matrix scroll is shared, not per-page).
4. Taking screenshots to verify (forbidden by rule 7) — use browser_console measurements.
5. **`&` в python-heredoc через terminal** — `set_a & set_b` отклоняется как фоновый запуск («uses '&'
   backgrounding»). В проверках (пересечения классов/токенов) писать `.intersection()` / `.difference()`.
6. **`write_file` только под `/opt/data`** (HERMES_WRITE_SAFE_ROOT): `/tmp/...` отклоняется. Скрипты
   сборки класть в `/opt/data/scripts/`, временные выгрузки Figma писать через terminal/python.
7. Генерировать CSS для компонентов, у которых есть ручной (`.ds-input`/`.ds-checkbox`/`.ds-badge`) —
   автоген перекроет выверенное; держать их в `SKIP_MANUAL`.
8. **Собирать прототип по референсу БЕЗ отчёта «какие компоненты нашёл» и без вопроса «делать?»** —
   юзер требует этот шаг явно; пропуск = переделка.
9. **Считать `/component_sets` полным каталогом** — он только про опубликованные (111 из 121). Полный
   список = sweep `depth=2` + точечный `depth=3` по страницам с вложенными + мердж
   (`references/ds-full-catalog-deep-scan.md`). Общий рекурсивный `depth=4` по всем страницам ПОДВИСАЕТ
   (19/46 за 20 мин) — не запускать «на всякий случай» и не ждать его.
10. **Огромный `write_file`/`patch` роняет стрим** («stream stalled / too large»): держать аргументы
    примерно под 8K токенов — большие файлы собирать генератором-скриптом, правки вносить несколькими
    мелкими `patch`, а не перезаписью целиком. **То же самое роняет `browser_navigate` на тяжёлой
    странице** — снапшот витрины из 97 компонентов не проходит; страницы генерировать порциями
    (`gen_gallery.py`, `PER_PAGE=16`).
11. Брать параметры одного варианта и применять ко всем (Tabs Lvl=1 ≠ Lvl=2 по высоте И шрифту) —
    сверять варианты попарно через `scripts/show_node.py`.
12. **Генератор молча пропускает одиночные `COMPONENT`** (не сеты) — проверять счётчик
    «сгенерировано / всего в каталоге» и разбирать список `пропущено`, а не принимать его как норму.
13. **Добавлять статусы/пометки, которых юзер не просил** — «просто весь набор компонентов и токенов к
    ним»; лишние 🔵/🟣/🔴 и `✅` он отклонил.
14. **Рисовать SVG-иконки самому** (свои `<path d="…">` для ₽/часов/стрелок) — это выдумка, юзер ловит
    сразу («нет иконок у инпутов» → потом «не бери извне»). Иконки только из файла иконок ДС
    `skjpVJUl8ir0JazrrPAMOW` через `scripts/fetch_ds_icons.py`; нет нужной — спросить.
15. **Тащить в прототип слоты компонента ДС, которых нет на референсе** (`Card footer` с кнопками) —
    состав экрана только из референса, из ДС берётся вид.
16. **Считать ответ на посторонний вопрос разрешением начать сборку.** Юзер спросил про структуру файлов
    («один файл или несколько?») — я ответил и тут же пошёл верстать: «Я не давал команды собирать
    прототип!!! У нас есть такое правило, которое ты каждый раз почему-то нарушаешь». Разрешение — это
    ТОЛЬКО явное «собирай/делай» в ответ на вопрос «собирать?». Обсуждение, уточнение, ответ на смежный
    вопрос, «спасибо», молчание — НЕ разрешение. Выдал отчёт → ждать слова.
17. **Проверять прототип только через DOM/computed.** Шрифтовые глифы (`selection.css`) и не отрисованные
    SVG дают идеальные метрики при пустом экране — нужен второй слой `browser_vision`, но **сначала спросить
    «нужно делать скрин?»** (`references/prototype-visual-verification.md`).
20. **Снимать скрин своей работы без вопроса.** Юзер ввёл правило «всегда спрашивай, нужно делать скрин или
    нет» — молча снятый `browser_vision`/headless-скрин теперь нарушение, даже «для себя».
21. **Отвечать «дособрал ли всё» из памяти вместо замера.** Покрытие CSS-библиотеки считать скриптом
    `scripts/audit_css_coverage.py`: строгое сравнение имён даёт ~15 ЛОЖНЫХ пропусков, потому что ручные
    файлы используют короткие классы (`Banners → .ds-banner`, `Card view → .ds-card`, `Tab element → .ds-tab`).
    Замер и таблица алиасов: `references/css-library-coverage-audit.md`.
18. **Экспортировать логотип/компонент по id COMPONENT_SET вместо id ВАРИАНТА.** `/v1/images` для сета
    `Logo iiko` (`55332:19892`) вернул всю доску 512×614 с белой подложкой; нужный горизонтальный логотип —
    это вариант `Size=Full, Style=Main` = `55332:22289` (169×72). Сначала прочитать `children` сета
    (id + `name` варианта), потом экспортировать конкретный id: `scripts/fetch_logo.py`.
    NB: логотип, в отличие от иконок-инстансов, ЭКСПОРТИРУЕТСЯ из файла ДС — он там реальный вектор.
19. **Писать в шапку/интерфейс текстовую замену вместо ассета ДС** (`<strong>iiko</strong>` вместо логотипа) —
    это та же самодеятельность; юзер видит подделку сразу. Логотип — вектор из ДС (пункт 18).
22. **Добавлять `Divider` (и любой «оформительский» элемент) между секциями, которых нет в задании.**
    «Соблюдай аккуратную вёрстку с отступами между блоками и секциями» = ОТСТУПЫ (`--ds-space-4x`),
    НЕ разделители. В этой сессии я поставил два `.ds-divider` между секциями чекбоксов и сам же их убрал —
    состав экрана только из референса/описания (пункт 15 работает и для текстовых ТЗ).
23. **Считать класс покрытым по упоминанию в комментарии CSS** — см. фикс парсера аудита выше; из-за этого
    `Divider` числился готовым, хотя `.ds-divider` не существовало.
24. **Публиковать, не проверив состав `DEFAULT` в `publish_ds_web.py`.** В списке был только один прототип,
    поэтому остальные экраны на Pages не обновлялись. Добавлять каждый новый `prototypes/<screen>.html`
    сразу и сверять, что все существующие прототипы в списке есть.
25. **Лечить дефект автогена ручным файлом и считать вопрос закрытым.** Юзер спросил «что значит ручной
    выверенный CSS? ещё не все выверено по компонентам? кажется для всех почти компонентов все расписано в
    фигме» — и он прав: данные в Figma полные, кривой был ПЕРЕВОД. Правильный ответ на такой вопрос —
    объяснить ограничение генератора, замерить, сколько компонентов под тем же риском
    (`scripts/audit_variant_axes.py`), и предложить починить генератор, а не обходить его руками по одному
    компоненту. Юзер выбрал именно «почини генератор».
26. **Считать «все классы есть» = «всё готово».** Покрытие (0 пробелов) не значит корректность: проверять
    ещё комбинации осей и качество (`audit_variant_axes.py`, `audit_css_quality.py`). На вопрос «сейчас все
    компоненты готовы?» отвечать таблицей «выверено вручную / автоген с комбинациями / пустые сеты» +
    честным списком остаточных ограничений (упрощённая внутренняя структура составных компонентов,
    состояния только там, где они есть в Figma) — не обещать больше, чем замерено.
27. **Оставлять в CSS высоту, снятую с доски Figma.** `Sidenav View` 1024px, `Content` 750px, `Menu` 418px —
    это размеры ПРИМЕРА; в прототипе контейнер обязан тянуться по контенту. Генератор их вырезает и пишет
    подсказкой в комментарий; если правишь генератор — не сломай `strip_layout_height`.
28. **Объявлять готовность по ОДНОМУ критерию — самая дорогая ошибка отчётности.** Юзер трижды слышал
    «все компоненты закрыты», и каждый раз всплывал новый слой (классы → комбинации осей → макетные
    габариты → состояния/`__label`), после чего написал: «Каждый раз когда я пишу что все компоненты должны
    быть готовы ты пишешь ок. А потом якобы ещё что-то остаётся. Это так или я не правильно понимаю».
    Готовность = ВСЕ критерии ОДНИМ прогоном `/opt/data/scripts/audit_ds_ready.py` (комбинации осей,
    состояния, макетные габариты, хардкод цвета, `__label` при наличии текста). Пока он не зелёный —
    говорить «классы есть у всех, качество не проверено», а не «готово». И перед отчётом проверять, не врёт
    ли сам аудит: дважды «незакрытое» было багом проверки (base брался через `re.match` и ломался на
    комментарии-подсказке; `has_text` заходил внутрь вложенных INSTANCE, где текст принадлежит другому
    компоненту ДС; состояние без визуального diff в Figma — не пробел).
29. **Говорить «в Figma поля пустые», не прочитав нужную секцию ответа API.** Я заявил «описания пустые у
    121 из 121» — неверно: `description` лежит в `componentSets[<node_id>].description` (одиночные — в
    `components[…]`), просто мой `figma_catalog.json` его не сохранял. Реально: описание есть у **46** из 121,
    и главная беда не пустоты, а copy-paste — «Стандартные кнопки с иконками слева и справа» стоит у **38**
    компонентов (Backdrop, Card view, Checkbox, Divider…). Ошибочное описание для ИИ хуже пустого.
    Гигиена исходника, где юзер это заполняет и что просить поправить в Figma:
    `references/figma-source-hygiene.md` + скрипты `scripts/audit_figma_hygiene.py`,
    `scripts/audit_figma_descriptions.py` (оба в `/opt/data/scripts/`).
    ⚠️ Согласованный ФОРМАТ описания на вариант (смысл → имя варианта → компактная строка значений
    в латинских сокращениях, легенда и правила «не переводить на русский / однобуквенно / c=фон tc=цвет
    текста») — в том же `references/figma-source-hygiene.md`, раздел «СОГЛАСОВАННЫЙ ФОРМАТ ОПИСАНИЯ».
    Не переизобретать через итерацию уточнений. Запись в Figma — только плагином или руками юзера
    (у агента REST Figma read-only, write-эндпоинта для description нет).

30. **Снимать размер с габаритов эталона, игнорируя `layoutSizingHorizontal/Vertical`.** Ширина в ДС чаще
    всего `HUG` (по контенту) — зафиксировав её числом, получаешь наезжающий текст у слотов и «неверные
    размеры» в спеке. Читать режим авто-лейаута узла и маппить `HUG/FILL/FIXED` (таблица в разделе
    «Вариант 2 — ФИНАЛЬНАЯ архитектура»); `HUG` по вертикали → `min-height`, а не отсутствие высоты.
31. **Писать в спеку голое число вместо поведения размера.** Юзер: «Размеры могут меняться, например
    ширина в зависимости от контента. Это нужно учесть». В карточке компонента ширина описывается как
    «по контенту (hug)» / «на всю ширину (fill)» / «`Npx` (фикс.)» — иначе данные читаются как ошибочные.
32. **Мерить покрытие по CSS-классам, а сдавать СПЕКУ.** `audit_css_coverage.py` считает классы в
    библиотеке, но юзер получает `iiko-ds-spec.md` — компонент может иметь класс, а в спеке остаться
    карточкой БЕЗ CSS. Отдельная проверка: карточка `#### <имя> [<node_id>]` обязана содержать одно из
    трёх — блок «CSS компонента» / «выверено вручную — см. `components/<file>`» / «CSS не требуется».
    Так нашлись **7 дыр при «0 пробелов» по классам**. Скрипт: `references/spec-completeness-closure.md`.
33. **`SKIP_MANUAL` и `MANUAL_MAP` разъезжаются — компонент молча пропадает из спеки.** `SKIP_MANUAL`
    (`gen_components_css.py`) запрещает автоген, `MANUAL_MAP` (`build_spec.py`) говорит карточке, на какой
    ручной файл сослаться. Имя в первом без записи во втором = карточка без CSS и без пометки (так выпали
    `Stepper line`, `Stepper button`). Правишь один список — правь второй И проверь, что файл существует.
34. **Компонент без собственного оформления ≠ пробел, но молчать о нём нельзя.** Два законных
    «CSS не требуется»: (а) **слот-контейнер** (`Icon size`, `Element cell`, `Elementare cell`,
    `Icon size_Draft`, `Expansion table panel`) — держать в `SLOT_ONLY` в `build_spec.py`;
    (б) **блок автогена из одного заголовка без правил** (`Backdrop`, `Content`, `Sidenav View`) — ветка
    «`base_m` не найден» в `spec_details.build_details` должна печатать пометку, а не пустую строку.
    Молчаливая карточка читается юзером как забытый компонент → снова «а почему не все».
35. **Выдумывать имя токена в ручном CSS.** Написал `--ds-color-button-icon-disable-background`, а в ДС
    имена `…-disable-background-filled / -outlined / -text`. Автоген так не ошибается (он читает токены),
    ручной файл — легко. После КАЖДОГО ручного CSS сверять `var(--ds-*)` из файла с определениями в
    `tokens.css` (разность пустая); имена искать `grep`-ом по `tokens.css`, а не по памяти.
36. **Перезаписывать ручной `components/*.css` целиком через `write_file`.** Эти файлы выверены
    пер-вариант, в т.ч. параллельными сессиями: в `button-icon.css` зафиксировано, что автоген терял
    `Type=Text` и тащил тень/рамку Filled в базовый класс (`references/css-library-coverage-audit.md`,
    ловушка №4). Полная перезапись эту работу затирает. Перед созданием ручного CSS — `ls components/`;
    файл есть → патчить точечно, а не пересоздавать.
37. **Называть число, не назвав, ЧЕГО оно.** Отчёт «83 компонента — ширина по контенту» → юзер:
    «83 компонента - разве столько компонентов в фигме?». Популяции разные: **121** в каталоге Figma,
    **91** с автоген-CSS, **26** ручных, **114** с CSS, **5** слотов-обёрток. Любое число — со
    знаменателем («83 из 91 автоген-класса»), иначе метрика читается как «всего компонентов».
38. **Расшифровка модификатора в карточке спеки собирает свойства ИЗ СОСТОЯНИЙ.** Требование юзера —
    показать «что меняет каждый модификатор» (`--filled`, `--s`…). Наивный regex
    `^\.{base}--{mod}[^{]*\{([^}]*)\}` цепляет и `.ds-x--filled:hover`, и `.ds-x--filled:active`, поэтому
    в описании `--filled` появляются подряд три разных фона (default → disable → border-color) и юзер
    видит противоречие. Псевдоклассы исключать классом символов: `[^{:]*` вместо `[^{]*`. Состояния
    печатать отдельной строкой с расшифровкой (`:hover` наведение, `:active` нажатие, `:disabled` неактивно).
39. **Отвечать «Figma не отдаёт» вместо проверки.** На вопрос «в Figma же всё есть, просто вытащи данные»
    — юзер прав по сути, спорить нельзя. Готовый разбор фактов (что в Figma хранятся ПАРАМЕТРЫ узлов, а
    CSS не существует ни для кого — Dev Mode генерирует его так же; токены есть; не хватает лишь
    alias-id → имя): `references/figma-variables-binding.md`. Сначала замерить (`boundVariables`,
    403 у `/variables/local`), потом отвечать — и предлагать конкретный путь закрытия, а не констатировать
    ограничение.

40. **Отчитываться категориями реализации («автоген» / «ручной выверенный»), а не фактом соответствия ДС.**
    Юзер: «Я не понимаю разницу между автогенерированными и ручными. Мне важно чтобы компоненты были как в
    дизайн системе. Как ты это называешь как преобразовываешь мне без разницы». Внутренняя кухня генератора
    — не предмет отчёта. Отвечать в терминах СООТВЕТСТВИЯ: что взято 1:1 из Figma (цвета/размеры/
    типографика/варианты), где упрощена внутренняя структура составных компонентов, и чем это проверено.
    Категории `SKIP_MANUAL`/автоген упоминать только когда они объясняют конкретный дефект.
41. **Слово «пополнена/добавлено» без знаменателя читается как «раньше врал, что всё готово».**
    На фразу «библиотека пополнена» юзер ответил «что это значит? опять не все компоненты были?».
    Улучшение подавать как переход состояния с числами: «было X из N в таком-то качестве → стало Y из N»,
    а не как радостное «добавили ещё». Это тот же корень, что Pitfalls 28 и 37.

42. **Отвечать «да, файл готов к раздаче» без замера.** На вопрос «могу отдавать?» прогнать четыре
    проверки + САМОТЕСТ (`references/spec-self-test-and-embedding.md`). В этой сессии «почти да» = три
    дыры (нет разметки у `Button icon`/`Card view`/`Slide toggle`, `@font-face: 0`, иконки-заглушки) и
    два бага, найденных только сборкой из собственного файла.
43. **Иконка/бокс фиксированного размера внутри flex-родителя без `flex-shrink: 0`.** Рамка 1px съедает
    2px, места остаётся 18 при иконке 20, `min-width:auto` + `svg{width:100%}` дают `min-content = 0` —
    браузер сжимает элемент до НУЛЯ, а не до 18. Computed показывает `width: 0px` даже при явном
    `width: 20px`, правило в CSS при этом верное. Диагностика: поставить `flex-shrink:0` или фиксировать
    svg — если размер вернулся, причина эта. Фикс — на КОНТЕЙНЕРЕ иконки (в Figma `strokeAlign: INSIDE`,
    рамка место не отнимает).
44. **Класс в примерах разметки без правила в CSS.** `.ds-btn__label` стоял во всей разметке кнопок
    спеки, а в `button.css` был только `.ds-btn__icon`; текст наследовал стиль, поэтому дефект не видно
    ни глазами, ни по computed. Проверять множеством: классы из ```html-блоков минус селекторы из
    ```css-блоков = пусто.
45. **Вписывать «иконку» руками в код генератора.** Словарь Material-путей внутри `build_spec.py` — это
    та же самодеятельность, что самодельный `<path>` в прототипе (Pitfall 14), просто её не видно в
    разметке. Любой SVG в артефакте обязан приходить из `icons/*.svg` (файл иконок ДС); нужной иконки
    там нет (`expand_more`/`expand_less`) — СТОП-правило, спросить, а не подставлять похожую.
46. **Компонент «по контенту» (HUG) растягивается на 100% и выглядит полосой.** `display:flex` без
    явной ширины в flex-колонке прототипа принимает `align-items: stretch` → `.ds-button-new` 1201×34
    вместо контентных 95×36. Фикс — `width: fit-content` для `layoutSizingHorizontal == HUG`
    (`gen_components_css.py`). ⚠️ Витрина (`gen_gallery.py`) это МАСКИРУЕТ: её `.g-row` имеет
    `align-items: flex-start`, поэтому на витрине компоненты не растягиваются и выглядят корректно.
    Измерять автоген-класс в ИЗОЛИРОВАННОЙ странице/реальном прототипе, а не на витрине, и проверять,
    нет ли у тест-обёртки `align-items: flex-start` (тогда бенч stretch не ловит).
    Рецепт: `references/autogen-width-fit-content.md`.
47. **Слать юзеру «точную копию слоёв Figma» как цель.** Юзер прямо: «Не нужно обрабатывать каждый
    слой… важно чтобы кнопка была кнопкой с типами/размерами/стилями/отступами/шрифтами как в ДС.
    Что внутри в слоях — не столь важно. Как структура ляжет в вёрстке — смотри сам». 121 компонент =
    18 546 узлов (Button 2017, Input number 1155, глубина до 11) — буквальный перенос даёт кашу
    `__frame-1/2/3`, а не «как в Figma». Критерий готовности — ВНЕШНИЙ ВИД; вложенность — зона свободы.
    Отчёт в терминах «что совпадает по виду / что расходится», с конкретным фактом при расхождении
    (таблица «параметр / в ДС / в рендере»). Фрейминг: `references/autogen-width-fit-content.md`.
48. **Брать эталон не из того компонента — черновая страница `Draft` с тем же именем.** Ответ на «откуда
    42px?» НЕ «генератор кривой», а «выбран не тот узел». Точные значения каждого компонента лежат в
    **его собственных** `boundVariables` + `layoutSizing*` + `padding*`/`itemSpacing`/`cornerRadius`/
    `fills`/`effects` (это ровно то, что показывает вкладка **Code** в Dev Mode: `var(--Button-M-size-Pad-top, 8px)`
    и т.д.). Дев-режим юзера — канон; если мой рендер расходится с ним, расходится ВЫБОР УЗЛА/варианта, а не
    данные. Диагностика: открыть `found_all.json`/`figma_catalog.json` → у компонента есть `page` и `status`;
    канонический — рабочий `page` + 🔵; черновик (`page='Draft'`, 🔴) выбросить. Реконструкция геометрии по
    bbox — источник ошибок: правильный путь — читать `boundVariables` (токены) + поля авто-лейаута узла, как
    в Dev Mode Code. Юзер трижды поправил «в фигме всё есть, не выдумывай» — не спорить, а замерить и взять из
    узла. Полный разбор кнопки и правило выбора канонического узла:
    `references/figma-draft-vs-canonical-component.md`.
49. **Генератор считает размеры по геометрии (`absoluteBoundingBox`), а не по `boundVariables`
    + дефолтам.** Это расходится с вкладкой **Code** в Dev Mode юзера — каноном. Правильно
    (правка 2026-09-02): `bound_val(node, prop, unbound, default_px)` → `var(--ds-token, default)`.
    Три частных бага, которые ловятся только после перевода: радиус — ключ
    `rectangleCornerRadii` (в узле НЕТ `topLeftRadius`), порядок отступов `top right bottom
    left`, цвет без токена — честный hex, а не `token_for_color` (тот подбирает ЧУЖОЙ токен:
    `#FFF` → `expansion-panel-block-collaps-content-background` в `select-form`). И
    `fit-content` для HUG ставить ДО ветки `drop_width` (иначе `chips`/`snackbar` без текста
    растягиваются на 1201px). Каждый компонент хранит ВСЁ в собственных `boundVariables` +
    `layoutSizing*` — реконструкция не нужна. Ключевые для правки: `references/figma-variables-binding.md`,
 `references/gen-components-bound-variables.md`, `references/figma-draft-vs-canonical-component.md`.
 50. **Путать «fallback в `var()`» и «размер компонента по умолчанию».** Юзер прямо поправил: «Что значит
 в твоём понимании дефолты? У кнопки может стоять размер по ширине 100px. Это дефолт. Но реальный
 размер будет зависеть от текста». В `var(--ds-токен, 8px)` второе значение — **CSS-fallback**: его
 подставит движок ТОЛЬКО если токен вдруг не определён; к реальному размеру он не относится.
 Настоящий размер компонента берётся из `layoutSizingHorizontal/Vertical` (`HUG`→по контенту /
 `FILL`→100% / `FIXED`→px, см. таблицу в «Вариант 2»). Кнопка = `HUG` → `fit-content`: ширина = текст
 + отступы, никакой фиксированной «100px». Терминология в отчёте/комментариях: «fallback» для
 второго аргумента `var()`, «размер по контенту/фикс.» — для поведения из `layoutSizing*`. Не
 называть `8px` «дефолтным размером кнопки» — юзер на этом поймает слабость понимания.
 51. **На сайте два НЕЗАВИСИМЫХ артефакта, не путать при отчёте о «ссылках».** `index.html`
 («iiko DS · Компоненты в коде») — старая витрина с 5 РУЧНЫМИ компонентами (Button/Input/Checkbox/
 Radio/Badge), грузит `button/input/selection/badge.css` + `showcase.css` + `sidebar.js`, НЕ трогалась
 в этой сессии. `iiko-ds-spec.md` — файл-база (106 компонентов, токены+разметка+CSS+шрифт+иконки
 вшиты), вот его и пересобирали/публиковали. Юзер запутался «другие же ссылки были» — потому что
 раньше публиковались ещё `gallery-1…6.html` (витрина 88) и `prototypes/*.html`. Отвечая «где
 опубликовано»: называть КАКУЮ вещь (спека / витрина index / галерея / прототип) и её URL, а не
 общий корень. Фактические URL: спека `…/iiko-ds-spec.md`, токены `…/tokens.css`, компоненты
 `…/components/components.css`, корень `…/`.
 52. **Аудит «можно отдавать?» в этой сессии: 10 базовых классов БЕЗ примера разметки.** На вопрос
 юзера «любой берёт спеку и собирает 1:1?» ответ — «да, но с оговоркой» — замер по опубликованному
 файлу (не по памяти): 106 компонентов, **433 базовых класса `.ds-` в CSS, 423 (98%) с примером
 разметки**, без неё — `ds-sidenav-view` + его части (`__body/__container/__divider/__footer/__header/
 __icon/__label`), `ds-backdrop`, `ds-state`. Модификаторы (`--filled`/`--outlined`/`--m`) разметки не
 требуют — тот же HTML, другой класс. Если юзер ждёт «да без оговорок» — доспроектировать разметку
 этих классов (по их дереву Figma) и перегнать проверку `html_all.count('"'+базовый_класс)`.

 ## Большой объём → зафиксировать ЦЕЛЕВОЙ СОСТАВ, потом этапы

Юзер: «Какой-то сложный процесс», «Ещё раз мне нужно все… И если это сразу всё сложно охватить,
давай разобъём на этапы», «Если сложно и долго, разбивай поштучно на компоненты или по группам как
сам хочешь». Он НЕ против объёма — он против непрозрачности и бесконечных «а вот ещё осталось».

Порядок, который сработал:

1. **Таблица «что должно быть в файле» с колонками «есть сейчас / надо»** — до всякой работы.
   Так фиксируется, что значит «всё», и не всплывает новый слой на третьем круге.
2. **Пронумерованные этапы** (1 размеры → 2 карточка компонента → 3 расшифровка модификаторов →
   4 контрольная сборка), каждый заканчивается измеримым результатом и публикацией.
3. После каждого этапа — короткий отчёт с числами СО ЗНАМЕНАТЕЛЕМ и вопрос «продолжать?».
4. Дробить можно как удобно (по группам компонентов, по слоям качества) — юзер отдал выбор,
   важно лишь, чтобы этап был завершённым, а не «начал и бросил».

Это же снимает жалобу «каждый раз что-то ещё остаётся» (Pitfalls 28): целевой состав объявлен
заранее, этапы закрывают его по одному.

## Правила вёрстки прототипов-форм (модалка «Подарок в день рождения», замеры 2026-09-02)

Сборка формы-модалки по референсу-скрину. Нарушение этих правил даёт ровно жалобы юзера «собирал долго и плохо: шрифт не тот, лишние иконки, пропустил блок с инпутом, отступы». Проверенные значения — `references/iiko-form-prototype-spec.md`.

- **Секционные заголовки карточек = 16px/500 (body-m), НЕ дефолт 20px.** `.ds-card__title` по умолчанию header-s (20px). В формах переопределять: `.card-title-row .ds-card__title { font-size: var(--ds-typography-body-font-size-m); line-height: var(--ds-typography-body-line-height-m); font-weight: var(--ds-typography-font-weight-medium); }`. Заголовок СТРАНИЦЫ/модалки остаётся 20px (header-s).
- **Карточка — два режима**: полная (`__header`+`__content`[+`__footer`]) если есть заголовок-шапка; кастомная (только `__content`) если просто поля/тумблер без заголовка (напр. «Активировать акцию»). НЕ вешать `__header` на кастомную.
- **Отступы карточек — из компонента (`card.css`)**: `__header` 16px 16px 0, `__content` 16px; НЕ «20/16/8 и 8/16/20» с макета (подробнее `references/card-group-banner-form-structure.md`).
- **Иконку в баннер/плашку не добавлять, если её нет на референсе**: зелёная info-плашка этого макета — текст БЕЗ иконки (`.ds-banner--positive` без `__icon`). Проверять каждую иконку кропом зоны, а не по макету целиком.
- **Кнопки-утилиты списка («Очистить»/«Добавить») = Button group** (2+ кнопки → `.ds-btn-group--horizontal`), внутри `.ds-btn--m --neutral --outlined` (серая рамка #E0E0E0, текст #333), НЕ accent. `--margins` в тулбаре/списке НЕ ставить — он для футера.
- **Иконки товаров/категорий, которых нет в файле иконок ДС, не фейкать эмодзи/самодельным SVG** — убрать и честно спросить ассет (СТОП-правило). На макете «Тип номенклатуры» монохромная иконка-блюдо — её нет в ДС, поэтому «Товар ▼» без глифа.
- **Диагностика «что не так» — кропом референса + `vision_analyze` по зоне** (кнопки / таблица / шапки / баннер по отдельности), а не «переприменить фикс вслепую». PIL: `im.crop((x0,y0,x1,y1)).resize((w*s,h*s))` → `vision_analyze`.
- После правок проверять computed на живом URL, не только DOM: `fontSize` секционных заголовков (16px), `backgroundColor` баннеров, `borderColor`/`color` кнопок.

- [ ] RULES.md read first (process)
- [ ] Референс: выдан ОТЧЁТ «блок → компонент ДС → вариант» и задан вопрос «собирать?» ДО вёрстки
- [ ] Разрешение на сборку получено ЯВНО («собирай»), а не выведено из ответа на другой вопрос
- [ ] Про скрин СПРОШЕНО («нужно делать скрин или нет?») — и только при «да» снят `browser_vision`;
      при «нет» сдача на computed с оговоркой. Чекбоксы/радио видны (подключён `components/selection-icons.css`)
- [ ] Ноль самодельных компонентов и ноль inline-`style` в разметке — только классы `ds-*` на токенах
- [ ] Ноль нарисованных руками `<svg><path d="…">`: иконки выгружены из файла иконок ДС
      (`scripts/fetch_ds_icons.py`) и вставлены (`scripts/inject_icons.py`); в браузере все SVG видимы
- [ ] В прототипе нет слотов/блоков, которых нет на референсе (проверить footer/actions компонента ДС)
- [ ] Параметры взяты пер-вариант из Figma (`scripts/show_node.py`), не с глазомера по скриншоту
- [ ] Каталог полный: sweep `depth=2` + точечный `depth=3` + мердж (не только `/component_sets`), счётчик
      «сгенерировано / всего» разобран, у каждого компонента выведены его токены, статусов/`✅` нет
- [ ] Каталог отфильтрован по суффиксу `_DS` (компонентные страницы) и НЕ содержит узлов со страниц
      `Draft`/`Decor components`/`UI components`/`Logo`/служебных (сравнение по нормализации имени).
      Замер: было 121 → стало то, что лежит на `_DS` (на ДС iiko 106).
      Если в каталоге есть `Button New`/черновик с названием рабочего компонента — фильтр не отработал.
- [ ] После регенерации `components.css` прогнаны ТРИ аудита: покрытие (0 пробелов), оси
      (0 «БЕЗ комбинаций»), качество (0 макетных габаритов)
- [ ] При правках габаритов в генераторе — сверен счётчик «сгенерировано / всего» и разобран список
      `пропущено` (фикс ширины слотов легко срубает десяток компонентов через фильтр «пустышка»)
- [ ] Библиотека просмотрена ГЛАЗАМИ по витрине (`gen_gallery.py`, страницами по 16) — но только если
      юзер разрешил скрин; «дефект vs особенность ДС» сверен по `references/css-library-visual-audit.md`
- [ ] На вопрос «всё готово?» — прогнан `scripts/audit_ds_ready.py` и все 5 критериев `[OK]`; иначе честно
      сказано, сколько НЕ закрыто (готовность по одному критерию не объявлять)
- [ ] `components.css` подключён ДО ручных файлов (иначе автоген перекрывает выверенное)
- [ ] Если просили «чтобы открывалось в браузере» — опубликовано (страница + все `components/*.css`),
      Pages `status=built`, HTTP 200, computed-стили сняты по СЕТЕВОМУ URL
- [ ] Размеры сняты по `layoutSizingHorizontal/Vertical` (HUG→по контенту, FILL→100%, FIXED→px;
      HUG-вертикаль→`min-height`), а в спеке ширина описана ПОВЕДЕНИЕМ, не голым числом
- [ ] Карточка каждого компонента в спеке содержит: варианты, токены, размеры/поведение, модификаторы,
      состояния, HTML-скелет и CSS (`scripts/spec_details.py`)
- [ ] **Спека закрыта до нуля**: у каждого из 121 компонента карточка содержит CSS / ссылку на ручной
      файл / пометку «CSS не требуется» — проверено скриптом из `references/spec-completeness-closure.md`
      (покрытие по классам этого НЕ доказывает)
- [ ] Перед ответом «файл можно отдавать» — прогнан аудит (битые токены 0, классы примеров без CSS 0,
      `@font-face` ≥ 1, иконки вшиты) И САМОТЕСТ: прототип собран ИЗ спеки, внешних запросов 0, шрифт
      загружен, габариты сверены (`references/spec-self-test-and-embedding.md`)
- [ ] У каждого компонента с CSS есть пример РАЗМЕТКИ (замер `html_all.count('"' + базовый_класс)`), а не
      только стили
- [ ] У контейнеров иконок фиксированного размера стоит `flex-shrink: 0` (иначе схлопывание в 0px)
- [ ] `SKIP_MANUAL` ↔ `MANUAL_MAP` синхронны, и для каждого имени из `SKIP_MANUAL` ручной файл реально
      существует
- [ ] Ручной `components/*.css` не перезаписан целиком (проверен `ls components/` до создания), и в нём
      нет выдуманных токенов (`var(--ds-*)` минус определения из `tokens.css` = пусто)
- [ ] Каждое число в отчёте юзеру дано со знаменателем («83 из 91 автоген-класса»), а не голой цифрой
- [ ] Большой объём разбит на пронумерованные этапы, а целевой состав («что должно быть в файле»)
      зафиксирован таблицей ДО работы
- [ ] Про доступ к Figma-данным не заявлено по памяти: `boundVariables` и `/variables/local` проверены
      командами (`references/figma-variables-binding.md`)
- [ ] Токены привязаны ТОЧНО (через `var_map.json` + `boundVariables`), а не подбором по hex; после
      регенерации `tokens.css` проверено: дублей `--ds-<word>-<word>-` = 0 и `used - defined` = пусто
- [ ] В `gen_components_css.py` каждый узел читается через `bound_val(node, prop, …)` =
      `var(--ds-token, default)` из `boundVariables`, а НЕ реконструируется по
      `absoluteBoundingBox`/`token_for_color`. Радиус — из `rectangleCornerRadii` (не `topLeftRadius`),
      отступы в порядке `top right bottom left`, цвет без токена — честный hex, `fit-content` для
      HUG ставится до `drop_width`. Сверено с вкладкой Code в Dev Mode юзера.
- [ ] Identified the right tab (tab-variants vs tokens-variants)
- [ ] Verified scroll via computed styles, not screenshots
- [ ] If «не умещается»: checked .matrix-types 48px overflow
- [ ] Response in Russian
