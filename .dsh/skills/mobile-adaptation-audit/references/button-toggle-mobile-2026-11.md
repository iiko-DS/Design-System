# Button toggle — мобильная версия в коде (кейс 2026-11-20)

Сегмент — это одна кнопка внутри переключателя: toggle это плашка, внутри неё лежат
кнопки `[Все] [Активные] [Завершённые]`, каждая и есть сегмент. Text-сегменты собраны
из Button (`.ds-btn`), icon-сегменты — из Button icon (`.ds-btn-icon`).

Класс: композитный компонент ДС. Запрос «Button tugle» = `Button toggle`
(`components-web/components/Button-Toggle_DS`). Мобильная версия собирается в коде,
Figma — источник данных и эталон вида. Ниже — данные и решения, утверждённые юзером
2026-11-20 («делай»), и состав ТЗ агенту VS Code.

## Источники

| Что | Где |
|---|---|
| Файл Figma | `CJBjyS1OnRXqiOqaXYVCVd` — Iiko-Web-DS--New- |
| Страница | `Button toggle_DS`, `17039:71553` |
| Десктопный сет | `Button toggle`, `17039:71554` — 12 вариантов |
| `_mob` сет | `Button toggle_mob`, `62215:10843` — 12 вариантов |
| Рекомендации | `62069:2274` («📱 Mobile Recommendations: Button toggle») |
| Код веб | `components-web/components/Button-Toggle_DS/button-toggle.css` + `button-icon.css` |
| Мобильный слой Button | `components-mobile/components/Button_DS/button-mobile.css` |

Читать через REST: `GET /v1/files/<key>/nodes?ids=<node>&depth=8`. Кэш прошлых сессий
может быть старым: `toggle_page.json` отдавал M Text 262×56, живой файл — 247×52.

## Структура

Контейнер `.ds-button-toggle` (HORIZONTAL, HUG, pad 4, gap 4, radius 12) + 3 сегмента.
Content=Text → инстансы `Button` (`.ds-btn`), Content=Icon → `Button icon` (`.ds-btn-icon`).
Свойство `Button container` — SLOT; в `_mob` оно стало FRAME.

## Значения (M)

| Свойство | Desktop | Mobile | Токен |
|---|---|---|---|
| Сегмент Text: высота | 36 | 44 = 12+20+12 | — |
| Сегмент Text: паддинг | 12 / 8 | 16 / 12 | `--ds-space-4x` / `--ds-space-3x` |
| Сегмент Text: кегль | 14/20 | 14/20 | Body S |
| Сегмент Icon: высота | 36 | 40 = 10+20+10 | — |
| Сегмент Icon: паддинг | 8 | 10 | `--ds-space-2-5x` |
| Контейнер Text | 44 | 52 = 4+44+4 | — |
| Контейнер Icon | 44 | 48 = 4+40+4 | — |
| Контейнер: pad / gap / radius | 4 / 4 / 12 | 4 / 4 / 12 | `Space/1x`, `Space/1x`, `Radius/3x` |
| Сегмент: radius / icon | 8 / 20 | 8 / 20 | `Radius/2x`, `Size/5x` |
| Тач-зона | — | 48×48, слой `::after` | — |

S/XS в коде — как у Button: тоже 44/40, корень 52/48 (XS кегль 12, иконка 16).
В Figma `_mob` S/XS — артефакт клона от M, отдельных мобильных значений нет.
XS text padding 16/14, XS icon padding 12.

## Вердикты по рекомендациям

- Кегль 16 → отклонён: 14/20 (M3 Label Large 14sp; авто-зум — только поля ввода).
- Full-width по умолчанию → отклонён: HUG как в `_mob`; при переполнении горизонтальный
  скролл. Full-width — правило раскладки, не вариант компонента.
- Focus Ring 2px offset 2 → уже есть у `.ds-btn:focus-visible`; наследуется.
- Press 16% overlay → не нужен: в ДС press-цвета токенами.
- Swipe / haptic → нет: конфликт со скроллом; в iOS Safari нет Vibration API.
- Loading → не нужен: переключение мгновенное.
- Иконки 20, радиусы 12/8, pad 4, gap 4, line-height 20, letter-spacing 0.5 — без изменений.

