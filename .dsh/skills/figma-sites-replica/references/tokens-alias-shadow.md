# Токены: «Алиасы» + тень только у Filled (выверка данных)

Дополнение к `references/tokens-tab-original.md` (этап «Токены», v=104–106).
Файл ДС: `CJBjyS1OnRXqiOqaXYVCVd`.

## Тень — ТОЛЬКО у Filled (проверка по component SET)

Не проверять на одной base-ноде (`Variant=Button` = один filled-вариант). Определять по всему набору вариантов:

```bash
TOKEN=$(cat /opt/data/.figma-token)
# 1) найти component set «Button»
curl -s -H "X-Figma-Token: $TOKEN" \
  "https://api.figma.com/v1/files/CJBjyS1OnRXqiOqaXYVCVd/component_sets" \
  | python3 -c "import sys,json; [print(s['node_id'],'|',s['name']) for s in json.load(sys.stdin)['meta']['component_sets'] if 'utton' in s['name'] or 'Кнопк' in s['name']]"
# → Button = node 17022:63091 (set). Другие «Button»-сеты: 16992:8639 (Toggle), 16953:14851, 17123:81299 (icon), etc.

# 2) перечислить варианты и их DROP_SHADOW-эффекты
curl -s -H "X-Figma-Token: $TOKEN" \
  "https://api.figma.com/v1/files/CJBjyS1OnRXqiOqaXYVCVd/nodes?ids=17022:63091" \
  | python3 -c "
import sys,json
d=json.load(sys.stdin); nd=list(d['nodes'].values())[0]['document']
def sh(o):
    e=o.get('effects') or []
    return [x for x in e if str(x.get('type','')).upper().startswith('DROP_SHADOW')]
def w(o,dep=0):
    if dep>4: return
    if isinstance(o,dict):
        n=o.get('name',''); t=o.get('type')
        s=sh(o)
        if t in ('COMPONENT','COMPONENT_SET'): print('  '*dep+f'* {n} [{t}] shadow={len(s)}'+ (f' a={s[0][\"color\"].get(\"a\")}' if s else ''))
        elif s: print('  '*dep+f'  {n} [{t}] shadow={len(s)}')
        for k in ('children','variants'):
            if k in o and isinstance(o[k],list):
                for v in o[k]: w(v,dep+1)
    elif isinstance(o,list):
        for v in o: w(v,dep)
w(nd)"
```

**Итог (сет Button):** `Filled` Default/Hover/Press → `shadow=2`; `Outlined`/`Text` Default/Hover/Press → `shadow=0`; `Style=Disable` (Filled/Outlined/Text, State=Disable, Loading) → `shadow=0`.

Значение тени (эффект узла, НЕ переменная `Button/.../Shadow`): `0 0 4px rgba(33,33,33,0.12)` + `0 2px 2px rgba(33,33,33,0.04)` = глобальный токен `Shadows/Sl` (Sl/2: `0 0 4px` a=.12; Sl/1: `0 2px 2px` a=.04). Disable → `none` (`Shadows/None`).

Реализация:
- `stateButton`: `var shadow = (state !== 'disable' && type === 'filled') ? 'box-shadow:0 0 4px rgba(33,33,33,0.12),0 2px 2px rgba(33,33,33,0.04);' : '';`
- группа «Shadow (Тень)»: `if (g.key === 'shadow' && type !== 'filled') return;`

## Колонка «Алиасы» (данные = поле `var` переменной)

У каждой переменной в DS.json есть поле `var` (ссылка на исходный токен) и `rootAlias`:
- `Button/Accent/Filled/Default/Background` → **`Button/Accent/Default`** (rootAlias `Accent/500`)
- `Button/Accent/Filled/Default/Text color` → `Text/Inversive`
- `Button/Accent/Filled/Default/Icon color` → `Icon/Inversive`
- `Button/Accent/Outlined/Default/Border color` → `Stroke/Accent`
- `Button/Disable/Background filled` → `Button/Neutral/Disable`
- `Button/Disable/Text color` → `Text/Disable`
- `Shadows/Sl`, `Shadows/None` → алиаса НЕТ → `''`

Генерация JS-объекта `FIGMA_ALIAS` (как для `FIGMA`):
```python
import json
ds=json.load(open('/opt/data/.hermes/desktop-attachments/DS.json'))
al={}
def w(o):
    if isinstance(o,dict):
        nm=o.get('name'); va=o.get('value'); vr=o.get('var')
        if isinstance(nm,str) and nm.startswith('Button/') and va is not None: al[nm]=vr or ''
        for v in o.values(): w(v)
    elif isinstance(o,list):
        for v in o: w(v)
w(ds)
print("var FIGMA_ALIAS = {"+",".join("%r: %r"%(k,v) for k,v in al.items())+"};")
```

## Размер/вместимость (5 колонок, всё на экран)

Кнопка-пример с двумя «+» ≈ 120px. Колонки (`table-layout: fixed` на `#type-table .token-table`, ширины на `th`):
Описание **18%** | Токен **28%** | Алиасы **20%** | Значение **14%** | Пример **20%**. Паддинги ячеек `12px 6px`; `td:first-child pl 24px`; `td:last-child 8px 8px`; `th 0 6px`.

Проверка: `btn.width <= exampleTd.width` и `document.body.scrollWidth <= window.innerWidth`. Горизонтальный скролл допустим ТОЛЬКО у `.matrix-body`, не у колонок/панелей.
