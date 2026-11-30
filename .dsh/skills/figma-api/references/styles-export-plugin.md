# Стили Figma (текст / тени / цвета) → CSS-токены + привязка узлов (плагин v2, 2026-09-01)

Продолжение `references/variables-export-plugin.md` (там были только Variables). Здесь — вторая
половина данных ДС: **стили** (Text / Effect / Paint / Grid) и то, как связать их с узлами компонентов.

## Зачем плагин, если есть `/v1/files/{key}/styles`

REST-эндпоинт `/styles` отдаёт только **метаданные** (`key`, `name`, `styleType`, `description`) —
значений (кегль, интерлиньяж, слои тени) в нём НЕТ. Значения приходится добывать из узлов, а это
подбор. Плагин отдаёт канонические значения одним файлом.

## API плагина v2

```js
const [txt, eff, paint, grid] = await Promise.all([
  figma.getLocalTextStylesAsync(),
  figma.getLocalEffectStylesAsync(),
  figma.getLocalPaintStylesAsync(),
  figma.getLocalGridStylesAsync(),
]);
```

Каждый стиль даёт `id` (вида `S:<40-hex>,`) и **`key`** (те же 40 hex) — именно `key` совпадает с
ссылками из узлов. Текстовый стиль: `fontName.family/style`, `fontSize`, `lineHeight`,
`letterSpacing`, `textCase`, `textDecoration`, `paragraphSpacing/Indent`, плюс `boundVariables`
(fontSize/lineHeight/letterSpacing/fontWeight → VariableID — связь стиля с переменными).
Эффект-стиль: `effects[]` c `type/color/offset/radius/spread/visible/blendMode`.

Замер на ДС iiko: **36 текстовых, 5 эффект-, 66 цветовых, 0 сеточных** стилей.

## Связка «узел → стиль» (главное)

Ответ `GET /v1/files/{key}/nodes?ids=…` содержит **top-level карту** `styles`:

```jsonc
"styles": { "26:49": {"key":"379e0609…", "name":"Shadows/01 dp Sl",
                      "styleType":"EFFECT", "remote": false } }
```

а у самого узла — короткие ссылки:

```jsonc
"styles": { "text": "35:1237", "effect": "26:49", "fill": "3631:2451" }
```

Цепочка: `узел.styles.<kind>` → `tree["styles"][styleId].key` → стиль из выгрузки плагина по `key`.
Kind → корзина: `text→text`, `effect→effect`, `fill|stroke→paint`.

```python
STYLE_REF = {sid: m["key"] for sid, m in (tree.get("styles") or {}).items() if m.get("key")}
rec = STYLE_MAP["text"].get(STYLE_REF.get((node.get("styles") or {}).get("text")))
```

⚠️ Карту `STYLE_REF` **пересобирать на каждое дерево** (styleId локальны для ответа) — очищать перед
разбором следующего компонента.

## Покрытие (ДС iiko, 121 компонент)

| Ссылки | Всего | Распознано |
|---|---|---|
| Текстовые узлы | 2006 | **1956 (97 %)** |
| Эффект-ссылки | 229 | **229 (100 %)** |
| Fill/stroke-ссылки | 309 | 252 (82 %) |

Топ стилей: `Caption L (12)/Normal/Regular` 884, `Body S (14)/Normal/Regular` 342,
`Body M (16)/Normal/Regular` 290, `Body S (14)/Normal/Medium` 246.

## Ограничение: `remote: true` — чужие библиотеки

`getLocal*StylesAsync()` возвращает **только стили текущего файла**. Ссылки на подключённые
библиотеки (`remote: true`) не резолвятся: в ДС iiko 117 штук — `14-Body2/Normal/Regular` (31),
`Layout/Dividers` (18), `Iiko style/Secondary/Default` (18), `M3/sys/light/secondary` (9),
`White 100%`, `Gray 333 100%`. Это легаси из старых библиотек, а не ошибка обработки.
Поведение: фолбэк на собственные значения узла (`style.fontSize` / `fills`) — вид верный,
имени стиля нет. Полное покрытие требует `figma.importStyleByKeyAsync(key)` в плагине.

