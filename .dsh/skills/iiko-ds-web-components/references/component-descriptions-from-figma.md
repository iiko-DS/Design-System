# Описания-инструкции компонентов из Figma (usage-руководство)

Класс задачи: в спеке `iiko-ds-spec.md` в карточках компонентов нужны **человеческие описания**
«как применять» (когда использовать, какой вариант выбрать). Они уже написаны дизайнером в Figma.

## Источник данных: `componentSets`, НЕ `components`

```bash
curl -s "https://api.figma.com/v1/files/<FILE_KEY>" -H "X-Figma-Token: $TOKEN" -o /tmp/descriptions.json
```

В ответе ДВА разных ключа, и важно не перепутать:

- `components`  — это **варианты** (COMPONENT), ключ = id варианта,
  `name` вида `Size=M, Style=Warning, Type=Filled, State=Default`. Описаний у вариантов почти нет.
- `componentSets` — это **наборы** (COMPONENT_SET), ключ = id сета (= `node_id` из `figma_catalog.json`),
  `name` вида `Button group`, `Card view`. **Именно здесь лежит `description`** — полноценная
  инструкция по применению.

Пример (Button group, id `53619:15772`):
```
"комплекс кнопок — несколько действий рядом с единым выравниванием и отступами: подвал диалога,
 шапка блока, панель над таблицей. Порядок слева направо: сначала второстепенные действия,
 главное — последним справа. Больше трёх кнопок в группу не ставьте, лишнее уводите в меню.
 Как выбрать вариант: Orientation=Horizontally...; Margins=On — с внешними отступами группы..."
```

## Важный факт: скан деревьев НЕ захватывает описания

`figma_catalog.json` (из scan_all/merge_catalog) содержит поле `description`, но оно **пустое** —
скан читает `document` деревьев, где у COMPONENT_SET нет description. Проверено: у всех 106
каталогизированных сетов `c["description"] == ""`.

Сколько реально описано (2026-09-02): в `componentSets` 380 сетов, из них **189 с description**.
Среди 106 каталогизированных — **102 с описанием**, **4 без** (`Chips Input` `61382:55775`,
`Expansion table panel` `56217:15104`, `Input number_but icon` `56967:10506`, `Picture` `58937:3985`).

## Как класть в спеку

1. Сохранить выгрузку: `component_descriptions.json` = `{node_id: {name, description}}` (только те,
   что есть; если узла нет — описания нет).
2. В `build_spec.py` `catalog_md()` (карточки `#### имя [node_id]`) — перед свойствами/токенами
   вставить описание из `COMP_DESCRIPTIONS`, иначе честная пометка:

```python
descr = (COMP_DESCRIPTIONS.get(c["node_id"]) or {}).get("description", "").strip()
if descr:
    out.append("**Описание и рекомендации по применению:**")
    out.append(descr)
elif c["description"]:
    out.append(f"*{c['description']}*")
else:
    out.append("_Описание компонента в Figma отсутствует._")
```

Формат в карточке: описание первым, потом свойства-варианты, потом токены, потом разметка/CSS.
Сборщик прототипа сначала читает «зачем это», потом «какие параметры».

3. Пересобрать `build_spec.py` → `iiko-ds-spec.md`, опубликовать. Проверка:
   `grep -c "Описание и рекомендации по применению" iiko-ds-spec.md` ≈ 102;
   `grep -c "отсутствует"` ≈ 4.

## Питфолы

- `GET /nodes?ids=<id>` на COMPONENT_SET **НЕ возвращает** `description` — только через `/files`.
- Описания — это то, что генерировал плагин описаний (`figma-ds-descriptions`), поэтому текст
  «человеческий» и полный. НЕ переписывать своими словами — брать 1:1 из Figma (закон RULES.md).
- Если `node_id` нет в `componentSets` — честная пометка «описание отсутствует», НЕ выдумывать.
