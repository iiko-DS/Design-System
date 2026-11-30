# Страница-макет на компонентах ДС (шаг после разбора)

## Когда
Владелец просит «отрисуй пример таблицы как должно быть», «макет необходим», «собери на нашей ДС» — нужен не текст, а живая страница. Поводом обычно служит разбор постановки vs макеты: в разборе перечислены правки, макет показывает их глазами.
**Без такой просьбы страницу не делать** — см. правило «файлов не создавать» в SKILL.md.

## Куда класть
- Только `Anders7Rusk/iiko-ds-prototypes/` (рядом — клон ДС `Anders7Rusk/DS`). В ДС-репо (`iiko-DS/DS`, `iiko-DS/Prototypes`) не писать.
- Один файл `*.html` в корне репо, плоско (`vneshnee-menyu.html`, `figma-7431-pricelist.html`).
- Правила — readme репо и `DS/AGENTS.md` (там же чек-лист замечаний заказчика, который проверяют ПЕРЕД сдачей).

## Подключение ДС — одна строка в `<head>`
```html
<script src="https://iiko-ds.github.io/DS/connect.js" defer></script>
```
Так подключена самая свежая страница репо (`vneshnee-menyu.html`); вариант для локального клона — `../DS/connect.js`.
connect.js сам подтягивает `components-web/font.css`, `tokens.css`, `styles.css`, `components/index.css`, `Checkbox_DS/checkbox*.css`, `fixes.css`, Material Icons, организмы `app-header` (+ `app-right-panel`) и `app-sidenav`, и создаёт обёртку `.panel > .frame`, перенося туда содержимое `<body>`. Флаги: `data-no-header`, `data-no-sidenav`, `data-mobile`, `data-molecules="a,b"`.
Итог: страница выглядит как настоящий экран продукта (шапка + боковое меню) — именно это и показывать.

## Обязательные правила сборки (DS/AGENTS.md)
- Только классы `ds-*` и токены `var(--ds-…))`. Свои классы — лишь обвязка раскладки, и с УНИКАЛЬНЫМ префиксом: перед вводом проверить grep'ом по ДС и прототипам (в сессии 15.10.2026 свободен был `bn-`).
- Макет задаёт структуру и тексты, ДС — внешний вид: капс, цвета, радиусы, паддинги макета на компоненты НЕ переносить.
- 2+ однотипных действия → `ds-btn-group ds-btn-group--horizontal` (второстепенные слева, главная последняя справа).
- Правка поверх компонента — только при реальном пробеле ДС, с комментарием `/* косяк ДС: … */`.
- Шапка файла — комментарий: что за экран, из какой задачи/вики, какие компоненты ДС взяты, что своё (обвязка), какие данные вымышлены.

## Проверенные куски разметки
Таблица (полоса → ячейки):
```html
<div class="ds-table" role="table">
  <div class="ds-table-header-row" role="row">
    <div class="ds-table-header-cell" role="columnheader">
      <span class="ds-table-header-cell__label">Название</span>
      <span class="ds-table-header-cell__icon material-icons">arrow_downward</span>
    </div>
  </div>
  <div class="ds-table-content-row" role="row">
    <div class="ds-table-content-cell" role="cell"><span class="ds-table-content-cell__label">Биг хит</span></div>
    <div class="ds-table-content-cell" role="cell"><span class="ds-table-content-cell__element">…чипы/кнопки…</span></div>
  </div>
</div>
```
- Слот для компонентов внутри ячейки — `__element` (`__label` — текст, `__icon` — иконка). Паддинг ячейки 8 — всегда, он на ячейке, содержимое только внутрь.
- **Косяк ДС:** полосы свёрстаны `flex-direction:column` + `width:fit-content` → таблица разваливается в столбик. Обвязкой развернуть: `.ds-table .ds-table-header-row, .ds-table .ds-table-content-row{flex-direction:row;width:100%}` и задать `min-height:calc(var(--ds-size-9x) + 2*var(--ds-space-2x) + 2*var(--ds-size-0-25x))` — без этого строки разъезжаются по высоте.

Многозначная ячейка (меню/места при 1:N) — чипы + «ещё N»:
```html
<span class="ds-chips ds-chips--s ds-chips--outlined"><span class="ds-chips__label">Киоск: основное · v12</span></span>
<span class="ds-chips ds-chips--s ds-chips--outlined bn-more" role="button" tabindex="0">ещё 2</span>
```
Чип с крестиком: внутрь `.ds-chips` — `<span class="ds-chips__close material-icons" role="button" tabindex="0" aria-label="Убрать">close</span>`.

Мультиселект-поле (фильтр/форма): `.ds-chips-input` → `__label` + `__frame` > `__content` (внутри чипы). Ширину задаёт обвязка (в прототипах 280px).

Аккордеон-группировка: `.ds-expansion` [+ `--open`] → `__header` (`__title`, `__actions`, `__arrow` = `keyboard_arrow_down`) + `__content` [`ds-expansion__content--no-padding` — когда внутри таблица]. Свёрнутое состояние = без `--open` (контент прячет CSS), клик по шапке — поведение страницы.

Одиночный селект: `.ds-select-form ds-select-form--populated` > `__input` > `__input-frame` > `__stack` (`__label` над `__value`) + `__icon` `keyboard_arrow_down`; полю нужны строки обвязки (label 12/16 серый, value 16/20, иконка 20) — см. `vneshnee-menyu.html`.
Круглый поиск: `<button class="ds-search ds-search--xs"><span class="ds-search__icon material-icons">search</span></button>`.
Чекбокс: `<label class="ds-checkbox"><input class="ds-checkbox__input" type="checkbox"><span class="ds-checkbox__box"></span></label>`.
Тумблер: `.ds-slide-toggle` > `__row` > `__input` + `__track` + `__title`.

## Проверка перед показом (обязательно)
Открыть файл в браузере и снять снимок — как обычный прототип:
```python
new_tab("file:///C:/Users/<user>/GitHub/Anders7Rusk/iiko-ds-prototypes/<файл>.html"); wait_for_load()
print(js("(() => { const s=[...document.styleSheets].map(x=>x.href||'inline'); return 'DS-loaded: '+s.filter(h=>h.includes('iiko-ds.github.io')).length; })()"))
print(capture_screenshot())
```
Смотреть снимок зрением: ДС подхватилась (12+ таблиц стилей с iiko-ds.github.io), шапка и боковое меню на месте, таблица — строкой, а не столбиком; низ страницы (свёрнутые группы, счётчик) — вторым снимком после `window.scrollTo(0, document.body.scrollHeight)`.
Горизонтальную прокрутку убирать подгонкой ширин колонок: сумма ≤ ширины кадра минус паддинги (в кадре ~1620 сумма колонок 1500 помещается, 1560 — уже ползла полоса).
Показ владельцу: `::preview{file="<абсолютный путь>"}` отдельной строкой + путь текстом; оставшуюся вкладку Chrome упомянуть одной фразой.

## Что ловилось
- Кириллица в `browser_exec` роняет харнесс (`UnicodeDecodeError: 0xce`) — код страницы только ASCII, русский текст в ответе.
- Внутренние ресурсы (вики) недоступны `web_extract`/curl без сессии — читать браузером владельца, см. `references/internal-wiki-access.md`.
- Сначала показать структуру текстом (колонки, что где), макет — после «нужен макет».
