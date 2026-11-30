# Прототип-модалка по референсу (кейс «Подарок в день рождения», 2026-09-02)

Референс = модальный диалог (белая карточка по центру: шапка + тело + футер). Ключевые решения и вечные грабли.

## Контейнер модалки — каркас страницы, а НЕ `.ds-dialog-view`

Автоген `.ds-dialog-view` = фикс `width:500px`, `min-height:364px`, абстрактные
`__header/__content/__scroll/__footer/__action` БЕЗ паддингов — слишком грубо для диалога
с шапкой (заголовок + ✕) + табами + карточками. Собирать свой `.modal` (page-скелет) на токенах:

```css
.modal {
  width: 880px; max-width: 100%;
  background: var(--ds-color-dialog-background);
  border-radius: var(--ds-dialog-border-radius);
  box-shadow: var(--ds-shadow-shadows-12-dp-m);
  display: flex; flex-direction: column;
  max-height: calc(100vh - 72px);
}
.modal__head { display:flex; align-items:center; gap: var(--ds-space-4x); padding: var(--ds-space-4x) var(--ds-space-6x); }
.modal__title { flex:1; font-size: var(--ds-typography-header-font-size-s); line-height: var(--ds-typography-header-line-height-s); font-weight: var(--ds-typography-font-weight-medium); }
.modal__body  { flex:1; overflow:auto; padding: 0 var(--ds-space-6x) var(--ds-space-6x); display:flex; flex-direction:column; gap: var(--ds-space-4x); }
.modal__foot  { display:flex; align-items:center; justify-content:flex-end; gap: var(--ds-space-2x); padding: var(--ds-space-4x) var(--ds-space-6x); border-top:1px solid var(--ds-color-stroke-default); }
```
Оверлей: `position:fixed; inset:0; background:rgba(0,0,0,.45); display:flex; justify-content:center; overflow:auto`.
Внутри — только классы `ds-*` (banner/tabs/card/input/btn) + полевые скелеты из токенов. Сам `.modal*` —
раскладка, не компонент ДС.

## Набор подключаемых CSS (все с `?v=N`, свежий ключ на новом файле)
`tokens.css`, `components/components.css`, `button.css`, `button-icon.css`, `input.css`,
`navigation.css`, `card.css`, `toggle.css`.
⚠️ **Не забыть `button.css`** — `.ds-btn` (Очистить/Добавить/Отменить/Создать) живёт там; без него
«голые» кнопки. `nav`-табы и `.ds-banner` — в `navigation.css`, слайд-тумблер — в `toggle.css`,
`.ds-card` — в `card.css`, `.ds-input` — в `input.css`, иконка-кнопка — в `button-icon.css`.

## Составные контролы (все собраны из DS примитивов)
- **Селект** («Тип подарка: Блюдо») = `.ds-input--m` + `.ds-input__icon` (`arrow_drop_down`): лейбл сверху,
  значение, стрелка справа.
- **Даты** = те же `.ds-input--m` + `.ds-input__icon` (`date_range`; отдельной `calendar` в библиотеке нет).
- **Счётчик (− N +)** = label + page-скелет `.stepper` (frame: border `--ds-color-stroke-default`,
  radius `--ds-radius-3x`, bg `--ds-color-shapes-default-variant`, h40) с кнопками `.stepper__btn`
  (28×28, bg `--ds-color-shapes-hover`, hover `--ds-color-shapes-disable`) + значение.
- **Таблица позиций** (Тип номенклатуры | Название | Артикул | Размер) — НЕ автоген `.ds-table-*`
  (автоген row = flex-column, `width:fit-content` → разваливается). Собрать семантический `<table>`:
  thead bg `--ds-color-table-row-header-background-header` (#F0F5FF), вес 500; tbody
  `border-top:1px solid var(--ds-color-stroke-default)`; ячейки `padding:var(--ds-space-2x) var(--ds-space-3x)`.
- **Кнопки-строки** («Очистить»/«Добавить») = `.ds-btn--m --accent --outlined` + `.ds-btn__icon` (`add`).
- **Инфо-плашки**: зелёная — `.ds-banner--positive`, синяя («персональная рекомендация») — `.ds-banner--accent`,
  иконка `info`. На референсе у синей панели значок «✨» — в ДС его нет → взята `info` (отмечено юзеру как решение).
- **Футер**: `Отменить` = `.ds-btn--m --neutral --text`, `Создать` = `.ds-btn--m --accent --filled`.

## Вечные грабли
1. **Иконки в flex-родителе схлопываются 20→16px без `flex-shrink:0`** (Pitfall 43). Счётчик `−/+` (remove/add)
   обязаны иметь `flex-shrink:0`, иначе измеряешь 16px при CSS 20px. Диагностика: CSS-правило есть (20px),
   computed 16px → это сжатие, не отсутствие правила.
2. **SVG инлайнить `fill="currentColor"`** (не хардкодить `#616161`) — наследует цвет компонента
   (`.ds-input__icon` → #616161, `.ds-btn--accent--outlined` → #448AFF).
3. **Вкладка «Рассылка»** без контента на референсе — не выдумывать (закон); в прототипе только переключает
   активное подчёркивание.
4. **Эмодзи-плейсхолдеры (🍽️/☕)** в «Тип номенклатуры» — это картинки товаров (контент), не иконки ДС;
   допустимо как плейсхолдер, помечать.

## Проверка (без скриншотов, RULES §7)
`browser_console`: `docOverflowX===0`; цвета баннеров/активного таба/шапки таблицы из токенов
(`#448AFF`, `#EBFBF2` positive, `#F0F5FF` accent/thead); `document.fonts.check('500 20px Roboto')===true`;
`invisibleIcons===0`; ширина модалки 880; счётчики (2→3, клампится 0); табы переключаются — читать цвет
после transition (~200ms), иначе ловишь #333 в середине перехода. Финально — открыть сетевой URL и снять те же computed.
