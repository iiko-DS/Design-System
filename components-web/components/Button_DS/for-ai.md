# Button — выжимка для сборки прототипов

Источник: страница гайда `components-web/components/Button_DS/preview.html` и описание набора
`Button` `17022:63091` в Figma. Файл генерируется для ИИ: по нему собирают прототип из компонентов ДС,
не выдумывая свои кнопки.

## Что это и когда использовать

Кнопка **запускает действие на текущей странице**: сохранить, добавить, удалить, отправить.
Это не переход и не запоминание выбора.

- Действие происходит сейчас и заканчивается — кнопка.
- **Одно главное действие на область** (шапка раздела, подвал панели, диалог).
- Акцентная заливка на область **одна**; остальным действиям вес ниже.
- В области может не быть главного действия — тогда акцентной может не быть ни одной кнопки.

## Когда нельзя — брать другой компонент

| Ситуация | Компонент |
|---|---|
| Перейти по адресу, в том числе внешнему | ссылка (`Text / UI Link`) |
| Выбрать «нажата / не нажата» и запомнить | `Button toggle` |
| Действие одной иконкой без подписи | `Button icon` |
| Несколько действий рядом (2 и больше) | `Button group` |
| Сортировка и фильтр в шапке таблицы | иконка (`Icon size`) |
| Пункт в выпадающем меню | `Menu item` |

Кнопка **не хранит состояние**: после нажатия возвращается в Default.

## Варианты и классы

Роль задаётся парой «стиль + тип»: `Filled` — заметная, `Outlined` — второй план, `Text` — без фона.

| Роль | Классы |
|---|---|
| Главное действие (Accent Filled) | `ds-btn ds-btn--m ds-btn--accent ds-btn--filled` |
| Рядом с главным (Neutral Outlined) | `ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined` |
| Мелкое действие в полосе и строке (Neutral Text) | `ds-btn ds-btn--m ds-btn--neutral ds-btn--text` |
| Приём, согласование (Positive) | `ds-btn ds-btn--m ds-btn--positive ds-btn--filled` |
| Внимание, но обратимо (Warning) | `ds-btn ds-btn--m ds-btn--warning ds-btn--filled` |
| Необратимое действие (Negative) | `ds-btn ds-btn--m ds-btn--negative ds-btn--filled` |

- `Negative Filled` — **только в диалоге подтверждения**; в полосе и строке — `ds-btn--negative ds-btn--text`.
- `Positive`, `Warning`, `Negative` не считаются «вторым акцентом»: цвет отвечает за смысл действия,
  а не за важность.
- Цвет отвечает за смысл; **иерархию задаёт стиль, а не размер**.

## Размеры и метрики

| Размер | Высота | Где |
|---|---|---|
| `ds-btn--m` | 36 px | шапка раздела, панель, форма |
| `ds-btn--s` | 28 px | плотные полосы, меню, баннеры |
| `ds-btn--xs` | 24 px | строки таблиц и ячейки |

- Высота — по содержимому: подпись и отступы; иконка в слоте высоту не меняет.
- Иконка внутри — слот `ds-btn__icon`: 5x (20 px) у M, 4x (16 px) у S и XS; затем подпись `ds-btn__label`.
- Между кнопками в группе — `gap: 8 px` из токена. Своих `margin` между кнопками не ставят.
- Группа — `ds-btn-group ds-btn-group--horizontal`; внешние отступы — `ds-btn-group--margins`.

## Состояния и поведение

Пять состояний: `Default`, `Hover`, `Press`, `Disable`, `Loading` — все реализованы стилями ДС.

- `Hover` — подложка, `Press` — темнее; текст и иконка цвет не меняют.
- `Disable` — действие недоступно (`disabled`), кнопка не нажимается.
- `Loading` — по нажатию кнопка уходит в загрузку и возвращается; повторное нажатие в это время не срабатывает.
- Клавиатура: фокус виден обводкой 2 px, Enter и пробел нажимают.

## Тексты

- Подпись называет действие **в совершённом виде**: «Сохранить», «Создать», «Удалить» —
  понятно, что произойдёт и когда закончится.
- Не «Сохранять» (непонятно, когда закончится) и не «ОК» (не называет действие).
- Подпись не переносится и не обрезается: ширина кнопки ≥ ширины текста.
- Диалог подтверждения спрашивает буквально: «Удалить 4 позиции», а не «Да».

## Доступность

- Это `<button type="button">`; для отправки формы — `type="submit"`.
- У кнопки-иконки без подписи обязателен `aria-label`.
- `Disable` — атрибут `disabled`, не только серый цвет.
- Фокус не убирать: обводка 2 px акцентного цвета.

## Как нельзя

- Две акцентные заливки в одной области — указателя «делай это» нет.
- Главное действие в середине или слева в группе: порядок читается как «главное — любое».
- `Negative Filled` в полосе или строке таблицы — красная заливка перетягивает внимание на весь экран.
- Четвёртая кнопка в группе — четвёртое действие уходит в меню «Ещё» или в иконку.
- Кнопка вместо ссылки для перехода — ломает привычку «кнопка = сделает».
- Подпись-вопрос («Сохранить изменения?») или команда («Сохрани») — подпись называет настройку/действие.

## Готовые скелеты

**A. Пара в подвале диалога** (второстепенное слева, главное последним справа):

```html
<div class="ds-btn-group ds-btn-group--horizontal" style="justify-content:flex-end">
  <button type="button" class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined">
    <span class="ds-btn__label">Отмена</span>
  </button>
  <button type="button" class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled">
    <span class="ds-btn__label">Сохранить</span>
  </button>
</div>
```

**B. Действия в шапке блока** (иконка + подпись, главное последним):

```html
<div class="ds-btn-group ds-btn-group--horizontal ds-btn-group--margins">
  <button type="button" class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined">
    <span class="ds-btn__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons">download</span></span></span>
    <span class="ds-btn__label">Выгрузить</span>
  </button>
  <button type="button" class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled">
    <span class="ds-btn__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons">add</span></span></span>
    <span class="ds-btn__label">Создать</span>
  </button>
</div>
```

**C. Строка таблицы** (XS, мелкое действие; необратимое — текстовое негативное):

```html
<div class="ds-btn-group ds-btn-group--horizontal">
  <button type="button" class="ds-btn ds-btn--xs ds-btn--neutral ds-btn--text">
    <span class="ds-btn__label">Изменить</span>
  </button>
  <button type="button" class="ds-btn ds-btn--xs ds-btn--negative ds-btn--text">
    <span class="ds-btn__label">Удалить</span>
  </button>
</div>
```

## Где смотреть живьём

- `#ex-header` — кнопки в шапке раздела
- `#ex-order` и `#ex-bulk` — полоса над таблицей
- `#ex-stoly` — заголовок блока
- `#ex-footer` — подвал панели
- `#ex-generate` — кнопка в строке с полем
- `#ex-dialog` — кнопки в модальном окне
- Разделы страницы: `#roles` (роли), `#accent`, `#group`, `#size`, `#text`, `#danger`, `#states`
