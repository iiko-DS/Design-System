# Textarea — план страницы-гайда `preview.html`

**Дата:** 26.11.2026, МСК.
**Ключ:** `textarea`.
**Вход:** `.dsh/guides/textarea/facts.md` (26.11.2026), `components-web/guide/briefs/textarea.md`, `.dsh/guides/figma/textarea/figma-tree.txt`, код `components-web/components/Textarea_DS/`, `components-mobile/`, `components-web/guide/guide.css`, шаблон `_Guide-Template/preview.html`.
**Выход:** `components-web/components/Textarea_DS/preview.html`.
**Статус:** только план. `demo.html`, CSS компонентов, `tokens.css`, `fixes.css` не меняются; git-команд нет.

---

## 0. Каркас и техусловия

- Копия `_Guide-Template/preview.html` → `Textarea_DS/preview.html`; у `<body>` нет `data-guide-template`, `TODO` нет ни одного.
- `<title>` — «Textarea — гайд компонента ДС»; топбар «Textarea — гайд», справа «ДС · веб · компонент ДС».
- H1 `.g-title` — «Textarea»; `.g-title__date` — «Обновлён 26.11.2026» (дата снятия фактов).
- Лид (≥ 40 символов): что это, какие 9 разделов, откуда числа, где расхождения.
- «Содержание»: 9 H2 + подпункты `#anatomy-chain`, `#anatomy-parts`, `#behavior`, 5 `#example-*`.
- Порядок и названия H2 — как в шаблоне: Когда использовать / Анатомия / Варианты и размеры / Состояния и поведение / Примеры / Тексты и правила / Доступность и клавиатура / Мобильное поведение / Ссылки.
- «Открытые вопросы» — `aside.g-callout.g-callout--warning` в `#links` после списка ссылок.

### 0.1. CSS (порядок как в `demo.html:21-25`, плюс мобильный слой)

```html
<link rel="stylesheet" href="../../font.css">
<link rel="stylesheet" href="../../tokens.css">
<link rel="stylesheet" href="../../../components-mobile/modes.css">   <!-- ось размера: [data-mode="mobile"] -->
<link rel="stylesheet" href="../../styles.css">
<link rel="stylesheet" href="../index.css">                            <!-- index.css:34 → textarea.css + :20 scroll.css -->
<link rel="stylesheet" href="../../../components-mobile/components/Textarea_DS/textarea-mobile.css">
<link rel="stylesheet" href="../../fixes.css">                         <!-- №29 (цвет подписи по классам), №34 (border-box), №136 (hover кадра) -->
<link rel="stylesheet" href="../../guide/guide.css">
<link rel="stylesheet" href="../../../icons/icons.css">
```

`textarea.css` и `scroll.css` уже в `components/index.css` — отдельно не тянуть.
`fixes.css` обязателен: без №34 кадр считался бы 276×94 вместо 250×76, без №136 не было бы ховера кадра, без №29 подпись не наследовала бы цвет класса.

### 0.2. Скрипты

```html
<script src="../../../icons/icons.js" defer></script>
<script src="../../ds-patterns.js"></script>    <!-- DSPatterns.initScroll: полоса Scroll у поля -->
<script src="../../guide/guide.js"></script>
<script>/* живой Textarea: Empty↔Populated, подпись вверх, синхрон полосы — обвязка страницы */</script>
```

`DSPatterns.initFloatLabel` **не подходит**: он ищет `input.ds-input__field` (`ds-patterns.js:134-160`) — для `<textarea>` паттерн пишем на странице (как в `demo.html:242-289`), с пометкой «обвязка».
`DSPatterns.initScroll(list, strip)` берём: он же считает ползунок, гасит полосу, когда скроллить нечего, и перетаскивается мышью.

### 0.3. Свои стили страницы (`<style>`) — только обвязка

