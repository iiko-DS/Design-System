# Инспектор Button — точные значения оригинала (выверено 2026-08-19, v=33)

Источник: живой DOM https://shed-emoji-32584595.figma.site/ (клики + computed + outerHTML) и Figma API (файл CJBjyS1OnRXqiOqaXYVCVd). Проект: /opt/data/iiko-ds-web/ → anders7rusk.github.io/iiko-ds-web.

## Интерактивный компонент (вкладка «Компонент»)
- МЕХАНИКА v=25→v=33 (решения пользователя): чип «Свойства компонента» и сжатие превью УБРАНЫ. Под превью — ПОСТОЯННЫЙ блок **HTML | CSS | Tokens** (классы .component-code/.cc-head/.cc-tabs/.cc-panel), виден сразу, раздвигает контент.
- Подпись под превью («Interactive Preview») УБРАНА (v=27). Над блоком — заголовок **«Свойства компонента»** (.cc-title: 13px/600 жирный, color muted-fg, margin 12px 16px 0). Сам блок: margin 8px 16px 16px — отступы 16px слева/справа (v=26) и снизу 16 (v=31).
- Шапка блока (.cc-head): слева вкладки-капсула (bg #F3F4F6, p-4, radius 8, активная bg-white shadow-sm, кнопки 12px/500, UPPERCASE — TOKENS, v=32), справа ИКОНКА копирования (lucide-copy 14px, hover #E5E7EB, .copied → #448AFF) — копирует код активной вкладки (HTML→разметка, CSS→код, для Tokens СКРЫТА).
- НИЖЕ вкладок, НА УРОВНЕ БЛОКА (v=29-30) — строка: ЗАГОЛОВОК = НАЗВАНИЕ АКТИВНОЙ ВКЛАДКИ (HTML / CSS / TOKENS, 14px/700 uppercase; префикс «COMPONENT INSPECT» УБРАН по требованию) + подпись mono 12px gray-500 `button / M / neutral / filled / default`.
- Панели: HTML — разметка (подсветка: тег #2563EB, атрибут #9333EA, строка #16A34A), CSS — код с var (ключи #1F2937, var #9333EA, inline-flex/center #DB2777), Tokens — фигура + секции (без своей шапки — она общая).
- Обновление живое: единая updateCodePanels() (CSS + Tokens) + renderHtml/renderCss в renderStage — любая смена настроек справа обновляет все три панели.
- Подпись (наши данные): `button / M / neutral / filled / default` — порядок по архитектуре токенов: размер сразу после button (размерные токены --button-{size}-*), затем style/type/state (цветовые --button-{style}-{type}-{state}).

## Фигура (в окне инспектора)
- Зона: bg #F8FAFC (slate-50), py-48px, border-b; 4 чёрных уголка 12×12 (-4px от краёв, border 1px #000, z-10).
- Белая карточка: pt-8 pb-8 px-10 (32/32/40), radius 4px, shadow 0 2px 8px rgba(0,0,0,.04). Метка «Border» (9px slate-500, top 10px left 36px).
- Чипы (значения): белые, border #E5E7EB, radius 3px, shadow 0 1px 2px rgba(0,0,0,.05), шрифт 12px/500 #1F2937 (пользователь: 12px вместо 9px), h20 min-w20, z-20:
  - радиус 8 — по 4 углам карточки (top/bottom 8, left/right 8; нижним — top:auto!);
  - border-width 0/1 — по серединам 4 сторон;
  - py (8/4) — top/bottom внутренней, px (12/8/6) — left/right внутренней.
- Внутренняя кнопка: bg #EAF6FD, border 1px #000, pt-7 pb-7 px-10. Метка «Padding» (9px, top 4 left 8). «Label × 20» — dashed рамка (min-w 100 h 24, border 1px dashed #4B5563, текст 12px slate-500).
- Метки «Border»/«Padding» остались 9px (пользователь просил только значения).

## Секции Tokens (код)
- Контейнер: mono 12px, lh 1.625, #4B5563, p-6, max-h 600 scroll.
- Заголовки Layout/Style/Colors: ОДИНАКОВЫЕ 12px/700 uppercase tracking .05em #111827, border-b #F3F4F6 pb-8px (в живом DOM все три text-xs; в их minified JS Layout был text-[10px] — НЕ ВЕРИТЬ JS).
- Строки: pl-16 border-l-2 #F3F4F6; ключ (padding:/gap:/...) #9333EA w-96px; значение #111827, `var` → #2563EB; dot перед hex: 12×12 rounded-full border #E5E7EB ml-4px.
- box-shadow по типу: filled/outlined → `0px 2px 2px #E0E0E0...;`, text → `none;`.
- Colors: подписи 12px #9CA3AF; карточки p-8 bg #F9FAFB border #F3F4F6 radius 6; свотчи 32×32 rounded 6 border #E5E7EB shadow-sm; токен #111827/500, hex #9CA3AF.

## Вкладка CSS (инспектор)
- Код 9 строками с номерами строк: колонка слева (gray-300 #D1D5DB, pr-16, text-right, border-r #F3F4F6, mr-16, user-select none).
- Подсветка: ключи gray-800 #1F2937; значения inline-flex/center pink-600 #DB2777; `var` purple-600 #9333EA; остальное наследуется.
- Строки: display / padding / justify-content / align-items / gap / border-radius / background / box-shadow / color (+border для outlined).
- HTML-вкладка (наша добавка, одобрена пользователем — в оригинале кода под превью НЕТ; полезен разрабам): та же структура номеров строк; подсветка: тег #2563EB, атрибут #9333EA, строка #16A34A. Копирование без номеров (брать .po-css__code).

## Прочие контролы (вкладка «Компонент»)
- Селекты (Radix-like): триггер h36 fs14 bg #F3F3F5 рамка прозрачная radius 8 px-12; шеврон 16px opacity .5; меню: border rgba(0,0,0,.1), shadow tailwind `0 4px 6px -1px rgba(0,0,0,.1), 0 2px 4px -2px rgba(0,0,0,.1)`, radius 8, padding 4; опции: padding 6px 32px 6px 8px (pl8 pr32), radius 6, hover и выбранная bg #E9EBEF (НЕ font-weight 500), галочка 16px #71717A.
- Свитч: трек 32×18.4, выключенный #CBCED4 (--switch-background оригинала, НЕ #CBCAD4), кноб 16px белый.
- Чип «Свойства компонента»: h40 (line-height 20px!), px-24, radius 999, bg white, shadow 0 2px 8px rgba(0,0,0,.08), hover 0 4px 12px rgba(0,0,0,.12), текст 14px #475569 (slate-600), иконка 16px.
- Верхние табы: капсула на ВСЮ ширину (flex w-full, gap 0), bg #F3F4F6, radius 10, p-1; табы flex:1 1 0% равные (в оригинале 232px при 1169px ширине), gap внутри 8px, fs14/500, h30, radius 14, активный bg white; подтабы — flex 0 0 auto (по содержимому), подчёркнутые 2px #448AFF, fs16.
- Подписи muted: #717182 (не #71717A).

## Figma-свойства Button (componentPropertyDefinitions, сет e7e3afae…)
- Size: VARIANT M / S / XS (default M) — в панели подписи «M», «S», «XS» (не «Normal · 36px»).
- Style: VARIANT Neutral / Accent / Positive / Warning / Negative / Disable (default Neutral) — именно этот порядок.
- Type: VARIANT Filled / Outlined / Text (default Filled).
- State: VARIANT Default / Hover / Press / Disable / Loading (default Default) — «Disable», НЕ «Disabled»; Loading → превью со спиннером (colors = default).
- Element left / Element right: BOOLEAN default true (в панели «Element left/right», НЕ «Icon left/right»).
- Text: BOOLEAN true; Button text: TEXT "Button".
- Position — НЕ добавлять (пользователь). Dark Mode — оставить в панели (из figma.site, не из Figma).

## Варианты компонента (вкладка «Варианты», v=36)
- Шапка: `.matrix-caption` «Интерактивная матрица» (13px/600 muted) + `.desc` (текст оригинала) + h2 «Варианты компонента».
- Раскладка `.matrix-layout` (grid 2 колонки): МАТРИЦА СЛЕВА (`#matrix-root`) + инспектор СПРАВА — это копия блока component-code с классом `component-code--inspector` (margin: 0) и id-префиксом `vc-*` (#var-code, #vc-title, #vc-label, #vc-html/css/tokens, #vc-copy, фигура #vc-r-*/#vc-bw-*/#vc-py-*/#vc-px-*/#vc-label-text, секции #vc-pad-v/#vc-gap-v/#vc-r-v/#vc-bg-v/#vc-sh-v/#vc-cbg-*/#vc-ctl-*).
- Матрица (JS buildMatrix): блоки по Figma-порядку Neutral, Accent, Positive, Warning, Negative, Disable + Disabled (состояние: колонка только filled, кнопки `matrixBtn('neutral','filled',size,'disable')` — disabled-атрибут) + Loader (спиннер). Заголовки блоков `.matrix-title` без чипов. Колонки TYPES строчными: filled/outlined/text. Строки: **3 размера M/S/XS** (SIZES=['m','s','xs'], подпись BTN.sizes[].label) × default/hover/press (подписи состояний — мелкие 10px #c4c4cc).
- Клик → `is-selected` (outline 2px accent) + updateVarInspector(dataset). Автовыбор первой кнопки при загрузке.
- updateVarInspector(d): подпись `button / SIZE / style / type / state`; фигура py/px по размеру (M 8/12, S 4/8, XS 4/6); «Label × N» = BTN.sizes[size].height − 2×py (M/S → 20, XS → 16); секции/HTML/CSS — те же renderHtml/renderCss/escVar, что в «Компоненте» (9 строк CSS, border для outlined).
- Вкладки инспектора: `.cc-tabs` внутри #var-code, data-vc, showVcPanel (заголовок = вкладке HTML/CSS/TOKENS, копия скрыта на TOKENS).
- МЁРТВЫЕ классы (не возрождать): `.inspector__*`, `.mini-btn`, `.prop-figure`, `.pf-label`, `.insp-css`, `.insp-color-group` — старая реализация инспектора заменена копией component-code.
