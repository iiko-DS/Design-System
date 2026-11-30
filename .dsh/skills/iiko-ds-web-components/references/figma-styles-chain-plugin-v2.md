# Стили Figma: выгрузка и привязка к узлам (plugin v2, годно для любого ДС)

Сессия 2026-09-01: закрыт вопрос «а тени/типографика правда из ДС, а не подбор?».
Стили (не переменные) Figma НЕ отдаёт ни REST, ни v1-плагин — нужен плагин v2
(+`getLocalTextStylesAsync` / `getLocalEffectStylesAsync` / `getLocalPaintStylesAsync` /
`getLocalGridStylesAsync`). Конкретика — ДС iiko, но метод переносим.

## Почему не обойтись старым путём

- В `DS.json` (REST /nodes) у переменных и стилей НЕТ поля `id` → связку
  `VariableID/`номер стиля` → имя` строить нечем. Это была главная проблема до плагина.
- `GET /v1/files/{key}/variables/local` → **403** (нужен scope `file_variables:read`, Enterprise-only).
- Плагин v1 (`getLocalVariablesAsync`) дал переменные (id+имя+значения+aliases+scopes+codeSyntax) — 1743.
  Но узлы ссылаются ещё и на СТИЛИ (text 566 / effect 154 / fill 116+56 / stroke 13+13 в узлах).
  V1 их не отдаёт → `"Card/Shadows": "01 dp Sl"` оставалось строкой без значения.

## Плагин v2 — что реально отдаёт (`ds-full.json`)

```
collections 10 · variables 1743
textStyles 36 · effectStyles 5 · paintStyles 66 · gridStyles 0
```
Каждый стиль: `id` + `key` + `name` + конкретные поля (fontFamily/fontSize/lineHeight/
letterSpacing/textCase; тень: type/color/offset/radius/spread/blendMode; paint: SOLID/color,
стопы градиентов). **`key` — ключевое поле**: именно оно совпадает с ключом, который
ссылка в слое разрешает через карту дерева (см. цепочку ниже). Плагин v2-файлы уже в
`/opt/data/figma-vars-plugin/` (zip `iiko-ds-plugin-v2.zip`); юзер перезапускает плагин в Figma.

## Цепочка «слой → стиль → CSS-токен»

Каждый узел дерева несёт `styles: { <kind>: styleId }`, где kind = text / effect / fill / stroke.
Разрешение (все данные локальные, REST лишний):

1. `styleId узла` → `карта дерева`: `tree["styles"][styleId]["key"]` — в каждом дереве
   (`/tmp/ds-kit/trees/*.json`) уже лежит словарь `styles` (styleId → {key, name, styleType}).
   Поэтому НЕ надо держать глобальный словарь — читать из дерева компонента.
2. `key` → `style_map.json` (JSON: `{"text": {key: {token, class, font, …}}, "effect": {...},
   "paint": {...}, "grid": {...}}`), который строит `scripts/gen_style_tokens.py`.
3. Дальше:
   - текст → готовый класс `.ds-text-<slug>` и токены `--ds-font-<slug>[-size|-line|-spacing|-weight]`;
   - тень → `box-shadow: var(--ds-shadow-<slug>)` (значение — ГОТОВЫЙ двойной box-shadow);
   - paint → `--ds-paint-<slug>`.

`gen_style_tokens.py` печатает `styles.css` и **врезает этот же блок в `tokens.css` между
маркерами** `/* ==== СТИЛИ FIGMA (авто) ==== */` … `/* ==== /СТИЛИ FIGMA ==== */` — так
токены стилей попадают во ВСЕ страницы без правки их `<link>` (они уже ссылаются на
`tokens.css`). Стили обновляются идемпотентно (блок вырезается и переписывается).

`build_spec.py` берёт `style_map.json` и печатает в спеку три новых раздела: «Текстовые стили
ДС (готовые классы)», «Эффект-стили ДС (тени как готовые значения)», «Цветовые стили ДС».

## Покрытие (замер ДС iiko)

- текстовых узлов **2006**, со стилем ДС — **1956 (97%)** (топ: Caption L/Regular 884,
  Body S/Regular 342, Body M/Regular 290, Body S/Medium 246);
- эффект-ссылок **229/229** распознано; fill-ссылок 309, распознано 252;
- итого в `tokens.css` стало **2133** токена (было 1882), 0 неопределённых (`used - defined = ∅`).

## ⚠️ Remote-стили (чужие библиотеки) — плагин v2 их НЕ выгружает

`getLocal*Async` берёт только стили ЭТОГО файла. Стили из подключённых библиотек приходят
как `remote: true` — у меня есть только `name`, значения нет. Таких ссылок на ДС iiko:
**117 в 12 компонентах** из 121. Примеры: `14-Body2/Normal/Regular` (старая типографика),
`M3/sys/light/secondary` (Material 3), `White 100%` / `Gray 333 100%` (UI-кит мокапа),
`Layout/Dividers` / `Iiko style/Secondary/Default` (старая палитра), `24-H5/Normal/Medium`.
Значения у таких узлов берутся ПРЯМО из узла (визуально верно), теряется только имя стиля →
в CSS встаёт подобранный по значению токен. `/component_sets` и каталог от этого не страдают;
видимый результат идентичен.

Юзер решил: «Другие данные подключать не нужно» → работаем только на стилях самого файла ДС,
remote-ссылки оставляем на значениях узлов, НЕ расширяем плагин под чужие библиотеки.

## Как проверить привязку (не верить на слово)

```python
import json, glob, collections
style_map = json.load(open('/opt/data/style_map.json'))
tot = collections.Counter(); named = collections.Counter()
for p in glob.glob('/tmp/ds-kit/trees/*.json'):
    tree = json.load(open(p))
    smap = {sid: m.get('key') for sid, m in (tree.get('styles') or {}).items()}
    def walk(n):
        s = n.get('styles') or {}
        if n.get('type') == 'TEXT':
            tot['text_nodes'] += 1
            rec = style_map['text'].get(smap.get(s.get('text'))) if s.get('text') else None
            if rec: tot['text_styled'] += 1; named[rec['name']] += 1
        if s.get('effect'):
            tot['effect_refs'] += 1
            if style_map['effect'].get(smap.get(s['effect'])): tot['effect_styled'] += 1
        for ch in (n.get('children') or []): walk(ch)
    walk(tree['document'])
print(tot)  # ждём text_nodes≈2006, text_styled≈1956, effect_refs==effect_styled
```