```css
/* 1. ширина поля в примерах: в компоненте width: 250 фикс (textarea.css:3), на узком экране не вылезать */
.g-ta { width: 250px; max-width: 100%; }
/* 2. стендовая заморозка Hover / Error — НЕ классы ДС: в компоненте только :hover/:focus-within,
      класса --error нет вовсе. Значения — те же токены, что в demo.html:49-51. */
.g-fr { display: inline-block; }
.g-fr .ds-textarea { pointer-events: none; }          /* образец не живой: нативный :hover не перебивает */
.g-fr.st-hover .ds-textarea__input-frame { background: var(--ds-color-form-field-filled-hover-input-background-hover,#f5f5f5); border-color: var(--ds-color-form-field-filled-hover-border-color,#9e9e9e); }
.g-fr.st-focus .ds-textarea__input-frame { border-color: var(--ds-color-form-field-filled-focus-border-color,#448aff); }
.g-fr.st-focus .g-ta__cap { color: var(--ds-color-form-field-filled-focus-label-text-color,#448aff); }
.g-fr.st-error .ds-textarea__input-frame { border-color: var(--ds-color-form-field-filled-error-border-color,#ff5252); }
.g-fr.st-error .g-ta__cap, .g-fr.st-error .g-ta__support { color: var(--ds-color-form-field-filled-error-text-support-color,#ff5252); }
.g-fr.st-error.st-hover .ds-textarea__input-frame { background: var(--ds-color-form-field-filled-error-input-background-hover,#f5f5f5); }
/* 3. подпись 12/16 и текст поддержки — обвязка: в веб-слое этих стилей нет (журнал №125, №312) */
.g-ta__cap { font-size: var(--ds-font-caption-l-12-normal-regular-size,12px); line-height: var(--ds-font-caption-l-12-normal-regular-line,16px); letter-spacing: var(--ds-font-caption-l-12-normal-regular-spacing,.5px); color: var(--ds-color-form-field-filled-default-label-text-color,#616161); }
.g-ta__support, .g-ta__hint { font-size: 12px; line-height: 16px; letter-spacing: .5px; color: var(--ds-color-form-field-filled-default-support-text-color,#616161); }
.g-ta__hint { margin-left: auto; }
.g-ta .ds-textarea__text, .g-ta .ds-textarea__hint { flex: 1 1 0; }      /* слоты Text/Hint по половине 125+125 */
.g-ta .ds-textarea__hint { justify-content: flex-end; }
/* 4. поле ввода: класса в веб-слое нет (№125/№301) — обвязка, кегль и поведение из текста компонента */
.g-ta .ds-textarea__input-content { flex: 1 1 auto; min-width: 0; }
.g-ta__field { flex: 1 1 auto; min-height: 0; width: 100%; box-sizing: border-box; margin: 0; padding: 0; border: 0; outline: 0; resize: none; background: transparent; overflow: auto; font-family: inherit; font-size: var(--ds-font-body-m-16-normal-regular-size,16px); line-height: var(--ds-font-body-m-16-normal-regular-line,24px); letter-spacing: var(--ds-font-body-m-16-normal-regular-spacing,.5px); color: var(--ds-color-form-field-filled-default-input-text-color,#333333); }
.g-ta__field::placeholder { color: var(--ds-color-form-field-input-label-text-color,#616161); opacity: 1; }
/* 5. полоса Scroll: в компоненте у __scroll нет размеров и позиции (№312) — место задаёт обвязка */
.g-ta .ds-textarea__input-frame { position: relative; }
.g-ta__scroll { position: absolute; top: 5px; right: 0; bottom: 6px; width: 8px; }
.g-ta__scroll .ds-scroll__background { flex: 1 1 auto; }
/* 6. ряды и матрицы: на 375 клетки переносятся, поле 250 влезает в 343 без прокрутки */
.g-states { display: flex; flex-wrap: wrap; gap: 24px 32px; align-items: flex-start; }
.g-state { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
.g-state__cap { font-size: 12px; line-height: 16px; color: var(--ds-color-text-secondary,#616161); }
.g-mx { display: grid; gap: 28px; }
.g-mx__title { margin: 0 0 12px; font-size: 14px; line-height: 20px; font-weight: 500; }
/* 7. отбивки */
.g-note + .g-spec, .g-note + .g-stage, .g-spec + .g-stage { margin-top: 24px; }
.g-links + .g-callout { margin-top: 24px; }
```

