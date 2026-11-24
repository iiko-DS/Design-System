# Checkbox — мобильная версия в коде (этап 1, 2026-11-23)

Кейс: «делаем мобильную версию чекбокса по скилам». В Figma ничего не рисуем (решение 2026-11-20),
мобильные значения фиксируются кодом в `components-mobile`. Ниже — данные, вердикты и точные правки,
чтобы этап 2 (ТЗ агенту VS Code) собирался без повторного похода в Figma.

## Источник данных (Figma, файл `CJBjyS1OnRXqiOqaXYVCVd`)

Страница `Checkbox_DS` = `53806:5693`. Сеты и фрейм:

| Что | node-id | Состав |
|---|---|---|
| `Checkbox` | `53806:5694` | 21 вариант: `Variant` Normal/Error/Disable × `Type` Deselected/Selected/Indeterminate × `State` Default/Hover/Press; у Disable только Default |
| `Checkbox label` | `53810:880` | 9 вариантов (Variant × Type), булевы `Checkbox left` / `Checkbox right` / `Label` / `Support text`; опечатка в имени типа `Inderterminate` |
| `Checkbox group` | `53810:889` | `Orientation` Vertical/Group/Horizontal, SLOT-свойства на каждую ориентацию, `Support up` / `Support down` |
| «📱 Мобильные рекомендации — Checkbox label» | `61794:3890` | 900×5633, только TEXT; блоков «Расхождения в данных» нет |

`_mob`-сетов чекбокса в файле НЕТ (в `/component_sets` только эти три) — мобильные значения подтверждать
не с чем, на стенде колонка/строка сверки идёт как «решение кода».

### Структура варианта `Checkbox` (20×20)

