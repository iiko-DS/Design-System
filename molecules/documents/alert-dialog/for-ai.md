# Alert Dialog — «Документы» (выжимка для AI)

Продуктовая молекула DSBlocks `molecules.documents.alert-dialog` (папка `molecules/documents/alert-dialog/`).
База — `molecules.base.alert-dialog` (приходит по `parent`). Правила — `config.js`
(`window.DocumentsAlertDialogConfig`), адаптер — `alert-dialog.js`. Полное описание — [readme.md](readme.md).

## Профили

| Профиль | Действия |
|---|---|
| `save-changes` | Отмена · Без сохранения · Сохранить |
| `post-invoice` | Отмена · Провести (positive) |
| `delete-product` / `delete-position` / `delete-document` | Отмена · Удалить (negative) |
| `delete-invoice` | Удалить (без крестика) |
| `info-invoice` | Остаться в накладной · Перейти в список накладных (столбцом) |
| `attention` | Повинуясь (без крестика) |
| `result` | Закрыть — итог проведения, содержимое в слоте `content` |
| `confirm` | Отмена · Применить |
| `check` | Отмена · Провести (`confirm-check`), итог слева (`summary`) |

## Проверка и итог проведения

- `DocumentsAlertDialog.open(host, {profile:'check', description:'…', summary:'1 док. · 9 982,91 ₽',
  actions:[{key:'cancel', label:'Отмена', style:'neutral-outlined'},
           {key:'confirm-check', label:'Провести: 1', style:'accent-filled', primary:true, elId:'btnConfirm', disabled:false}]})`
  → содержимое строится страницей в `[data-ad-slot="content"]` после открытия; клик по кнопке даёт
  `documents-dialog-action` с `detail.action === 'confirm-check'`.
- `DocumentsAlertDialog.open(host, {profile:'result', description:'Проведено 8, не проведено 3.'})` →
  таблица «Не проведено» в `[data-ad-slot="content"]`; закрытие — `documents-dialog-close`.
- `DocumentsAlertDialog.setSummary(host, text)` меняет итог в подвале без перерисовки.

## Подключение и API

```html
<script src="../../../connect.js" data-app="documents"
        data-blocks="molecules.documents.alert-dialog" defer></script>

<div id="dlg" data-ds-block="molecules.documents.alert-dialog" data-doc-dialog="post-invoice"></div>
```

- `DocumentsAlertDialog.open(host, {profile:'post-invoice', title:'Провести накладную?', description:'…'})`;
- `DocumentsAlertDialog.apply(host, {profile, title, description, summary, actions})`, `close(host)`,
  `isOpen(host)`, `setTitle`, `setDescription`, `setSummary`;
- события: `documents-dialog-action` (`detail.action/label/profile`), `documents-dialog-close`.
- Тексты описаний — данные страницы (в макетах Lorem ipsum).

## Демо и гайд

[`demo.html`](demo.html), [`preview.html`](preview.html).
