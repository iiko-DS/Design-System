# Генерация CSS-библиотеки всех компонентов из Figma (components/components.css)

## Архитектура v2 (комбинации по осям) — ЧИТАТЬ ПЕРВЫМ

v1 брала ОДИН эталонный вариант в базовый класс и навешивала модификаторы плоским списком по всем
VARIANT-значениям. Это ломается у компонентов с 2+ содержательными осями: сочетание «`Style=Neutral` +
`Type=Text`» плоским списком невыразимо. На Button icon (`Size × Style × Type × State`, 153 варианта)
`Type=Text` пропал совсем, а в `.ds-button-icon` попал эталон Filled — фон `#448AFF`, рамка, тень.
Юзер увидел это в прототипе: «у нас нет таких иконок с такими тенями или бордерами».

Правила v2:

1. **База = ИНВАРИАНТ.** В `.ds-<slug>` идут только свойства с ОДИНАКОВЫМ значением у всех вариантов,
   плюс габариты базового размера (`BOX_KEYS`) из представителя `Size=M, State=Default`. Фон/рамка/тень/цвет
   в базу не попадают, если различаются. Если содержательных осей нет — визуал принадлежит базе.
2. **Три группы осей:** `Size` → модификаторы габаритов (`--s`/`--xs`) + размер слота иконки
   (`.ds-x--s .ds-x__icon`); `State` → псевдоклассы (`:hover`/`:active`/`:disabled`/`:focus-visible`);
   остальные (`Style`, `Type`, `Variant`, `Content`, `Mode`, `Level`, `For icon`…) — «оси вида».
3. **Комбинации осей вида — составной селектор** `.ds-x--text.ds-x--neutral`, только по РЕАЛЬНЫМ вариантам
   Figma. diff от базы по `VISUAL_KEYS + BOX_KEYS + flex-direction/align-items`: часть осей меняет не цвет,
   а ширину/направление (Tree: `Level=3` шире, `Mode` меняет `flex-direction`) — без BOX_KEYS комбинации
   у Tree не выводились вообще.
4. **Состояния — на комбинацию:** `.ds-x--text.ds-x--neutral:hover`, diff считается от Default ТОЙ ЖЕ
   комбинации (не от базы); `State=Disable` дублируется классом `.ds-x--disabled`.
5. **Округление:** Figma отдаёт `24.000001907348633` → `token_for_num` округляет (round 1 знак, до целого
   при отклонении < 0.05).
6. **Дубли имён** пишет сам генератор в комментарий блока: `ДУБЛЬ имени — второй сет «X», различать по
   node_id` (слаг с суффиксом `-2`). Раньше пометку правили руками в выходном файле — терялась при
   регенерации.

**Замеры v2:** 95 классов (121 − 25 `SKIP_MANUAL` − 1 пустой сет), 104 КБ, 625 селекторов (было 414),
у всех 10 многоосевых компонентов комбинации есть.

**Аудиты после каждой регенерации:** `scripts/audit_css_coverage.py` (в скилле) → «РЕАЛЬНО НЕ ДОСОБРАНО: 0»;
`/opt/data/scripts/audit_variant_axes.py` → «2+ оси БЕЗ комбинаций (ПРОБЛЕМА): 0».

**Порядок подключения:** `components.css` (автоген) СНАЧАЛА, ручные выверенные файлы ПОСЛЕ — специфичность
одинаковая, решает порядок (в спеке `full_css_md` тоже: COMPONENTS_CSS → RULES_CSS).

Рецепт 2026-08-28 (вариант 2, iiko DS). Скрипт: `/opt/data/scripts/gen_components_css.py`.
Результат: `/opt/data/iiko-ds-web/components/components.css` (~82 КБ, **101 класс**): 111 сетов
− 1 пустышка («Expansion table panel») − 8 с ручным CSS (см. §3.1 SKIP_MANUAL).

## 1. Данные — полные деревья всех сетов

- Каталог сетов: `/opt/data/figma_catalog.json` (имя, node_id, описание, props, variants_count) —
  из `GET /v1/files/{key}/component_sets` + один батч `nodes?ids=<все id>&depth=2`
  (значения VARIANT — из ИМЁН детей, см. `references/spec-catalog-figma.md`).
- Деревья: `GET /v1/files/{key}/nodes?ids=<все id, батчами по 8>&depth=10` → `/tmp/ds-kit/trees/<node_id>.json`.
  ~300 КБ/сет, ~35 МБ всего; 111 сетов ≈ 14 батчей по ~20 c → таймаут terminal ставить 300–400 c.
  Скрипт должен пропускать уже скачанные файлы (`os.listdir` — перезапуск докачивает).

