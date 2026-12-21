# alert-dialog — продуктовая конфигурация «Документы»

`molecules.documents.alert-dialog` (папка `molecules/documents/alert-dialog/`). База —
`molecules.base.alert-dialog` (приходит по `parent`). Продуктовые правила — `config.js`
(`window.DocumentsAlertDialogConfig`), адаптер — `alert-dialog.js`.

## Профили

| Профиль | Заголовок по умолчанию | Действия (из макетов Dialog alert) |
|---|---|---|
| `save-changes` | «Сохранить изменения?» | Отмена · Без сохранения · Сохранить (accent filled) |
| `post-invoice` | «Провести накладную?» | Отмена · Провести (positive filled) |
| `delete-product` | «Удалить товар» | Отмена · Удалить (negative filled) |
| `delete-position` | «Удалить позиции?» | Отмена · Удалить (negative filled) |
| `delete-document` | «Удалить документ?» | Отмена · Удалить (negative filled) |
| `result` | «Проведение завершено» | Закрыть (accent filled) |
| `confirm` | «Подтвердите действие» | Отмена · Применить (accent filled) |

Тексты заголовка/описания — данные страницы: передавайте `title` и `description` в
`DocumentsAlertDialog.open(host, input)` или через `data-ad-title`/`data-ad-description`.
Действия можно переопределить массивом `actions` (формат `AlertDialog`).

## Выбор для ИИ

1. Уход с несохранённой карточки → `save-changes`.
2. Подтверждение проведения накладной/документа → `post-invoice`.
3. Удаление товара/позиции/документа → `delete-product` / `delete-position` / `delete-document`.
4. Проверка перед массовым проведением → `check` (описание, итог `summary` слева в подвале,
   таблицы в слоте `content`, кнопка `confirm-check` → `documents-dialog-action`).
5. Итог массового проведения → `result` (контент — слот `content`).
6. Нейтральное подтверждение → `confirm`.

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="molecules.documents.alert-dialog" defer></script>

<div id="postDialog" data-ds-block="molecules.documents.alert-dialog"
     data-doc-dialog="post-invoice" data-ad-title="Провести накладную?"
     data-ad-description="Документ будет проведён."></div>
```

## API и события

- `DocumentsAlertDialog.resolve(input)` → конфиг базы.
- `DocumentsAlertDialog.apply(root, input?)` / `applyAll(scope?)`;
- `open(root, input?)`, `close(root, reason?)`, `isOpen(root)`, `setTitle`, `setDescription`, `setSummary`.
- События: `documents-dialog-action` (`{action,label,kind,profile}`),
  `documents-dialog-close` (`{reason,profile}`).

## Демо и гайд

[`demo.html`](demo.html), [`preview.html`](preview.html).

## Требует уточнения

- Тексты описаний в макетах — «Lorem ipsum»; в конфигурации не придуманы, передаются страницей.
- Для подтверждения массового проведения в прототипе используется отдельная проверочная панель/итог
  (`app-right-panel`, `result`); при переносе на блок — слот `content` и профиль `result`.
