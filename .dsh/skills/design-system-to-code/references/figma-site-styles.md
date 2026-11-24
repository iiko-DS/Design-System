# Оформление Figma Site — замеры эталона (обновлено 2026-08)

Эталон: `https://shed-emoji-32584595.figma.site/` (Tailwind v4 / shadcn-ui / Radix — Figma Sites, Figmake).
Юзер: «все в точности — архитектура, поведения, оформление; и чтобы всё работало».
Замерено тремя способами (2026-08): computed styles, скачанный их CSS, рендер-дамп outerHTML.

## Методы замера (все три, в этом порядке)

1. **Скачать их CSS**: figma.site = JS-рендер (SitesRuntime), HTML-оболочка пустая. В `index.html`
   найти `<link rel="stylesheet" href="/_components/v2/<hash>.css">` и скачать — это Tailwind v4:
   палитра целиком (`--color-gray-100: oklch(.967 .003 264.542)` и т.д.), `--font-sans`,
   `--radius: .625rem`, шрифты. Computed styles дают только видимые элементы — палитра в их CSS.
2. **Computed styles** (`browser_console` + `getComputedStyle`) по: body, h1/h2, `[role=tablist]`,
   `[role=tab]` (+ active), select, table/th/td, code, внешний контейнер.
3. **Рендер-дамп outerHTML** (ТОЧНЫЕ классы shadcn/Radix, которых не видно в computed):
   `document.body.innerHTML` или `outerHTML` ключевых элементов: tablist, tab, `[role=combobox]`
   (select-trigger), `[role=switch]`, аккордеон-триггер. Осторожно: страница может перезагрузиться
   между console-вызовами — снимать dump и вырезать куски в ОДНОМ выражении (или сразу после navigate).

## Точные значения (воспроизведены в showcase.css)

| Элемент | Значение |
|---|---|
| Контейнер | `p-12` → белый фон, padding **48px**, контент по центру, max-width ~1200px |
| Шрифт | **ui-sans-serif** (системный, НЕ Roboto) |
| body | 16px, #18181B (zinc-900) |
| h1 | `text-3xl font-bold text-gray-900` → **30px/700, #1C1C1C** (oklch .21 .034 264.665) |
| h2 | 24px/700, **#292929** (gray-800, oklch .278 .033 256.848) |
| Вкладки — капсула (TabsList) | `bg-gray-100 p-1 rounded-lg` → bg **#F5F5F7**, radius ~10px, padding 4px |
| Вкладки — табы (TabsTrigger) | `data-[state=active]:bg-card` → активная **белая пилюля + тень** 0 1px 2px; 14px/500 |
| Селекты (shadcn SelectTrigger) | `rounded-md border bg-input-background px-3 py-2 text-sm data-[size=default]:h-9` → bg **#F3F3F5**, radius 8px, высота 36px |
| Свитчи (shadcn Switch) | `h-[1.15rem] w-8` = **32×18.4px**, кноб 16px (top/left 1.2px), unchecked bg **#CBCED4** (`--switch-background`, проверено в :root 2026-08), checked — акцент, сдвиг кноба 13.6px |
| Аккордеон «Свойства компонента» | Radix AccordionTrigger: заголовок + стрелка-шеврон; data-state="active" |
| Сцена превью | bg #F5F5F5/#F5F5F7 |
| Таблицы токенов | без линий; th 14px/500 #71717A; td 14px/700 тёмный |
| Инлайн-code | bg #F1F0F6, цвет **#6E56CF**, radius 4px, pad 2px 8px |
| Кнопки-пилюли | bg #F3F3F5, radius 999px |

