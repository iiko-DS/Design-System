# Аудит значений текста — рабочий рецепт (как реально прогнать)

Дополнение к `component-values-audit.md` (там — теория/семантический маппинг; здесь — как выполнить по фактам).
Цель сверки: **значения в спеке/компонентах/токенах == точные значения из Figma**. Только `_DS` (суффикс-фильтр).

## 1. Авторитетный список — НЕ `trees/*.json` целиком, а каталог из спеки

Сырые деревья `/tmp/ds-kit/trees/*.json` дают **116 уникальных имён** (с дублями), что НЕ равно каталогу.
Правило `_DS`: обрабатывать только те, что в каталоге. Каталог — секция `iiko-ds-spec.md`
`## Компоненты → ### Каталог компонентов Figma (все 106)`. Там ровно **106** строк вида:

```
#### Button `[17022:63091]` — 153 вариантов
```

Регэксп (снимает `####` и пробелы, имя может содержать кириллицу/скобки/`,`/`/`/`+`):

```python
import re
sp = open('/opt/data/iiko-ds-web/iiko-ds-spec.md', encoding='utf-8').read()
pat = re.compile(r'^[#\s]*(.+?)\s*`\[(\d+:\d+)\]`\s*—\s*(\d+)\s*вариант', re.M)
catalog = pat.findall(sp)          # [(name, node_id, count)] — 106 шт
```

## 2. Дубли в `trees/` — из ДВУХ СКАНОВ, выбрать полный

`/tmp/ds-kit/trees/` содержит результаты двух сканов (shallow `scan.log` vs deep `scan_deep.log`).
Shallow-версии не разворачивают текст во вложенных инстансах → `text=0`/«без текста». Пример дублей:

- `Button`: `16953:14851` (text=0, НЕДОСТАТОЧНО) vs `17022:63091` (text=153, полный) — брать `17022:63091`.
- `Chips Input`, `Control Panel`, `Divider`, `Elements` — тоже по 2 ID в каталоге.

Т.е. **ключ выбора версии — `node_id` из каталога спеки** (он же имя файла `<node_id>.json`), а не имя.
Если для одного имени несколько деревьев — брать то, что соответствует `node_id` каталога и/или с бОльшим `text`.

## 3. Имена токенов — из `/opt/data/ds-variables.json`, а НЕ `/tmp/ds-kit/variables.json`

`/tmp/ds-kit/variables.json` — это **403-ответ REST** (`Invalid scope(s): ... file_variables:read`) — НЕ данные.
Реальный маппинг `VariableID → имя` (в т.ч. код-синтаксис) — в `ds-variables.json`:
```python
vid = {}
for x in json.load(open('/opt/data/ds-variables.json'))['variables']:
    k = x.get('id'); nm = x.get('codeSyntax') or x.get('name')
    vid[k] = nm
    if k and k.startswith('VariableID:'): vid[k[11:]] = nm
# tok(boundVariables['fontSize'][0]['id']) -> 'Body/Font size/S' и т.п.
```

## 4. Определение «главного» текста — только по имени узла (value > title > description > helper)

НЕ `texts[0]` (первый = часто метка), НЕ «наибольший размер». Роль по имени:
```python
ROLE = {
  "Cell value":"value","Input text":"value","List item text":"value","Menu item text":"value",
  "Select item text":"value","Text":"value","Content":"value","Chip text":"value","Search text":"value",
  "Checkbox label":"value","Radio button label":"value","Slide toggle label":"value","Tab label":"value",
  "Button text":"value","Label":"value","Value":"value","Month":"value","Year":"value","Date":"value",
  "Title":"title","Description":"description","Header":"title","Input value":"value","List text":"value",
  "Support":"helper","Support text":"helper","Hint":"helper","Hint text":"helper","Subtitle":"helper",
  "Counter":"helper","Label up":"helper","Label down":"helper","Caption":"helper",
}
PRIO = {"value":0, "title":1, "description":2, "helper":5, None:9}
# main = узлы, отсортированные по (PRIO[ROLE.get(name)], порядок-появления)[0]
```

## 5. Результаты прогона (проверено 63-компонентной сверкой 2026-09-02)

- 106 `_DS`-компонентов, у всех есть дерево по каталогу.
- **47** — один размер текста (не спорные). **59** — несколько размеров (`⚠️ MULTI`) → риск взять неверный главный.
- Типичные: Table cell/row 14px (`Cell value`), Input/Select form 16px label, List/Menu item 14px, Title 20px
  (Card/Dialog header), Chips 14px, Tabs 16px, Snackbar 14px.

## 6. Методология (почему не эвристика)
Главный узел определяется **семантикой имени (роль узла)**, а не порядком/размером. Сверять 1:1 с Figma (Dev Mode/дерево) — не выдумывать. Автоген `gen_components_css.py` (текст=первый узел) систематически ошибается в 59/106 — его НЕ чинить эвристикой.
