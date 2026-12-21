# totals-footer — базовая молекула DSBlocks

Подвал таблицы/страницы с итогами: полоса с разделителем сверху, ячейками или блоками итогов и
действиями. Выделена изorganisms `organisms/app-page-footer` (легаси-организм не меняется).

Единственный источник HTML, CSS и поведения: `molecules/base/totals-footer/`.
Продуктовая разновидность «Документов» — [`molecules/documents/totals`](../../documents/totals/readme.md).

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="molecules.base.totals-footer" defer></script>

<div data-ds-block="molecules.base.totals-footer" data-tf-variant="cells" data-tf-align="end"
     data-tf-items='[{"kind":"cell","label":"Сумма","value":"100 000,00 ₽"}]'></div>
```

Хост получает классы `ds-table-footer pf pf--cells|pf--blocks pf--end|pf--center|pf--start`;
`TotalsFooter.render(host, config, slots)` строит разделитель, контейнер итогов и действия.

## Состав

- **variants**: `cells` (по умолчанию) — ячейки `.pf__cell` (подпись 12/16 + значение 14/20 medium);
  `blocks` — блоки `.pf__block` (подпись + строка + значение).
- **align**: `start`, `end` (по умолчанию), `center`.
- **items**: `{kind:'head', text:'Итого:'}` — ячейка без подписи; `{kind:'cell', label, value, col?, id?, negative?}`;
  `{kind:'block', label, text, value}`.
- **actions**: кнопки-дескрипторы (`label`, `style`, `icon`, `iconOnly`, `key`); клик отправляет
  `totals-footer-action`.
- **parts**: `divider`, `totals`, `actions` — выключаются `data-tf-<часть>="off"` или `parts`.
- **slots**: `totals`, `actions` — дочерние узлы `[data-tf-slot]` или `config.slots`.
- **hooks**: `config.hooks.onAction(detail, host)`.

## API

- `TotalsFooter.render(host, config?, slots?)` / `mount` / `update`;
- `setItems(host, items)`, `setActions(host, actions)`, `setAlign(host, align)`, `setVariant(host, variant)`;
- `getConfig(host)`, `apply(root)` (подстановка SVG-иконок `img[data-tf-icon]`).
- События: `totals-footer-action`, `totals-footer-rendered`.

## Поведение и доступность

- Кнопки — `<button type="button">` с видимой подписью или `aria-label`/`title` для иконочных.
- Фокус виден рамкой ДС; Enter/пробел работают нативно.
- `prefers-reduced-motion` отключает переходы.

## Файлы

`manifest.js`, `totals-footer.css`, `totals-footer.js`, `icon-info.svg`, `icon-info-negative.svg`,
`demo.html`, `preview.html`, `for-ai.md`, `readme.md`, `layouts.js`.
