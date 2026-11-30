# Спека как самодостаточный артефакт: шрифт, иконки, САМОТЕСТ (2026-09-01)

Контекст: юзер спросил «Теперь я могу отдавать этот файл и юзеры могут ссылаться на него и все
компоненты в созданных прототипах будут в точности как в дизайн системе?». Ответ «да» без замера был бы
враньём — аудит нашёл три дыры и два настоящих бага. Здесь — рецепт проверки и закрытия.

## Правило: на вопрос «файл готов к раздаче?» — АУДИТ, а не заверение

Проверять программно, по опубликованному файлу (не по локальному черновику):

```python
s = open('iiko-ds-spec.md', encoding='utf-8').read()
html = '\n'.join(re.findall(r'```html(.*?)```', s, re.S))
css  = '\n'.join(re.findall(r'```css(.*?)```',  s, re.S))

# 1) токены: объявлено vs использовано ВНУТРИ файла
tok_dec = set(re.findall(r'^\s*(--ds-[a-z0-9-]+)\s*:', css, re.M))
tok_use = set(re.findall(r'var\((--ds-[a-z0-9-]+)', css))
assert not (tok_use - tok_dec)                     # битых токенов = 0

# 2) классы из ПРИМЕРОВ РАЗМЕТКИ обязаны существовать в CSS
classes = {c for attr in re.findall(r'class="([^"]+)"', html) for c in attr.split()}
declared = set(re.findall(r'\.([a-z][a-z0-9_-]*)', css))
assert not [c for c in classes if c.startswith('ds-') and c not in declared]

# 3) автономность
assert s.count('@font-face') >= 1 and s.count('data:font/woff2') >= 1
assert s.count('<svg') >= 30                        # иконки вшиты, а не «возьмите сами»

# 4) у каждой карточки есть разметка ИЛИ ссылка на раздел с разметкой
```

Замер на ДС iiko после закрытия дыр: 121 компонент · 2133 токена · 0 битых · 630 классов в примерах,
из них 0 без CSS · 4 `@font-face` · 45 inline `<svg>`.

Проверка (2) — не теоретическая: она поймала `.ds-btn__label`, который стоял ВО ВСЕЙ разметке кнопок
спеки, а правила для него в `button.css` не было (существовал только `.ds-btn__icon`). Текст рисовался
за счёт наследования, поэтому глазами дефект не виден.

## САМОТЕСТ: собрать прототип из СВОЕГО ЖЕ файла, как это сделает чужой ИИ

Главная проверка «можно отдавать». Не читать спеку глазами — **исполнить её**: вытащить CSS и примеры
ровно теми же шагами, что сделает читатель, собрать страницу и снять метрики.

```python
def grab(header):                    # блок CSS под заголовком
    i = s.index(header); j = s.index('```css', i) + 6; k = s.index('```', j)
    return s[j:k]

def examples(title):                 # примеры разметки раздела
    i = s.index(title); tail = s[i+10:]
    end = i + 10 + tail.index('\n### ') if '\n### ' in tail else len(s)
    return re.findall(r'```html\n(.*?)\n```', s[i:end], re.S)

html = ('<!doctype html><html lang="ru"><head><meta charset="utf-8">'
        '<style>' + grab('### font.css')   + '</style>'
        '<style>' + grab('### tokens.css') + '</style>'
        '<style>' + grab('### Стили компонентов') + '</style></head><body>'
        + ''.join(examples(t) for t in РАЗДЕЛЫ) + '</body></html>')
```

Затем `browser_navigate` на `file://…` + `browser_console` (скрин НЕ нужен, правило §7 не задето):

```js
({
  external: performance.getEntriesByType('resource')
              .map(r => r.name).filter(n => !n.startsWith('file:')).length,   // должно быть 0
  font_ok: document.fonts.check('500 14px Roboto'),                            // true
  zero: [...document.querySelectorAll('[class*="ds-"]')]
          .filter(e => { const b = e.getBoundingClientRect();
                         return b.width === 0 || b.height === 0; })
          .map(e => e.className)                                               // только скрытые input
})
```