## 1. `#when` — Когда использовать

- `.g-cap`: многострочное поле — длинный текст: комментарий к заказу, примечание к накладной, описание позиции (бриф §1, спека `iiko-ds-spec.md:2793-2799`). Брать, когда ответ не помещается в одну строку.
- `.g-rules` (3): комментарий/примечание/описание в форме или модалке; текст, где важны переносы (реквизиты, адрес доставки в 3 строки); когда высоту задаём под ожидаемый текст — рамка фиксированная 76, текст прокручивается.
- `.g-rules--no` (4): короткое значение → **Form field input**; выбор из списка → **Select**; число со стрелками → **Input number**; правка значения в строке таблицы → **Input cell**.
- Подтаблица «Чем отличается от соседних» — 5 строк (Ввести текст в одну строку / несколько строк / выбрать из списка / число шагом / править в строке) с колонкой «Почему».

## 2. `#anatomy` — Анатомия

- `.g-cap`: вариант — рамка 250×76, внутри контент 226 (подпись + текст) и слоты иконок по 20; под рамкой через 4 — строка поддержки 250×16; справа в рамке — полоса Scroll 8×64.
- `#anatomy-chain`, `ol.g-chain` 3 шага с реальными id:
  1. **Textarea · 57916:9023** — набор 13 вариантов (Size=M × Empty/Populated × 8 состояний), корень 250×96.
  2. **Input Frame · 57916:9025** — рамка 250×76: бордер 1, r12, bg #F8F9FC, рамка #E0E0E0, паддинг 4/12/12/12 у Populated и 12/12/12/12 у Empty, gap 8.
  3. **Input content · 57916:9027 + Scroll · 57995:15598 + Support · 57916:9033** — контент 226×40 (226×24 у Empty), полоса 8×64, строка 250×16 (Text 125 + Hint 125).
- `pre.g-tree` — дерево `.ds-textarea` → `__input-frame` (`__element-left` / `__input-content` (`__label`, поле) / `__element-right` / `__scroll`) → `__support` (`__text` + `__hint`), с пометками 16/24, 12/16, 20×20.
- `#anatomy-parts` — таблица «Часть / Что это / Размер / источник»: рамка, контент, `__label` (это **значение** 16/24, а не подпись 12/16), поле ввода (класса нет), слоты 20×20, полоса Scroll, `__support`/`__text`, `__hint`, подпись 12/16 (класс стенда).
- `.g-note`: имена Figma и кода расходятся по смыслу (`Label` в Figma — 12/16 у Populated, `__label` в коде — значение 16/24); «подпись 12/16» и цвет поддержки в компоненте не заданы (№125, №312) — на странице они обвязка.

## 3. `#variants` — Варианты и размеры

- `.g-cap`: оси Size / Variant / State; Size только **M**; 13 вариантов из 16 возможных — у Empty нет трёх фокусных.
- Таблица «Наборы и оси»: 1 строка `Textarea` `57916:9023` — 13, оси и значения + 2 строки «M · Empty — 5» / «M · Populated — 8» с id первого варианта.
- **Матрица 2 колонки × 5 состояний** (Default / Hover / Focus / Error / Disable), статика, `role="img"` + `aria-label` у клетки:
  - колонки `M · Empty` (5 состояний — все, что есть) и `M · Populated` (5 из 8: Focus+Placeholder и Focus+Value показаны словами);
  - тексты клеток как в Figma: Empty — «Label» внутри 16/24 #616161; Populated — подпись 12/16 + «Input text» 16/24;
  - Focus заморожен `.g-fr.st-focus`, Hover — `.g-fr.st-hover`, Error — `.g-fr.st-error` (класса `--error` в ДС нет), Disable — настоящим классом `ds-textarea--disabled`.