CSS-переменные в showcase.css (итог): `--muted:#f5f5f7` (gray-100), `--muted-2:#f3f3f5`,
`--muted-fg:#717182` (оригинал --muted-foreground; было #71717a — исправлено 2026-08),
`--border:#e9e9ed` (gray-200), `--code-bg:#f1f0f6`, `--code-fg:#6e56cf`,
`--heading:#1c1c1c` (gray-900), `--heading-2:#292929` (gray-800).

## Лейаут страницы (итог сессии)

- **Сайдбар слева ОСТАЁТСЯ** (постоянное требование юзера, хотя в эталоне его нет) — панель
  Pages со списком компонентов, генерируется `sidebar.js`. В проходе «точная копия» его убрали →
  юзер: «И оставить сайдбар слева». Вернули.
- Контент в оставшейся области — по центру (max-width ~1200, padding 48px): h1 + капсула вкладок +
  секции с разделителями (border-top, эффект hr эталона). topnav-строка не нужна — навигация в сайдбаре.

## Питфолы

- **Повторить структуру ≠ повторить оформление.** Первая реализация повторила только текстовую
  структуру в старом стиле → юзер: «совсем не похоже». Оформление первично: замерить → верстать.
- **«И чтобы всё работало»** — после редизайна проверять интерактив: вкладки (включая вложенные),
  конструктор, клик по матрице → инспектор, таблицы строятся при загрузке, тумблеры меняют превью.
- **По-элементные замеры совпадают — а юзер «не так»**: просить ОДИН полный скриншот СВОЕЙ страницы
  для визуального диффа; поштучные скрины юзера («таких может быть много») — это симптом, а не метод.
- Свитч в эталоне 32×18.4 (не 36×20) — точные размеры из их CSS/классов, не «на глаз».

## Структурные факты из ПОЛНОГО рендер-дампа (финал сессии 2026-08)

Когда юзер сказал «Возьми код полностью оттуда» — вытащил `document.body.innerHTML` целиком
(кусками по ~8 KB). Разметка дала layout-уровень, невидимый в computed/accessibility/OCR:

- **Верхние табы страницы**: капсула `bg-gray-100 p-1 rounded-lg`, табы `rounded-xl border
  border-transparent px-2 py-1 text-sm font-medium flex-1 gap-2` + **Lucide SVG-иконки**
  (box / file-text / layers / zap / tag), активный `data-[state=active]:bg-card` (белый).
- **Подтабы «Компонента»** (Интерактивный компонент / Варианты компонента): НЕ капсула, а
  **подчёркнутые**: `bg-transparent p-0 border-b border-gray-200 gap-6 rounded-none mb-8`; табы
  `border-b-2 border-transparent data-[state=active]:border-primary-main data-[state=active]:text-gray-900
  text-gray-500 px-1 py-2 text-base` + иконки circle-play / grid-3x3. Активный: синяя линия 2px.
- **Интерактивный конструктор** — белая карточка `flex border rounded-xl overflow-hidden shadow-sm
  bg-white`, grid `1fr 350px`:
  - слева сцена `bg-[#F5F5F5] min-h-[400px]`, кнопка превью с тенью
    `shadow-[0px_2px_2px_#E0E0E0,0px_1px_1px_#D6D6D6]` (нейтральная filled по умолчанию: Style=Neutral,
    Size=Normal, Type=Filled, State=Default, обе иконки + текст включены);
  - **внизу сцены плавающий чип «Свойства компонента»** `absolute bottom-6 left-1/2 -translate-x-1/2`
    `bg-white px-6 py-2.5 rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.08)]` + chevron-down;
  - справа панель свойств `w-[350px] bg-white p-6 border-l flex flex-col gap-6`: h3 «Button»
    (18px/600) + p «Interactive Preview» (14px muted); контролы `grid grid-cols-3 items-center gap-4`
    (label text-sm text-gray-600 + col-span-2 контрол), разделители `h-px bg-gray-100`;
  - порядок: Dark Mode (switch) | Size/Style/Type/State (select-trigger, chevron-down size-4 opacity-50)
    | Icon left/Icon right/Text (switch) | Button text (`input h-8 bg-gray-50`, без label-контейнера).
- **Radix-вкладки рендерятся ЛЕНИВО**: скрытые tabpanel в DOM `hidden=""` и пустые — чтобы снять
  их содержимое, кликать каждую вкладку и дампить видимую панель отдельно.
- Кнопка превью/примеров в эталоне — их ДС (bg-neutral-surface text-neutral-text, тень) —
  у нас заменяется на ds-btn с нашими токенами; интерфейс (табы/панели/чипы/селекты) — их вёрстка.
