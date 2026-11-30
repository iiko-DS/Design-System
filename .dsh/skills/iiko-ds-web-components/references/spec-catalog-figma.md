# Полный каталог компонентов ДС из Figma (для iiko-ds-spec.md)

Измерено 2026-08-28: в Figma **111 component sets / 1081 вариант**, а локальная выгрузка
`/opt/data/ds_components_full.json` содержит только 10 сетов (выгружались для страниц каталога).
«Нужны все компоненты» = каталог из Figma API, не из локальных дампов.

## Шаги

1. Список сетов: `GET /v1/files/CJBjyS1OnRXqiOqaXYVCVd/component_sets?page_size=500`
   → `meta.component_sets[]` с `name`, `node_id`, `description`, `containing_frame` (страница).
   Поле `contained_components` в этом ответе ПУСТОЕ — не полагаться.
   `GET /v1/files/{key}/components` → 1081 вариант с именами `Size=M, Style=Accent, Type=Filled, State=Default`
   (связи «вариант→сет» в мете НЕТ — она не нужна, варианты приходят с сетом в шаге 2).

2. Свойства и варианты одним батчем:
   `GET /v1/files/{key}/nodes?ids=<все 111 node_id через запятую>&depth=2`
   (~1700 симв. URL — проходит). У каждого COMPONENT_SET:
   - `document.componentPropertyDefinitions` — типы свойств (VARIANT/BOOLEAN/TEXT/SLOT).
   - `document.children` — компоненты-варианты.

3. **КЛЮЧЕВОЙ ПИТФОЛЛ**: у детей в этом ответе поле `variantProperties` = `None`
   (несмотря на имена вида «Size=M, Type=Outlined, State=Default»). Значения VARIANT-свойств
   парсить из ИМЁН детей:
   ```python
   for ch in children:
       for part in ch.get('name','').split(','):
           m = re.match(r'^([^=]+)=(.+)$', part.strip())
           if m: variant_vals.setdefault(m.group(1).strip(), set()).add(m.group(2).strip())
   ```
   (для `variantProperties` отдельный запрос с бОльшей глубиной НЕ нужен — имена дают ту же матрицу).

4. Сохранить как `/opt/data/figma_catalog.json`:
   `[{name, node_id, description, variants_count, props: [{name, type, values}]}]`,
   отсортированный по имени. Дубли имён (Button `[17022:63091]` и `[16953:14851]`, Divider ×2,
   Control Panel ×2) различать по node_id; `description` («Стандартные кнопки с иконками слева и справа»)
   помогает выбрать «тот самый».

5. build_spec.py читает `figma_catalog.json` и рендерит секцию
   «### Каталог компонентов Figma (все 111)»: `#### <Имя> [<node_id>] ✅ — N вариантов`,
   bullets `**<Prop>** (VARIANT): v1, v2…` + строка «Прочие свойства: … (BOOLEAN/TEXT/SLOT)».
   Пометка ✅ = есть разметка ниже (маппинг `DONE` в скрипте: 10 реализованных node_id).

## Проверка после сборки

```python
import re
md = open('iiko-ds-web/iiko-ds-spec.md', encoding='utf-8').read()
comp = re.findall(r'^#### ([^`]+) `\[(\d+:\d+)\]`', md, re.M)
# len(comp) == 111; имена/порядок == figma_catalog.json
# токены: tok_css - tok_md == set() (см. spec-md-build.md)
```

## Измеренные данные (2026-08-28)

- Button `[17022:63091]`: 153 варианта — Size M/S/XS · Style Accent/Disable/Negative/Neutral/Positive/Warning
  · Type Filled/Outlined/Text · State Default/Disable/Hover/Loading/Press (+BOOLEAN Element left/right, Text; TEXT Button text).
- Input `[52670:7573]`: 29 вариантов — Size M/S/XS · Variant Empty/No label up/Populated · State 8.
- Chips `[17168:83542]`: 18 — Size M/S · Type Filled/Outlined · State Default/Disable/Focus/Hover/Press.
- Badge `[54428:187]`: 8 — Style Accent/Positive/Warning/Negative · Type Counter/Point.
- Tab element `[54404:200]`: 16 — Lvl 1/2 · State Default/Disable/Hover/Press · Active Off/On.
- Slide toggle `[52887:2592]`: 6 — Active Off/On · State Default/Disable/Hover.
- Table content cell `[52954:1253]`: 8 состояний (Default…Null).
- Итог спеки: 127 КБ / 2746 строк, 0 потерянных токенов (1074/1074).