Критерии приёмки: **внешних запросов 0** (файл автономен), шрифт загружен, габариты совпадают с Figma
(Button icon M 36×36 / иконка 20×20, XS 24×24 / 16×16; Card r8 + рамка 1px #E0E0E0; Slide toggle трек
34×20 r12), элементов с нулевым размером нет кроме намеренно скрытых `<input>`.

## БАГ, который ловится только самотестом: иконка схлопывается в 0px

Симптом: `.ds-btn-icon__icon` и его `svg` имеют computed `width: 0px`, кнопка выглядит пустым квадратом.
При этом правило в CSS корректное (`width: var(--ds-size-5x)` = 20px), токен объявлен, селектор
выигрывает — то есть «по числам всё правильно».

Механика: кнопка `36px` c `box-sizing: border-box`, `padding: 8px` и `border: 1px` → контенту остаётся
`36 − 2 − 16 = 18px` < 20px. Иконка — flex-элемент с `flex-shrink: 1`, а её `min-width: auto`
разрешается в `min-content` = **0**, потому что внутри `svg { width: 100% }` (циклическая зависимость).
Браузер сжимает элемент до нуля, а не до 18px.

Диагностика (два эксперимента прямо в консоли — каждый мгновенно доказывает причину):

```js
svg.style.width = '20px';   // фиксируем svg  → span сразу 20
sp.style.flexShrink = '0';  // либо запрещаем сжатие → span 20
```

Фикс — `flex-shrink: 0` на КОНТЕЙНЕРЕ иконки (не на svg): в Figma рамка рисуется внутрь
(`strokeAlign: INSIDE`) и место под иконку не отнимает, поэтому сжатие вообще недопустимо.

```css
.ds-btn-icon__icon { width: var(--ds-size-5x); height: var(--ds-size-5x); flex-shrink: 0; }
```

Профилактика: у ЛЮБОГО контейнера иконки с фиксированным размером внутри flex-родителя должен стоять
`flex-shrink: 0`. Проверка по всем ручным CSS:

```python
for m in re.finditer(r'(\.[a-z0-9_.\- ]*__icon[a-z0-9_.\- ]*)\s*\{([^}]*)\}', css):
    if 'width' in m.group(2) and 'flex-shrink' not in m.group(2) and 'svg' not in m.group(1):
        print('НЕТ shrink:', m.group(1))
```

## Шрифт: вшивать в СПЕКУ, а не только в HTML-кит

До этой сессии в спеке было `@font-face: 0` — прототип по ней на машине без интернета рисовался
системным шрифтом, и метрики 14/20, 16/24 уезжали при верных токенах.

`scripts/gen_font_css.py` → `iiko-ds-web/font.css` (92 КБ): Roboto 400/500 × latin/cyrillic из
`/tmp/ds-kit/roboto-{latin|cyrillic}-{400|500}-normal.woff2`, каждый `@font-face` со своим
`unicode-range` (кириллица `U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116`). Проверять сигнатуру
`raw[:4] == b'wOF2'` перед кодированием.

В `build_spec.py` блок ставится **ПЕРВЫМ** в разделе «Полные CSS-стили» — до `tokens.css`:
`out.append("```css\n" + read(f"{ROOT}/font.css") + "\n```\n")`.
Разные подмножества — РАЗНЫЕ `@font-face` (не один `src` из склеенных blob'ов; про склейку в один
`url()` — ловушка в `references/self-contained-kit-build.md`).

## Иконки в спеке — только из файла иконок ДС

В `build_spec.py` жил словарь `ICONS` из ~10 РУЧНО ВПИСАННЫХ путей Material (`"add": "M19,13h-6v6…"`).
Это нарушение закона «данные только из ДС» — такие же выдумки, как самодельный `<path>` в прототипе
(Pitfall 14), только спрятанные в генераторе.

