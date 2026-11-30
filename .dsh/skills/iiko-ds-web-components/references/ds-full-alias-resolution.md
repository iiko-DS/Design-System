# Реальные данные компонента — из ds-full.json с резолвом алиасов

## Когда использовать
Хочешь ТОЧНЫЕ значения компонента (цвета, радиусы, отступы, размеры, состояние Hover/Press/**Focus**) —
НЕ читать `iiko-ds-spec.md` карточку. Она только **аннотация** (оси/структура/заметки), не точные значения
состояний и не реальные hex. Точные значения — в `/opt/data/ds-full.json` (выгрузка Figma-переменных).

Симптом «полная жесть / не по компонентам» из сессии: собрал чип из карточки спека (или перетащил
`CHIP`-объект из старого сломанного `chips.html`) — получил 2 состояния вместо 5, `<span>` вместо
`<div class="ds-chips">`, нет Focus/синей рамки, размеры перепутаны. Юзер: «Откуда ты данные тянешь?».

## Как резолвить (id/name → hex)
`ds-full.json` — `variables[]`, у каждой `values.<mode>` либо содержит `aliasName` (ссылка на базовый токен),
либо буквальные `color {r,g,b,a}` / `value`. Резолв идёт по цепочке алиасов до реального значения:

```python
import json
d = json.load(open('/opt/data/ds-full.json', encoding='utf-8'))
by_name = {v['name']: v for v in d['variables']}

def to_hex(c):
    try:
        r=c.get('r',0); g=c.get('g',0); b=c.get('b',0); a=c.get('a',1)
        return '#%02X%02X%02X' % (round(r*255), round(g*255), round(b*255))
    except Exception:
        return str(c)  # бывает str (не dict) — не падать

def resolve(v, depth=0, seen=None):
    if depth > 8: return '?'
    seen = seen or set()
    vals = v.get('values', {})
    mode = next(iter(vals), None)
    if mode is None: return v.get('code','') or '(unit)'
    ent = vals[mode]
    if isinstance(ent, dict) and 'aliasName' in ent:
        an = ent['aliasName']
        if an in by_name and id(by_name[an]) not in seen:
            seen.add(id(by_name[an]))
            return resolve(by_name[an], depth+1, seen)
        return an
    if isinstance(ent, dict) and 'color' in ent: return to_hex(ent['color'])
    if isinstance(ent, dict) and 'value' in ent: return ent['value']
    return json.dumps(ent, ensure_ascii=False)

for name in sorted(by_name):
    if name.lower().startswith('<компонент>'):
        print(f"{name:52s} = {resolve(by_name[name])}")
```

Питфол резолва: `ent` бывает **строкой** (не dict) — `to_hex` оборачивать в try. Иначе `AttributeError:
'str' object has no attribute 'get'`.

## Пример: реальные значения Chips (что вышло из ds-full.json)
```
Chips/Text color                                   = #333333
Chips/Icon color                                   = #616161
Chips/Text weight                                  = 500
Chips/Border size                                  = 1
Chips/Filled/Default/Background                    = #f8f9fc
Chips/Filled/Hover/Background                      = #f5f5f5
Chips/Filled/Press/Background                      = #e0e0e0
Chips/Outlined/Default/Background                  = #ffffff
Chips/Outlined/Default/Border color                = #e0e0e0
Chips/Outlined/Hover/Border color                  = #9e9e9e
Chips/Outlined/Press/Border color                  = #e0e0e0
Chips/Outlined/Focus/Border color                  = #448aff   ← синяя рамка (Focus, только у Outlined)
Chips/Outlined/Focus/Background                    = #ffffff
Chips/Disable/Background filled                    = #ebebeb
Chips/Disable/Background outlined                  = #ffffff
Chips/Disable/Border color                         = #ebebeb
Chips/Disable/Text color / Icon color              = #9e9e9e
Chips/M size/Border radius                         = 12  (S = 8)
Chips/M size/Gap                                   = 8   (S = 4)
Chips/M size/Icon size                             = 20  (S = 16)
Chips/M size/Text size                             = 14  (S = 12)
Chips/M size/Pad left/right                        = 8   (S = 6)
Chips/M size/Pad top/bottom                        = 6   (S = 4)
Chips input/...  ← «+ Chip text ×» (чип-инпут, отдельный компонент; Filled в нём НЕ используется)
```

## Структура реального чипа (скриншот системы)
`+ Chip text ×` — иконка-плюс слева (Element left, из `icons/add.svg`), текст, крестик × справа
(Element right). Типы **Filled / Outlined**, состояния Default / Hover / Press / **Focus** / Disable.
Заметка: «**Вариант Filled НЕ используем в Chips Input**» — класть в описание.

## Генератор полного мастера
`scripts/gen_chips_master.py` (в репо скриптов) — собирает `chips.html` как полный мастер (5 вкладок,
живой интерактив, матрица 2×3×2 + Disable, инспектор с Focus). Источник данных в нём — `COLORS`/`SIZES`
выше (из `ds-full.json`), иконка-плюс из `icons/add.svg`, NOT из карточки спека.

## ⛔ Таблица токенов (вкладка «Токены» → Варианты/Размеры): каждая колонка — из tokens.css, не из головы
Сбоил на чипсах (сессия 2026-09-03, юзер: «где данные css где токены... какое гавно ты собрал в вариантах»).
Таблица токенов НЕ должна строиться паттерном из головы (`--ds-color-chips-{type}-{state}-background`) с
захардкоженным hex. Три колонки формат-мастера (как у `button.html`):
- **Токен** — РЕАЛЬНОЕ имя CSS-переменной, существует в `tokens.css` (grep `--ds-color-chips-`). Текстовая
  строка у Chips — одна общая `--ds-color-chips-text-color` (НЕ `-{state}-text-color`, такого нет).
- **Алиас** — реальная var-ссылка из tokens.css: `--ds-color-chips-filled-default-background` = `var(--ds-color-shapes-default-variant)`,
  focus = `var(--ds-color-stroke-accent)`. Не «—», не выдумывать.
- **Значение** — резолв алиаса до hex (`#f8f9fc`, `#448aff`).

Правильный источник трёх колонок — **`tokens.css`** (там И имя, И его var-алиас), hex — резолв из `ds-full.json`.
Читать оба: `tokens.css` даёт имя+алиас, `ds-full.json` резолвит в hex. НЕ хардкодить hex в COLORS без сверки.
Проверка глазом (`browser_vision` на вкладке «Токены») до сдачи: текст-строка у Chips должна быть
`--ds-color-chips-text-color` и `--ds-color-chips-disable-text-color`, алиасы `var(--ds-color-...)` — не пустые.
