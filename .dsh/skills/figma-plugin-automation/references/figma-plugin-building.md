# Приёмы реализации Figma-плагина (проверено на практике)

Справочник по кодингу Figma-плагина: точные ошибки API, код-паттерны, сценарий самопроверки.
Не дублирует SKILL.md — тут конкретика, которая реально ловилась в сессии.

## Разбор «Итого» / рекомендаций

- Текст-фрейм часто несёт несколько пуль в ОДНОМ text-узле через `\n`. ПРИМЕР (реальный):
  `'• Padding top/bottom: 12px → 16px\n• Text size основной: 14px → 16px\n• Text size Tip: 12px → 14px\n• Touch target Close: ...'`
  Без split классификатор вернёт `vertPad` для всех строк → font теряется, vertPad = последнее (напр. 14 вместо 16). ФИКС: `n.characters.split("\n")`.
- Якорь блока: строка с `итого`/`✅`; до `Источники|apple hig|material design|w3\.org` или `^[=~-]{3,}$`.
- Изменения — только `Npx → Mpx`: `/(\d+(?:\.\d+)?)\s*px\s*(?:→|->)\s*(\d+(?:\.\d+)?)\s*px/gi`.
- Строки «без изменений/сохраняется/достаточно» — пропускать.
- **full-width без цифр**: `auto → full-width (100%)` regex-изменений не ловит. Отдельный флаг `itogo.some(l=>/full\s*-?\s*width|полн\w*\s*ширин|100%\s*\)/i.test(l))`. При нём `node.resize(375,node.height); node.counterAxisSizingMode="FIXED"; node.layoutAlign="STRETCH";`
- **Радиус**: «12px → 0px при edge-to-edge, 12px при наличии отступов» — для ДС-компонента в контейнере брать **12**, не первый (0): `if(/с отступами|при наличии/i.test(raw)) return 12;`
- Каноничный фрейм при нескольких — тот, где есть «Расхождения в данных» + «Итого».

## Текст

- Только `textStyleId`:
  ```js
  const st=figma.getStyleById(id); if(st) await figma.loadFontAsync(st.fontName);
  t.textStyleId=id; t.setRangeTextStyleId(0, (t.characters||"").length, id);
  ```
- НИКОГДА не ставить `fontSize`/`fontName`/`lineHeight` как «запас» — срывает стиль, family → «Family».
- Чтение текущего размера при привязке к стилю (`fontSize` может быть null):
  `t.getStyledTextSegments(["fontSize"])?.[0]?.fontSize`, иначе резолвить из `textStyleId`/`styles.text`.
- Точные ID текстовых стилей (ДС iiko, файл CJBjyS1OnRXqiOqaXYVCVd): 16→Body M (35:1159), 14→Body S (35:1237), 12→Caption L (35:1387), 10→36:1640, 8→41:3349, 18→53206:99, 20→35:733, 24→29:122, 34→35:616. Универсально — `getLocalTextStyles()`, затем `getAvailableLibraryStylesAsync()`.

## Вложенные инстансы

- Библиотечные (иконки/кнопки ДС): `inst.mainComponent` = null → имя «Неизвестно». Фикс через `await inst.getMainComponentAsync()`, потом `mainComponent.parent.name` (имя component set).
- `componentPropertyDefinitions` у ВАРИАНТА кидает ошибку. Читать у COMPONENT_SET / не-варианта. Вариант искать по `variantProperties`.
- Искать `_mob`-сет: сначала текущая страница, затем все страницы.
- Если нет `_mob` (иконки) — оставлять десктопные, не спамить лог.

## Переменные

- `setIfDiff` — raw только при реальном отличии, чтобы не рвать привязку:
  ```js
  const setIfDiff=(prop,target)=>{ try{ if(target!=null && node[prop]!==target){ node[prop]=target; } }catch(e){} };
  ```
- `combineAsVariants` сбрасывает padding → переустановить после.

## Самопроверка через REST (пользователь требует «проверяй сам»)

```bash
TOKEN=$(cat /opt/data/.figma-token)
curl -s -H "X-Figma-Token: $TOKEN" \
  "https://api.figma.com/v1/files/<FILE_KEY>/nodes?ids=<КОМПОНЕНТ>&depth=6"
```
Сверить: padding (top/bottom/left/right), itemSpacing (gap), cornerRadius, width/height, у TEXT `style.fontSize` и `styles.text` (id текстового стиля), у INSTANCE — имя (`instanceOf`/имя с `_mob`). Таблица «Ожидание → Факт → ✅/❌». Дальше — править по факту, не пересборками вслепую.

## Управление версиями плагина

- Один стабильный id; ре-импорт того же манифеста обновляет код на месте. НЕ поднимать id каждым фиксом.
- Если код не обновился — закрыть/открыть плагин, перезапустить Figma.
- Не плодить отдельные диагностические мини-плагины — чинить основную сборку.
