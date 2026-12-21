# alert-dialog — базовая молекула DSBlocks

Модальное окно подтверждения или сообщения: заголовок, описание, слот содержимого, действия.
Собрано из компонентов Dialog ДС (`ds-dialog-view`, `ds-dialog-header`, `ds-dialog-content`,
`ds-dialog-view__footer`) и Backdrop (`ds-backdrop`). Поведение: открытие/закрытие, фокус-ловушка,
Esc/крестик/подложка, возврат фокуса на открывший элемент.

Единственный источник HTML, CSS и поведения: `molecules/base/alert-dialog/`.
Продуктовая разновидность «Документов» — [`molecules/documents/alert-dialog`](../../documents/alert-dialog/readme.md).

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="molecules.base.alert-dialog" defer></script>

<div data-ds-block="molecules.base.alert-dialog"
     data-ad-title="Сохранить изменения?"
     data-ad-description="Изменения документа ещё не сохранены."></div>
```

Хост скрыт по умолчанию (`hidden`); открытие — `AlertDialog.open(host)` или `config.open: true` /
`data-ad-open`. Разметку окна строит `AlertDialog.render(host, config, slots)`.

## Настройки

- `title`, `description`, `summary` — тексты шапки и итог в подвале слева от кнопок;
- `actions` — массив кнопок (`key`, `label`, `style`, `primary`, `close`, `icon`, `disabled`, `elId`);
  кнопка с `primary: true` получает фокус при открытии; после действия окно закрывается, если
  `close !== false`;
- `parts` — `close`, `description`, `content`, `footer`, `summary` (атрибуты `data-ad-<часть>="off"`);
- `closeOnBackdrop`, `closeOnEsc` — по умолчанию `true`;
- `slots` — `content`, `actions` (или дочерние узлы `[data-ad-slot]`);
- `hooks` — `onAction(detail, host)`, `onClose(detail, host)`.

## API и события

- `AlertDialog.render/mount/update(host, config, slots)`, `open(host)`, `close(host, reason?)`,
  `isOpen(host)`, `setTitle(host, text)`, `setDescription(host, text)`, `setSummary(host, text)`, `getConfig(host)`.
  `render` с `open: true` сразу открывает окно (фокус на `primary`-кнопке, событие `alert-dialog-open`).
- События: `alert-dialog-action` (`{action,label,kind}`), `alert-dialog-close` (`{reason}`),
  `alert-dialog-open`, `alert-dialog-rendered`.

## Доступность

- `role="dialog"`, `aria-modal="true"`, `aria-labelledby`/`aria-describedby`; кнопка закрытия —
  `role="button"` с `aria-label="Закрыть"`, Enter/пробел работают.
- Tab/Shift+Tab ходят по кругу внутри окна; Esc закрывает; после закрытия фокус возвращается.

## Файлы

`manifest.js`, `alert-dialog.css`, `alert-dialog.js`, `demo.html`, `preview.html`, `for-ai.md`,
`readme.md`, `layouts.js`.
