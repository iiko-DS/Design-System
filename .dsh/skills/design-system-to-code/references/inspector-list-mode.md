# Окно «Свойства компонента» — list-режим инспектора оригинала (этап 1, v=12, 2026-08)

Источник: JS-бандл эталона `_components/v2/992280a4db25363016b0466a7b098f999c93039b.js`,
поиск `Component Inspect Token` (2 вхождения: list-режим и popover-режим матрицы).
Юзер: «Мне нужен точно такой же интерфейс и дизайн как это выглядит в оригинале инспектора!»,
«Ты смотри не скриншот, а смотри оригинал!».

## Механика (их JS: состояние x ∈ preview|list|code, `L("list")` по клику на чип)

- Исходно `x="preview"`: сцена `flex-1 min-h-[400px]`, внизу чип
  `absolute bottom-6 left-1/2 -translate-x-1/2` (opacity-100).
- Клик по чипу `onClick:()=>L("list")` → сцена `h-[150px] shrink-0`, чип
  `opacity-0 translate-y-2 pointer-events-none`; внизу панель
  `flex-1 flex flex-col bg-white border-t border-gray-200 min-h-[400px] animate-in slide-in-from-bottom-2 fade-in-50 duration-300`.
- Тулбар панели: `flex items-center justify-between px-6 py-3 border-b border-gray-100`:
  - сегменты: `flex bg-gray-100 p-1 rounded-lg`; кнопки `px-3 py-1 text-xs font-medium rounded-md`,
    активная `bg-white text-gray-900 shadow-sm`, неактивная `text-gray-500 hover:text-gray-900`
    (Tokens | CSS);
  - кнопка назад: `p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500`,
    title="Back to Preview", иконка lucide **x** 16px (`vt=a("x",...)`).
- Контент: `flex-1 overflow-hidden` → инспектор в режиме x.

## Инспектор list-режима (`c==="list"` — панель на всю высоту, НЕ popover)

- Шапка: `px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center shrink-0`:
  - «Component Inspect Token» `text-sm font-bold text-gray-900 uppercase tracking-wider` → **14px/700**;
  - подпись `button / style / type / state` `text-xs text-gray-500 font-mono` → **12px mono #6B7280**.
- Код: `flex-1 p-6 space-y-8 overflow-y-auto font-mono text-xs leading-relaxed text-gray-600`
  → **mono 12px, lh 1.625, #4B5563**.

### Фигура (над секциями)

- Зона: `flex justify-center py-12 bg-slate-50 border-b border-gray-100 overflow-hidden select-none`
  → **#F8FAFC, py 48px**.
- 4 уголка: `absolute -top-1 -left-1 w-3 h-3 border-t border-l border-black rounded-tl-sm z-10`
  (и зеркально) → **12×12px, border 1px black, -4px от углов зоны, radius 3px**.
- Карточка: `relative bg-white pt-8 pb-8 px-10 rounded shadow-[0_2px_8px_rgba(0,0,0,0.04)]`
  → **padding 32px 40px, radius 4px**.
  - метка «Border»: `absolute top-2.5 left-9 text-[9px] text-slate-500 font-sans` → **9px #64748B**;
  - чипы радиуса (значение O = радиус, «8») по углам: `absolute top-2 left-2` / `top-2 right-2` /
    `bottom-2 left-2` / `bottom-2 right-2` → **8px от краёв**;
  - чипы border-width (значение S = `outlined?1:0`) по серединам сторон: `top-2 left-1/2 -translate-x-1/2`
    и зеркальные.
- Внутренняя кнопка: `relative bg-[#EAF6FD] border border-black pt-7 pb-7 px-10`
  → **#EAF6FD, border 1px black, padding 28px 40px**.
  - метка «Padding»: `absolute top-1 left-2 text-[9px] text-slate-500 font-sans`;
  - чипы py (A = parseInt(py)): `top-1.5 left-1/2 -translate-x-1/2` / `bottom-1.5 left-1/2`;
  - чипы px (B = parseInt(px)): `left-2 top-1/2 -translate-y-1/2` / `right-2 top-1/2`;
  - «Label × 20»: `border border-dashed border-gray-600 flex items-center justify-center
    min-w-[100px] h-[24px] bg-transparent` + span `text-slate-500 font-sans` (константа Y=20);
    шрифт значения **12px** (v=18 — юзер попросил значения не 9 а 12).
- Чип U: `bg-white border border-gray-200 shadow-[0_1px_2px_rgba(0,0,0,0.05)] rounded-[3px] px-1.5
  flex items-center justify-center font-medium text-gray-800 select-none z-20`
  → **h20px min-w 20px, 12px/500 (v=18; в оригинале h16/9px, но юзер: «шрифт у значений сделать
  не 9 а 12»), #1F2937, border #E5E7EB, radius 3px**.

Значения для размера: normal — py 8 / px 12 / gap 8; compact — py 4 / px 8 / gap 4;
радиус 8; border-width outlined=1 иначе 0. (Наши токены: M pad 12/gap 8, S pad 8/gap 4, XS pad 6/gap 4;
py: M 8, S/XS 4.)

### Секции-код

- **ЗАГОЛОВКИ Layout/Style/Colors ОДИНАКОВЫЕ** (проверено в ЖИВОМ DOM, v=17):
  `flex items-center justify-between group border-b border-gray-100 pb-2` + span
  `font-bold text-gray-900 uppercase text-xs tracking-wider` → **12px/700, uppercase, border-b,
  моноширинный**. НЕ 10px и БЕЗ hover-лейбла «CSS» — те значения из popover-режима матрицы,
  ошибочно перенесены в list (юзер: «layout проверь шрифт. Он не такой как везде»).
