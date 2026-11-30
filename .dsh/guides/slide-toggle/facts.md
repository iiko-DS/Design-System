# Slide toggle — факты для гайда `preview.html`

Снято 26.11.2026. Источники: Figma — выгрузка `node tools/guides/figma-guide.mjs --map slide-toggle`
(`.dsh/guides/figma/slide-toggle/figma.json`, `figma-tree.txt`, глубина 4); код —
`components-web/components/Slide-Toggle_DS/slide-toggle.css`, `components-web/components/index.css`,
`components-web/fixes.css`, `components-mobile/modes.css`,
`components-mobile/components/Slide-Toggle_DS/slide-toggle-touch.css`; токены —
`components-web/tokens.css`; спека — `components-web/iiko-ds-spec.md:2364-2378`; журнал — `fixes.md`
№122, №157, №158, №300, №301, №310; бриф — `components-web/guide/briefs/slide-toggle.md`.
Каждое число — со ссылкой на источник.

## 1. Компонент, папка, ключ

| Что | Значение |
|---|---|
| Ключ в `tools/guides/previews-map.json` | `slide-toggle` (`previews-map.json:72-85`) |
| Папка | `components-web/components/Slide-Toggle_DS/` |
| Страница-гайд (собираем) | `components-web/components/Slide-Toggle_DS/preview.html` — **её нет**, создаётся |
| Стенд (не трогаем) | `components-web/components/Slide-Toggle_DS/demo.html` — 2 вкладки: «Basic example» (один живой тумблер) и «Slide toggle» (матрица 6 вариантов) |
| CSS компонента (не трогаем) | `slide-toggle.css` (158 строк); подключён через `components/index.css:64` |
| Мобильный слой (не трогаем) | `components-mobile/modes.css:148-170` (размерные токены), `components-mobile/components/Slide-Toggle_DS/slide-toggle-touch.css` (83 строки), мобильный `demo.html` |
| Правила поверх генерации | `fixes.css` п. 51 перенесён в `slide-toggle.css:126-158` 25.11.2026 (`fixes.md:1767`) |
| Спека | `iiko-ds-spec.md:2364-2378` — карточка «Slide toggle» |
| Журнал | `fixes.md` №122 (стенд собран), №157 (стенд сверён), №158 (Basic example), №300 (контраст Disable), №301 (примеры и поле Input), №310 (аудит Figma × код 25.11.2026) |

## 2. Figma: страница и узлы

Файл ДС `CJBjyS1OnRXqiOqaXYVCVd`. Страница **`Slide toggle_DS` `52887:2591`** (CANVAS). Её состав:

| Узел | Тип | Габарит | Что это |
|---|---|---|---|
| `Slide toggle` `52887:2592` | COMPONENT_SET | 650×388 | набор, **6 вариантов** |
| `Slide toggle (Examples)` `58203:3452` | FRAME | 2266×500 | кадр примеров: шапка 136 + `Content block` + 5 групп |
| `Content block` `58247:1474` | FRAME | 720×300 | блок с реальными текстами iiko; паддинг 16, внутренняя ширина 688 |
| `Header components` `53542:3180`, `58203:3453` | INSTANCE | 650×136 / 2266×136 | шапки набора и кадра (бейдж, скрытый `Description`) |
| `Body 5` `53329:17148` … `Body 7` `53329:17152` | TEXT | 84×24 / 65×24 / 55×24 / 44×24 / 56×24 | подписи над набором: Deselected, Selected, Default, Hover, Disable |
| `Mobile Recommendations - Slide toggle` `61795:3338` | FRAME | 900×6579 | кадр рекомендаций (18 разделов), не компонент |

Мобильного `_mob`-набора и мобильного компонента в файле нет — только кадр рекомендаций.

## 3. Оси и варианты

| Набор | Вариантов | Оси | Булевы свойства |
|---|---|---|---|
| `Slide toggle` `52887:2592` | 6 | `Active` Off / On × `State` Default / Hover / Disable | `Title#53326:0` = **true**, `Support down#58203:7` = **false**, `Element right#58364:0` = **false** |

Оси Size нет — размер один: трек 34×20, подпись 14/20. Шесть вариантов и их узлы:

