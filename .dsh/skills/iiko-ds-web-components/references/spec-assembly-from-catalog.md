# Сборка прототипа из самодостаточной iiko-ds-spec.md

Когда юзер даёт URL спеки (`anders7rusk.github.io/iiko-ds-web/iiko-ds-spec.md`) или её содержимое
и говорит «собери прототип по инструкции» — рабочий рецепт.

## Ключевые факты
- Спека = **один самодостаточный markdown (~1 МБ)**. Курл: `curl -sL <url> -o spec.md`. Внутри всё: карта классов, каталог 106 компонентов, токены, полные CSS-стили, **35 SVG-иконок**, «Как собирать прототип», «Каркас». Спека написана, чтобы собирать БЕЗ Figma: «Скачивать ничего не нужно — всё внутри этого файла».
- Раздел «Как собирать прототип»: CSS из «Полные CSS-стили» → в `<style>` (или линковать опубликованные файлы); разметка компонентов с классами `ds-*`; значения **только** `var(--ds-*)`; иконки SVG 20×20 в `.ds-btn__icon`/`.ds-input__icon`.
- Вид только из ДС: «референс задаёт структуру и тексты, внешний вид — только из этой ДС» (правило №0 спеки).

## Опубликованный CSS (спека сама рекомендует линковать)
```
https://anders7rusk.github.io/iiko-ds-web/tokens.css
https://anders7rusk.github.io/iiko-ds-web/components/button.css
https://anders7rusk.github.io/iiko-ds-web/components/input.css
https://anders7rusk.github.io/iiko-ds-web/components/components.css
```
`components.css` = все не-кнопочные/не-инпутовые (table, expansion, search, input-number, list/menu item, sidenav, arrow, divider и т.д.). Кнопки (`button.css`) и Input (`input.css`) — отдельно. Обновление одной кнопки/инпута не трогает components.css.

## Извлечение из спеки (python — read_file на этих .md/.css врёт «Binary file»)
- Границы секций: `^## ` / `^### ` / `^#### `.
- Каталог компонентов (все 106): regex `^#### (.+?) \`\[` по диапазону «Каталог компонентов Figma» → список имён (Search, Input number, Table content row/cell, Table header row/cell, Expansion group panel/content, List item, Menu item, Arrow, Sidenav-*, …). Проверь по нему, есть ли компонент под каждый блок референса, прежде чем компоновать руками.
- Карта классов: таблица `Компонент → .ds-класс + модификаторы` в «Карта классов CSS-библиотеки».
- Разметка каждого компонента: у каждого (в каталоге) fenced-блок ` ```html ` «Разметка:» + `<details><summary>CSS компонента</summary>```css`.

## ПИТФОЛЛ — проверь токены auto-generated компонентов
Auto-generated компоненты (Search, Input number, Table-*, Expansion-*, List/Menu item, Arrow) ссылаются на **другой неймспейс токенов**: `var(--ds-search-gap, 8px)`, `var(--ds-font-body-m-16-normal-regular-size)`, `var(--ds-size-9x)`, … с хардкод-фолбэком.
**Перед доверием** grep `tokens.css` на эти имена:
```
grep -c -- "--ds-search-gap:" tokens.css      # 1 = определён → компонент надёжен
```
Что компоненты готовы к использованию: проверенные вручную (Button, Input, Checkbox, Radio, Badge, Tabs, Divider, Banners, Card view, Expansion panel, Stepper, Slide toggle) — точные; остальные — auto-generated (структура упрощённая, при первом использовании сверить). В этой сессии `--ds-search-gap`/`--ds-font-body-m-16-normal-regular-size`/`--ds-size-9x`/`--ds-table-cell-pad-top`/`--ds-expansion-panel-content-pad-top`/`--ds-list-item-gap` присутствовали → components.css доверенный.

## Ограничение иконок — 35 SVG (повторяющийся урок)
- В «Иконки» разделе набора **ровно 35**: `^| \`([a-z0-9_]+)\` |` → имена. Проверь нужные макету иконки по этому списку ПЕРВЫМ.
- Нет иконки в наборе → по спеке «Своих иконок не рисовать. Нужной нет — запросить выгрузку из файла иконок ДС». → подставить **ближайшую из набора ДС** (в правильный слот) и **пометить замену** в выдаче для дизайнера (он вставит реальный экспорт). SVG руками не рисовать.
- Размер: иконки ДС объявлены 20×20 (viewBox 24) — задаётся размером контейнера `.ds-btn__icon`/`.brand__icon` и т.п.; для увеличенного (32px бренд) — override `width/height` в CSS.
- Прошлые отсутствующие (B2B-каталог): `factory`→`apps`, `category`→`apps`, `exit_to_app`→`open_in_new`, `visibility`→`open_in_new`, `shopping_cart_checkout`→`arrow_forward`.

## Подстановки «вид из ДС» когда референс — старый Material-апп
- **Нет 600/700 в ДС** (только 400/500) → веса ≤500: «Категории», счётчики панелей, суммы, эмфазис.
- **Нет тёмной filled-кнопки** → главный CTA = `ds-btn--accent ds-btn--filled` (#448AFF). Другого «тёмного» стиля у ДС нет.
- Маппинг hex→семантический токен: #F5F5F5→`--ds-color-brand-neutral-super-light`, #FFFFFF→`--ds-color-surface-default`, #E0E0E0→`--ds-color-stroke-default`, #333→`--ds-color-text-primary`, #616161→`--ds-color-text-secondary`, #448AFF→`--ds-color-text-accent`, #F8F9FC→`--ds-color-shapes-default-variant`, #F0F5FF→`--ds-color-surface-sidebar-selected` (активная категория).
- Типографику резать по шкале ДС (12/14/16/18) — не 11/13/15 из макета.

## Структура обложки (каталог B2B)
Toolbar 64px sticky (белый, `--ds-shadow-sl`) + тело (сайдбар 260 + мейн) + футер sticky-bottom (белый, бордер сверху). Карточки белые: радиус 12 (сайдбар) / 8 (поиск, каталог) + `--ds-shadow-sl`; фон тела #F5F5F5; контент max-width 1600px по центру (в макете 1920 с паддингом 176px слева/справа = контейнер 1600).

## Проверка
Сервер + браузер. Cross-origin CSS → `styleSheets[i].cssRules` бросает SecurityError («opaque») — **cssRules читать нельзя**, только computed-стили. Проверить: computed `backgroundColor/color/fontSize/fontWeight/borderRadius` ключевых узлов + `document.documentElement.scrollWidth > clientWidth` (false = нет гориз. скролла) + `js_errors` пусто. Итог этой сессии: фон #F5F5F5, шапка 64 белая, акцент #448AFF, активная категория #F0F5FF+акцент, поиск #F8F9FC/радиус 12/36px, кнопка filled accent → всё применилось.