`COMPONENT` → `INSTANCE 'Icon size'` 20×20 (`comp 54025:271`) → `INSTANCE 'State'` 28×28 круг
(#EBEBEB hover, #E0E0E0 press; HIDDEN в Default) + `INSTANCE` глифа: `check_box_outline_blank`
(`56970:17258`), `check_box_fill` (`57077:5970`), `indeterminate_check_box_fill` (`57077:5968`) →
`VECTOR 'icon'` 15×15. Цвета глифа: #616161 normal, #448AFF selected/indeterminate, #FF5252 error,
#9E9E9E disable. Радиуса у узла нет — маркер это глиф, а не рамка.

### `Checkbox label` / `Checkbox group` — значения

- корень `VERTICAL gap 4` (Form ↔ Support), `Form HORIZONTAL gap 8`;
- подпись 14/400, line-height 20, #333333;
- support 12/400, line-height 16, #616161; индент 28 = 20 (маркер) + 8 (gap) — в Figma запечён
  в ширину фрейма Support, в коде это `margin-left` / `padding-left: 28px`;
- группа: вертикально gap 8, горизонтально gap 32, слот группы gap 8, Support up/down через 8.

## Код (main `8f22c81`, 2026-11-20)

- `components-web/components/Checkbox_DS/`: `checkbox.css`, `checkbox-label.css`, `checkbox-icons.css`,
  `demo.html` (вкладки Basic example / Checkbox / Checkbox label / Checkbox group / **Checkbox (Examples)** —
  пятая вкладка, 9 блоков примеров, кадр 58195:5346; в мобильном стенде она тоже рисуется 1:1, а не
  заголовком — юзер поймал на пропуске 2026-11-23).
- `components-mobile/components/Checkbox_DS/checkbox-touch.css` — единственный мобильный файл:
  `min-height: 48px` для `.ds-checkbox, .ds-radio` + дубль `margin-left: 28px` у support (значение уже
  дефолтное). `demo.html` в мобильной папке пока нет.
- Hover/Press-подложка 28×28 реализована НЕ в компонентном CSS, а в `components-web/fixes.css` п.38
  (`::after` у `.ds-checkbox__box`, `z-index:-1`, `pointer-events:none`); цвета иконок лейбла — п.28;
  выравнивание чекбокса в Menu — п.39. Поэтому: (а) «hover убрать» — неверный вывод, (б) `::after`
  у маркера занят, hit-area через него не делать.
- Именование в мобильном слое смешанное: после «волны 1» Button — `button-mobile.css` + `demo.html`,
  у старых компонентов остаются `<name>-touch.css`. Для чекбокса файл не переименовывать.

**Локальный клон отстаёт.** `/opt/data/ProtoApp-Draft/Design-System` — 2026-11-03 (remote fork),
в `iiko-DS/Design-System` main уже 2026-11-20. Перед цитированием файлов сверять
`api.github.com/repos/iiko-DS/Design-System/commits` и читать `raw.githubusercontent.com/.../main/...`.

**Стенда `_stand/` в репозитории нет** (проверено деревом main: 1623 файла, `components-mobile/_stand`
отсутствует). Фактический каркас — самодостаточный `components-mobile/components/Button_DS/demo.html`:
инлайн `<style>`, `.demo-bar` со ссылками на Figma, `.ds-tabs` + `data-vtab`, панели
`.panel[data-mode="mobile"]`, вкладка «Desktop / Mobile» с `<table class="modes-measure">` и
`measureModes()` на `getBoundingClientRect`.

## Вердикты по рекомендациям (этап 1)

| Пункт | Вердикт | Что делаем |
|---|---|---|
| touch target 20 → 48 | ✅ | строка 48 (`min-height`), M3 input 48×48 / Angular touch-target 48 |
| маркер 20 → 24 | ❌ | M3 контейнер 18dp (24 — M2), ДС 20 оставляем |
| подпись 14 → 16, строка 20 → 24 | ❌ | 16 — только поля ввода (авто-зум Safari); M3/Angular label = body-medium 14/20 |
| gap 8 → 12 | ❌ | цифра выведена из маркера 24; при 20 gap 8 |
| support 28 → 32 | ❌ | то же — следует из маркера 24 |
| support 12/16, gap 4 | ✅ | без изменений |
| группа 8 → 12 | ❌ | при строке 48 шаг 56, цели не перекрываются |
| «hover убрать» | ❌ | терминалы с мышью; hover/press уже в fixes.css |
| focus-ring | ⚠️ | нужен `:focus-visible` на обеих платформах — дефект ДС, не мобильный слой |
| контраст disable | ⚠️ | свойство токенов |
| full-width строка | ⚠️ | правило раскладки родителя, компонент HUG |
| label max 2 строки + ellipsis | ❌ | в коде `white-space: nowrap`; на мобиле перенос и рост, обрезка подписи недопустима |
| haptic | ❌ | в мобильном вебе нет Vibration API |

## Правки кода (для ТЗ этапа 2)

1. `checkbox-touch.css`: оставить строку `min-height: 48px` (это и есть тач-цель 48).
2. `.ds-checkbox-label__form { min-height: 48px }` — статическая строка composite-компонента.
3. `.ds-checkbox-label__label { white-space: normal }` — длинная подпись на 375 иначе не влезает.
4. `.ds-checkbox-group--horizontal { flex-wrap: wrap; row-gap: var(--ds-space-2x) }` — подтверждено
   юзером 2026-11-23: «показать как есть горизонтально, но если будет сжиматься — переносится».
5. Удалить дубль `.ds-checkbox__support { margin-left: 28px }` (значение дефолтное).
6. НЕ трогать: `::after` (подложка 28), `min-width` на `.ds-checkbox` (Menu), маркер 20 / глиф 15.

Стенд чекбокса: вкладки как в вебе (пять, включая «Checkbox (Examples)») + «Desktop / Mobile»; таблица
универсальная (Высота, pad-top/right/bottom/left, Кегль · вес, Строка, Иконка, Радиус, Gap, Тач-зона)
первой на вкладке сравнения; «Рекомендации по мобильной адаптации» — последним блоком; внизу путь к CSS.
Горизонтальная группа на вкладке — в ряд + та же группа в контейнере 375, где она переносится.

## Решения по открытым вопросам (2026-11-23)

1. Горизонтальная группа: перенос разрешён (`flex-wrap` + row-gap 8), в стенде показывается в ряд.
2. Support: остаётся **4px от строки**, к линии текста не подтягивать («суппорт оставляем как есть 4 пикс»).

Итог: из рекомендаций принята только тач-строка 48; маркер 20, подпись 14/20, gap 8, support 12/16 и 28/4,
группа 8/32 — без изменений (`_mob`-сета нет, всё «решение кода»).