| Вариант | Узел | Габарит |
|---|---|---|
| `Active=On, State=Default` | `53326:17050` | 72×20 |
| `Active=On, State=Hover` | `53328:17135` | 72×20 |
| `Active=Off, State=Default` | `53328:17090` | 72×20 |
| `Active=Off, State=Hover` | `53329:17157` | 72×20 |
| `Active=On, State=Disable` | `53328:17101` | 72×20 |
| `Active=Off, State=Disable` | `53328:17118` | 72×20 |

У Disable в наборе только `State=Disable` (Hover у него нет); у Hover — только Default-цвета с
наведением, отдельных заливок в выгрузку не попало (API не отдаёт стили на глубине 4).

## 4. Габариты (точные, по узлам)

**Вариант набора** — 72×20 = трек 34 + зазор 8 + подпись 30 (`Title`):

| Часть | Габарит / позиция | Источник |
|---|---|---|
| Корень варианта | 72×20 | Figma `53326:17050` |
| `Form` | 72×20 | Figma `58203:10236` |
| Трек `Slide toggle` | 34×20 | Figma `53326:17047` |
| Кружок `Oval` | 16×16, белый | Figma `53326:17048`; `slide-toggle.css:54-64` |
| `Title` | 30×20, x = трек + 8 | Figma `53326:17043` |
| `Support down` | 105×16, y = форма + 4, **hidden**; x = левый край трека (индент 0) | Figma `58203:10396` |
| `Icon size` в слоте | 20×20, **hidden**; внутри скрытый `State` 28×28 + `info` 20×20 | Figma `58359:10483` |

Скрытая иконка стоит за правым краем варианта (x = −6096 при правом крае −6104), потому в ширину 72
не входит. Когда `Element right=true`, инстанс — 100×20 = 34 + 8 + 30 + 8 + 20 (`58365:11248`).

**Кадр примеров** (`58203:3452`) — пять групп, все `Active=Off, State=Default`:

| Группа | Инстанс | Габарит | Что показано |
|---|---|---|---|
| `Group 1` Basic slide toggle `58364:11237` | `58207:10464` | 72×20 | трек + «Title» |
| `Group 4` Slide toggle support text `58365:14940` | `58365:14941` | 113×40 | + support 71×16, рамка 113 = **42** + 71 |
| `Group 5` Slide toggle error text `58365:14950` | `58365:14951` | 96×40 | + «Error text» 54×16, рамка 96 = **42** + 54 |
| `Group 3` Slide toggle with icon `58365:11247` | `58365:11248` | 100×20 | + `info` 20×20 в слоте |
| `Group 2` Only slide toggle `58364:11238` | `58364:11239` | 34×20 | подпись `Title` скрыта, один трек |

**Контент-блок** `58247:1474` (паддинг 16; внутренняя ширина 688) — реальные тексты:

| Строка | Инстанс | Габарит | Тексты (дословно) |
|---|---|---|---|
| 1 | `58338:21084` | 227×40 | «Требуется подтверждение» (185×20) + support «Включите переключатель» (158×16; рамка 200 = 42 + 158) |
| 2 | `58366:14965` | 465×20 | «Разрешить изменять заказ после отправки поставщику» + `info` (по `fixes.md:575`); в выгрузке глубина 4 не раскрывает Title/Icon у этой строки |
| 3 | `58366:14976` | 604×40 | «Добавлять товары из выбранного списка товаров» (356×20) + support «Заказ автоматически уходит в ПРК, как только получены все необходимые подтверждения» (562×16; рамка 604 = 42 + 562) |
| 4 | `58366:14994` | 451×20 | «Стоимость товаров в заказе видна сотруднику ресторана» (409×20); support **hidden** (в скрытом слое остался текст 562 без индента) |

Рядом со строкой 2 — поле `Input` 274×48 («Ограничить время для изменений, ч» / «11:00», иконка
`access_time`): это компонент **Form-Field-Input**, в гайд Slide toggle не переносится (`fixes.md:575`,
бриф §8).

**Отступ support.** В контент-блоке и группах примеров текст support начинается на **42** от левого
края формы (34 трека + 8 зазора); рамка support при этом шире текста на те же 42 (200 / 604 / 113 / 96).
В **наборе** `52887:2592` support стоит без отступа (x = левый край трека, рамка 105 = ширина текста).
Код реализует 42 по примерам (`slide-toggle.css:107`, токен `--ds-slide-toggle-pad-left-support-10-5x`).
Это расхождение Figma внутри себя — в «Открытые вопросы».