## 2. Маппинг на токены БЕЗ file_variables:read

Токен Figma НЕ имеет scope `file_variables:read` → `GET /variables/local` → 403 «Invalid scope(s)».
Переменные (boundVariables → VariableID) недоступны — маппинг ПО ЗНАЧЕНИЮ из tokens.css:

- **Цвета**: RGB float 0–1 узла → hex (`round(c*255)`, 8-значный при alpha < 0.99). Приоритет поиска токена:
  1) компонентные этого компонента `--ds-color-<kw>-*` (kw из имени сета: chips, tab, menu, list, table,
     sidenav, stepper, step, expansion, hint, search, divider, input, checkbox, radio, badge, button,
     status, snackbar, banners, dialog, backdrop, scroll, card, slide);
  2) любые `--ds-color-*`; 3) `--ds-palette-*`.
  Без шага 1 всё сопоставляется с палитрой (`--ds-palette-neutral-*`) — нарушает правило «только
  компонентные токены».
- **Числа** (px) → `--ds-space-*` / `--ds-radius-*` / `--ds-size-*` по значению (4 → --ds-space-1x,
  12 → --ds-radius-3x или --ds-size-3x, берётся первое совпадение в NUM_TOKENS).
- Проверка: `var()` из components.css ⊂ tokens.css → 0 неопределённых.

## 3. Правила генерации (по узлу COMPONENT)

- **Эталонный вариант** = max очков по имени: State=Default +3, Size=M +2, Type=Filled +1,
  Style=Accent +1, Variant=Normal +1.
- **Высота** из `absoluteBoundingBox.height`; **ширину НЕ фиксировать**, если >150px ИЛИ у компонента
  есть TEXT-потомок (контентная ширина) — иначе кнопка/чипс намертво 132–223px.
