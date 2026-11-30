# Form field input — план страницы-гайда `preview.html`

**Дата:** 26.11.2026, МСК.
**Ключ:** `form-field-input`.
**Вход:** `.dsh/guides/form-field-input/facts.md` (26.11.2026), `components-web/guide/briefs/form-field-input.md`, `.dsh/guides/figma/form-field-input/figma-tree.txt`, код `components-web/components/Form-Field-Input_DS/`, `components-mobile/`, `components-web/guide/guide.css`, шаблон `_Guide-Template/preview.html`.
**Выход:** `components-web/components/Form-Field-Input_DS/preview.html`.
**Статус:** только план. `demo.html`, CSS компонентов, `tokens.css`, `fixes.css` не меняются; git-команд нет.

---

## 0. Каркас и техусловия

- Копия `_Guide-Template/preview.html` → `Form-Field-Input_DS/preview.html`; у `<body>` нет `data-guide-template`, `TODO` нет ни одного.
- `<title>` — «Form field input — гайд компонента ДС»; топбар «Form field input — гайд», справа «ДС · веб · компонент ДС».
- H1 `.g-title` — «Form field input»; `.g-title__date` — «Обновлён 26.11.2026» (дата снятия фактов).
- Лид (≥ 40 символов): что это, какие 9 разделов, откуда числа, где расхождения.
- «Содержание»: 9 H2 + подпункты `#anatomy-chain`, `#anatomy-parts`, `#behavior`, `#example-*` (6–7 штук).
- Порядок и названия H2 — как в шаблоне: Когда использовать / Анатомия / Варианты и размеры / Состояния и поведение / Примеры / Тексты и правила / Доступность и клавиатура / Мобильное поведение / Ссылки.
- «Открытые вопросы» — `aside.g-callout.g-callout--warning` в `#links` после списка ссылок.

### 0.1. CSS (порядок как в `demo.html:30-34`, плюс мобильный слой)

```html
<link rel="stylesheet" href="../../font.css">
<link rel="stylesheet" href="../../tokens.css">
<!-- ось размера мобильного слоя: [data-mode="mobile"] (modes.css:38-39) -->
<link rel="stylesheet" href="../../../components-mobile/modes.css">
<link rel="stylesheet" href="../../styles.css">
<link rel="stylesheet" href="../index.css">            <!-- index.css:15-16 → field-label.css + input.css -->
<link rel="stylesheet" href="../../../components-mobile/components/Form-Field-Input_DS/form-field-mobile.css">
<link rel="stylesheet" href="../../fixes.css">          <!-- п. 15 (XS-underline, текст Empty, Error-иконка, глиф 20), п. 16 (плейсхолдер) -->
<link rel="stylesheet" href="../../guide/guide.css">
<link rel="stylesheet" href="../../../icons/icons.css">
```

`input.css` и `field-label.css` уже в `components/index.css` — отдельно не тянуть (в отличие от Checkbox, здесь пробела подключения нет).
`fixes.css` обязателен: без п. 15 XS не станет подчёркиванием, без п. 16 плейсхолдер Empty будет #D6D6D6.

### 0.2. Скрипты

```html
<script src="../../../icons/icons.js" defer></script>
<script src="../../ds-patterns.js"></script>   <!-- initFloatLabel: подпись поднимается по фокусу, журнал №264 -->
<script src="../../guide/guide.js"></script>
<script>/* живой ввод: пример 2 (Empty) — только если нужен свой счётчик; базово хватает ds-patterns.js */</script>
```

`ds-patterns.js` подключается **после** разметки (он сам цепляется на DOMContentLoaded) и **до** inline-скриптов страницы. Он не трогает статичные образцы: у них нет `input.ds-input__field` (`ds-patterns.js:140`).

### 0.3. Свои стили страницы (`<style>`)

Только обвязка, не стили компонента:

