# Radio button — факты для гайда `preview.html`

Снято 26.11.2026. Источники: Figma — выгрузка `node tools/guides/figma-guide.mjs --map radio-button`
(`.dsh/guides/figma/radio-button/figma.json` + `figma-tree.txt`), разбор габаритов по узлам —
`.dsh/guides/radio-button/dump-boxes.mjs`; код — `components-web/components/Radio-Button_DS/radio.css`,
`radio-button-label.css`, `radio-icons.css`, `components-mobile/components/Radio-Button_DS/radio-touch.css`,
`components-web/fixes.css` п. 28; токены — `components-web/tokens.css:1043-1081,1536-1565`;
спека — `components-web/iiko-ds-spec.md:1944-2010`; журнал — `fixes.md` №108, №120, №161, №309;
бриф — `components-web/guide/briefs/radio-button.md`. Каждое число — со ссылкой на источник.

## 1. Компонент, папка, ключ

| Что | Значение |
|---|---|
| Ключ в `tools/guides/previews-map.json` | `radio-button` (`previews-map.json:58-71`) |
| Папка | `components-web/components/Radio-Button_DS/` |
| Страница-гайд (собираем) | `components-web/components/Radio-Button_DS/preview.html` — **её нет**, создаётся |
| Стенд (не трогаем) | `components-web/components/Radio-Button_DS/demo.html` — 4 вкладки: Basic example / Radio button / Radio button label / Radio button group |
| CSS компонента (не трогаем) | `radio.css` (290 строк), `radio-button-label.css` (93), `radio-icons.css` (50) |
| Мобильный слой (не трогаем) | `components-mobile/components/Radio-Button_DS/radio-touch.css` (9296 байт) + мобильный `demo.html` |
| Подключение CSS | `components-web/components/index.css:50` тянет **только** `radio-button-label.css`; `radio.css` и `radio-icons.css` не подключены нигде (журнал №108) — на странице подключаются явно, как в `demo.html:23-27` |
| Правила поверх генерации | `components-web/fixes.css` п. 28 (строки 692-713) — цвета иконок и support в «Radio button label», снятый фон класса-артефакта, сиблинг-селектор красного support |
| Спека | `iiko-ds-spec.md:1944-1961` (Radio button), `1962-1974` (Radio button group), `1976-2010` (Radio button label); правило «2+ радио → Radio group» — `iiko-ds-spec.md:81-84` |
| Журнал | `fixes.md` №108 (файлы не подключены), №120 (стенд собран), №161 (стенд сверён), №309 (аудит Figma × код 25.11.2026) |

## 2. Figma: страница и узлы

Файл ДС `CJBjyS1OnRXqiOqaXYVCVd`. Страница **`Radio button_DS` `54063:309`** (CANVAS). Её состав:

| Узел | Тип | Габарит | Что это |
|---|---|---|---|
| `Radio button` `54095:4263` | COMPONENT_SET | 592×408 | набор, **14 вариантов** |
| `Radio button label` `54095:4306` | COMPONENT_SET | 722×408 | набор, **6 вариантов** |
| `Radio button group` `54095:4392` | COMPONENT_SET | 680×408 | набор, **2 варианта** |
| `Radio button label` `61129:5484` | INSTANCE | 173×20 | отдельный инстанс лейбла вне наборов |
| `Header components` `54095:4391`, `54095:4416`, `54095:4417` | INSTANCE | — | шапки наборов (бейдж, слой Description скрыт) |
| `Radio button (Examples)` `58346:3220` | FRAME | 2757×715 | примеры: базовые кадры, support/error, группы, состояния |
| `Frame 745` `54063:424` | FRAME | 22×22, **hidden** | образец Selection controls (Ellipse 28×28 + инстанс 24×24) — к радио не относится |
| `🔍 Issues — Radio button label` `59682:708` | FRAME | 640×1012 | служебный кадр проверки дизайнера (в гайд не переносим) |
| `🔍 Issues — Radio button group` `59682:814` | FRAME | 640×925 | то же |
| `Здесь все ок` `59687:33938`, `Хрень какая-то Перепроверить` `60240:45737` | TEXT | — | пометки на канве — в гайд не переносим (бриф §8) |

## 3. Оси и варианты

| Набор | Вариантов | Оси |
|---|---|---|
| `Radio button` `54095:4263` | 14 | `Variant` Normal / Error / Disable × `Type` Deselected / Selected × `State` Default / Hover / Press; у Disable только Default (3×2×3 = 18 − 4 = 14) |
| `Radio button label` `54095:4306` | 6 | `Variant` Normal / Error / Disable × `Type` Deselected / Selected; оси State нет. Булевы свойства: `Icon left` (default **true**), `Icon right` (default **true**), `Label` (true), `Support` (**false**) |
| `Radio button group` `54095:4392` | 2 | `Orientation` Vertical (по умолчанию) / Horizontal. Слоты `Slot vertical` / `Slot horizontal`, булевы `Support up` / `Support down` (оба **false**) |

