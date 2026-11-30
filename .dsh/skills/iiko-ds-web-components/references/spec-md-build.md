# Сборка iiko-ds-spec.md — единая база ДС для внешних юзеров/ИИ

Скрипт: `/opt/data/scripts/build_spec.py` → выход `/opt/data/iiko-ds-web/iiko-ds-spec.md`.
Перезапускать после регенерации `tokens.css` из DS.json (`/opt/data/scripts/ds_tokens.py`).

## Что внутри файла (проверено, ~105 КБ / ~2270 строк)

1. Заголовок + назначение. ⚠️ **Без чисел: «сколько угодно людей и ИИ ссылаются на один файл»** — юзер
   поправил, что «20» было лишь примером и цифру фиксировать нельзя.
2. **Раздел «Как думать при сборке: порядок работы опытного разработчика»** (переменная `THINKING` в
   `build_spec.py`) — вставляется СРАЗУ после «Общие правила», в начале файла (не в конец!), т.к. ИИ читает
   файл с обрезкой и главную методику должен увидеть первой. 8 шагов: понять тип экрана → разложить на зоны →
   сопоставить блоки с компонентами ДС (таблица признаков) → определить данные/состояния → спланировать
   раскладку до кода → собирать скелет→компоненты→иконки→отступы → ничего не добавлять от себя → проверить
   как на код-ревью. Требование юзера: «ИИ должен думать как разработчик высокой квалификации, который
   получил задание сверстать макет».
3. Общие правила: только токены `var(--ds-*)`, классы `ds-*`, Roboto 400/500, иконки SVG.
   состояния нативные, компонентные токены (`--ds-color-button-*`) вместо общих (`--ds-color-text-*`).
3. Токены — ВСЕ 1074: палитра, семантика, компонентные (по 21 компоненту), Base Size, Space, Radius,
   Base Stroke, Типографика (Typography + Base Typography), Тени.
4. Компоненты: Button / Input / Checkbox / Radio / Badge — варианты 1:1 из Figma, семантика стилей
   (из button.html, дословно), HTML-фрагменты (36 шт), полный CSS компонента.
5. Иконки: 10 SVG-глифов Material (пути Apache 2.0) в таблице с разметкой.
6. Инструкция по сборке + каркас прототипа + чек-лист соответствия ДС.

## Парсинг токенов — рабочий код

```python
import re

def parse_tokens(css):
    """Разбивает :root по комментариям /* ── Title ── */ → [(title, [(name, value)])]"""
    parts = re.split(r"\n\s*/\* ── ([^─]+?) ──+ \*/", css)
    secs = []
    for i in range(1, len(parts) - 1, 2):
        title = parts[i].strip()
        body = parts[i + 1]
        pairs = re.findall(r"^\s*(--ds-[a-z0-9-]+):\s*([^;]+);", body, re.M)
        secs.append((title, [(n.strip(), v.strip()) for n, v in pairs]))
    return secs
```

## Три бага, которые реально были пойманы (и их признаки)

1. **finditer+lookahead не видит отступы** → первая секция съедает весь `:root`, таблицы пустые.
   Признак: `| Токен | Значение | |---|---|` без строк. Лечится `re.split` (выше).
2. **Ключи секций — полные заголовки** («Палитра (Base Color)»), а не короткие («Base Color»).
   Признак: `by_title.get("Base Color")` пуст → таблица-заглушка.
3. **`split('-')` на `--ds-color-button-…`** даёт `parts[3] === 'color'` для всех токенов →
   все компонентные цвета сливаются в одну группу «Прочее — `--ds-color-color-*`».
   Правильный ключ группы: `n.split("--ds-color-")[1].split("-")[0]`.

## Группировка компонентных цветов

Порядок групп по частоте токенов (из реального файла):
button 262, input 80, chips 50, brand 45, sidenav 36, checkbox 34, table 31, text 29, status 29,
radio 26, snackbar 25, stepper 23, list 20, menu 18, expansion 18, tab 17, search 17, shapes 13,
slide 12, banners 12, hint 11, surface 10, icon 8, divider 8, stroke 7 … (backdrop/card/dialog/scroll — «Прочее»).

Заголовок группы: `Button — \`--ds-color-button-*\``. В шапке раздела — предупреждение:
«**В прототипах использовать именно эти токены**, а не общие (Text/Icon)».

## Обязательная проверка после сборки

```python
import re
css = open('iiko-ds-web/tokens.css', encoding='utf-8').read()
md  = open('iiko-ds-web/iiko-ds-spec.md', encoding='utf-8').read()
tok_css = set(re.findall(r'^\s*(--ds-[a-z0-9-]+):', css, re.M))
tok_md  = set(re.findall(r'`(--ds-[a-z0-9-]+)`', md))
assert not (tok_css - tok_md), sorted(tok_css - tok_md)[:10]  # потерянных токенов быть не должно
```

## Семантика стилей кнопок — источник 1:1

`button.html`, карточки `<h3>… variant</h3>` + `<p class="desc">…</p>` (Neutral/Accent/Positive/Warning/Negative
+ «С иконками»). Извлекать regex-ом, вставлять дословно, не пересказывать.

## Отдача юзеру

- Основной артефакт: `iiko-ds-spec.md` (файл-база).
- Визуальная справка-бонус: `iiko-ds-kit.html` (см. references/self-contained-kit-build.md).
- Варианты распространения: GitHub Pages (рендер md), hermes.iiko.ru:8300 (внутренний), просто файл.