- Таблица «Размеры»: M — высота корня 96 / кадра 76, паддинги Figma 4/12/12/12 (Empty 12/12/12/12) → код 3/11/11/11 (Empty 11/11/11/11), радиус 12, фон #F8F9FC, подпись 16/24 внутри (Empty) / 12/16 сверху + 16/24 (Populated), поддержка 12/16, полоса 8.
- `.g-note`: «почему код на 1 меньше» — border-box и компенсация бордера (п. 53а/№312); «как выбрать» — Empty/Populated подставляет сам компонент по значению.

## 4. `#states` — Состояния и поведение

- `.g-cap`: 8 состояний Figma; в коде — `:hover` кадра, `:focus-within`, `--disabled`; ошибки в API нет — её ставит продукт/обвязка.
- **Ряд 1 — Populated, 5 клеток** (Default / Hover / Focus / Error / Error+Hover / Disable), **ряд 2 — Empty, 5 клеток** (Default / Hover / Error / Error+Hover / Disable) + подпись «фокусных в наборе нет».
- Таблица «Состояние → В Figma → Что меняется и чем задано»: 8 строк + «Focus у Empty = нет» + «Press = нет в вебе» + «Кольцо фокуса = нет» + «Анимация = нет».
- `#behavior` — 7 пунктов: фокус на поле, рамка реагирует `:focus-within`; подпись вверх — паттерн страницы (журнал №262), в компоненте состояния Empty+Focus нет; Enter — перенос строки, не отправка; внутренняя прокрутка — `overflow:auto` на поле, полоса Scroll — компонент ДС, но без размеров/позиции в нём (№312); ошибка не появляется сама — класс/текст ставит продукт; Disable — класс **и** атрибут; анимации в компоненте нет (в отличие от Input 0.15 s) — расхождение в открытых вопросах.
- `.g-note`: заморозки `st-*` — обвязка страницы, в компоненте их нет; hex — из компонентных токенов и аудита №312.

## 5. `#examples` — Примеры (5 живых сценариев)

| # | id | Что | Живое? |
|---|---|---|---|
| 1 | `#example-empty` | Empty с плейсхолдером «Например: позвонить за час до доставки»: по фокусу появляется подпись «Комментарий к заказу» 12/16, плейсхолдер уходит; высота рамки остаётся 76 | да: ввод, фокус, hover |
| 2 | `#example-populated` | Populated: значение «Позвонить за час до доставки, код калитки 1234» + support «Виден только сотрудникам ресторана» | да |
| 3 | `#example-error` | Error: рамка #FF5252, support «Сократите комментарий до 500 символов», `aria-invalid="true"`; hover → Error+Hover, фокус рамку не перекрашивает | да (ошибка заморожена обвязкой) + статика |
| 4 | `#example-scroll` | Длинный текст (10 строк): внутри прокрутка, полоса Scroll справа (ползунок пропорционален, тянется, колесо работает), высота рамки не растёт | да |
| 5 | `#example-disabled` | Disable: заполненное и пустое, оба недоступны (`disabled` + `--disabled`) | да (недоступны) |

Матрица состояний (пункт 6 брифа) — раздел `#states`, чтобы не дублировать; в примерах — ссылка на неё.

## 6. `#texts` — Тексты и правила

- `.g-cols` «Хорошо / Плохо»: подпись «Комментарий» + плейсхолдер-пример «Например: позвонить за час до доставки» против «Введите комментарий» дважды.
- Таблица «Что / Правило / Пример / Источник»: Label (существительное с заглавной), Placeholder (пример содержания, не повтор label), Support (зачем и ограничения), Ошибка (что сделать, а не «Ошибка»), не дублировать label в support, «Необязательно» — в support, а не в label.
- `.g-note`: правила — бриф §5; в Figma их нет (там сэмплы «Label» / «Input text» / «Support text» / «Hint text»).