**Зазоры.** Трек ↔ подпись — 8 (`slide-toggle.css:29`, Figma: Title x = трек + 8). Форма ↔ support — 4
(`slide-toggle.css:21`, Figma: support y = низ формы + 4). Подпись ↔ иконка — 8 (Figma: 100 = 34+8+30+8+20).
Support → 42 слева.

## 5. Состояния: Figma против кода

| Состояние | Figma | Код | Источник |
|---|---|---|---|
| Off / Default | да, `Active=Off, State=Default` | есть: трек `#9E9E9E`, кружок слева (2) | `slide-toggle.css:43-64` |
| On / Default | да, `Active=On, State=Default` | есть: трек `#448AFF`, кружок сдвинут на 14 | `slide-toggle.css:71-76` |
| Off / Hover | да, `Active=Off, State=Hover` | `.ds-slide-toggle__row:hover` → `#757575` | `slide-toggle.css:66-68` |
| On / Hover | да, `Active=On, State=Hover` | `.row:hover input:checked` → `#3969D5` | `slide-toggle.css:77-79` |
| Off / Disable | да, `Active=Off, State=Disable` | `input:disabled` + `--disabled` → `#E0E0E0`, текст `#9E9E9E` | `slide-toggle.css:82-91` |
| On / Disable | да, `Active=On, State=Disable` | `input:checked:disabled` → `#E0E0E0` (тот же цвет) | `slide-toggle.css:85-87, 143-145` |
| Press | **нет** (у Disable нет Hover; на десктопе `:active` не описан) | на мобиле `:active` = цвета Hover | `slide-toggle-touch.css:75-83` |
| Focus | **нет** в наборе (`@figma: pending`) | кольцо 2 px `#448AFF`, offset 2 на треке | `slide-toggle.css:146-153` |
| Error | **нет как состояние**; красный support только в кадре `58203:3452` / контент-блоке | класс `.ds-slide-toggle--error` красит **только support** в `#FF5252` | `slide-toggle.css:109-111` |

Дополнительно: 25.11.2026 исправлен каскад Disable/Hover — при наведении на включённый Disable трек
красился `#3969D5` вместо `#E0E0E0` (правило `(0,5,0)` перебивало `(0,4,0)`); добавлены явные
hover-правила для Disable (`slide-toggle.css:140-145`, `fixes.md:1759-1767`, №310).

## 6. Цвета и типографика (код)

| Что | Значение | Источник |
|---|---|---|
| Трек Off | `#9E9E9E` — `--ds-color-slide-toggle-deselected-default-background` → `--ds-color-brand-neutral-neutral` → `--ds-palette-neutral-500` | `tokens.css:920, 324, 40` |
| Трек Off / Hover | `#757575` — `...-deselected-hover-background` → `--ds-palette-neutral-600` | `tokens.css:921, 41` |
| Трек On | `#448AFF` — `...-selected-default-background` → `--ds-color-brand-accent-default` → `--ds-palette-accent-500` | `tokens.css:819, 298, 66` |
| Трек On / Hover | `#3969D5` — `...-selected-hover-background` → `--ds-palette-accent-600` | `tokens.css:919, 79` |
| Трек Disable (Off и On) | `#E0E0E0` — `...-disable-background` (оба токена) → `--ds-palette-neutral-200` | `tokens.css:922-923, 37` |
| Кружок | `#FFFFFF` — `...-knob-color` → `--ds-color-brand-neutral-default` → `--ds-palette-neutral-0` | `tokens.css:927, 319, 35` |
| Подпись | `#333333` — `...-text-color` → `--ds-color-text-primary` → `--ds-palette-neutral-900` | `tokens.css:926, 347, 44` |
| Подпись Disable | `#9E9E9E` — `...-deselected-disable-text-color` → `--ds-color-text-disable` | `tokens.css:924, 351` |
| Support | `#616161` — `...-text-support-color` → `--ds-color-text-secondary` → `--ds-palette-neutral-700` | `tokens.css:1548, 349, 42` |
| Support / Error | `#FF5252` — `...-text-error-color` → `--ds-color-text-negative` → `--ds-palette-negative-500` | `tokens.css:1557, 355, 48` |
| Иконка слота | `#616161` — `--ds-color-icon-primary` | `slide-toggle.css:121`, `tokens.css:366` |
| Фокус-кольцо | `#448AFF` — `--ds-color-stroke-accent` | `slide-toggle.css:151`, `tokens.css:376` |