- layoutMode → flex-direction; counterAxisAlignItems → align-items; itemSpacing → gap;
  paddingLeft/Right/Top/Bottom → padding (4 значения, '0' для отсутствующих); cornerRadius →
  border-radius; первый SOLID fill с opacity>0 → background; strokes+strokeWeight → border;
  effects DROP_SHADOW → box-shadow (цвет тени #212121 токена не имеет — остаётся hex, это допустимо).
- **TEXT-узлы fontSize API НЕ отдают** (None) — дефолтная типографика `__label` 14px/500/nowrap.
- **Иконки**: INSTANCE с absoluteBoundingBox 10–32px → `__icon` (flex-shrink:0, w/h из bbox).
- **Модификаторы**: для каждого VARIANT-свойства × значения — найти вариант с этим значением
  (предпочесть State=Default, Size=M), diff от базы по (height, padding, gap, background, border,
  border-radius, width) → `.ds-<slug>--<slugify(значение)>`. State=Hover/Press/Disable/Focus →
  `:hover/:active/:disabled/:focus-visible` (diff по background/border/box-shadow) + класс
  `--disabled { pointer-events: none }`.
- **Дубли имён сетов** (Button ×2, Divider ×2, Control Panel ×2, Elements ×2): глобальный `used_slugs`,
  второму — суффикс `-2`.

## 3.1 SKIP_MANUAL — не генерировать то, у чего есть ручной CSS (иначе молча ломается)

Слаги генератора СОВПАДАЮТ с ручными классами: `Input` → `.ds-input`, `Checkbox` → `.ds-checkbox`,
`Checkbox group` → `.ds-checkbox-group`, `Badge` → `.ds-badge`. `components.css` подключается ПОСЛЕ
`input/selection/badge.css`, поэтому автоген (height/flex/padding из Figma-узла) **перекрывает
выверенные ручные компоненты** — инпут теряет свою структуру (`__frame`/`__content`/label сверху).

Фикс: в генераторе множество имён сетов, которые не генерируются вообще:

```python
SKIP_MANUAL = {"Button", "Button group", "Input", "Checkbox", "Checkbox group",
               "Radio button", "Radio button group", "Badge"}
for cat in catalog:
    if cat["name"] in SKIP_MANUAL: continue
```

Эти 8 компонентов живут в ручных `components/button|input|selection|badge.css` (они точнее автогена и
уже описаны в спеке с готовой разметкой). Проверка после генерации — 0 пересечений:
`set(ручные селекторы).intersection(set(сгенерированные))` = ∅.

## 3.2 Составные компоненты: автоген даёт АРТЕФАКТЫ — переписывать руками

Для простых/средних компонентов (chips, tab-element, slide-toggle, badge-подобные) автоген точен.
Для составных/навигационных он берёт свойства НЕ того узла:

| Компонент | Артефакт автогена | Причина |
|---|---|---|
| Tabs | `border: 1px solid …tab-active-press-background` вокруг всего блока, `flex-direction: column`, height 32px | рамка/раскладка взяты с уровня COMPONENT_SET, а не таба |
| Tab element | `padding: 24px 24px 4px 4px` | padding фрейма-сета |
| Divider | `background: --ds-color-brand-neutral-default` (#FFFFFF — белый, невидимый) | фон сета белый, а сам divider — #E0E0E0 |
| Hint * | фиксированные height (124/52px) | у Hint в ДС фон `--ds-color-hint-background-color` = **#424242 (тёмный тултип)** — это НЕ светлая панель-пояснение из макетов |

Вывод: **светлая панель-пояснение из макетов — это не Hint и не самодельный контейнер, а компонент ДС
Banners** (Style=Accent: фон `--ds-color-banners-accent-background` #F0F5FF, radius 12, padding 12/16,
gap 8, иконка 20px; horizontal 52px / vertical 80px). Ранее здесь был совет собрать свой
`.ds-info-panel` на `--ds-color-surface-default-variant` — **отменено** (юзер 2026-08-28: «если есть
различия в компонентах на скриншоте и у нас — придерживаться нашей дизайн системы»); `.ds-info-panel`
удалён из navigation.css.

Выверенные вручную Tabs (2 уровня) / Divider / Banners / field-label лежат в
`components/navigation.css` (подключать после components.css):

- `.ds-tabs` + `.ds-tab` (+`--active`/`--disabled`, `:hover/:active`), `.ds-tabs--lvl2`;
  **параметры ДС, не из макета: высота 32px, padding 4/24 (Lvl 1) и 4/12 (Lvl 2)**, gap 8;
  актив = `--ds-color-tab-active-text-color` + `border-bottom: 2px --ds-color-tab-active-divider`;
  снизу у `.ds-tabs` — 1px `--ds-color-divider-solid-default-color`, у таба `margin-bottom:-1px`.
- `.ds-divider-line` (1px, `--ds-color-divider-solid-*`, модификаторы lite/selected/disable/dashed).
- `.ds-banner` (+`--accent/--positive/--warning/--negative/--neutral`, `--horizontal/--vertical`,
  `__icon`/`__row`/`__text`/`__buttons`) — пояснения и уведомления.
- `.ds-field-label` (14px/500, подпись НАД полем).

Правило на будущее: если компонент навигационный/составной — сверить автоген с макетом и, при
артефактах, писать правила руками на токенах в отдельный `components/*.css`, а не «чинить» генератор
под один случай.

## 4. Валидация (обязательно)

1. `set(re.findall(r'var\((--ds-[a-z0-9-]+)\)', css)) - set(токены tokens.css)` = ∅.
2. Коллизии базовых классов: split по `\n/* `, первый селектор блока — все уникальны (иначе второй
   блок молча перезаписывает первый). Плюс пересечение с ручными классами (§3.1) = ∅.
   **Питфол инструмента:** в python-heredoc НЕЛЬЗЯ писать `set_a & set_b` — terminal видит `&` как
   фоновый запуск и отклоняет команду («uses '&' backgrounding»). Использовать `.intersection()`
   (и `.difference()` вместо `-`, если строка неоднозначна).
3. Браузер (file://, browser_console): `getComputedStyle` тестового `.ds-chips` — display flex,
   height 32px, background rgb(248,249,252) (#F8F9FC — компонентный токен chips); console без ошибок.

## 5. Карта классов для спеки (build_spec.py, class_map_md())

`re.split(r"\n/\* ", components_css)` → шапка `Name [id]` → селекторы блока: первый = базовый класс,
`--…` = модификаторы, `:\w+` = псевдоклассы. Таблица «| Компонент | Класс | Модификаторы |» —
раздел «Карта классов CSS-библиотеки» в iiko-ds-spec.md. Подключение в спеке: tokens.css +
button/input/selection/badge.css + components.css.

## 6. Пересборка всего пакета

```
python3 /opt/data/scripts/gen_components_css.py   # components/components.css
python3 /opt/data/scripts/build_spec.py           # iiko-ds-spec.md (включает карту классов + весь CSS)
python3 /opt/data/scripts/build_kit.py            # iiko-ds-kit.html (встраивает components.css)
python3 /opt/data/scripts/publish_ds_web.py       # публикация на GitHub Pages (автоматически)
```

При добавлении нового ручного `components/*.css` (например navigation.css) дописать его в
`RULES_CSS` внутри `build_spec.py`, иначе стили не попадут в раздел «Полные CSS-стили» спеки.