Оси Size нет ни у одного набора — размер один.

## 4. Габариты (точные, по узлам)

**Radio button** — каждый из 14 вариантов 20×20. Внутри: инстанс `Icon size` 20×20 → `State` 28×28 + глиф
`radio_button_unchecked` / `radio_button_checked` 20×20. Слой `State` сдвинут на −4 по обеим осям, центры
совпадают (проверено по всем 14: `dump-boxes.mjs`). `State` **виден только в Hover и Press**, в Default и
Disable он `hidden`.

**Radio button label** — каждый из 6 вариантов 173×20:

| Часть | Габарит / позиция | Источник |
|---|---|---|
| Корень варианта | 173×20 | Figma 54095:4307 |
| `Form` | 173×20, индикатор слева + текст + индикатор справа | 58197:764 |
| Индикатор слева | 20×20 в x = 0 | 54095:4308 |
| Текст | 117×20 в x = 28 (20 + зазор 8) | 54095:4309, «Radio button label» |
| Индикатор справа | 20×20 в x = 153 (28 + 117 + 8) | 54095:4310 |
| `Support` | 154×16 в y = 24 (20 + зазор 4), по умолчанию **hidden** | 58197:730 |
| Текст support | 105×16 в x = 28 (28 + 0) | 58197:731, «Support/Error text» |

Вертикаль лейбла с support: 20 + 4 + 16 = 40 — совпадает с высотой инстансов в примерах (`290×40`, `262×40`).

**Radio button group**:

| Вариант | Габарит | Раскладка |
|---|---|---|
| `Orientation=Vertical` `54095:4393` | 154×76 | 3 лейбла по 154×20, шаг 28 → 3×20 + 2×**8** |
| `Orientation=Horizontal` `54095:4402` | 499×20 | 3 лейбла по 145×20 → 3×145 + 2×**32** |
| `Support up` / `Support down` | 154×16 | булевы слои; от слота отстоят на **8** (в примерах: 154×100 = 76 + 8 + 16, 154×124 = 16 + 8 + 76 + 8 + 16) |

В вертикальной группе инстанс лейбла 154×20, а его `Form` — 145×20: правый индикатор скрыт, а корень
лейбла растянут скрытым `Support` фиксированной ширины 154 → **9 px пустоты справа** (журнал №309).

**Примеры** `58346:3220`: группа-пример 577×116 (support up 577×**32** — две строки по 16, слот 577×76);
`Frame 1` «Basic radio button left» 207×72 с лейблом 145×20; `Frame 2` support 290×92 (лейбл 290×40);
`Frame 3` error 262×92 (лейбл 262×40); `Frame 7` support группы (154×100 и 322×44); `Frame 8` error группы
(154×100 и 322×44); `Frame 9` «support + error» (154×124 и 322×68); `Group 2` «State radio button» 154×104
(4 лейбла: 4×20 + 3×8); `Frame 746` — кадры с индикатором **справа** (219×72, 302×92, 274×92).

## 5. Состояния: Figma против кода

| Состояние | Figma | Код | Источник |
|---|---|---|---|
| Default | да, `State=Default` | есть; иконка `#616161` / выбран — `#448AFF` | `radio.css:66-75`, `radio-icons.css:16-26` |
| Hover | да, подложка 28×28 `#EBEBEB` / `#E8F0FF` (Error `#FFE5E5`) | подложка `::after` 28×28 теми же токенами | `radio.css:225-236` |
| Press | да, подложка `#E0E0E0` / `#CCDFFF` (Error `#FFCCCC`) | подложка `::after` теми же токенами | `radio.css:238-249` |
| Error | да, `Variant=Error`: иконка `#FF5252` | `.ds-radio--error`; support красный | `radio.css:77-89,154-159`, `fixes.css:708` |
| Disable | да, `Variant=Disable`, только Default, `State` скрыт | `.ds-radio--disabled` + `disabled`; иконка и текст `#9E9E9E`, подложки нет | `radio.css:100-111,252-257` |
| Focus | **нет** ни в одном наборе (`@figma: pending`) | кольцо 2 px `#448AFF`, offset 2 | `radio.css:262-265` |

Подложка состояния у Disable погашена и на `:hover`/`:active` — иначе специфичность `checked + :hover` её
перебивала (`radio.css:250-257`).

