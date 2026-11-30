# Полный каталог компонентов iiko ДС: почему `/component_sets` НЕДОСТАТОЧНО

Сессия 2026-08-28. Требование юзера: **«ВСЕ компоненты должны быть в файле»** (в `iiko-ds-spec.md`).
Реплика, вскрывшая баг: на вопрос про `Card view` я сказал «не попал в список сетов из API» — юзер:
«что значит не попал? ВСЕ компоненты должны быть в файле».

## Корень проблемы

`GET /v1/files/{key}/component_sets?page_size=500` возвращает **только ОПУБЛИКОВАННЫЕ в библиотеку**
компонент-сеты (111 шт). Всё, что не опубликовано или лежит одиночным `COMPONENT`, в ответ НЕ попадает.

Что терялось при таком каталоге:

| Пропущено | Node | Страница | Статус |
|---|---|---|---|
| **Card view** | `53744:3181` | 🟡Card | 🟣 Частично |
| **Textarea** | `57916:9023` | Textarea | 🔵 Готово |
| **Datepicker** | `58509:5439` | 🟡Datepicker | 🟣 Частично |
| Chrome Header desktop | `56564:1013` | Decor components | 🔴 Не готово |
| Expansion panel (как COMPONENT) | `52937:1329` | Expansion panel | 🔵 Готово |
| Input number_but icon | `56967:10506` | Input number | 🔵 Готово |
| Picture | `58937:3985` | Dialog | 🔵 Готово |
| Status Bar / Title variant / Content | `56564:1236` / `17034:68611` / `57375:12699` | Decor components | 🔴 Не готово |

## Правильный способ — рекурсивный скан ВСЕХ страниц

```bash
# 1) список страниц (в файле их 59)
GET /v1/files/{key}?depth=1        # document.children = страницы

# 2) по каждой странице — дерево и рекурсивный сбор
GET /v1/files/{key}/nodes?ids=<pageId>&depth=4
```

Собирать рекурсивно: встретил `COMPONENT_SET` → записать и **внутрь не идти** (там его варианты);
встретил `COMPONENT` → записать; иначе — обходить `children`.

- **`depth=2` НЕДОСТАТОЧНО**: теряются компоненты, вложенные во фреймы страницы —
  `Form field cell`, `Expansion table panel`, `Elementare cell`, `Table Chips Input`. (Замер: depth=2 →
  117 узлов, 5 вложенных потеряно.)
- ⚠️ **`depth=4` по ВСЕМ страницам — НЕ рабочий вариант: он подвисает.** Проверено: `scan_deep.py`
  дошёл до 19/46 за ~20 минут и встал на тяжёлых страницах (Table/Chips/Badge отдают мегабайтные
  ответы). Процесс пришлось убить (`process action=kill`). Не ждать его и не выдавать как метод.

## РАБОЧИЙ рецепт (3 шага, ~10 мин суммарно) → 121 компонент

1. **Поверхностный сweep** `depth=2` по всем страницам — `/opt/data/scripts/scan_all_components.py`
   → 117 узлов, быстро и надёжно.
2. **Точечный добор** `depth=3` ТОЛЬКО по страницам, где живут вложенные компоненты —
   `/opt/data/scripts/scan_extra.py`. Замер добора: `🟡Table +13`, `Expansion panel +3`,
   `Form field+Input +1`, `🟡Chips input +2`, `Autocomplete +1`; `Paginator / Progress bar / Bottom
   Sheet → +0` (их реально нет). Точечный depth=3 не подвисает, в отличие от общего depth=4.
3. **Мердж всех источников + выгрузка отсутствующих деревьев** —
   `/opt/data/scripts/merge_catalog.py`: объединяет старый published-каталог + `found_all.json` +
   `found_extra.json` (+ `found_deep.json`, если частичный скан успел что-то записать), дедуп по
   `node_id`, докачивает деревья батчами по 6 (`nodes?ids=…&depth=6`), пересчитывает `props`/варианты
   из деревьев. Итог: **121 компонент, у всех 121 есть дерево** → `/opt/data/figma_catalog.json`.

Мердж и есть страховка «в обе стороны»: published-список + сканы страниц.

## Статус готовности берётся из страниц-заголовков

Страницы файла идут группами; страница-заголовок задаёт статус для всех последующих:

- `🔵Готово 🧾` → Backdrop, Button, Button icon, Button toggle, Status, List, Hint (Tooltip),
  Form field+Input, Input number, Autocomplete, Icon size, Logo, Checkbox, Radio button, **Textarea**,
  Slide toggle, Badge, Chips, Divider, Scroll, Banners, Dialog, Menu, Tabs, Stepper, Select,
  Expansion panel
- `🟣Частично готово` → 🟡Table, **🟡Card** (Card view), 🟡Snackbar, 🟡Timepicker, **🟡Datepicker**,
  🟡Chips input, 🟡Sidenav, Search
- `🔴Не готовы или под вопросом` → 🟡Tree, Bottom Sheet, Paginator, Progress bar/Spinner, UI components
- Вне групп: Decor components, Draft, UI-KIT Mobile, «Компоненты на будущее», ❓MCP

⚠️ **Статусы в спеку НЕ выводить — юзер это отклонил:** «с пометками статуса (🔵 Готово / 🟣 Частично /
🔴 Не готово) — это не нужно. Просто весь набор компонентов и токенов к ним что есть в фигме». Группы
страниц оставляем только как внутреннюю навигацию по файлу (какую страницу добирать), в артефакт они не
попадают. В каталоге спеки у компонента: имя + node_id + варианты + **его токены**, и всё.

Страницы токенов (Color, Typography, Spacing, Radius, Stroke, Shadows, Grids, Images) из скана исключать.

## Чего в файле реально НЕТ (не выдумывать классы)

`Paginator`, `Progress bar`, `Spinner`, `Bottom Sheet` — страницы существуют (раздел 🔴), но компонентов
на них нет. В каталоге помечать как «страница есть, компонент не сделан», CSS не генерировать.
