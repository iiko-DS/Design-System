# Badge — данные из Figma 1:1 (2026-08) + рецепт страницы

Компонент Badge (сет `54428:187`, страница «🔵Готово 🧾 → Badge»). Нужно для
оставшихся вкладок badge.html (Описание/Анатомия/Поведение/Токены/Figma) и
для сверки «Компонента» при правках.

## componentPropertyDefinitions (nodes API, `/v1/files/CJBjyS1OnRXqiOqaXYVCVd/nodes?ids=54428:187&depth=6`)

| Параметр | Тип | Дефолт | Опции |
|---|---|---|---|
| `Style` | VARIANT | **Accent** | Accent, Positive, Warning, Negative |
| `Type` | VARIANT | **Point** | Point, Counter |

⚠ Дефолт Type = **Point** (не Counter!). 8 вариантов: 4 стиля × 2 типа
(`Style=Accent, Type=Counter` → COMPONENT `58381:3612`, и т.д.).

## Геометрия вариантов (из детей сета, absoluteBoundingBox/padding/cornerRadius)

| Type | box | Паддинг | Радиус | Дочерний TEXT |
|---|---|---|---|---|
| Counter | 19×18 | left/right **6** (Space/1,5x), top/bottom **1** (Size/0,25x) | cornerRadius **9999** | `'7'` box 7×16 (12px/500, line-height 16) |
| Point | 8×8 | нет (padding-свойств нет) | cornerRadius **9999** | — (size bound: Badge/Point/Width+Height = 8px) |

Всё привязано к переменным (boundVariables): паддинги, радиус
(rectangleCornerRadii → Radius/Circular), заливка (fill → Badge/<Style>/Background).

## Токены (DS.json, группа Component; tokens.css уже содержит `--ds-color-badge-*`)

| Токен Figma | Значение | Алиас (var) | CSS-переменная |
|---|---|---|---|
| Badge/Text color | #ffffff | Text/Inversive → Neutral/0 | `--ds-color-text-inversive` (в CSS цвета использовать ЕЁ, как button.css — НЕ `--ds-color-badge-text-color`) |
| Badge/Accent/Background | #448aff | Brand/Accent/Default → Accent/500 | `--ds-color-badge-accent-background` |
| Badge/Positive/Background | #14b456 | Brand/Positive/Default → Positive/500 | `--ds-color-badge-positive-background` |
| Badge/Warning/Background | #ffab40 | Brand/Warning/Default → Warning/500 | `--ds-color-badge-warning-background` |
| Badge/Negative/Background | #ff5252 | Brand/Negative/Default → Negative/500 | `--ds-color-badge-negative-background` |
| Badge/Text size | 12px | Caption/Font size/L | `--ds-typography-font-size-3x` |
| Badge/Text weight | 500 | Font Weight/Medium | `--ds-typography-font-weight-medium` |
| Badge/Border radius | 9999px | Radius/Circular | `--ds-radius-circular` |
| Badge/Counter/Pad top/bottom | 1px | Size/0,25x | `--ds-size-0-25x` |
| Badge/Counter/Pad left/right | 6px | Space/1,5x | `--ds-space-1-5x` |
| Badge/Point/Width, Height | 8px | Size/2x | `--ds-size-2x` |

Line-height текста = 16px → `--ds-typography-caption-line-height-l` (текст-бокс 7×16 = 18 − 1 − 1).

## Порядок опций и режимы размеров (финальный аудит по правилу 1)

Юзер: «Соблюдай правило номер 1» (данные 1:1 из Figma) — после аудита всех значений осталось
одно формальное расхождение, исправлено:

- **Порядок `variantOptions` — часть данных**: Type = `["Point", "Counter"]` → в селекте панели
  свойств и в колонках матрицы Point идёт ПЕРВЫМ (в сборке было Counter→Point). Опции в
  ds-select: `point` с `is-selected` первым, затем `counter`; `TYPES = ['point', 'counter']`.
- **Режимы размеров из ноды**: у Counter НЕТ `primaryAxisSizingMode`/`counterAxisSizingMode`
  (= AUTO, hug — растёт с контентом) → CSS `min-width: 19px` корректен (при label «12» капсула
  расширится, как в Figma); у Point `FIXED`/`FIXED` → `width: 8px; height: 8px`.
- Полный аудит-цикл по правилу 1: componentPropertyDefinitions (дефолты И порядок опций) →
  геометрия детей (box/padding/radius/sizingMode) → токены DS.json → runtime getComputedStyle
  в браузере; результат — таблица «Figma → страница → ✓/✗».