| Текст | Кегль / интерлиньяж / трекинг | Вес | Источник |
|---|---|---|---|
| `Title` | 14 / 20 / 0.5 px | 400 | `slide-toggle.css:94-100`; `--ds-typography-body-font-size-s`, `body-line-height-s`, `letter-spacing-s` → 14 / 20 / 0.5 (`tokens.css:278-286, 255, 261, 264`) |
| `Support` | 12 / 16 / 0.5 px | 400 (вес не задан; токен `--ds-slide-toggle-text-support-weight` не используется) | `slide-toggle.css:102-108`; `--ds-typography-caption-font-size-l`, `caption-line-height-l` → 12 / 16 (`tokens.css:275, 277, 249, 252`) |

Выгрузка Figma не отдаёт текстовые стили (глубина 4) — кегли и цвета подтверждены CSS/токенами; высоты
текстовых узлов Figma (20 и 16) с ними совпадают.

**Контраст (замеры аудита, не правки):**

| Пара | Отношение | Источник |
|---|---|---|
| Трек Off `#9E9E9E` к белому | 2,68:1 — ниже 3:1 | `fixes.md:1765` (№310) |
| Кружок `#FFFFFF` к треку Off | 2,68:1 — ниже 3:1 | `fixes.md:1765` |
| Трек Disable `#E0E0E0` к белому | 1,32:1 | `fixes.md:1668` (№300) |
| Текст Disable `#9E9E9E` к белому | 2,68:1 | `fixes.md:1668` |
| Подпись `#333333` к белому | 12,6:1 — проходит AAA | Figma `61795:102618` |
| Кольцо фокуса `#448AFF` к белому | 3,32:1 — проходит 3:1 | `fixes.md:1761` |

## 7. Классы и токены

Классы: `.ds-slide-toggle` (корень, `inline-flex column`, зазор 4), `__row` (строка: `flex`, зазор 8,
`cursor: pointer`), `__input` (нативный `input[type=checkbox]`: `position: absolute`, `opacity: 0`, 0×0,
`pointer-events: none`), `__track` (34×20, r12; кружок — `::after` 16×16), `__title` (14/20), `__support`
(12/16, `padding-left: 42`), `__icon` (слот 20×20, `color: #616161`); модификаторы `--disabled`
(`pointer-events: none` + цвет подписи и support), `--error` (только цвет support). Отдельных классов
`--on`/`--off` нет: состояние — `input:checked`. Селекторы и строки: `slide-toggle.css:18-124`, 140-158.

Токенов семейства в `tokens.css` — **30**. В CSS компонента используются **26**:
`--ds-color-slide-toggle-{selected-default,deselected-default,deselected-hover,selected-hover,
deselected-disable,selected-disable,knob,text,text-support,text-error}-…`, `--ds-slide-toggle-{border-radius,
border-radius-knob,knob-width,knob-height,pad-top,pad-bottom,selected-pad-left,selected-pad-right,
deselected-pad-left,gap,gap-support,pad-left-support-10-5x,text-size,text-weight,text-support-size}`.

**Не используются 4** (проверено grep’ом `var(--…` по `slide-toggle.css`):
`--ds-color-slide-toggle-selected-disable-text-color` (Selected/Disable красится тем же токеном, что Off),
`--ds-slide-toggle-deselected-pad-right` (правый отступ выключенного не читается, он получается из ширины),
`--ds-slide-toggle-pad-left-support-0` (support без отступа не реализован),
`--ds-slide-toggle-text-support-weight` (вес support не задан — наследуется 400).

Сверх семейства компонент читает: `--ds-font-family`, `--ds-icon-size-size-5x` (20),
`--ds-color-icon-primary`, `--ds-color-stroke-accent`, `--ds-typography-body-line-height-s`,
`--ds-typography-caption-line-height-l`, `--ds-typography-letter-spacing-s`.

## 8. Поведение и доступность

- Разметка: `<label class="ds-slide-toggle">` (как в `demo.html:83`) → `__row` → настоящий
  `input[type=checkbox]` + `__track` + `__title`; support — сиблинг строки. В `demo.html` корень —
  сам `<label>`, поэтому support внутри него входит в клик и в доступное имя. Для гайда выбран вариант
  `div.ds-slide-toggle` + `label.ds-slide-toggle__row` + support вне label + `aria-describedby`: так
  support остаётся описанием, а не именем (тот же вывод — `slide-toggle-touch.css:46-48`, вопрос 3).
