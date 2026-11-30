# Каталог компонентов = только страницы с суффиксом `_DS`

Замер 2026-09-02. Юзер ввёл ЯВНЫЙ маркер для фильтрации исходника Figma: на компонентных страницах
он добавляет суффикс `_DS` к имени страницы (`Button_DS`, `Select_DS`, `Chips_DS`…). С его слов:
«_DS везде где такой префикс стоит обрабатываешь, где не стоит не смотришь», «Button_DS только так».
Это КАНОНИЧЕСКИЙ механизм фильтра — он однозначнее эвристик по `page`/`status`.

## Правило

- Обрабатывать ТОЛЬКО страницы, чьё имя заканчивается на `_DS` (суффикс, НЕ префикс `_DS Button`).
- Всё без суффикса — ИГНОРИРОВАТЬ: `Draft`, `Decor components`, `UI components`, `Logo`, `Images`,
  `UI-KIT Mobile`, `Компоненты на будущее`, `Skills`, `MCP`, разделители (`-----`), заголовки-группы
  (`🔵Готово 🧾`, `🟣Частично готово`, `🔴Не готовы или под вопросом`).
- Страницы-токены тоже получили суффикс (`Color_DS`, `Typography_DS`, `Spacing_DS`, `Radius_DS`,
  `Stroke_DS`, `Shadows_DS`, `Grids_DS`) — обрабатываются, компонентов в них нет (это не пробел).
- «Несколько страниц без компонентов будут созданы позднее» — пустые `_DS`-страницы, созданные под
  будущие сеты, НЕ считать пробелом. Сканировать наличие компонентов, а не «есть ли страница».

## Коварство имён страниц Figma (обязательная нормализация)

Имена страниц приходят с **эмодзи, ведущими/хвостовыми пробелами и кириллицей**:
`'     Button icon_DS'`, `'     🟡Table_DS'`, `'     Backdrop_DS '` (пробел после `_DS`),
`'     🟡 Tree_DS'`. Наивное `name.endswith('_DS')` НЕ ловит `'     Backdrop_DS '` (хвостовой пробел),
а сравнение с именами в `found_all.json` (`🟡Table`) не сматчится с `🟡Table_DS` пока не убрать эмодзи.

Нормализация для сравнения — убрать всё, кроме букв/цифр/пробела, в нижний регистр:

```python
import unicodedata
def norm(s):
    s = unicodedata.normalize('NFKD', s)
    s = '.'.join(c for c in s if c.isalnum() or c == ' ')
    return ' '.join(s.lower().split())

# базовое имя страницы без суффикса
def base_wo_ds(name):
    n = name.strip()
    if n.endswith('_DS'):
        n = n[:-3]
    return norm(n)
```

Суффикс снимать ПОСЛЕ `.strip()` (иначе `'     Button_DS '` → норм() убирает пробел, но
`endswith('_DS')` до strip даст False).

## Как фильтровать каталог (121 → 106)

Источник страницы для каждой записи — `found_all.json` (поле `page`), `figma_catalog.json` (node_id).
Для исключённых «бесхозных» под-компонентов page нет → брать из логов скана или префикса node_id.

```python
ds_base = set()
for p in live_file['document']['children']:
    n = p.get('name','').strip()
    if n.endswith('_DS'):
        ds_base.add(base_wo_ds(n))      # набор БАЗОВЫХ имён _DS-страниц

keep, drop = [], []
for c in catalog:
    pg = found_all.get(c['node_id']) or extra_page.get(c['node_id'])
    if pg is not None and norm(pg) in ds_base:
        c['page'] = pg; keep.append(c)
    else:
        drop.append((c['name'], c['node_id'], pg))
```

## Замер ДС iiko (2026-09-02)

- `_DS`-страниц в живом файле: **45–47** (нормализованных базовых имён).
- Каталог после фильтра: **106** компонентов (было 121 в полном скане).
- Выброшено 15 узлов без `_DS`: со страницы **Draft** (`Button New` `16321:6498`, черновая `Button`
  `16953:14851`, `Control group number button`, `Control number button`, `Icon size_Draft`,
  `Input for number`, `Preview`, `Toggle buttons`) и **Decor components** (`Chrome Header desktop/mobile`,
  `Content`, `Header components`, `Navigation Bar`, `Status Bar`, `Title variant`).
- Под-компоненты внутри `_DS`-страниц оставлены: `Elementare cell` / `Form field cell` /
  `Table Chips Input` (страница `🟡Table`, id `52954:1252`), `Expansion table panel`
  (страница `Expansion panel`, id `52937:1328`) — у них `page` в `found_all` нет, брать из лога скана.
- `gen_components_css.py` после фильтра: **78 автоген-классов** (106 − 28 ручных/слотовых).

## Бэкапы каталога

При перестройке каталога держать бэкапы: `/opt/data/figma_catalog_backup_121.json` (полный скан),
`/opt/data/figma_catalog_prev.json` (предыдущее состояние). Переписать `figma_catalog.json` только
после показа юзеру списков KEEP / DROP.
```
