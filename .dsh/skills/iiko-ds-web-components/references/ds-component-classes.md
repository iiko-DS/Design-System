# Классы ДС — конспект: модификаторы и слоты (для сборки экранов)

Источники: `iiko-ds-spec.md` (секции компонентов; сводная таблица «классы/модификаторы/элементы»), `components/<Имя>_DS/*.css`, живые прототипы `iiko-ds-prototypes/figma-*.html`. Классы в разметке — только эти (`ds-*`); обвязка раскладки — своя; значения — токенами `--ds-*`.

## Сводная таблица (класс · модификаторы · слоты `__`)

| Класс | Модификаторы | Слоты |
|---|---|---|
| `ds-btn` | `--m` `--s` `--xs` `--accent` `--filled` `--outlined` `--text` `--neutral` `--positive` `--negative` `--warning` `--disabled` | `__icon` `__label` |
| `ds-btn-group` | `--horizontal` `--vertical` `--margins` (для футеров) | — |
| `ds-btn-icon` / `ds-btn-icon-group` | те же, что у btn / `--vertically` | `__icon` |
| `ds-input` | `--m` `--s` `--xs` `--error` `--disabled` | `__label` `__frame` `__field` `__content` `__icon` `__hint` `__support` `__support-row` `__stepper` |
| `ds-checkbox` / `ds-radio` (+ группы `-group --horizontal/--vertical`) | `--error` `--disabled` | `__box` `__input` `__label` `__support` |
| `ds-badge` | `--accent` `--counter` `--negative` `--point` `--positive` `--warning` | — |
| `ds-status` | `--neutral` `--accent` `--positive` `--warning` `--negative` `--contrast-1..4` `--filled` `--text` | `__label` `__icon` `__info` `__content` `__element-left/right` |
| `ds-tabs` / `ds-tab` | `--lvl2` / `--active` `--disabled` | tab: `__counter` `__icon` |
| `ds-divider` / `ds-divider-line` | `--dashed` `--disable` `--l` `--lite` `--m` `--selected` | — |
| `ds-banner` | `--accent` `--neutral` `--positive` `--warning` `--negative` `--horizontal` `--vertical` | `__icon` `__text` `__row` `__buttons` |
| `ds-card` | `--custom` `--filled` `--outlined` `--shadow` | `__header` `__title` `__content` `__divider` `__footer` `__footer--right` `__footer__action` `__label-up/down` |
| `ds-expansion` (панель) | `--open` `--info` `--disabled`; шапка-группа `ds-expansion-group-panel --collaps/--expand` | `__header` `__title` `__arrow` `__icon` `__actions` `__content` `__content--no-padding` |
| `ds-stepper` / `ds-step` | step: `--selected` `--disabled` `--error` `--bg`; `ds-stepper-button` | stepper: `__divider`; step: `__num` `__icon` |
| `ds-slide-toggle` | `--error` `--disabled` | `__row` `__input` `__track` `__title` `__icon` `__support` |
| `ds-search` | `--s` `--xs` (M — базовая) `--disabled` | `__icon` `__label` `__text` `__divider` `__right-icon` |
| `ds-list-item` | `--disabled` | `__icon` `__label` `__label-up/down` `__text` `__element-left/right` `__checkbox` `__content` |
| `ds-snackbar` | `--single` `--complex` `--dark` `--light` | `__label` `__icon` `__body` `__content` `__button` `__element-right` `__progress` |
| `ds-chips` / `ds-chips-group` (+ `ds-chips-input`) | `--filled` `--outlined` `--s` | `__label` `__icon` `__close` `__add` `__chip-container` `__chip-text` |
| `ds-table` + `ds-table-header-row` / `ds-table-header-cell` / `ds-table-content-row` / `ds-table-content-cell` / `ds-table-footer` / `ds-table-2-lvl` | `--disabled`; ячейки-элементы `ds-element-cell --text-ui/--checkbox/--slide-toggle/--status/--cell-input/--button-icon/--icon-size` | header-cell: `__label` |

Прочее: `ds-sidenav-control` (`--collapsed/--expanded`, слоты `__icon` `__label` `__content` `__divider`), `ds-sidenav-header/footer`, `ds-element-sidenav`, `ds-dialog-view/header/content/footer`, `ds-field-label`, `ds-hint-container` + `ds-hint-content` (тултипы).

## Живые примеры разметки (из эталонных прототипов)

```html
<!-- Кнопки: группа --margins — в футерах/панелях, обычная — в тулбарах -->
<div class="ds-btn-group ds-btn-group--horizontal ds-btn-group--margins">
  <button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined" type="button"><span class="ds-btn__label">Отмена</span></button>
  <button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" type="button"><span class="ds-btn__label">Создать</span></button>
</div>

<!-- Иконочная кнопка; иконка — Material Icons по имени -->
<button class="ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--text" type="button" aria-label="Назад">
  <span class="ds-btn-icon__icon material-icons" aria-hidden="true">arrow_back</span>
</button>

<!-- Статус-чип (например «Редактирование») -->
<span class="ds-status ds-status--warning ds-status--filled"><span class="ds-status__label">Редактирование</span></span>

<!-- Поиск: круг (--xs), по клику разворачивается в поле (M) -->
<div class="ds-search ds-search--xs js-search" id="search">
  <span class="ds-search__icon material-icons" aria-hidden="true">search</span>
  <input class="js-search__input" type="text" placeholder="Поиск" aria-label="Поиск" hidden>
</div>

<!-- Вкладки карточки -->
<div class="ds-tabs" role="tablist" aria-label="Разделы карточки">
  <button class="ds-tab" type="button" role="tab" aria-selected="false">Основная информация</button>
  <button class="ds-tab ds-tab--active" type="button" role="tab" aria-selected="true">Прайс-лист</button>
</div>

<!-- Шаги (степпер) -->
<div class="ds-stepper">
  <button class="ds-step ds-step--selected" type="button"><span class="ds-step__num">1</span><span>Общие настройки</span></button>
  <span class="ds-stepper__divider"></span>
  <button class="ds-step" type="button"><span class="ds-step__num">2</span><span>Создание заказа</span></button>
</div>

<!-- Тумблер -->
<label class="ds-slide-toggle">
  <span class="ds-slide-toggle__row">
    <input type="checkbox" class="ds-slide-toggle__input">
    <span class="ds-slide-toggle__track"></span>
    <span class="ds-slide-toggle__title">Только с ошибками</span>
  </span>
</label>

<!-- Таблица -->
<div class="ds-table" role="table">
  <div class="ds-table-header-row" role="row">
    <div class="ds-table-header-cell" role="columnheader"><span class="ds-table-header-cell__label">Название</span></div>
  </div>
  <div class="ds-table-content-row" role="row">
    <div class="ds-table-content-cell" role="cell">…</div>
  </div>
</div>
```

## Грабли

- Две и более кнопки — всегда `ds-btn-group`; зазор — только токеном, свой `gap`/`margin` кнопкам не задавать. Порядок: второстепенные слева, главная — последняя.
- У полей текст «липнет» к рамке, если собирать без `__frame`/`__label` по спеке — сверять разметку секции компонента в спеке.
- Модификаторы пишутся сразу на класс (`ds-status ds-status--warning ds-status--filled`), состояние — через атрибут `disabled`/класс `--disabled`.
