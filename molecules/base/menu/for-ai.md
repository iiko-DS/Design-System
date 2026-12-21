# Menu — выжимка для сборки прототипов

Базовая молекула ДС (DSBlocks id `molecules.base.menu`): всплывающее меню на Menu container ДС у
якоря. Демо — [`demo.html`](demo.html), гайд — [`preview.html`](preview.html).

## Быстрый старт

1. `<script src="…/connect.js" data-app="documents" data-blocks="molecules.base.menu" defer></script>`
2. Хост: `<div id="createMenu" data-ds-block="molecules.base.menu"></div>`.
3. Список действий: `Menu.open(host, anchor, { ariaLabel:'Создать документ', align:'end', items:[{key,label}] })`;
   на `menu-select` — действие.
4. Чек-лист («Столбцы»): `{ title:'Столбцы', align:'end', checkable:true, reorderable:true, requireOne:true, footer:{reset:'Сбросить', apply:'Применить', resetStyle:'neutral-text'}, closeOnReset:false, labels:{drag:'Перетащить столбец', dragItem:'Перетащить столбец «{label}»'}, items:[{key,label,checked,disabled}] }`;
   на `menu-apply` — `e.detail.value` (видимые ключи) и `e.detail.order` (порядок).
5. Фильтр значений: `{ checkable:true, markChecked:true, search:true, selectAll:true, groupDividers:true, parts:{scrollbar:true}, footer:{resetStyle:'neutral-outlined'}, closeOnReset:true, items:[{key,label,group,checked}] }`;
   (чек-лист в фильтре — `checkable:true`; «Выбрать все» и подсветка работают только в режиме чек-листа)
6. Фильтр с выбором из поиска (как в журнале поиска): добавь `searchPick:true, keyboardNav:true` — при введённом запросе
   чекбоксы скрыты, клик/Enter выбирает значение (`menu-select`) и закрывает меню; при пустом запросе — обычный мультивыбор.
   на `menu-apply` — `e.detail.value`, на `menu-reset` — сброс.
6. API: `render/mount/update`, `open`, `close`, `isOpen`, `closeAll`, `setItems`, `setQuery`, `getValue`, `getOrder`.
   События: `menu-open`, `menu-close`, `menu-select`, `menu-change`, `menu-apply`, `menu-reset`.

## Правила для ИИ

- Не пиши `.ds-menu-container`/`.ds-menu-item` вручную — используй блок.
- Якорь — кнопка с `aria-haspopup="menu"`; блок сам обновляет `aria-expanded` и закрывает меню
  по Esc/клику снаружи/прокрутке.
- «Применить» недоступно, пока ничего не изменили; `defaults` задаёт состояние «Сбросить».
- `disabled: true` — закреплённый пункт (чекбокс неактивен, перетаскивать нельзя).

## Где смотреть

[`demo.html`](demo.html), [`preview.html`](preview.html).
