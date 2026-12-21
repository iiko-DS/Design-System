# Linear Progress — выжимка для сборки прототипов

Базовая молекула ДС (DSBlocks id `molecules.base.linear-progress`): карточка хода операции —
заголовок, счётчик, процент и полоса прогресса 4 px (Linear progress Angular Material на токенах ДС).
Демо — [`demo.html`](demo.html), гайд — [`preview.html`](preview.html).

## Быстрый старт

1. `<script src="…/connect.js" data-app="documents" data-blocks="molecules.base.linear-progress" defer></script>`
2. Хост: `<div id="runProgress" data-ds-block="molecules.base.linear-progress"></div>`.
3. `LinearProgress.render(host, { title: 'Проведение документов', count: 'Обработано 0 из 9 · проведено 0' })`.
4. Ход: `LinearProgress.set(host, { value: 44, count: 'Обработано 4 из 9 · проведено 4' }); LinearProgress.show(host);`
   Конец: `LinearProgress.set(host, { value: 100, ... }); LinearProgress.hide(host);`
5. API: `render/mount/update`, `set`, `show`, `hide`, `isOpen`, `getConfig`. Событие: `linear-progress-change`.

## Правила для ИИ

- Не пиши `.mdc-linear-progress` вручную — используй блок.
- `value` — 0…100; процент выводится сам (`44 %`), счётчик передавай текстом в `count`.
- Для полосы на всю ширину колонки задай ширину хосту (например, `style="max-width:720px"`).
- `ids: { count: 'runCount', percent: 'runPct', indicator: 'runBar' }` — если странице нужны прежние id.

## Где смотреть

[`demo.html`](demo.html), [`preview.html`](preview.html).
