# Alert Dialog — выжимка для сборки прототипов

Базовая молекула ДС (DSBlocks id `molecules.base.alert-dialog`): модальное окно подтверждения/сообщения
на компонентах Dialog ДС. Для «Документов» используй `molecules.documents.alert-dialog`
([выжимка](../../documents/alert-dialog/for-ai.md)). Демо — [`demo.html`](demo.html), гайд — [`preview.html`](preview.html).

## Быстрый старт

1. `<script src="…/connect.js" data-app="documents" data-blocks="molecules.base.alert-dialog" defer></script>`
2. Пустой хост в конце body: `<div data-ds-block="molecules.base.alert-dialog"></div>`.
3. Открытие: `AlertDialog.render(host, {title, description, actions})` (при `open: true` окно сразу
   показывает, ставит фокус и шлёт `alert-dialog-open`) или `AlertDialog.open(host)` / `data-ad-open`.
   Кнопки: `{key,label,style,primary,close,elId,disabled,icon,iconPosition}`.
4. API: `render/mount/update`, `open`, `close`, `isOpen`, `setTitle`, `setDescription`, `setSummary`.
   События: `alert-dialog-action`, `alert-dialog-close`, `alert-dialog-open`.
5. Слоты: `[data-ad-slot="content"|"actions"]`; части: `data-ad-close|description|content|footer|summary="off"`.
   Итог слева от кнопок (`summary`, например сумма/счётчик) — часть `parts.summary: true` или
   `[data-ad-slot="summary"]`; текст задаёт `summary` / `setSummary`.

## Где смотреть

[`demo.html`](demo.html), [`preview.html`](preview.html); продуктовая конфигурация —
[`molecules/documents/alert-dialog`](../../documents/alert-dialog/for-ai.md).
