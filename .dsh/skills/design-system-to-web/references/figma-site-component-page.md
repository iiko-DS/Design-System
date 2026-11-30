# Анатомия страницы компонента по образцу figma.site (https://shed-emoji-32584595.figma.site/)

Референс-формат документации компонента, который пользователь требует воспроизводить «в точности» (архитектура, поведение, оформление). Вымерено из живого референса (2026-08, страница Button).

## Общая структура страницы

- Шапка: h1 — имя компонента (30px/700, gray-900 #1C1C1C), **без описания под h1** (заголовок → сразу вкладки). Контент по центру (max-width ~1200px, отступы 48px, p-12). **Сайдбар слева ОСТАВИТЬ** (требование юзера: «И оставить сайдбар слева»; в самом референсе сайдбара нет — попытка убрать его под копию провалилась, юзер вернул). Сайдбар генерирует `sidebar.js`, контентная часть — как figma.site.
- **5 вкладок** (пилюли-капсула #F5F5F7 radius 10px): Компонент · Описание · Анатомия · Поведение · Токены.
- Секции с gap 24px, разделители между секциями — линия (как hr): `border-top: 1px solid` + padding-top 40px.

## Вкладка «Компонент» — подвкладки

### Интерактивный компонент
- Заголовок h2 + подпись «Настройте свойства кнопки и скопируйте код.»
- Живое превью (кнопка-пример) + заголовок **«Свойства компонента»** — это аккордеон (Radix-паттерн, data-state=active) со стрелкой: клик сворачивает/разворачивает панель свойств.
- Панель свойств (контролы): Dark Mode (switch), Size (Normal/Compact), Style, Type, State (селекты), Icon left / Icon right / Text (свитчи), Button text (инпут).
- Подпись под превью: «Interactive Preview».

### Варианты компонента (матрица)
- Подпись: «Интерактивная матрица. Нажмите на любую кнопку в таблице ниже, чтобы увидеть подробную информацию об используемых дизайн-токенах для этого состояния.»
- **Двухколоночный лейаут**: матрица слева (flex-1) + **инспектор токенов справа** (sticky, ~420px, карточка `rounded-xl border gray-100 bg-slate-50/50`).
- Матрица по стилям: Neutral, Primary, Secondary, Warning, Error, Disabled, Loader. У каждого: колонки filled/outlined/text; строки **normal** (default/hover/press) и **compact** (default/hover/press). Disabled — 3 типа × normal/compact; Loader — filled × normal/compact (disabled + спиннер).
- Клик по кнопке матрицы → инспектор обновляется, кнопка подсвечивается (outline акцентный).

### Инспектор токенов («Component Inspect Token»)
- Шапка: заголовок «Component Inspect Token» + подпись `button / neutral / filled / default` (10px моноширинная) + переключатель **Tokens / CSS** (сегмент-кнопки).
- **Tokens**: секции
  - LAYOUT: padding (`var(--button-normal-py, 8px) var(--button-normal-px, 12px);`), gap (`var(--button-normal-gap, 8px);`)
  - STYLE: border-radius (8px), background (`var(--button-neutral-filled-default-bg, #E5E7EB);`), box-shadow
  - COLORS: Background colors / Selection (text) colors — строка: свойство → переменная → значение + свотч
- **CSS**: полный CSS варианта с fallback-значениями в var().
- Каждая строка: свойство → `var(--ds-...)` → значение + цветовой свотч (14px квадрат).

## Вкладка «Описание»

- P — описание компонента, затем hr.
- **Варианты** (без H2, просто секции; порядок именно такой): Neutral variant → Primary variant → Secondary variant → Warning variant → Error variant. У каждой: H3, P-описание, 2 кнопки-примера Action.
- **Примеры использования**: «С иконками» (Create New / Next Step), «Опасные действия» (Delete Account / Cancel).
- **Рекомендации**: «✓ Делайте» (список) / «✕ Не делайте» (список).

## Вкладка «Анатомия»

- H3 — перечисление вариантов, к которым относится анатомия: «Primary / Default , Secondary / Default, Tertiary / Default» (для наших типов: «Filled / Default · Outlined / Default · Text / Default»).
- H4-свойства: Horizontal Padding, Vertical Padding & Height, Border Radius.
- **Каждое свойство — таблица из 2 колонок Normal | Compact** (как в оригинале): в колонке сверху подпись `Normal`/`Compact` (жирная), по центру кнопка-пример с размерными метками (12px/12px, 8px/8px; для вертикального — 8px сверху/снизу + `height 36px`), **под кнопкой подпись состояния `Default`** (13px muted).
- Под таблицей — CSS-строка БЕЗ var, как в оригинале: `NORMAL  padding-inline: 12px;` / `COMPACT  padding-inline: 8px;` (метка NORMAL/COMPACT — капс 600, код моноширинный). Токены при желании видны в инспекторе/таблицах «Токены».
- Отдельные секции с иконками: «Filled / Icon Left · Outlined / Icon Left» (1. Иконка, 2. Label) и «Text / Icon Left Right · Text / Invert / Icon Left Right» (1. Иконка слева, 2. Label, 3. Иконка справа) — кнопка с номерами-бейджами у каждой части + легенда списком.

## Вкладка «Поведение»

- P-вступление, разделитель.
- **Интерактивная песочница** (H3) + подпись «Try it yourself» рядом: 3 живые кнопки (Primary/Secondary/Action).
- **Hover / Press / Focus — H4, двухколоночные карточки** (grid `minmax(0,1fr) auto`, gap 32px): слева заголовок + описание + список, справа **демо-блок** (`.demo-box`, flex column по центру, min-width 220px): подпись «Animation Demo» (капс) → кнопка-демо (Hover Me / Click Me / Focused Button) → подпись состояния «default». Focus: подпись «Focus ring styling».
- **Интерактивный Loader** (H3): кнопка Save Changes + «Click to test loader» — клик показывает спиннер ~1.6с, потом возвращается.
- **Группировка** (H3): Горизонтальная (Cancel/Confirm), Вертикальная (Sign In/Create Account).

## Вкладка «Токены»

- Подвкладки «Варианты» / «Размеры».
- **Варианты**: нотация форматов — `button.primary.filled.bg.color.default` / Figma-переменная `Button/Primary/Filled/Default/Background` / CSS `--button-primary-filled-default-bg`. Табы стилей → табы типов → таблица «Описание | Токен | Значение | Пример»: группы Background/Border/Label/Icon/Shadow × состояния default/hover/active/disabled, в «Примере» — живая кнопка.
- **Размеры**: таблица «Описание | Токен | Compact | Normal»: Высота, Мин. ширина, Spacing, Padding-left/right, Border-radius, Border-width, label padding, Типографика.

## Технические заметки

- Оригинал — Tailwind/shadcn: цвета oklch (muted #F5F5F7, muted-foreground #71717A), шрифт ui-sans-serif, селекты bg #F3F3F5 radius 8, code-чипы bg #F1F0F6 / text #6E56CF (фиолетовые), таблицы без линий (th 14/500 muted, td 14/700 тёмный).
- **Точные значения контролов** (вымерены): активный таб — radius 14px, padding 4px 8px, h 30px, БЕЗ тени; капсула — h 38px; превью-блок — bg #F5F5F5, radius 0; кнопка превью по умолчанию — neutral filled (bg #FFF, text #333), стартовый Style=Neutral; триггер «Свойства компонента» — 14px/400, #475569; свитч — 32×18.4px, кноб 16px, unchecked #E4E4E7, checked акцент.
- В accessibility-дереве панели инспектора нет (поповеры/оверлеи не видны) — искать в DOM: подпись 10px «button / neutral / filled / default» с родителем `px-4 py-3 border-b border-gray-100 bg-gray-50/50`.
- «Свойства компонента» — Radix Accordion: data-state="active" на контейнере, клик по триггеру сворачивает/разворачивает.

## Как реверсить figma.site (методика, проверена)

1. **Скачать CSS оригинала**: figma.site — Figmake/Next.js: HTML почти пустой (контент рендерится JS-рантаймом), все стили в `https://<host>/_components/v2/<hash>.css` (ссылка в `<head>`). `curl` + `grep -oE '--color-gray-[0-9]+: oklch\([^)]*\)'` → точная палитра; oklch → hex конвертировать (gray-900 oklch(.21 .034 264.665) ≈ #1C1C1C, gray-800 ≈ #292929, gray-100 ≈ #F5F5F7). Также `--radius: .625rem` (10px), `--font-sans`.
2. **Accessibility-дерево показывает структуру, но НЕ оформление** — снимать computed styles через browser_console: `getComputedStyle(el)` для body/h1/h2/tablist/select/таблиц (bg, color, fontSize, fontWeight, borderRadius, fontFamily).
3. **Скриншоты юзера** — OCR через `uvx --from rapidocr-onnxruntime rapidocr_onnxruntime -img <file>`: даёт тексты + координаты боксов; по x-координатам видна геометрия (двухколоночность, где какая подпись). Это способ «увидеть» скриншот без vision. **Если юзер обвёл проблемы стрелками/рамками** (красные аннотации): найти их пиксельной маской `mask = (r>150) & (g<110) & (b<110)` (numpy), кластеризовать по y (gap 40–60) и вывести ASCII-карту зон — так видно, что именно обведено (подчёркнут заголовок, обведён зазор между превью и панелью и т.п.).
4. **Клики по вкладкам оригинала**: JS `.click()` иногда не срабатывает на Radix-табах — кликать browser_click по ref из снапшота. После клика видимый tabpanel — тот, у кого `getComputedStyle(p).display !== 'none'` (первый [role=tabpanel] в DOM — это вложенная панель «Компонент», не обманываться).
5. **Массовые правки по всем страницам** (замена сайдбара на topnav и т.п.) — `execute_code` с re.sub (убрать `<aside>`, вырезать блок canvas-head между `<div class="canvas-head">` и `</div>` перед `<main>`, вставить topnav с активной ссылкой текущей страницы). Обратная операция (вернуть сайдбар): re.sub topnav-блока → `<aside class="sidebar" id="sidebar"></aside>` + вернуть `<script src="sidebar.js"></script>`.
6. `read_file` может не читать HTML с кириллицей (binary detection) — тогда head/grep через terminal или patch (patch работает).
7. **Сверка своей страницы с референсом без vision**: открыть обе в браузере, снять `getComputedStyle` одним списком селекторов (активный таб, капсула, h1/h2/h3, превью-блок, кнопка превью, селект, свитч, триггер аккордеона), сравнить JSON. При правках своего кода браузер отдаёт кэш — заходить с `?v=2`. Найденные этим способом расхождения: radius таба 999→14px, лишняя тень, radius превью 12→0, жирность триггера 600→400, стартовый стиль Accent→Neutral, desc под h1.
