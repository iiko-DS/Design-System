# Выгрузка вариантов компонентов и рендер-эталонов (2026-08)

Рецепт из сессии «прослойка ДС в коде» (iiko DS, файл CJBjyS1OnRXqiOqaXYVCVd).

## 1. Понять структуру файла

`GET /v1/files/{key}?depth=1` → 58 страниц CANVAS. Статусы в ДС iiko = маркерные страницы:
«🔵Готово 🧾» → дальше по одной странице на компонент (`     Backdrop `, `     Button `, `     Checkbox`, `     Badge`, …);
«🟣Частично готово» → «🟡🔴Table», «🟡Dialog»…; «🔴Не готовы или под вопросом».
Готовых компонентов (страницы после синего маркера): 20.

## 2. Варианты vs компоненты

- `/v1/files/{key}/components` → 1079 ВАРИАНТОВ (имена `Size=M, Style=Accent, Type=Filled, State=Default`).
- `/v1/files/{key}/component_sets` → 110 компонентов.
- Парсинг имени варианта: `re.search(r'Size=(\w+), Style=(\w+), Type=(\w+), State=(\w+)', name)`.

## 3. Пакетная загрузка полных нод (depth-проблема)

- nodes API c `depth=3` возвращает COMPONENT с `children=0` (пустыми!), `truncated=None` — не сигналит.
- Нода по одному id с `depth=10` раскрывается полностью.
- Паттерн `/opt/data/scripts/collect_full.py`:
  1. пройтись по странице (depth=3 ответ) и собрать все id `COMPONENT` + `COMPONENT_SET`;
  2. батчами по ~60 id: `GET /v1/files/{key}/nodes?ids=<a,b,c>&depth=6`;
  3. сохранить всё в один JSON (`/opt/data/ds_components_full.json`, 259 нод).

## 4. Извлечение спека варианта

Скрипты-помощники в `/opt/data/scripts/`:
- `figma_dump.py <node_id>` — дерево страницы (типы, размеры, fills, радиусы, тексты, варианты).
- `figma_detail.py <page_id> <фрагмент-имени> [depth]` — полный дамп одного COMPONENT: id, размеры, rad, pad, gap, layoutMode, fill/stroke, тексты с fontSize/fontWeight/letterSpacing/цветом.
- `analyze.py <regex>` / `btn_summary.py` / `input_summary.py` / `sel_summary.py` — сводки: геометрия по размерам (S/M/XS), таблица цветов «стиль/тип × состояние», тексты, иконки (INSTANCE + цвет VECTOR внутри).

Ключевые поля: `absoluteBoundingBox`, `cornerRadius`, `paddingLeft/Right/Top/Bottom`, `itemSpacing`, `layoutMode` (HORIZONTAL/VERTICAL), `fills[].color`, `strokes[].color` + `strokeWeight`, тексты `style.fontSize/fontWeight/fontFamily/letterSpacing`.

## 5. Рендер-эталоны для сверки

`GET /v1/images/{key}?ids=<id1,id2,…>&format=png&scale=2` — работает для COMPONENT-нод.
- Лимит id на запрос: ~60 (при 60+ отдаёт частично).
- PNG прозрачный: пиксель по центру иконки может быть вырезом (галочка) → чёрный в RGB.
  Сверка: у чекбокса 40×40 — край обводки на x=8 (даёт #616161), заливка на x=11/y=12 (#448AFF);
  у badge_counter 38×36 — край пилюли x=4 (#448AFF), центр — белая цифра.
- Пример: `/opt/data/scripts/figma_refs.py` → сохраняет эталоны в `/opt/data/figma_refs/<имя>.png` (18 шт.).