- Кликабельна вся строка: `label` оборачивает `input`, трек и подпись; клик по подписи, треку и иконке
  внутри строки переключает. Действие применяется сразу, кнопки «Сохранить» у компонента нет.
- Клавиатура: Tab — переход, Space — переключение, Enter — нет (нативный checkbox). Focus виден на треке
  (`:focus-visible`, 2 px, offset 2) — добавка кода 25.11.2026; в Figma Focus нет. Disabled — вне
  табуляции, читается как недоступный.
- Семантика: нативный `input[type=checkbox]`; имя — из `Title` (или `aria-label` для «только трек»);
  `aria-checked` вручную не ставится — состояние берётся из input (проверено по AX-дереву 25.11.2026,
  `slide-toggle-touch.css:38-45`). `role="switch"` компонент не ставит; мобильный слой предписывает его
  потребителю, десктопный `demo.html` — без роли (расхождение — в «Открытые вопросы»).
- Support связан с input через `aria-describedby` (разметка страницы; компонент этого не делает).
- Ошибка: класс `--error` + `aria-invalid="true"` + `aria-describedby`; в наборе состояния Error нет.
- Тач-зона: на десктопе кликабельная строка — 20 px (трек 20); на мобиле — 48 (`min-height`), трек
  52×32. У «только трек» на десктопе цель 34×20 — для пальца мала, на мобиле строка 48.
- Анимация: `background-color .15s ease` и `transform .15s ease` (`slide-toggle.css:50, 63`);
  `prefers-reduced-motion` не описан. Async/loading у компонента нет; JS у компонента нет.
- Два способа выключить: класс `--disabled` гасит подпись/support и снимает клики, атрибут `disabled`
  красит трек и убирает из табуляции. Только атрибут — подпись остаётся `#333333`; только класс —
  input остаётся фокусируемым и переключается пробелом (замер 25.11.2026, `fixes.md:1765`). Нужны оба.

## 9. Мобильный слой

Мобильного набора/компонента `_mob` в Figma нет — только кадр рекомендаций `61795:3338` (18 разделов).
В коде мобильный слой — ось режима, а не отдельный компонент:

| Что | Значение | Источник |
|---|---|---|
| Трек | 52×32 | `modes.css:159-167` (pad 4 + ручка 24 + pad 4; 24 + 24 + 4) |
| Кружок | 24×24 | `modes.css:159-160` |
| Ход кружка | 20 | `selected-pad-left 24 − deselected-pad-left 4` (`modes.css:163-166`) |
| Радиус трека | 16 (полная пилюля 32/2) | `modes.css:167` |
| Отступ support | 60 (52 трека + 8) | `modes.css:168` |
| Нажимаемая строка | 48 | `slide-toggle-touch.css:56-59` |
| Hover на тач-экране | погашен в Default при `(hover: none)` | `slide-toggle-touch.css:66-73` |
| Press | `:active` даёт hover-цвета, только у `:not(:disabled)` | `slide-toggle-touch.css:75-83` |
| Кегли, зазор 8, зазор support 4, цвета | не меняются | `modes.css:169-170` |
| Перетаскивание ручки | нет: только тап; touch-drag 40 px состояние не меняет (замер 25.11.2026) | `slide-toggle-touch.css:27-36` |

**Рекомендации Figma против решения ДС:**

| Что | Рекомендация `61795:3338` | Решение ДС | Вывод |
|---|---|---|---|
| Высота трека | 20 → 32 | 32 | принято |
| Ширина трека | 34 → 52 | 52 | принято |
| Кружок | 16 → 28 | **24** | расхождение: в ДС 24 (платформы 16/24/28, `modes.css:149-151`) |
| Радиус трека | 12 → 16 | 16 | принято |
| Touch area | ≥ 44 (трек 32 + 6+6) | **строка 48** | принято иначе: MD3 48, трек не растягивается |
| Зазор трек ↔ подпись | 8 → 12 | **8** | не принято |
| Иконка слота | 20 → 24 | **20** | не принято |
| Подпись | 14/20 → 16/24 | **14/20** | не принято |
| Support 12, зазор 4 | без изменений | 12, 4 | принято |
| Press/Active | добавить | `:active` на мобиле | принято как CSS-состояние, не вариант Figma |
| Hover → Press alias | заменить | hover погашен на `(hover: none)`, press = hover-цвета | принято |
| Focus | добавить | кольцо 2 px добавлено в десктопный CSS (25.11.2026) | принято кодом |
| Disabled контраст ≥ 3:1 | улучшить | не сделано (1,32:1 / 2,68:1) | открыто, `fixes.md:1668` (№300) |
| Full-width строка, лейбл слева, группа с разделителями | рекомендовано | вариантов нет | не реализовано |
| Свайп/перетаскивание | поддержать | нет (нужен JS-слой) | не реализовано |
| Обрезка подписи в одну строку с ellipsis | рекомендовано | нет; подпись переносится | не реализовано |
| Haptics, safe areas | рекомендовано | вне CSS | не применимо |