## Ошибки предыдущей сборки (урок: перепроверять данные чужой/старой генерации!)

Страница была собрана прошлой сессией и ОПУБЛИКОВАНА с выдуманными значениями.
Сверка с Figma выявила (всё исправлено):

| Что | Было (выдумано) | Figma |
|---|---|---|
| Паддинг counter | `0 4px` (`--ds-space-1x`) | **1px 6px** (`--ds-size-0-25x` / `--ds-space-1-5x`) |
| Дефолт Type в панели | Counter | **Point** |
| Радиус Point | `50%` | **9999px** (circular, как у Counter) |
| Label-бокс в фигуре | «Label × 18» (высота компонента) | **«Label × 16»** (высота текстового бокса = line-height) |
| Инспектор Point padding | `var(--ds-size-0-25x, 1px)` | **`0`** (у точки паддинга нет) |
| line-height CSS | `1` | **16px** (var caption-line-height-l) |

Правило: при доработке страницы компонента, собранной раньше (своей или чужой),
КАЖДОЕ жёстко зашитое значение (размеры, паддинги, дефолты, радиусы, подписи)
сверять с nodes API + DS.json, а не доверять существующему коду. Данные —
только 1:1 из Figma (правило юзера).

## Рецепт сборки (что сработало)

1. Генератор в подпапке компонента: `badge/.gen_badge.py` — читает
   `component-template.html`, заменяет head (title, все 3 CSS-ссылки с `?v=1`:
   tokens/showcase/components/badge.css — убрать комментарий-артефакт шаблона),
   блок `id="tab-component"` → NEW_TAB, скрипт → NEW_SCRIPT (табы-механизм +
   BADGE-объект + селекты + renderStage/updateCodePanels + матрица +
   clonePropsPanel ДО buildMatrix + vc-инспектор). Источник правды = генератор;
   править генератор → перегенерировать.
2. Файл страницы может быть `444` (read-only от прошлой сессии) → `chmod u+w`
   перед генерацией, после — вернуть.
3. Проверка JS: вытащить `<script>` и `node --check`.
4. Иконки подвкладок «Интерактивный компонент» (play) / «Варианты компонента»
   (grid) — как у button.html, в рыбе их нет.
5. Матрица Badge: 4 блока-стиля, подписи типов слева (counter/point — сырые ключи,
   как у Button 'filled/outlined/text'), 1 ряд на блок с 2 ячейками. Инспектор
   вариантов = клон блока «Свойства компонента» (vc-*), автовыбор первого варианта.

## Матрица: адаптация общего CSS под компонент без размеров/состояний

`.matrix-*` в showcase.css заточены под Button (3 состояния × размеры):
`.matrix-types { padding-top: 48px }` (сдвиг под шапку размера+состояний) и
`.matrix-row { grid-template-columns: repeat(3, 1fr) }` (3 колонки состояний).
Для Badge (только Style × Type) без оверрайдов подписи типов уезжали на 48px
вниз, а ряд растягивался на 3 колонки. Фикс — оверрайды в components/badge.css
(файл подключён только на странице Badge, общий showcase.css не трогать):

```css
#matrix-root .matrix-types { padding-top: 16px; }
#matrix-root .matrix-row { grid-template-columns: repeat(2, 1fr); }
```

Проверка выравнивания: центр подписи типа vs центр ряда — разница ≈ 0
(|labelCenter − rowCenter| ≤ 1px). Для будущих компонентов (Chips и т.п.)
считать колонки = число типов, padding-top = 16px (только карточка, без шапки).

## Верификация в браузере (file://, без vision)

- ⚠ Скрытая панель вкладки (`display:none`) даёт `getBoundingClientRect() = 0`
  для ВСЕХ элементов внутри — сначала кликнуть вкладку, потом мерить.
- Пре-проверка: дефолт `point` → 8×8, pad 0, radius 9999px, bg rgb(68,138,255);
  `counter` → 19×18, pad `1px 6px`, radius 9999px, токены в Layout
  `var(--ds-size-0-25x, 1px) var(--ds-space-1-5x, 6px)`.
- 4 стиля → фоны rgb(68,138,255) / (20,180,86) / (255,171,64) / (255,82,82).
- Матрица: 4 блока, 8 ячеек, размеры [19×18, 8×8] × 4, клик → инспектор
  (`badge / point / negative` и т.п.), вкладки HTML|CSS|TOKENS переключаются.
- Раскладка идентична button.html: stage 625px, панель свойств 350px справа,
  сдвиг блока кода от stage 16px; горизонтального скролла нет
  (`scrollWidth <= innerWidth`).
