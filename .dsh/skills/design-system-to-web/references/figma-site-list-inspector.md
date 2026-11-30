# figma.site list-инспектор: извлечённая разметка + реверс JS-бандла (2026-08-19)

Источник: https://shed-emoji-32584595.figma.site/ (Button), локальная копия бандла
`figma-site-ref/_components/v2/992280a4db25363016b0466a7b098f999c93039b.js`.

## Реверс minified JS-бандла (методика)

Живая страница рендерит React; скрытые режимы/панели могут не появляться по клику,
но их разметка лежит в бандле. Порядок извлечения:

1. Скачать JS-бандл компонента (путь виден в Network/HTML: `_components/v2/<hash>.js`).
2. Искать текстовые маркеры через python:
   `re.finditer('Component Inspect Token', data)` → печатать окна `data[s-2000:s+6000]`.
   Маркеры для поиска: видимые строки («Свойства компонента», «COMPONENT INSPECT TOKEN»,
   «Layout»), onClick-хендлеры (`onClick:()=>L("list")`), условные режимы (`c==="list"`,
   `x==="preview"`), иконки (`vt=a("x",…)` — lucide x, крестик).
3. По найденным `className`-строкам реконструировать JSX → HTML (tailwind-классы = CSS 1:1).
4. Эмпирика: на живой странице клик по чипу НЕ менял DOM (total элементов тот же),
   но бандл содержит полный list-режим — юзер хочет именно его.

## Механика (из бандла)

- Состояние `x`: `"preview" | "list" | "code"`. Старт — `"preview"`.
- Чип: `onClick:()=>L("list")` — превью `h-[150px] shrink-0`, чип `opacity-0 translate-y-2 pointer-events-none`,
  панель: `flex-1 flex flex-col bg-white border-t border-gray-200 min-h-[400px] animate-in slide-in-from-bottom-2 fade-in-50 duration-300`.
- Тулбар панели: сегменты `flex bg-gray-100 p-1 rounded-lg`; кнопки `px-3 py-1 text-xs font-medium rounded-md`,
  активная `bg-white text-gray-900 shadow-sm`, неактивная `text-gray-500 hover:text-gray-900`.
  Кнопка назад: `p-2 hover:bg-gray-100 rounded-full text-gray-500`, `title="Back to Preview"`, иконка **lucide x** 16px (`vt=a("x",…)`).
- Инспектор (list): `w-full h-full flex flex-col bg-white` → шапка `px-6 py-4 border-b border-gray-100 bg-gray-50/50`
  (`text-sm font-bold uppercase` «Component Inspect Token» + `text-xs text-gray-500 font-mono` «button / style / type / state»)
  → контент `flex-1 p-6 space-y-8 overflow-y-auto font-mono text-xs leading-relaxed text-gray-600`.

## Фигура (list-режим)

- Зона: `flex justify-center py-12 bg-slate-50 border-b border-gray-100 overflow-hidden select-none`.
- Уголки (4): `absolute -top-1 -left-1 w-3 h-3 border-t border-l border-black rounded-tl-sm z-10` (и 3 зеркальных).
- Карточка: `relative bg-white pt-8 pb-8 px-10 rounded shadow-[0_2px_8px_rgba(0,0,0,0.04)]` (rounded = 4px).
  - Капшен: `absolute top-2.5 left-9 text-[9px] text-slate-500 font-sans` → «Border».
  - Чипы радиуса O (значение «8») — 4 угла: `absolute top-2 left-2` / `top-2 right-2` / `bottom-2 left-2` / `bottom-2 right-2`.
  - Чипы border-width S («0»/«1») — середины сторон: `top-2 left-1/2 -translate-x-1/2` / `bottom-2 …` / `top-1/2 left-2 -translate-y-1/2` / `top-1/2 right-2 …`.
- Внутренняя: `relative bg-[#EAF6FD] border border-black pt-7 pb-7 px-10`.
  - Капшен: `absolute top-1 left-2 text-[9px] text-slate-500 font-sans` → «Padding».
  - Чипы py A — `top-1.5 left-1/2 -translate-x-1/2` / `bottom-1.5 …`; чипы px B — `left-2 top-1/2 -translate-y-1/2` / `right-2 …`.
  - Текст: `border border-dashed border-gray-600 flex items-center justify-center min-w-[100px] h-[24px] bg-transparent`
    → span `text-[9px] text-slate-500 font-sans` «Label × 20» (Y=20, константа).
- Чип U (общий): `bg-white border border-gray-200 shadow-[0_1px_2px_rgba(0,0,0,0.05)] rounded-[3px] px-1.5 h-4
  flex items-center justify-center text-[9px] font-medium text-gray-800 min-w-[16px] select-none z-20`.

## Секции (list-режим)

- Заголовки Layout/Style/Colors: ОДИНАКОВЫЕ — `flex items-center justify-between group border-b border-gray-100 pb-2` → span `font-bold uppercase text-xs tracking-wider` (12px).
  **ВАЖНО (v=17, поправка по ЖИВОМУ DOM)**: в list-режиме НЕТ «Layout 10px без линии» и НЕТ hover-лейбла «CSS» —
  это детали popover-режима «Вариантов» (там все заголовки `text-[10px]`, а `opacity-0 group-hover:opacity-100 «CSS»` — только у Layout в бандле popover).
  Живой DOM интерактивной вкладки: все три заголовка `text-xs` 12px с border-b; `cssSpans` пусто.