## 7. `#a11y` — Доступность и клавиатура

- `.g-rules` (7): настоящий `<textarea>` + `<label for>`; support/error через `aria-describedby`, ошибка — `aria-invalid="true"`; Tab — вход/выход, Enter — перенос строки; disabled вне табуляции; внутренняя прокрутка колесом и клавиатурой, колесо не перехватывается на страницу; тач-зона — всё поле 250×76, не полоска 8 px; контраст (`#FF5252` 3.03:1, рамка 1.25:1) — в открытых вопросах.
- Живой образец: одно поле «Комментарий к заказу» с `id`, `<label for>`, `aria-describedby`, `maxlength="500"`, support «До 500 символов» — все атрибуты проверяемы в инспекторе.

## 8. `#mobile` — Мобильное поведение

- `.g-cap`: мобильного набора и рекомендаций по Textarea в Figma нет (проверено 25.11.2026); источник — рекомендации по полям ввода `61791:6413`, эталон `Input_mob` `62210:31871` и мобильный слой кода.
- Таблица «Что / Рекомендация → решение ДС / Источник» — 11 строк: ширина 100%, высота auto min 3 строки 104, паддинги 16 (режимные токены), поддержка 16 и перенос, поле `__field` 16/24, `field-sizing: content`, полоса Scroll скрыта, подпись с многоточием, hover только `(hover: hover)`, press `:active`, тач-слой иконки 48.
- Живой пример: `[data-mode="mobile"]` + `.g-ta` 320 px, поле M с подписью и поддержкой → высота по контенту.
- `.g-note`: 48 — локальный алиас (токена `Size/12x` нет, №301), потолка роста нет, в веб-слое класса `__field` нет (№125).

## 9. `#links` — Ссылки и открытые вопросы

- Figma: набор `57916:9023` · кадр примеров `57995:16086` (пуст) · страница `57759:23094`.
- Стенд `./demo.html` (не менялся) · спека `../../iiko-ds-spec.md` (карточка Textarea, 2793) · журнал `../../../fixes.md` (№125, №262, №301, №312, №316) · `fixes.css` (№29, №34, №136) · мобильный слой `textarea-mobile.css` + `modes.css` + мобильный `demo.html`.
- «Открытые вопросы» — 12 пунктов из фактов §8: пустой кадр Examples; нет класса поля; нет подписи 12/16; нет типографики support/hint; нет класса ошибки; паддинг Empty vs Populated в конвертере; `__scroll` без размеров; ширина 250 фикс против правила «по контейнеру»; `nowrap` у `__label`; служебный кадр `Input text` у Empty+Error+Hover; нет анимации и `prefers-reduced-motion`; неиспользуемые токены; фокус 1 px; мобильный слой без Figma-источника; контраст.

## 10. Проверка

1. `node tools/guides/check-preview.mjs --map textarea` → 0 ошибок на 1440 и 375.
2. Скриншоты `.dsh/guides/textarea/preview-1440.png` и `preview-375.png` — просмотреть глазами (матрица не разъезжается, длинный текст не рвёт вёрстку, полоса скролла видна).
3. Замер в браузере (тот же headless): корень 250×96, кадр 250×76, контент 226×40/226×24, поддержка 250×16, полоса 8×64; паддинги 3/11/11/11 (Populated) и 11/11/11/11 (Empty); фокус `rgb(68,138,255)`; Disable `rgb(245,245,245)`/`rgb(235,235,235)`; при вводе 10 строк высота кадра не меняется, ползунок появляется.
4. `demo.html`, `*.css` компонентов, `tokens.css`, `fixes.css` — `git status` только `preview.html` + `.dsh/guides/textarea/`.
5. Карточка k195: комментарий с итогом и ссылкой `http://127.0.0.1:8899/components-web/components/Textarea_DS/preview.html`, перевод в «На проверке» (c3).