Отдельный случай: узел может быть **вообще без стиля**. У `Button New` текст в Figma не привязан
(14px/16, трекинг 1.25 вручную) — в CSS уходят его собственные значения. Это данные Figma, не баг:
перед «исправлением» типографики проверить, есть ли у узла `styles.text`.

## Генерация CSS

Текстовый стиль → пять переменных + готовый класс (слаг из имени):

```css
--ds-font-body-m-16-normal-regular: 400 16px/24px "Roboto";
--ds-font-body-m-16-normal-regular-size:    16px;
--ds-font-body-m-16-normal-regular-line:    24px;
--ds-font-body-m-16-normal-regular-spacing: 0.5px;
--ds-font-body-m-16-normal-regular-weight:  400;
.ds-text-body-m-16-normal-regular { font-size: var(--…-size); … }
```

⚠️ **Слаг сохраняет число из имени**: `Body M (16) / Normal / Regular` → `body-m-16-normal-regular`,
а не `body-m-normal-regular`. Проверка «токен не найден» по выдуманному имени даёт ложную тревогу.

`textCase`: `ORIGINAL→none`, `UPPER→uppercase`, `TITLE→capitalize`, `LOWER→lowercase`.
`fontStyle` → вес: Regular 400, Medium 500 (карта на все начертания).

Эффект-стиль → **многослойный** `box-shadow`:

```css
--ds-shadow-shadows-01-dp-sl: 0px 0px 4px 0px rgba(33,33,33,.12), 0px 2px 2px 0px rgba(33,33,33,.04);
```

⚠️ **Тени ДС двухслойные.** Генератор, берущий `first_shadow(node.effects)`, пишет только первый слой
— так в ручном `card.css` жила обрезанная тень. Если у узла есть `styles.effect` — ставить
`box-shadow: var(--ds-shadow-…)` и не разбирать эффекты по отдельности.

Строковые переменные-указатели (`"Card/Shadows": "01 dp Sl"`, `"Dialog/Shadows": "12 dp M"`) после
выгрузки стилей перестают быть заглушками: имя из значения → слаг → готовый токен тени.

## Врезка в существующий tokens.css (без правок HTML)

Страницы уже линкуют `tokens.css`, поэтому новый блок дописывается **между маркерами**, а не отдельным
файлом (иначе пришлось бы править все прототипы/витрины):

```python
BEG = '/* ==== СТИЛИ FIGMA (авто: gen_style_tokens.py) ==== */'
END = '/* ==== /СТИЛИ FIGMA ==== */'
src = open(TOK).read()
if BEG in src and END in src:                    # идемпотентно: старый блок вырезается
    head, rest = src.split(BEG, 1)
    src = head + rest.split(END, 1)[1]
open(TOK, 'w').write(src.rstrip() + '\n\n' + BEG + '\n' + block + '\n' + END + '\n')
```

Замер: 1882 → **2133 токена** (+36×5 шрифтовых, +5 теней, +66 цветовых).

## Приоритет в генераторе компонентов

В `gen_components_css.py` типографика и тени берутся так:
1. **стиль ДС** (`styles.text` / `styles.effect`) → `var(--ds-font-…)` / `var(--ds-shadow-…)`;
2. иначе — значения узла (`style.fontSize`, `effects[0]`), как раньше.

Результат на ДС iiko: 372 ссылки на шрифтовые токены, 11 теней токенами, **0 сырых `box-shadow`**.

## Проверки перед сдачей (без скриншотов)

- **Неопределённые токены**: собрать `^\s*(--ds-[a-z0-9-]+):` из `tokens.css` и `var\((--ds-[…]+)` из
  `components.css` → разница должна быть пустой (было 0).
- **Регрессия спеки**: скачать опубликованную версию (`curl -s -o /tmp/spec-published.md …`) и
  сравнить **множества заголовков** старой и новой — «потеряно 0, добавлено 3». Размер файла сам по
  себе не критерий: он может уменьшиться от замены хардкода на `var()`.
- **Живые стили**: `browser_console` c `getComputedStyle` по нескольким классам + счётчик элементов с
  `font-size < 4px` (должен быть 0). Скриншот по RULES.md п.7 — только после вопроса юзеру.