## 6. Цвета и типографика (код)

| Что | Значение | Источник |
|---|---|---|
| Иконка Normal/Deselected | `#616161` — `--ds-color-radio-button-normal-deselected-icon-color` | `radio-icons.css:18`, `radio.css:66-68` |
| Иконка Normal/Selected | `#448AFF` — `...-normal-selected-icon-color` | `radio-icons.css:24` |
| Иконка Error (оба Type) | `#FF5252` — `...-error-icon-color` | `radio-icons.css:30,36` |
| Иконка Disable (оба Type) | `#9E9E9E` — `...-disable-deselected-icon-color`, `...-disable-selected-icon-color` | `radio-icons.css:42,48` |
| Подложка Hover | `#EBEBEB` / `#E8F0FF` / `#FFE5E5` | `--ds-color-radio-button-…-hover-background` |
| Подложка Press | `#E0E0E0` / `#CCDFFF` / `#FFCCCC` | `--ds-color-radio-button-…-press-background` |
| Подпись | 14/20, weight 400, tracking 0.25, `#333333` (`...-label-text-color`) | `radio.css:52-58`, `radio-button-label.css:11-16` |
| Подпись Disable | `#9E9E9E` (`...-label-text-disable-color`) | `radio-button-label.css:87-92`, `radio.css:287-290` |
| Support / Error text | 12/16, tracking 0.5, `#616161` / `#FF5252` | `radio.css:141-159,280-282` |
| Текст группы | 14/20 (`--ds-radio-button-group-text-size` не применяется; размер задаёт класс лейбла) | `radio.css:49-58` |
| Иконки | SVG data-URI 24-сетки, `background-size: 20px` | `radio-icons.css:12-14` |

## 7. Классы и токены

Классы: `.ds-radio` (+`__input`, `__box`, `__label`, `__support`, `__state` — мёртвый);
`.ds-radio--error`, `.ds-radio--disabled`; `.ds-radio-group` + `--vertical` / `--horizontal`;
`.ds-radio-button-label` + `--normal|--error|--disable` + `--deselected|--selected` (+`__form`, `__left`,
`__right`, `__icon`, `__label`, `__support`, `__support-text`, `__цвет-и-палитра` — артефакт генератора).

Токенов семейства в `tokens.css` — **43**. В CSS компонента используются **18**:
`--ds-color-radio-button-normal-deselected-icon-color`, `…-normal-deselected-hover-background`,
`…-normal-deselected-press-background`, `…-normal-selected-icon-color`, `…-normal-selected-hover-background`,
`…-normal-selected-press-background`, `…-error-deselected-hover-background`, `…-error-deselected-press-background`,
`…-error-selected-hover-background`, `…-error-selected-press-background`, `…-error-icon-color`,
`…-disable-deselected-icon-color`, `--ds-radio-button-label-gap`, `--ds-color-radio-button-label-text-color`,
`--ds-color-radio-button-label-text-disable-color`, `--ds-radio-button-label-gap-support`,
`--ds-radio-button-label-pad-left-support-7x`, `--ds-color-radio-button-label-text-support-color`.

**Не используются 25** (проверено grep’ом `var(--токен` по трём CSS компонента): четыре `…-default-background`
(Normal/Error × Deselected/Selected), `--ds-radio-button-icon-size`, `--ds-color-radio-button-disable-background`,
`…-disable-selected-icon-color`, `--ds-radio-button-label-text-size`, `…-label-text-weight`,
`--ds-radio-button-group-vertical-gap`, `…-group-text-size`, `…-group-text-weight`,
`--ds-color-radio-button-group-text-color`, `…-group-text-disable-color`,
`--ds-radio-button-group-horizontal-gap`, `--ds-radio-button-group-vertical-gap-support`,
`…-group-horizontal-gap-support`, `--ds-radio-button-label-pad-left-support-0`,
`--ds-radio-button-label-text-support-weight`, `…-label-text-support-size`,
`--ds-color-radio-button-label-text-error-color`, `--ds-radio-button-group-text-support-weight`,
`…-group-text-support-size`, `--ds-color-radio-button-group-text-support-color`,
`…-group-text-support-error-color`.

**Токенов нет, а код их ждёт** (работают только фолбэки): `--ds-color-radio-button-label-normal-deselected-icon-color`
(`radio.css:268-270`), `…-label-normal-selected-icon-color`, `…-label-error-icon-color`,
`…-label-disable-selected-icon-color` (`fixes.css:704-706`).

## 8. Поведение и доступность

