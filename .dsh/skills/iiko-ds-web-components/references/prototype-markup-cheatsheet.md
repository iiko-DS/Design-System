# Шпаргалка разметки компонентов ДС (для сборки прототипов)

Источники: `iiko-ds-spec.md` («Разметка» + сводная таблица классов/слотов) и живые прототипы
`iiko-ds-prototypes` (`figma-74xx.html`). Перед сборкой всё равно сверяться со спекой (закон «инструкция одна»).
Это выжимка для быстрого старта, собрана 2026-09-18 из реальной работы.

## Классы и слоты (топ для типового экрана)

| Компонент | Класс + модификаторы | Слоты |
|---|---|---|
| Button | `ds-btn` / `--m --s --xs` / `--accent --neutral --negative --positive --warning` / `--filled --outlined --text --disabled` | `__icon` `__label` |
| Button group | `ds-btn-group` / `--horizontal --vertical --margins` | — |
| Button-icon | `ds-btn-icon` (модификаторы те же) | `__icon` |
| Input | `ds-input` / `--m --s --xs` / `--error --disabled` | `__label` `__frame` `__field` `__icon` `__support` |
| Checkbox | `ds-checkbox` / `--error --disabled` | `__input` `__box` `__label` |
| Radio | `ds-radio` / `--error --disabled` | `__input` `__box` `__label` |
| Badge | `ds-badge` / `--accent --counter --negative --point --positive --warning` | — |
| Tabs | `ds-tabs` / `--lvl2`; `ds-tab` / `--active --disabled` | `__counter` `__icon` |
| Divider | `ds-divider` / `--dashed --lite --m --l --disable --selected` | — |
| Banner | `ds-banner` / `--accent --positive --warning --negative --neutral` / `--horizontal --vertical` | `__icon` `__text` `__row` `__buttons` |
| Card | `ds-card` / `--filled --outlined --shadow --custom` | `__header` `__title` `__label-up/down` `__content` `__divider` `__footer` |
| Expansion | `ds-expansion` / `--open --disabled --info` | `__header` `__title` `__arrow` `__actions` `__content` |
| Stepper | `ds-stepper` (`__divider`); `ds-step` / `--selected --disabled --error --bg` | `__num` `__icon` |
| Slide toggle | `ds-slide-toggle` / `--disabled --error` | `__row` `__input` `__track` `__title` |
| Status | `ds-status` / `--neutral --accent --positive --warning --negative --contrast-1..4` / `--filled --text` | `__label` |
| Search | `ds-search` / `--s --xs` | `__icon` |
| List item | `ds-list-item` / `--disabled` | `__icon` `__content` `__label` `__element-left/right`; `__label-up/down` — ⚠️ полоски-заглушки (НЕ текст) |
| Table | `ds-table`; `ds-table-header-row` + `ds-table-header-cell__label`; `ds-table-content-row` + `ds-table-content-cell` | — |
| Snackbar | `ds-snackbar` / `--light --dark --single --complex` | `__icon` `__label` `__button` |
| Sidenav | `ds-sidenav-control` / `--collapsed --expanded`; `ds-sidenav-header/footer` | `__icon` `__label` |
| Dialog | `ds-dialog-view` / `ds-dialog-header` / `ds-dialog-content` / `ds-dialog-footer` | см. журнал уроков §4 (попап) |
| Иконки | `material-icons` по имени (`search`, `restart_alt`, `open_in_new`…), без SVG-кода | — |

> ⚠️ **Полоски-заглушки:** у `ds-list-item__label-up/__label-down/__text` (и аналогов в `ds-menu-item`) в автогене
> прописан `background`, а не цвет текста — положенный туда текст выглядит серым бруском («подписи-полоски»,
> 2026-09-18). Текст — только в слоты с текстовыми стилями (`__label` и т.п.).

## Живые примеры (проверено в бою)