```css
/* 1. ширина поля в примерах: .ds-input растягивается на 100% (input.css:13) */
.g-inp { width: 250px; max-width: 100%; }
/* 2. стендовая заморозка состояний — НЕ классы ДС (в компоненте только :hover/:focus-within).
      На стенде заморозка стоит на самом .ds-input, поэтому не срабатывает (журнал №311, §8.10);
      здесь — на обёртке. Значения — те же токены, что в demo.html:65-69. */
.g-fr { display: inline-block; }
.g-fr.st-hover .ds-input__frame { background: var(--ds-color-form-field-filled-hover-input-background-hover, #f5f5f5); border-color: var(--ds-color-form-field-filled-hover-border-color, #9e9e9e); }
.g-fr.st-hover .ds-input--xs .ds-input__frame { background: transparent; }        /* XS — только линия */
.g-fr.st-hover .ds-input--error .ds-input__frame { background: var(--ds-color-form-field-filled-error-input-background-hover, #f5f5f5); }
.g-fr.st-focus .ds-input__frame { border-color: var(--ds-color-form-field-filled-focus-border-color, #448aff); }
.g-fr.st-focus .ds-input__label { color: var(--ds-color-form-field-filled-focus-label-text-color, #448aff); }
/* 3. подложка иконки-кнопки 28×28 под глифом 20 (demo.html:71-85) */
.g-fr.st-icon-hover .ds-input__icon { position: relative; }
.g-fr.st-icon-hover .ds-input__icon::before { content:""; position:absolute; left:50%; top:50%; width:var(--ds-size-7x,28px); height:var(--ds-size-7x,28px); margin: calc(var(--ds-size-7x,28px)/-2) 0 0 calc(var(--ds-size-7x,28px)/-2); border-radius:50%; background: var(--ds-palette-neutral-100, #ebebeb); }
.g-fr.st-icon-hover .ds-input__icon > * { position: relative; }
/* 4. ряд состояний переносится на 375 */
.g-states { display: flex; flex-wrap: wrap; gap: 24px 32px; }
.g-state { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
.g-state__cap { font-size: 12px; line-height: 16px; color: var(--ds-color-text-secondary, #616161); }
/* 5. отбивки, чтобы примечание не прилипало к таблице/врезке */
.g-note + .g-spec, .g-note + .g-stage { margin-top: 24px; }
.g-links + .g-callout { margin-top: 24px; }
/* 6. «—» вместо отсутствующего варианта в матрице (M Empty × Focus в наборе нет) */
.g-none { display: flex; align-items: center; justify-content: center; width: 250px; height: 48px; color: var(--ds-color-text-secondary, #616161); font-size: 14px; }
```

## 1. `#when` — Когда использовать

- `.g-cap`: поле ввода — однострочный текст: название, сумма, телефон, адрес, e-mail; база для Select form, Datepicker и других полей (бриф §1, спека `iiko-ds-spec.md:1597-1599`).
- `.g-rules` (3 пункта): где уместно — формы и модалки (M), компактные панели (S), строки таблиц и ячейки (XS); поля формы (бриф §1).
- `.g-rules--no` (3 пункта): многострочный текст → Textarea; выбор из списка → Select; поле в таблице → Input cell (бриф §1); числа со стрелками → Input number (спека).
- Подтаблица «Чем отличается от соседних» — 5 строк: Textarea / Select / Input cell / Input number / Form field cell, с колонкой «Почему».

## 2. `#anatomy` — Анатомия

- `.g-cap`: разбор одного варианта по слоям Figma (`figma-tree.txt:2-32`).
- `#anatomy-chain` — `ol.g-chain` из 3 шагов, все с реальными id:
  1. **Input · 52670:7573** — набор 29 вариантов; внутри `Input Frame` 250×48/36/28.
  2. **Input Frame · 52777:18618** (инстанс в примерах) — рамка: бордер 1, радиус 12 (XS — 0), фон #F8F9FC (XS — прозрачный), паддинг 12/6-12/4-8, gap 8.
  3. **Input content + Element left/right + Support** — контент 170×40/24 (XS 178×20), иконки 20×20, строка Support 250×16 (`Text` 176×16 + `Hint` 74×16).