- Разметка: `<label class="ds-radio"><input type="radio" name="…"><span class="ds-radio__box"></span><span class="ds-radio__label">…</span></label>`; `input` — настоящий, скрыт (`opacity: 0`, 0×0, `pointer-events: none`), `radio.css:22-31`. Кликабельна вся строка — `label` оборачивает контрол и подпись.
- Выбор одного варианта в группе `name`; снять выбор кликом по выбранному нельзя — поведение нативного radio.
- Стрелки вверх/вниз/влево/вправо переключают внутри группы с общим `name`, Tab входит и выходит из группы одним шагом — тоже нативное поведение.
- Focus виден на боксе 20×20 (`radio.css:262-265`); в Figma состояния нет.
- Обёртки `.ds-radio-wrap` **нет** (в отличие от `.ds-checkbox-wrap`, `checkbox.css:96`): support одиночной радиокнопки кладётся сиблингом в контейнер группы (`.ds-radio__support`), либо берётся композит `.ds-radio-button-label` со своим `__support`.
- `role="radiogroup"` / `<fieldset>` в компоненте нет; у группы нет слота заголовка — `Support up` это подсказка, а не заголовок.
- На тач-экране строка поднимается до 48 (`radio-touch.css:1`, правило строки 48) — только при `[data-mode="mobile"]`, т.е. это мобильный слой, а не десктопный компонент.

## 9. Пробелы и расхождения (для «Открытых вопросов»)

1. **Focus** — в Figma нет, кольцо добавлено кодом (`radio.css:262-265`).
2. **Класс `.ds-radio__state`** объявлен (`radio.css:181-193`), но фона не задаёт и в разметке не используется — настоящая подложка это `::after` (`radio.css:210-223`).
3. **Иконки — data-URI** с зашитыми заливками (`radio-icons.css`): `color` и `transition` у `.ds-radio__box` (`radio.css:44-45,66-68`) не работают. Правильное место — генератор (журнал №309).
4. **Support группы** красным красится только селекторами по радиокнопке (`.ds-radio--error .ds-radio__support`, `.ds-radio--error ~ .ds-radio__support`) — отдельного класса «ошибка группы» нет.
5. **`--disabled` без `disabled`** — класс не выключает пункт, остаётся фокусируемым и переключается (журнал №309).
6. **Support FIXED 154** при тексте 105 → 21 px пустоты; в группе корень лейбла 154 против `Form` 145 → 9 px пустоты (журнал №309).
7. **`Icon left` / `Icon right` default = true** — в Figma Issues прямо сказано, что по умолчанию доп. элементы скрывают, рекомендуется `default=false` (`59682:677-679`).
8. **Размер текста захардкожен**, переменная «Text size» = 14 px есть, но не применена; цвета текста лейбла — из `List item/*`, своих токенов нет (`59682:620-635`).
9. **25 из 43 токенов** семейства не используются, 4 ожидаемых токена цвета иконки лейбла не объявлены.
10. **Мобильного набора нет**: `_mob`-компонента и кадра рекомендаций на странице нет (бриф §7, проверено 26.11.2026 по составу страницы); мобильное поведение задаёт `radio-touch.css` (48, перенос горизонтальной группы, снятый hover) — под `[data-mode="mobile"]`.
11. **Текст подписи лейбла живёт на классе-артефакте** `.ds-radio-button-label__цвет-и-палитра` (русское имя из текста слоя, единственный такой случай); фон снят в `fixes.css:707`, трекинг 0.25 добавлен в `radio.css:276-279`. В разметке используется как есть (бриф §8).
12. **`.ds-radio-button-label__label` с `white-space: nowrap`** (`radio-button-label.css:16`) — длинная подпись вылезает; используемый класс-артефакт переносится. На мобиле nowrap снят (`radio-touch.css`, правило 3).
13. **Горизонтальная группа в базе не переносится** (`radio.css:128-131`): зазор 32 и `nowrap` по умолчанию; перенос — только в мобильном слое.
14. **Скрытые слои `State`** в Default/Disable залиты цветом Hover (журнал №309) — при ручной сборке макетов это ловушка.
15. **Тексты примеров в Figma не выгружаются**: у лейблов в кадре примеров 577 ширина `Form` 157 / 341 / 137, то есть подписи разные и длинные, но сами строки в выгрузку не попали. На странице тексты берём из брифа §4 («Основной склад», «Склад на Ленина», «Склад на Мира») — это не Figma-цитата, и так и надо написать.
16. **Заголовка группы нет**: `Support up` в наборе — подсказка 105×16; бриф §5 требует заголовок «Склад поставки», которого в наборе нет → собирается разметкой страницы (`<legend>`/`role="radiogroup"`), компонентом не поддержано.