- Строки: `pl-4 space-y-2`; ряд `flex gap-3`; ключ `text-purple-600 w-24 shrink-0` (**#9333EA, 96px**);
  значение `text-gray-900` (#111827), слово `var` — `text-blue-600` (**#2563EB**);
  background: `var(--token, <span class="inline-block w-3 h-3 rounded-full border border-gray-200 align-middle ml-1" style="background:..."> #HEX);`
  (точка-свотч **12×12px** = w-3 h-3 оригинала; v=19, было 8px; radius 999, перед hex);
  box-shadow: `text-gray-900 truncate` (`0px 2px 2px #E0E0E0...;` или `none;`).
- **Colors**: подзаголовки `text-xs text-gray-400 font-sans` («Background colors» / «Selection colors»);
  карточка `flex items-center gap-3 p-2 bg-gray-50 rounded border border-gray-100`;
  свотч `w-8 h-8 rounded border border-gray-200 shadow-sm shrink-0` → **32px** (list-режим);
  колонка: токен `text-gray-900 font-medium truncate` (без `var()`/скобок) + hex `text-gray-400`.
  Для outlined — третья карточка (border-цвет).

### Вкладка CSS (режим code) — ЖИВОЙ DOM (v=15, не их функция копирования)

- **Шапка инспектора МЕНЯЕТСЯ по вкладке (v=16)**: Tokens → «COMPONENT INSPECT TOKEN» + подпись
  `button / style / type / state`; CSS → заголовок **«Layout»** + иконка **копирования**
  (lucide-copy 14px, кнопка `p-1 hover:bg-gray-200 rounded-md ml-2`, title="Copy CSS",
  text-gray-500) + справа метка **«CSS»** (`text-xs text-gray-500`). (Юзер: «Где заголовок, где
  иконка копирования. Мы копируем все с оригинала!»)
- Контейнер: `flex-1 p-6 overflow-y-auto font-mono text-xs leading-relaxed text-gray-600 bg-white`.
- **НОМЕРА СТРОК** слева: `flex flex-col text-gray-300 pr-4 select-none text-right border-r
  border-gray-100 mr-4` → #D1D5DB, 1–N.
- **Подсветка строк** (9 строк): ключ `text-gray-800` (#1F2937); значения `inline-flex`/`center` —
  `text-pink-600` (#DB2777); `var` — `text-purple-600` (#9333EA); остальное (8px, hex, токены) —
  наследует gray-600. Строки: display, padding, justify-content, align-items, gap, border-radius,
  background, [+border для outlined], box-shadow, color.
- box-shadow по типу: filled/outlined → `0px 2px 2px #E0E0E0...;`, text → `none;`.
- **Порядок padding — py ПЕРВЫМ, px вторым** (v=13): `var(--ds-space-2x, 8px) var(--ds-space-3x, 12px)`
  (Normal), `var(--ds-space-1x, 4px) var(--ds-space-2x, 8px)` (Compact); gap: M 8px, S/XS 4px.
- **Живое обновление (v=13)**: renderStage вызывает fillPopover, если панель открыта — при смене
  Size/Style/Type/State обновляются подпись, фигура (py/px/bw), секции, свотчи, CSS.
- Копирование: `navigator.clipboard.writeText` + `.catch` + fallback textarea/execCommand.

Код их функции копирования (то, что реально уходит в буфер):

```
display: inline-flex;
padding: var(--button-${size}-py, ${py}) var(--button-${size}-px, ${px});
justify-content: center;
align-items: center;
gap: var(--button-${size}-gap, ${gap});
border-radius: ${radius};
background: var(${bg-token});
${outlined ? 'border: 1px solid var(${border-token});' : ''}
box-shadow: ${shadow};
color: var(${text-token});
```

## Отличия popover-режима (матрица «Вариантов компонента»)

- Radix Popover `w-[420px] p-0 overflow-hidden bg-white shadow-xl border border-gray-200`, side right,
  открывается по клику на кнопку матрицы (триггер span, `data-[state=open]:ring-2 ring-blue-500`).
- Шапка: `px-4 py-3` + `text-xs font-semibold` (12px/600, не 14px/700).
- Код: `p-4 space-y-6 max-h-[600px]` `text-[11px]` (11px), заголовки `text-[10px]` (все, включая Style/Colors),
  Layout без hover-«CSS», ключи без w-24 (обычный flex gap-2), свотчи **24px** (`w-6 h-6`),
  карточки `p-1.5`, подзаголовки `text-[10px]`. ФИГУРЫ НЕТ.

## Проверено в браузере (computed, 2026-08)

- Свитч выключенный: `--switch-background: #CBCED4` (НЕ #CBCAD4 — в плане было неверно).
- Меню селекта: тень = tailwind shadow-md `0 4px 6px -1px rgba(0,0,0,.1), 0 2px 4px -2px rgba(0,0,0,.1)`,
  border `rgba(0,0,0,.1)` (НЕ 0 8px 24px, НЕ без рамки).
- Опция селекта: padding `6px 32px 6px 8px`, выбранная bg #E9EBEF + weight 400 (не жирная),
  галочка 16px #71717A (color rgb(113,113,122)).
- Чип «Свойства компонента»: h40px (padding 10px 24px + line-height 20px), тень 0 2px 8px rgba(0,0,0,.08),
  текст #475569 (slate-600), иконка 16px.
- `--muted-foreground` оригинала = **#717182** (не #71717A).
