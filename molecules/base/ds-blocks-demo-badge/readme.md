# ds-blocks-demo-badge — базовая молекула-зависимость (технический пример DSBlocks)

Базовая молекула-образец, демонстрирующая автоподключение зависимостей: на неё ссылается
разновидность `molecules/documents/ds-blocks-demo` (`deps`), и она приходит сама. Правила
механизма — [docs/ds-blocks.md](../../../docs/ds-blocks.md).

- `manifest.js` — `id: molecules.base.ds-blocks-demo-badge`, `level: molecule`, `scope: base`,
  `settings: { tone }`;
- `ds-blocks-demo-badge.css` / `ds-blocks-demo-badge.js` — оформляет `[data-dsb-badge]`
  по `DSBlocks.config(id)`;
- `demo.html` — подключает только эту базовую молекулу.

## Подключение

```html
<script src="../../../connect.js" data-no-header data-no-sidenav
        data-blocks="molecules.base.ds-blocks-demo-badge" defer></script>
```