## 10. Пробелы и расхождения (для «Открытых вопросов»)

1. **Focus** — в наборе нет; кольцо 2 px `#448AFF` offset 2 добавлено кодом 25.11.2026
   (`slide-toggle.css:146-153`), контраст 3,32:1. Добавлять ли Focus в набор?
2. **Error** — в наборе нет; красный support есть только в примерах (`58203:3452`, контент-блок
   `58247:1474`). Класс `--error` красит только support. Нужен ли вариант Error?
3. **Отступ support** — в наборе 0 (x = трек), в примерах и коде 42. Где эталон?
4. **Ширина support** — в наборе рамка 105 = ширина текста 105; в примерах рамка = 42 + текст
   (200 / 604 / 113 / 96). Похоже, набор не обновлён после введения отступа.
5. **Два способа Disable** — класс и атрибут ведут себя по-разному (см. §8); документация требует оба,
   компонент не связывает их сам.
6. **Доступное имя без Title** — у «только трек» имя пустое (замер 25.11.2026); мобильный стенд ставит
   `aria-label`. Нужно ли это правило в гайде/компоненте?
7. **Support в имени** — в `demo.html` support внутри `<label>` входит в доступное имя; в гайде support
   вынесен и связан `aria-describedby`. Какой разметочный контракт у компонента?
8. **Контраст** — Off-трек 2,68:1, кружок к треку 2,68:1, Disable 1,32:1, текст Disable 2,68:1 — ниже
   3:1 (`fixes.md` №300, №310). Нужно решение по палитре.
9. **4 из 30 токенов** не используются; у support нет `font-weight`; `selected-disable-text-color` не
   применяется (`tokens.css:819-829, 916-927, 1544-1557`).
10. **Нет `prefers-reduced-motion`** для `.15s` переходов.
11. **Мобильные расхождения** из §9: кружок 24 vs 28, зазор 8 vs 12, иконка 20 vs 24, подпись 14/20 vs
    16/24, нет ellipsis, нет drag, нет full-width/left-label/grouped-вариантов.
12. **`role="switch"`** — мобильный слой предписывает, десктопный `demo.html` и набор — без роли; в CSS
    роли нет. Единый контракт?
13. **Иконка слота без поведения** — внутри `<label>` клик по ней переключает; если иконка должна
    открывать подсказку, это отдельная кнопка вне `<label>` (варианта нет).
14. **Длинная подпись** — в Figma одна строка 20 px; в коде `white-space` не задан (переносится), в
    мобильных рекомендациях — ellipsis в одну строку. Правило не зафиксировано.
15. **`reports/Slide-Toggle.md`** из `fixes.md:1759` в репозитории отсутствует (проверено 26.11.2026) —
    на страницу не ссылаемся.

## 11. Что прочитано

- `components-web/guide/briefs/slide-toggle.md` (90 строк), `guide/README.md`, `guide/ASSIGNMENT.md`,
  `guide/guide.css` (407), `guide/guide.js` (30).
- `components-web/components/_Guide-Template/preview.html` (298).
- `components-web/components/Slide-Toggle_DS/slide-toggle.css` (158), `demo.html` (109).
- `components-web/components/index.css` (импорт Slide toggle — строка 64), `components-web/fixes.css`
  (п. 51 перенесён; упоминания только в Element cell), `components-web/tokens.css` (30 токенов семейства).
- `components-mobile/modes.css` (241), `components-mobile/components/Slide-Toggle_DS/slide-toggle-touch.css`
  (83), `components-mobile/components/Slide-Toggle_DS/demo.html` (392, шапка и правила).
- `components-web/iiko-ds-spec.md:2364-2378`; `fixes.md` №122, №157, №158, №300, №301, №310.
- Figma-выгрузка `.dsh/guides/figma/slide-toggle/figma.json` + `figma-tree.txt` (565 строк);
  координаты узлов — `node -e` по `figma.json`.