Замена: читать `iiko-ds-web/icons/*.svg` (выгрузка `scripts/fetch_ds_icons.py`) и нормализовать
на лету — `fill="#616161"` → `currentColor`, первые `width`/`height` → 20:

```python
svg = re.sub(r'fill="#[0-9A-Fa-f]{3,8}"', 'fill="currentColor"', svg)
svg = re.sub(r'width="\d+"',  'width="20"',  svg, count=1)
svg = re.sub(r'height="\d+"', 'height="20"', svg, count=1)
```

**Какие иконки нужны — считать по деревьям, а не угадывать.** Иконка = `INSTANCE`, среди детей которого
есть `VECTOR` с именем `icon`:

```python
if n['type'] == 'INSTANCE' and any(c.get('type') == 'VECTOR' and c.get('name') == 'icon'
                                  for c in n.get('children') or []):
    used[n['name']] += 1
```

Замер на ДС iiko: **27 уникальных** иконок в компонентах, 2145 вхождений; топ — `add ×768`, `info ×730`,
`close ×160`. Локально было 22, не хватало 14 → догружены 13 (`add`, `close`, `remove`, `search`,
`search_off`, `arrow_forward/left/right`, `unfold_less/more`, `open_in_new`, `date_range`,
`schedule_time`). `expand_more` / `expand_less` в файле иконок ДС ОТСУТСТВУЮТ — не подменять похожими,
это случай СТОП-правила (спросить юзера).

Набор из 35 SVG весит 29 КБ — вшивается в спеку целиком без раздувания (итог 928 КБ против 837 КБ).
В таблицу иконок давать 4 колонки: имя · сам SVG · назначение · как вставлять.

## Разметка обязана быть у КАЖДОГО компонента, где есть CSS

Проверка «CSS есть» (`references/spec-completeness-closure.md`) не покрывает разметку. Отдельный замер:

```python
html_all = '\n'.join(re.findall(r'```html(.*?)```', s, re.S))
for root_class in базовые_классы_ручных_css:
    print(root_class, html_all.count('"' + root_class))     # 0 = дыра
```

Так нашлись три компонента с CSS, но БЕЗ единого примера: `Button icon` (`.ds-btn-icon`),
`Card view` (`.ds-card`), `Slide toggle` (`.ds-slide-toggle`) — ИИ пришлось бы придумывать структуру.
Разделы для них живут в `/opt/data/scripts/spec_missing_md.py` (подключается в `build_spec.py` как
`MISSING_MD`, вставляется после `BADGE_MD`), структура снята из деревьев Figma:

- **Button icon** — `Button icon` → `Icon size` 20×20 → вектор; текста нет → обязателен `aria-label`.
- **Card view** — `Card header` (Label up · Title · Label down) → `Divider` → `Card content` → `Divider`
  → `Card footer`; в разметке явно оговорить, что части НЕОБЯЗАТЕЛЬНЫ (нет на референсе → не рендерить,
  это Pitfall 15).
- **Slide toggle** — `Form` (трек + `Title` + иконка) + `Support down`; обёртка `<label>`, чтобы клик по
  тексту переключал.

## Порядок работы (проверено)

1. Аудит опубликованного файла четырьмя проверками выше → список дыр с числами.
2. Закрыть дыры (разметка / шрифт / иконки), каждую — отдельным мелким патчем.
3. Пересобрать, собрать САМОТЕСТ-страницу из файла, снять метрики в консоли.
4. Починить то, что всплыло (в этой сессии — 2 бага), пересобрать, повторить самотест.
5. Опубликовать и проверить HTTP 200 + перечитать опубликованный файл аудитом из п.1.
6. Отчитаться числами со знаменателем и назвать ОСТАВШЕЕСЯ ограничение честно (упрощённая вложенность
   автоген-компонентов) — не выдавать «теперь идеально».
