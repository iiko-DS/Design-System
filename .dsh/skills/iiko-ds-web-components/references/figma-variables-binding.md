# Привязка токенов: Variables API, `boundVariables` и как разрыв БЫЛ ЗАКРЫТ

> ✅ **СТАТУС ОБНОВЛЁН 2026-09-01 (позже замеров ниже): разрыв `VariableID → имя` ЗАКРЫТ.**
> Способ 1 из раздела «Два способа закрыть разрыв» реализован и провалидирован: плагин
> `figma-api` → `templates/figma-variables-export-plugin.js` выгружает переменные ВМЕСТЕ с `id`
> (**1743** переменные, сопоставление **1743/1743**), стили берутся из `boundVariables` ТОЧНО.
> Полный рецепт, конвейер из 4 скриптов и две ловушки — `figma-api`,
> `references/variables-export-plugin.md`. Матчинг по hex остался только ФОЛБЭКОМ.
> Разделы ниже сохранены как история замеров и как готовые команды проверки.

Замер 2026-09-01, файл ДС `CJBjyS1OnRXqiOqaXYVCVd`. Отвечает на вопрос юзера
«В смысле у тебя нет доступа к Variables?» / «Ты не видишь список всех токенов?» —
**НЕ отвечать по памяти, проверять командами ниже.**

## Что есть и чего нет (проверенные факты)

| Данные | Статус | Источник |
|---|---|---|
| Список всех переменных (имя → значение) | ✅ **1743** (было 1074) | плагин выгрузки Variables → `tokens.css` |
| Привязка переменных к слоям | ✅ **есть**, 3809 узлов | обычный files API, поле `boundVariables` |
| Связь `VariableID:… → имя переменной` | ✅ **ЗАКРЫТО** плагином | было ❌ до 2026-09-01 |
| Variables REST API | ❌ 403 | нужен scope + Enterprise-план |

## Проверка 1 — Variables API реально отвечает 403

```bash
curl -s -o /tmp/vars.json -w "HTTP %{http_code}\n" \
  "https://api.figma.com/v1/files/CJBjyS1OnRXqiOqaXYVCVd/variables/local" \
  -H "X-Figma-Token: $(cat /opt/data/.figma-token)"
# HTTP 403
# {"status":403,"error":true,"message":"Invalid scope(s): current_user:read, file_comments:read,
#  file_content:read, file_metadata:read, file_versions:read, library_assets:read, ...}
```

В списке выданных scope НЕТ `file_variables:read`. Плюс Figma отдаёт Variables REST API
**только на Enterprise-плане** — новый токен со scope не поможет, если план другой.

## Проверка 2 — `boundVariables` ЕСТЬ в обычном API (это важно)

```python
import json, glob
found, sample = 0, None
for f in glob.glob('/tmp/ds-kit/trees/*.json')[:40]:
    d = json.load(open(f))
    def walk(n, depth=0):
        global found, sample
        if depth > 4: return
        if n.get('boundVariables'):
            found += 1
            if sample is None: sample = (n.get('name'), n['boundVariables'])
        for c in n.get('children', []): walk(c, depth+1)
    walk(d.get('document', {}))
print(found, sample)
# 3809  ('Timepicker', {'rectangleCornerRadii': {'RECTANGLE_TOP_LEFT_CORNER_RADIUS':
#   {'type': 'VARIABLE_ALIAS', 'id': 'VariableID:16750:115'}, ...}})
```

Узлы ссылаются на переменные, но **идентификатором**, не именем:
`{"type": "VARIABLE_ALIAS", "id": "VariableID:16750:115"}`.

## Проверка 3 — почему id не резолвится в имя

`DS.json` (выгрузка плагином, `/opt/data/.hermes/desktop-attachments/DS.json`, 308 КБ) —
список из 10 коллекций: `Base Size, Color, Typography, Base Color, Space, Radius,
Base Stroke, Shadows, Base Typography, Component`. Структура значения:

```json
{"name": "Brand/Accent/Dark", "value": "#3969d5", "var": "Accent/600", "rootAlias": "Accent/600"}
```

Ключи: `name`, `value`, `var`, `rootAlias` — **поля с id НЕТ**. У режимов id есть
(`mode: {"name": "Default", "id": "14798:0"}`), у самих переменных — нет.
Поэтому `VariableID:16750:115` не с чем сопоставить.

## Следствие: рабочий обходной путь (текущий)

Цвет узла → hex → поиск токена с таким же значением в `tokens.css`
(приоритет: компонентный токен → семантика → палитра). Работает, даёт 0 хардкода
цветов в `components.css`, но это сопоставление ПО ЗНАЧЕНИЮ, а не по привязке.
Реализация — `gen_components_css.py`, `token_for_color()`.

## Два способа закрыть разрыв

1. **Перевыгрузить `DS.json` плагином, добавив `variableId`** рядом с `name`.
   Работает на ЛЮБОМ плане Figma. Предпочтительно.
   После этого: `boundVariables[...].id → variableId → имя` — прямая привязка,
   сопоставление по hex больше не нужно.
2. **Variables REST API**: новый personal access token со scope
   `Variables → Read` (`file_variables:read`), Settings → Security →
   Personal access tokens. ⚠️ Требует **Enterprise** — иначе тот же 403.

## Как отвечать юзеру на «в Figma же всё есть, просто вытащи»

Он прав по сути — и надо это признать, а не защищаться. Факты для ответа:

- **Готового CSS в Figma не существует.** Хранятся параметры узлов
  (`absoluteBoundingBox`, `fills`, `strokes`, `paddingLeft`, `itemSpacing`,
  `layoutSizingHorizontal`). Dev Mode генерирует CSS из них ровно так же, как наш
  скрипт, только для одного выделенного слоя.
- **Токены есть** — 1074, все выгружены.
- **Не хватает одной связки** — alias-id → имя переменной (таблица выше).
- **Вторая сложность — структура:** компонент это дерево вложенных инстансов
  (Chips → Icon group → Icon size → info), плоского HTML там нет; какой узел станет
  контейнером, какой `__label`, какой `__icon` — интерпретация, она и автоматизирована
  генератором.
