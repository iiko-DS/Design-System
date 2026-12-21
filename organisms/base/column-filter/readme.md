# Column Filter — базовый организм

`organisms.base.column-filter`

Поповер выбора колонок таблицы: чек-лист «Все» (tri-state) + опции, поиск, футер «Сбросить» / «Применить».

- **Демо:** [`demo.html`](demo.html)
- **Гайд:** [`preview.html`](preview.html)
- **Для ИИ:** [`for-ai.md`](for-ai.md)

## Ресурсы

- `column-filter.css` — стили 250px-поповера.
- `column-filter.js` — `window.ColumnFilter`: `render / mount / update`, `open / close / isOpen`, `getValue / setValue / setOptions`, `getConfig`, `applyAll`.
- Общий util: `blocks/shared/block-util.js` (`window.DSBlockUtil`).

## Когда использовать

- Скрытие/показ колонок таблиц товаров, услуг, продуктов, журнала документов.
- В «Документах» продуктовая конфигурация — `organisms.documents.column-filter`.
