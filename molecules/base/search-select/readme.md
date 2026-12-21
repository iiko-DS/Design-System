# Search Select — базовая молекула

`molecules.base.search-select`

Поисковый мультивыбор на компонентах ДС: поле-триггер (Input), поиск (Search), чекбоксы (Checkbox), списки (Select), «Выбрать все», необязательный футер «Отмена/Применить».

- **Демо:** [`demo.html`](demo.html)
- **Гайд:** [`preview.html`](preview.html)
- **Для ИИ:** [`for-ai.md`](for-ai.md)

## Ресурсы

- `search-select.css` — стили блока.
- `search-select.js` — `window.SearchSelect`: `render / mount / update`, `open / close / isOpen`, `getValue / setValue / setOptions`, `getQuery / setQuery`, `getConfig`, `applyAll`.
- Общий util: `blocks/shared/block-util.js` (`window.DSBlockUtil`).

## Когда использовать

- Выбор нескольких значений из длинного списка с поиском (накладные, поставщики, получатели, колонки).
- Одиночный выбор — `multiple: false`.
- В «Документах» продуктовая конфигурация — `molecules.documents.search-select`.
