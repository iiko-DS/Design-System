# Snackbar — выжимка для сборки прототипов

Базовая молекула ДС (DSBlocks id `molecules.base.snackbar`): всплывающее сообщение внизу экрана на
компоненте Snackbar ДС. Демо — [`demo.html`](demo.html), гайд — [`preview.html`](preview.html).

## Быстрый старт

1. `<script src="…/connect.js" data-app="documents" data-blocks="molecules.base.snackbar" defer></script>`
2. Хост: `<div id="snack" data-ds-block="molecules.base.snackbar"></div>`.
3. Результат: `Snackbar.show(host, { kind: 'single', status: 'success', title: 'Проведено 8 документов' })`.
   Ход операции: `Snackbar.show(host, { kind: 'complex', title: 'Проведение документов', description: 'Обработано 4 из 9 · проведено 4 · 44 %', progress: 44, duration: 0 })`.
4. Прогресс: `Snackbar.setProgress(host, 78, 'Обработано 7 из 9 · проведено 6 · 78 %')`; скрыть: `Snackbar.hide(host)`.
5. API: `render/mount/update`, `show`, `hide`, `isOpen`, `setProgress`, `setTitle`, `setDescription`, `setIcon`.
   События: `snackbar-show`, `snackbar-hide`.

## Правила для ИИ

- Не пиши разметку `.ds-snackbar` вручную — используй блок.
- Статус сообщения — по гайду Snackbar ДС: `status: 'success' | 'error' | 'warning' | 'info'` задаёт иконку
  (`check_circle` / `error` / `warning` / `info`) и её цвет — Element-left ДС: success #14B456, warning #EA7806,
  error #FF5252, info #448AFF (`data-sb-status` на корне, цвета из токенов Snackbar ДС); без статуса — нейтральная
  (белая на тёмной плашке). Сообщение о результате и об ошибке не должны выглядеть
  одинаково: «Нет документов для проведения» — `info`, «Не удалось…» — `error`, «Проведено N» — `success`.
- В `complex` передавай `description` и `progress` (0…100); иконка по умолчанию `autorenew` и вращается.
- В `single` без `status` иконка по умолчанию `check_circle` (успех), описание и полоса скрыты.
- `duration: 5000` — автозакрытие (пауза при наведении); `duration: 0` — держать открытым.
- Иконка меняется на лету (`autorenew` ↔ `check_circle`) — `setIcon(host, name, spin)`.

## Где смотреть

[`demo.html`](demo.html), [`preview.html`](preview.html).
