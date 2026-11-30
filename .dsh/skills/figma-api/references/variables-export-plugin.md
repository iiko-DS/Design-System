# Точная привязка токенов: Variables-плагин + boundVariables (закрытие разрыва id→имя)

Проверено на ДС iiko 2026-09-01. **Это отменяет прежний обход «hex → имя токена».**

## Проблема, которая была

| Данные | Было |
|---|---|
| Список переменных (имя → значение) | ✅ из `DS.json` → `tokens.css` (1074 токена) |
| Привязка переменных к слоям | ✅ `boundVariables` в ОБЫЧНОМ files API (3809 узлов) |
| `VariableID:16750:115` → имя | ❌ **разрыв** — в `DS.json` у переменных полей с id НЕТ |
| `GET /v1/files/{key}/variables/local` | ❌ 403 «Invalid scope(s)» (нужен `file_variables:read`, API Enterprise-only) |

Из-за разрыва цвет узла сопоставлялся с токеном **по значению** (`#448AFF` → ищем токен с таким hex).
Работает, но при нескольких токенах с одинаковым цветом выбирается не тот, а размеры/отступы вообще
подбирались по числу (`8px` → `--ds-space-2x`), теряя компонентную семантику.

## Решение (валидировано end-to-end)

Плагин Figma отдаёт то, чего нет в REST: **id вместе с именем**.
Код: `templates/figma-variables-export-plugin.js` (+ `templates/figma-plugin-manifest.json`, `ui.html`
с кнопками «Выгрузить» / «Скачать JSON»). Юзер импортирует через **Plugins → Development → Import plugin
from manifest…**, жмёт кнопку, присылает `ds-variables.json`.

Ключевые поля на переменную: `id`, `name`, `type`, `collection`, `scopes`, `codeSyntax`, `description`,
`values` (по режимам; алиасы расшифрованы в `aliasName`).

### Конвейер из 4 скриптов (порядок обязателен)

| Шаг | Скрипт | Результат (замер iiko) |
|---|---|---|
| 1 | `gen_tokens_from_vars.py` | `tokens.css` из выгрузки: **1743** токена + legacy |
| 2 | `build_var_map.py` | `var_map.json`: `VariableID → {token, figma, value}` — **1743/1743** |
| 3 | `gen_components_css.py` | CSS с привязкой через `boundVariables` |
| 4 | `build_spec.py` | спека с обновлённым набором токенов |

### Как привязка вставляется в генератор

```python
VAR_MAP = json.load(open("/opt/data/var_map.json"))

def token_by_bound(node, prop):
    """prop: fills / strokes / itemSpacing / paddingLeft / topLeftRadius …"""
    entry = (node.get("boundVariables") or {}).get(prop)
    if isinstance(entry, list) and entry: entry = entry[0]
    if isinstance(entry, dict) and entry.get("id"):
        rec = VAR_MAP.get(entry["id"])
        if rec and rec.get("token"): return f"var({rec['token']})"
    return None

# порядок: 1) точный токен из привязки, 2) фолбэк — прежний подбор по значению
t = token_by_bound(node, "fills") or token_for_color(col, pref)
```

Свойства, которые реально приходят в `boundVariables`: `fills`, `strokes`, `itemSpacing`,
`paddingLeft/Right/Top/Bottom`, `topLeftRadius` (радиусы — по углам, брать любой).

### Результат на Chips

```css
/* было — подбор по значению */
padding: var(--ds-size-2x) var(--ds-size-2x) var(--ds-size-1-5x) var(--ds-size-1-5x);
gap: var(--ds-size-2x);

/* стало — те самые переменные, что стоят в Figma */
padding: var(--ds-chips-m-size-pad-left) var(--ds-chips-m-size-pad-right)
         var(--ds-chips-m-size-pad-top)  var(--ds-chips-m-size-pad-bottom);
gap: var(--ds-chips-m-size-gap);
```

## Грабли (обе наступил)

1. **Дубль слова в имени токена.** Префикс по коллекции + slug имени даёт `--ds-size-size-8x`
   (коллекция «Base Size» → `--ds-size-`, имя `Size/8x` → `size-8x`), то же для `--ds-space-space-2x`.
   Фикс — `dedupe(token, base)`: `token.replace(f"--ds-{word}-{word}-", f"--ds-{word}-", 1)`, где
   `word` = последнее слово префикса. Проверка: `[t for t in defined if re.search(r'--ds-(\w+)-\1-', t)]` → 0.
   ⚠️ Если не поймать сразу — кривые имена закрепляются в `tokens.css`, и следующий `build_var_map`
   отчитается «1743/1743» именно по ним (сопоставление с самим собой), пряча дефект.
2. **Регенерация «с нуля» теряет старые токены.** В выгрузке Variables нет 185 имён, которые были в
   прежнем `tokens.css` (напр. `--ds-color-chips-input-default-background`) — на них завязаны ручные
   `components/*.css`. Дописывать блок «Совместимость: токены прежнего набора» из старого файла;
   контроль — `used(var(--ds-*)) - defined` по всем `components/*.css` и `prototypes/*.html` = **пусто**.
3. **Выгрузка ШИРЕ прежнего набора**: 1743 переменные против 1074 в `tokens.css` — ~670 просто не
   доезжали. То есть «мало токенов» может быть не решением Figma, а потерей на этапе выгрузки.

## Что отвечать юзеру на «в Figma же всё есть»

Готового CSS в Figma не существует ни для кого — Dev Mode генерирует его из тех же полей узла.
Что есть: параметры узлов, список переменных, привязки `boundVariables`. Чего не хватало — только
пары id→имя, и она закрывается плагином (работает на ЛЮБОМ плане, в отличие от Variables REST API).
