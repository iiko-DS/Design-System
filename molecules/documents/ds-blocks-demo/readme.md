# ds-blocks-demo — продуктовая разновидность «Документы» (технический пример DSBlocks)

Технический пример продуктовой разновидности: **своего JS и разметки нет** — используется
базовая молекула [molecules/base/ds-blocks-demo](../../base/ds-blocks-demo/readme.md)
(подключается автоматически по `parent`), а переопределяются только настройки.

## Что переопределяет

- `settings` — заголовок, заметка, `parts.badge: true`, `parts.actions: false`, текст бейджа;
- `ds-blocks-demo.css` — только переменные базовой молекулы (`--dsb-demo-accent`, `--dsb-demo-bg`);
- `deps` — `molecules.base.ds-blocks-demo-badge` (подключается автоматически);
- больше ничего не дублирует.

## Подключение

```html
<script src="../../../connect.js" data-no-header data-no-sidenav
        data-blocks="molecules.documents.ds-blocks-demo" defer></script>
```

Родительская базовая сущность и зависимость придут сами; порядок загрузки —
`base → badge → variant` (см. [docs/ds-blocks.md](../../../docs/ds-blocks.md)).
