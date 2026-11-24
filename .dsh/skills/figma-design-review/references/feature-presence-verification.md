# «Этого в коде нет» — как доказать до постановки задачи

Зачем: задача «сделайте X» на уже реализованное читается как небрежность к работе разработчиков (владелец: «не должно быть так, что у них в верстке уже есть реализация, а мы им такую задачу поставили»). Каждая задача на gap несёт доказательство; в ответе отдельный блок «уже есть — задачу НЕ ставить».

## Порядок проверки (5 шагов, от дешёвого к дорогому)

1. **API-страница компонента** = полный список возможностей. Интерфейсы конфига (`RestoTableConfig`, `RestoTableColumnConfig`, `RestoTableRowConfig`), события, changelog с версиями («add ability to hide columns» 1.0.0). Если фичи нет в конфиге — она может жить сервисом (шаг 3), поэтому «нет в API» ≠ «нет». Сразу проверь `[DEPRECATED] Use X instead` — задачи ставить в актуальный пакет.
2. **Живой стенд:** `getComputedStyle` по `th`/`td` (фон хедера, паддинги, высота, `border-right`), id примеров (`[id^="<slug>"]`) = список реализованных фич.
3. **CSSOM** — состояния и классы, которых нет в доке:

```js
(() => { const hits=[];
  for (const ss of document.styleSheets) { let rules; try { rules = ss.cssRules; } catch(e) { continue; }
    for (const r of rules || []) { if (!r.selectorText) continue;
      if (/resto-dynamic-table/.test(r.selectorText) && /hover|selected|disabled|sticky/.test(r.selectorText))
        hits.push(r.selectorText + ' { ' + r.style.cssText.slice(0,200) + ' }'); } }
  return hits.join('\n'); })()
```

4. **Бандл** — сервисы состояния и внутренние механики, которых нет в доке:

```js
(async () => {
  const files = performance.getEntriesByType('resource').map(e=>e.name).filter(n=>/\.js$/.test(n));
  const out = {};
  for (const f of files) { if (/xlsx|polyfills|main\.|runtime/.test(f)) continue;
    let t; try { t = await (await fetch(f)).text(); } catch(e) { continue; }
    for (const k of ['align-center','row-selected','zebra','stickyGroup','manualHiddenColumns','groupBy']) {
      const n = t.split(k).length - 1;
      if (n) { const i = t.indexOf(k); (out[k] = out[k] || []).push(f.split('/').pop()+':'+n+' :: '+t.slice(Math.max(0,i-70), i+90).replace(/\s+/g,' ')); } } }
  return JSON.stringify(out, null, 1); })()
```

Читать так: есть маркер и контекст `class b{constructor(){this.manualHiddenColumns=…}}` → механика существует, задача сужается до UI. 

**Критично:** отсутствие маркера в загруженных чанках ≠ отсутствие в библиотеке. Сначала подтверди, что чанк содержит код компонента (в нём есть известный маркер, например класс из CSSOM `resto-dynamic-table`); для ленивых чанков — перейди на страницу компонента, чтобы они загрузились, и повтори.

5. **Соседние компоненты и legacy-двойник.** Пройти `/components` (фильтрация живёт в `filtering-and-sorting`, а не в таблице) и примеры предшественника (`table-grid` на tabulator, `[DEPRECATED]`): то, что есть только там, — паритет-задачи при миграции, а не новое требование. Список примеров legacy собирается DOM-ом: `[id^="table-grid-"]`.

## Проверенные факты по `@iiko/table` (22.0.2, окт-2026) — доказательная база

Есть и задачу ставить НЕ надо: виртуальный скролл; фиксация шапки/футера при заданной высоте; сортировка в 3 состояния (`sort.disableClear`, `sortChange`, 20.1.1); ресайз колонок `expand|fit` (0.5.0); перестановка строк (0.1.0, `rowReordered`) и колонок (1.0.0); **скрытие/порядок/ширины колонок + сохранение в localStorage по `tableKey`** (сервис состояния: `manualHiddenColumns`, `columnsPositionMap`, `columnsWidths`, `loadDataFromStore`/`syncSettings`, 1.0.1); sticky первая/последняя колонка (0.2.0); выбор строк и ячеек (`cell-selected`, рамка `#448aff`, 20.1.5); `row-hoverable` / `non-hoverable` / `row-clickable` / `row-disabled` (цвет `#bdbdbd`); редактируемые ячейки input/select/autocomplete + disabled (0.3.0); пустое состояние (0.4.0); футер с итогами (`footerAccessor`, `*restoFooterCell`); touch (20.1.2).
Дерево: отдельный `RestoTreeTable` в том же пакете, директивы `restoTreeRowExpanded` / `restoTreeRowExpandable`, `rows.stickyGroup` (Experimental).
Фильтры: в таблице НЕТ, но в ДС есть `filtering-and-sorting` — `dropdown-filter`, `general-filter`, `quick-filters`, `quick-filters-with-all-filters`, `singleton-filter`.
Нет по факту (греп бандла): `align-center` / `text-align:center` (в конфиге только `left|right`), `row-selected` (выбранная строка не красится), `zebra` в коде таблицы (только utility-класс/переменная), группировки в `RestoTable`, error-стилей у редактируемой ячейки.
Legacy `table-grid` даёт то, чего нет в `resto-table`: `groupBy` + `groupStartOpen`/`groupClosedShowCalcs`/`groupHeader`, `columnCalcs`, data-tree в одном компоненте, `resizableRows`, поиск директивами (`PlainTableSearchString`/`TreeTableSearchString`), `persistence`/`persistenceMode`/reader-writer, смена набора данных и определений колонок на лету.

## Замеры Figma → верстка (таблица, пример формата)

`Table cell/Header/Default/Background` #f0f5ff → в коде #f0f6ff; текст `Text UI/Text color` #333333 → #212121; padding ячейки 8 → 13px 16px; высота строки 36/56 → 48 (56 у хедера); hover строки #f5f5f5 → #eee; selected #ebebeb → нет; zebra #f5f5f5 → не включается; disabled #9e9e9e → #bdbdbd; футер pad 32/12 + тень `01 dp`. Токены берутся `get_variable_defs` по узлу ячейки/строки/футера — это и есть «данные макета» для сравнения.

## Формулировка задачи (шаблон)

`T<n>. Название.` [приоритет] node id Figma → «Что сделать» → «Проверено, что нет: <доказательство>» → «Не дублировать: <что уже есть рядом>» → «Приёмка: <проверяемый критерий>». В конце — «Вопросы к дизайнерам», если часть требований допускает два толкования, и предложение оформить в трекер (не создавать самому).