- `pre.g-tree` — дерево разметки: `.ds-input` → `__frame` → `__icon` / `__content`(`__label`+`__field`) / `__icon` → `__support`(`__support`+`__hint`), пометки «12/16», «16/24», «20×20».
- `#anatomy-parts` — таблица «Часть / Что это / Размер / источник»: рамка, label, поле, иконки, поддержка, hint, слоты. Все числа — с строками источника (`input.css:31-38`, `fixes.css:248`, Figma-узлы).
- `.g-note`: label у S/XS скрыт CSS (`input.css:87-88`) — это режим `No label up`, а не забытая подпись; Support и Hint — разные слоты (постоянная подсказка слева, уточнение справа).

## 3. `#variants` — Варианты и размеры

- `.g-cap`: оси набора Size / Variant / State, 29 вариантов, у M Empty нет фокусных (5 из 8), у S/XS нет Populated. Оси Size у набора нет как отдельного набора — размер это вариант той же оси.
- Таблица «Наборы и оси»: 1 строка — `Input` `52670:7573`, 29 вариантов, оси и значения; отдельно строка «M Empty — 5 состояний».
- **Матрица 4 колонки × 3 состояния** (Default / Focus / Error), статика, `role="img"` + `aria-label` у каждой клетки:
  - колонки: `M · Empty` (250×48), `M · Populated`, `S · No label up` (250×36), `XS · No label up` (250×28);
  - тексты клеток — как в Figma: «Label» / «Input text» (Empty — текст внутри 16/24 #616161, Populated — label 12/16 + значение 16/24);
  - клетка `M Empty × Focus` — `<span class="g-none">—</span>` с подписью «нет в наборе» (пробел Figma, не страницы);
  - Focus заморожен `.g-fr.st-focus`, Error — реальным классом `ds-input--error`.
- Таблица «Размеры»: M 48 / 12 (код 11) / 12 / #F8F9FC / label есть / 16-24; S 36 / 6-12 (код 5-11) / 12 / #F8F9FC / скрыт / 16-24; XS 28 / 4-8 (код 4-8-3-8) / 0 + нижняя линия / прозрачный / скрыт / 14-20. Колонки: Размер / Высота / Паддинги / Радиус / Фон / Label / Кегль.
- `.g-note`: «как выбрать» — M основной, S компактные панели, XS строки таблиц; Populated — со значением и подписью, Empty — пустое; No label up — только S/XS.

## 4. `#states` — Состояния и поведение

- `.g-cap`: 8 состояний Figma; в коде — `:hover`, `:focus-within`, `--error`, `--disabled`; замороzки `st-*` — обвязка страницы, не классы ДС.
- **Ряд 1 — M Populated, 6 клеток**: Default / Hover / Focus / Error / Error+Hover / Disable (статика, заморозка `.g-fr`).
- **Ряд 2 — M Empty, 5 клеток**: Default / Hover / Error / Error+Hover / Disable + подпись «фокусных нет в наборе».
- Таблица «Состояние → В Figma → Что меняется и чем задано»: 8 строк + строка «Focus (у M Empty)» = нет + «Press» = нет в вебе.
- `#behavior` — 6 пунктов: кликабельность/фокус на поле, а не на рамке; подпись вверх по фокусу — паттерн (`ds-patterns.js`), в компоненте нет; ошибка не перекрашивает рамку в фокус (порядок правил `input.css:138-157`); `aria-invalid`; очистка — слот, обработчика нет; счётчик/префиксы — нет.
- `.g-note`: hex — из компонентных токенов и аудита №311; заморозка на странице правильная (на стенде не работает — журнал №311).

## 5. `#examples` — Примеры (7 живых сценариев)

| # | id | Что | Живое? |
|---|---|---|---|
| 1 | `#example-filled` | M Populated с label и support: «Название ресторана», значение «Ромашка», support «Как в документах» | да: ввод, фокус, hover |
| 2 | `#example-empty` | M Empty с плейсхолдером «Введите название» (бриф §4.2) + статичный образец «Empty как в Figma» (Label 16/24 #616161) | да + статика |
| 3 | `#example-error` | M Populated Error: значение «-100», support «Сумма должна быть больше нуля»; hover → Error+Hover, фокус рамку не меняет | да |
| 4 | `#example-icons` | Иконки слева и справа: `search` слева; `person` + `info` + support (Populated), `search` + `close` (Empty) | да + статика |
| 5 | `#example-clear` | Очистка: M Populated в фокусе с `close` справа (статика) + открытый вопрос | статика |
| 6 | `#example-sizes` | M / S / XS в столбик с подписями (M — со значением и label, S/XS — с плейсхолдером) | да |
| 7 | `#example-disabled` | Disable: заполненное и пустое, оба недоступны | да (недоступны) |

Матрица состояний (пункт 8 брифа) — раздел `#states`, чтобы не дублировать.

## 6. `#texts` — Тексты и правила

- `.g-cols` «Хорошо / Плохо»: «ООО «Ромашка»» как пример значения против «Введите название» (команда, повторяет label).
- Таблица «Что / Правило / Пример / Источник»: Label (существительное с заглавной), Placeholder (пример значения), Support (зачем и формат), Ошибка (что сделать), S/XS (placeholder обязателен), не дублировать label и placeholder.
- `.g-note`: правила — бриф §5 и спека, в Figma их нет (там сэмплы «Label» / «Support text»).

## 7. `#a11y` — Доступность и клавиатура

- `.g-rules` (7): `<label for>` связан с `input id`; `type` по смыслу (`text` / `tel` / `email`) + `inputmode` / `autocomplete`; `aria-describedby` на support, `aria-invalid="true"` на ошибке; фокус — `:focus-within` на рамке, `outline` у поля не убирать без замены (в компоненте он снят — пробел); `disabled` вне табуляции; иконки-кнопки внутри поля — `aria-label` и тач-зона; контраст (3 значения ниже AA — в открытых вопросах).
- Живой образец: телефон `type="tel"` + `inputmode="tel"` + `autocomplete="tel"` + `aria-describedby` + `aria-invalid` — один блок, чтобы правила были проверяемы.

## 8. `#mobile` — Мобильное поведение

- `.g-cap`: мобильного набора и `_mob` в Figma нет; источник — рекомендации `61791:6413` и мобильный слой кода.
- Таблица «Рекомендация → решение ДС → источник» — 10 строк из фактов §7 (M 48→48 против кода 56; S 36→44 отклонено; XS; паддинги; support; ширина; иконки; кегль; press; hover).
- Живой пример: `[data-mode="mobile"]` + `.g-inp` 320 px, поле M с label, значением и support → высота 56.
- `.g-note`: 56 против 48 — решение PB-8002 (карточка k141); Press в Figma не заведён.

## 9. `#links` — Ссылки и открытые вопросы

- Figma: набор 52670:7573 · кадр примеров 57781:45298 · рекомендации 61791:6413.
- Стенд `./demo.html` (не менялся) · спека `../../iiko-ds-spec.md` (карточка Input, 1597) · журнал `../../../fixes.md` (№91, 92, 149, 264, 311, 313, 315) · `fixes.css` п. 15, 16, 52 · мобильный слой `form-field-mobile.css`.
- «Открытые вопросы» (10 пунктов из фактов §8–§9): M Empty без фокуса + float-label; strokeAlign; граница Disable S/XS; токены иконки/обводки; контраст; нет кольца фокуса; `prefers-reduced-motion`; M 56 против 48; Press не в Figma; счётчик/префиксы/очистка/Loading.

## 10. Проверка

1. `node tools/guides/check-preview.mjs --map form-field-input` → 0 ошибок на 1440 и 375.
2. Скриншоты `.dsh/guides/form-field-input/preview-1440.png` и `preview-375.png` — просмотреть глазами (переносы, матрица не разъезжается, иконки видны).
3. Замер в браузере (тот же headless): кадры 250×48/36/28; контент 170×40@40,4 и 170×24@40,12; иконки @12,14 и @218,14; XS 178×20@36,4; паддинги 11 / 5-11 / 4-8-3-8; мобильное поле 56.
4. `demo.html`, `*.css` компонентов, `tokens.css`, `fixes.css` — `git status` только `preview.html` + `.dsh/guides/form-field-input/` + `preview-*.png`.
5. Карточка k193: комментарий с итогом и ссылкой, перевод в «На проверке» (c3).