- Строки: `pl-4 space-y-2`; row `flex gap-3`; ключ `text-purple-600 w-24 shrink-0`; значение `text-gray-900`
  с var-подсветкой: `<span class="text-blue-600">var</span>(…)`.
- background: `<span class="inline-block w-3 h-3 rounded-full border border-gray-200 align-middle ml-1" style="background:X"></span> X`
  (точка перед hex-fallback; в popover-режиме w-2 h-2).
- Colors: подпись `text-xs text-gray-400 font-sans`; карточка `flex items-center gap-3 p-2 bg-gray-50 rounded border border-gray-100`;
  свотч `w-8 h-8 rounded border border-gray-200 shadow-sm` (list) / `w-6 h-6` (popover); токен `text-gray-900 font-medium truncate`;
  hex `text-gray-400`. У outlined добавляется третья карточка (border-цвет).
- padding: `var(--button-${size}-py, ${py}) var(--button-${size}-px, ${px});` — **py ПЕРВЫМ**. gap: `var(--button-${size}-gap, ${gap});`.
- Значения: normal py 8 px 12 gap 8; compact py 4 px 8 gap 4. border-radius: `8px;` без var. box-shadow: `0px 2px 2px #E0E0E0...;` (filled/outlined) или `none` (text).

## Различия list vs popover (инспектор «Вариантов»)

| Параметр | list («Интерактивный» вкладка) | popover («Варианты») |
|---|---|---|
| Контейнер | блочная панель под превью | Radix Popover `w-[420px]` справа, `shadow-xl border gray-200` |
| Шапка | `text-sm font-bold` (14/700) | `text-xs font-semibold` (12/600) |
| Код | `text-xs` 12px, p-6, space-y-8 | `text-[11px]`, p-4, space-y-6, `max-h-[600px]` |
| Заголовки | все 12px (text-xs) + border-b (живой DOM; в бандле popover — все `text-[10px]`) | все `text-[10px]` |
| Свотчи | 32px (w-8) | 24px (w-6) |
| Фигура | есть (уголки+капшены+чипы) | нет |

## Проверка в браузере после сборки

- `getComputedStyle`: триггер `rgb(243,243,245)` + border transparent; чип h40 (line-height 20px обязателен);
  подпись `rgb(113,113,130)` = #717182; свитч unchecked `#CBCED4`.
- Геометрия чипов фигуры через `getBoundingClientRect()` относительно `.pf-card` — нижние угловые должны быть на y ≈ height-24,
  а не на y=8 (симптом конфликта top/bottom, фикс `top:auto`).
- Живое обновление: открыть панель → кликнуть опции селектов через `.ds-select__item.click()` →
  проверить, что `po-label`, `pf-bw-*`, `pf-py-*`, секции и `po-css` изменились.

## CSS-вкладка (mode="code", v=15) — извлечённая разметка

Маркер поиска в бандле: текст-контейнер `123456789` (номера строк), строки `display: inline-flex`.
Клик по сегменту CSS в тулбаре панели: `[...document.querySelectorAll('button')].find(b => b.textContent.trim()==='CSS' && b.className.includes('rounded-md')).click()` (total элементов растёт ~160→256).

```html
<div class="flex-1 p-6 overflow-y-auto font-mono text-xs leading-relaxed text-gray-600 bg-white relative">
  <div class="flex">
    <!-- Номера строк -->
    <div class="flex flex-col text-gray-300 pr-4 select-none text-right border-r border-gray-100 mr-4">
      <span>1</span>…<span>9</span>
    </div>
    <div class="flex-1">
      <div><span class="text-gray-800">display:</span> <span class="text-pink-600">inline-flex</span>;</div>
      <div><span class="text-gray-800">padding:</span> <span class="text-purple-600">var</span>(--button-normal-py, 8px) <span class="text-purple-600">var</span>(--button-normal-px, 12px);</div>
      <div><span class="text-gray-800">justify-content:</span> <span class="text-pink-600">center</span>;</div>
      <div><span class="text-gray-800">align-items:</span> <span class="text-pink-600">center</span>;</div>
      <div><span class="text-gray-800">gap:</span> <span class="text-purple-600">var</span>(--button-normal-gap, 8px);</div>
      <div><span class="text-gray-800">border-radius:</span> 8px;</div>
      <div><span class="text-gray-800">background:</span> <span class="text-purple-600">var</span>(--button-neutral-filled-default-bg);</div>
      <div><span class="text-gray-800">box-shadow:</span> 0px 2px 2px #E0E0E0...;</div>
      <div><span class="text-gray-800">color:</span> <span class="text-purple-600">var</span>(--button-neutral-filled-default-text);</div>
    </div>
  </div>
</div>
```

Tailwind → CSS: `text-gray-300`=#D1D5DB, `text-gray-800`=#1F2937, `text-purple-600`=#9333EA,
`text-pink-600`=#DB2777, `text-gray-600`=#4B5563, `border-gray-100`=#F3F4F6. Секций LAYOUT/STYLE в CSS-вкладке НЕТ — только код.
Подсветка: только слово `var` и значения `inline-flex`/`center`; ключи до `:` — gray-800; hex/числа — базовый цвет.
Строка `border` (outlined) в оригинале есть только в функции копирования `ea()`, в CSS-вкладке list-режима её нет — реплицировать с ней (полезнее, не противоречит).