## Дефекты `_mob`

- `Button container` — FRAME вместо SLOT, свойства SLOT в сете нет.
- Icon-варианты: сегменты 36/28/24 (Button icon M=36), корень 44/36/32. В коде Button icon
  mobile = 40 → корень 48. `_mob` не обновлён.
- Text S/XS собраны из `Button_mob` M: высота 52, кегль M; XS потерял 12.

## Таблица замеров (одна, как в ds-stand-view)

Оформление — как в Button demo.html, не меняется: те же классы и шапка. Под toggle меняются только значения. Измеряем сам переключатель, не сегмент.

| Свойство | M Desktop | M Mobile | S Desktop | S Mobile | XS Desktop | XS Mobile |
|---|---|---|---|---|---|---|
| Высота | 44 | 52 | 36 | 52 | 32 | 52 |
| pad-top | 4 | 4 | 4 | 4 | 4 | 4 |
| pad-right | 4 | 4 | 4 | 4 | 4 | 4 |
| pad-bottom | 4 | 4 | 4 | 4 | 4 | 4 |
| pad-left | 4 | 4 | 4 | 4 | 4 | 4 |
| Кегль · вес | 14 · 500 | 14 · 500 | 14 · 500 | 14 · 500 | 12 · 500 | 12 · 500 |
| Строка | 14 | 20 | 14 | 14 | 12 | 12 |
| Иконка | — | — | — | — | — | — |
| Радиус | 12 | 12 | 12 | 12 | 12 | 12 |
| Gap | 4 | 4 | 4 | 4 | 4 | 4 |
| Тач-зона | — | 48×48 ::after | — | 48×48 ::after | — | 48×48 ::after |

Под таблицей: сегмент — свойство Button: 36→44, паддинг 8/12→12/16, радиус 8;
XS 24→44, паддинг 4/6→14/16, кегль 12. Icon-вариант: высота 44→48, сегмент 36→40,
паддинг 8→10, иконка 20; XS 24→40, паддинг 4→12, иконка 16.

## Код

- `components-mobile/components/Button-Toggle_DS/button-toggle-mobile.css` — только
  поведение обёртки: `max-width:100%`, `flex-wrap:nowrap`, `overflow-x:auto`,
  `-webkit-overflow-scrolling:touch`, `scrollbar-width:none`, `::-webkit-scrollbar{height:0}`,
  сегменты `flex:0 0 auto`. Размеры сегментов не дублировать.
- Импорт в `components-mobile/components/index.css` после Button.
- `demo.html`: каркас как `Button_DS/demo.html` (components-mobile); вкладки как в веб-стенде:
  Basic example / Button toggle / Button toggle (Examples) + Desktop / Mobile. Матрица 12
  вариантов, сценарии из кадра `61875:1992`, живые селекты + замороженные hover/press.
- Стенд: таблица замеров первой на Desktop / Mobile; одна таблица по формату ds-stand-view
  (11 строк, M/S/XS × Desktop/Mobile); сегмент и Icon — строкой под таблицей; внизу только путь к CSS.
- Последним блоком вкладки Desktop / Mobile — «Рекомендации по мобильной адаптации»:
  параметр → было → стало → почему. Источник — фрейм 62069:2274 (только TEXT-узлы), тексты дословно;
  отклонённые: 16 → 14 (авто-зум полей ввода), full-width → HUG с прокруткой, swipe/haptic, Loading не нужен.

## Решено (2026-11-20)

- S/XS в коде 52/48 (как Button) — принято.
- Ширина: HUG + горизонтальный скролл при переполнении; full-width — правило раскладки.
- Тач-слои 48 у иконочных сегментов 40 при gap 4 перекрываются на 4 px; эффективная зона ≥44,
  мёртвых зон нет — отмечается на стенде.
- Контраст в стенд и ТЗ не выводим (свойство токенов, не мобильного слоя).