```html
<!-- кнопка с иконкой -->
<button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" type="button">
  <span class="ds-btn__icon material-icons" aria-hidden="true">add</span>
  <span class="ds-btn__label">Создать сервер</span>
</button>

<!-- 2+ кнопки → группа; зазор только токеном, свой gap не ставить -->
<div class="ds-btn-group ds-btn-group--horizontal"> …кнопки… </div>

<!-- статус-чип -->
<span class="ds-status ds-status--positive ds-status--filled"><span class="ds-status__label">Работает</span></span>

<!-- поиск с инпутом внутри (как в figma-прототипах) -->
<div class="ds-search">
  <span class="ds-search__icon material-icons" aria-hidden="true">search</span>
  <input type="text" placeholder="CRM ID, UID, домен…" style="border:none;outline:none;background:transparent;flex:1;font:inherit">
</div>

<!-- строка списка: иконка + label + правый элемент -->
<div class="ds-list-item">
  <span class="ds-list-item__icon material-icons" aria-hidden="true">restart_alt</span>
  <div class="ds-list-item__content" style="flex:1">
    <span class="ds-list-item__label">Перезапуск · romashka-01.iiko.it</span>
    <!-- ⚠️ Вторую строку (подпись) НЕ выводить через __label-up / __label-down / __text:
         в автогене это ПОЛОСКИ-ЗАГЛУШКИ (background вместо цвета текста) → серый брусок.
         Подпись — текстовым слотом; способ уточнить по спеке List_DS (баг 2026-09-18). -->
  </div>
  <span class="ds-list-item__element-right">…статус/шеврон…</span>
</div>

<!-- таблица: колонки раскладывать своей обвязкой (c-domain и т.п.), ячейки — компонентными классами -->
<div class="ds-table">
  <div class="ds-table-header-row"><div class="ds-table-header-cell c-domain"><span class="ds-table-header-cell__label">Домен</span></div>…</div>
  <div class="ds-table-content-row"><div class="ds-table-content-cell c-domain">a.iiko.it</div>…</div>
</div>

<!-- степпер (план операции в диалоге) -->
<div class="ds-stepper">
  <button class="ds-step ds-step--selected" type="button"><span class="ds-step__num">1</span><span>Остановка</span></button>
  <span class="ds-stepper__divider"></span>
  <button class="ds-step" type="button"><span class="ds-step__num">2</span><span>Запуск</span></button>
</div>
```

## Каркас страницы-прототипа (черновой)

- Экраны — `<section class="view">`, переключение классом `view--active`; вкладки — `ds-tab--active` + панель
  `.tab-on`; диалог — оверлей `.dlg-wrap--open`; снекбар — класс показа. Ванильный JS ~60 строк, без фреймворков.
- Обвязка раскладки своими классами РАЗРЕШЕНА (rail / topbar / grid / метрики / логи / оверлеи). Значения обвязки —
  в духе ДС: rail `#263136`, акцент `#448AFF`, рамки `#E0E0E0`, текст `#333 / #616161 / #9E9E9E`, радиусы 12/8.
- Плотность как у настоящего экрана: 4–5 строк в списках, метрики-карточки, счётчики в заголовках; без пустых зон
  (см. `references/prototype-delivery-org-context.md` §5).
- Ссылки на ДС — только по канону из `references/prototype-delivery-org-context.md` §2 (fixes.css — последним).

## Проверка перед сдачей (без скриншотов)

1. **Классы vs ДС** (ничего не выдумано):
   `python3 /opt/data/skills/design/iiko-ds-web-components/scripts/check_ds_classes.py <file.html>`
2. **browser_console** на `file://`-странице (клон ДС рядом):
   - `[...document.styleSheets].map(s => s.href || 'inline')` — какие CSS реально подключились (все 5 файлов ДС + иконки);
   - `getComputedStyle(document.querySelector('.ds-btn--accent')).backgroundColor` → `rgb(68, 138, 255)`;
   - клики: `.js-nav[data-view]` / `.ds-tab[data-tab]` / открыть диалог / «Запустить» → снекбар — проверить классы состояний;
   - `document.documentElement.scrollWidth > window.innerWidth` → должно быть `false` (нет горизонтального переполнения).
3. Скриншоты — только по прямому разрешению юзера (RULES). Без скрина — DOM/computed/console-проверки обязательны.
