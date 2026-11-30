# Форм-модалка iiko — компоненты сверху вниз, замеры, грабли

Сессия 2026-09-02. Референс — модалка настройки акции «Подарок в день рождения» (скриншот юзера).
Собран `prototypes/birthday-gift.html`. Уроки применимы к любым форм-модалкам iiko (конфиг/настройки).

## Компоненты сверху вниз (юзер просил именно этот список)

| Зона | Компонент ДС / каркас | Примечание |
|---|---|---|
| Модалка | `.modal` + `.modal-overlay` | каркас: белая карточка, r12, тень `--ds-shadow-shadows-12-dp-m`, затемнение |
| Заголовок | `.modal__title` | **20px/500** (header-s), тёмный #333 |
| Кнопка закрытия | `.ds-btn-icon --m --neutral --text` | **класс `.ds-btn-icon`, НЕ `.ds-button-icon`**; голый серый ✕, фон прозрачный, #616161 |
| Табы | `.ds-tabs` + `.ds-tab` / `.ds-tab--active` | Lvl1: 16px/500, актив = #448AFF + 2px подчёркивание, лента 1px #E0E0E0 |
| Зелёная плашка | `.ds-banner --positive --horizontal` + `__text` | **БЕЗ `__icon`** — на референсе иконки нет |
| Карточка | `.ds-card --outlined` + `__header`/`__content` | r8, рамка 1px #E0E0E0, bg white |
| Тумблер | `.ds-slide-toggle` (checked) | `__row/__input/__track/__title`, текст справа от трека |
| Текстовое поле | `.ds-input --m` | `__frame/__content/__label`(12px, #616161)/`__field`(16px, #333); рамка 1px #E0E0E0, bg #F8F9FC, r12 |
| Поле-дата | `.ds-input --m` + `ds-input__icon` (date_range) | иконка календаря справа, 20px, #616161 |
| Счётчик (число) | каркас `.field` + `.stepper` (− value +) | иконки remove/add **20px, `flex-shrink:0`** (иначе flex сжимает в 16px/0) |
| Поле-select | `.ds-input --m` + `ds-input__icon` (arrow_drop_down) | Select form = Input + стрелка (не автоген `.ds-select-form`) |
| Кнопки «Очистить/Добавить» | `.ds-btn --m --neutral --outlined` | **нейтральные**, у обеих `__icon`(add)+`__label` |
| Подарочные позиции | `.toolbar-row` (`.toolbar-title` 16px/500) + `.card-subtitle` | каркас |
| Таблица | каркас `.pos-table` на токенах | шапка `--ds-color-table-row-header-background-header` (#F0F5FF), текст 14/500 |
| Ячейка «Тип/Размер» | `.pos-cell` + `.pos-drop` (arrow_drop_down) | каркас |
| Синяя плашка | `.ds-banner --accent --horizontal` + `__icon`(info) + `__text` | «персональная рекомендация»; bg #F0F5FF |
| Футер | `.modal__foot` | `.ds-btn --neutral --outlined` («Отменить») + `.ds-btn --accent --filled` («Создать»), оправдание flex-end |

## Замеренные значения / грабли (все пойманы юзером — не повторять)

1. **Секционные заголовки карточек = 16px/500 (body-m)**, НЕ дефолт `.ds-card__title` (20px header-s).
   Замер тёмного экстента: страница 17px (=20px), секции 13px (=16px). Переопределять локально:
   `.card-title-row .ds-card__title { font-size: var(--ds-typography-body-font-size-m);
   line-height: var(--ds-typography-body-line-height-m); font-weight: var(--ds-typography-font-weight-medium); }`
   Заголовок СТРАНИЦЫ остаётся 20px. Это же поведение уже в `receiving.html`/`production-settings.html`.
2. **Класс кнопки-иконки — `.ds-btn-icon`, а НЕ `.ds-button-icon`.** В тексте SKILL.md имя было с
   `-button-` (исправлено в 3 местах). Неверный класс = кнопка получает НОЛЬ стилей из `button-icon.css`
   → падает в дефолтный браузерный вид (квадрат с рамкой и символом) — видно как «иконка в рамке».
   Проверять `components/button-icon.css`: `.ds-btn-icon--{m|s|xs}` × `--{accent|neutral|positive|negative|warning}` × `--{filled|outlined|text}`.
3. **Баннер может быть текстом БЕЗ иконки**: `.ds-banner--positive --horizontal` только с `__text`,
   если на референсе нет иконки. Не добавлять `info`-иконку «на всякий случай» — юзер счёл это
   «лишняя иконка от себя».
4. **Neutral vs Accent для outlined**: вторичные кнопки (`Отменить`, `Очистить`, `Добавить`) =
   `.ds-btn --m --neutral --outlined` (рамка #E0E0E0, текст #333); primary (`Создать`, `Сохранить`) =
   `.ds-btn --m --accent --filled`. Не красить secondary синим по умолчанию.
5. **Паддинги карточек под макет форм-модалки**: по бокам **16px** (не DS-дефолт 24), сверху заголовка
   ~20px, снизу контента ~20px. Scoped override:
   `.modal .ds-card__header { padding: 20px 16px 8px; }`,
   `.modal .ds-card__content { padding: 8px 16px 20px; }`.
6. **Иконки товаров/продуктов в таблице — это КОНТЕНТ, не иконки ДС.** Если в файле иконок ДС нет
   нужной (блюдо/тарелка/чашка) — НЕ выдумывать и не подставлять эмодзи (юзер: «эмодзи от себя»).
   Либо убрать и оставить «Товар ▼», либо спросить ассет.
7. **Не выдумывать контент нераскрытых вкладок** («Рассылка» на референсе не раскрыта) — tab остаётся,
   контента нет; не рисовать пустую/придуманную панель.
8. **Иконка-«звёздочка» ✨ на синей плашке** — в ДС нет; стоял `info`. Пока asset не дали — честно
   пометить как замену, не выдумывать SVG.

## Проверка (правило 7 — без скриншотов, computed/DOM)

- Заголовки: `getComputedStyle(t).fontSize` → секции `16px`, страница `20px`.
- Кнопка-иконка: `getComputedStyle(closeBtn).backgroundColor` → `rgba(255,255,255,0)`,
  `borderColor` → `rgba(0,0,0,0)` (голый символ), `svg` 20px, цвет #616161.
- Футер «Отменить»: `borderColor` должен быть `rgb(224,224,224)` (outlined), НЕ прозрачный (text).
- Банеры: positive `#EBFBF2`, accent `#F0F5FF`.
- `document.documentElement.scrollWidth - clientWidth` = 0 (нет горизонтального скролла).
