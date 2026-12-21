# ds-blocks-demo — базовая молекула (технический пример DSBlocks)

Базовая молекула-образец для механизма `DSBlocks` (этап 2). Не продуктовая молекула: служит
примером формата `manifest.js` и площадкой проверки загрузчика. Правила механизма —
[docs/ds-blocks.md](../../../docs/ds-blocks.md).

## Состав

- `manifest.js` — описание сущности: `id: molecules.base.ds-blocks-demo`, `level: molecule`,
  `scope: base`, `settings` (заголовок, заметка, части `badge` и `actions`, состав действий);
- `ds-blocks-demo.css` — вид базовой реализации; точки настройки разновидностей —
  переменные `--dsb-demo-accent` и `--dsb-demo-bg`;
- `ds-blocks-demo.js` — общая реализация: применяет `DSBlocks.config(id)` к разметке-хосту
  `[data-ds-block-demo]`;
- `demo.html` — демо стенд: подключение только базовой сущности (без разновидности).

## Разметка

```html
<div class="dsb-demo" data-ds-block-demo data-ds-block="molecules.base.ds-blocks-demo">
  <div class="dsb-demo__head">
    <span class="dsb-demo__title" data-dsb-title></span>
    <span class="dsb-demo__badge" data-dsb-badge hidden></span>
  </div>
  <p class="dsb-demo__note" data-dsb-note></p>
  <div class="dsb-demo__actions" data-dsb-actions hidden></div>
</div>
```

## Подключение

```html
<script src="../../../connect.js" data-no-header data-no-sidenav
        data-blocks="molecules.base.ds-blocks-demo" defer></script>
```

Продуктовая разновидность — `molecules/documents/ds-blocks-demo/` (`parent` + переопределения
`settings`, без копирования этого кода).
