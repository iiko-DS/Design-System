# header-content — перенесено в базовую молекулу

Реализация шапки раздела перенесена в базовую молекулу DSBlocks:

**`molecules/base/header-content/`** — `manifest.js` (id `molecules.base.header-content`),
`header-content.css`, `header-content.js`, иконки, `demo.html`, `for-ai.md`, `readme.md`.

Единственный источник реализации — там; документация, разметка, переключатели, API и правила —
в [molecules/base/header-content/readme.md](../../molecules/base/header-content/readme.md).
Подключение новых страниц — через DSBlocks:

```html
<script src=".../connect.js" data-blocks="molecules.base.header-content" defer></script>
```

## Совместимость старого пути

Файлы этой папки оставлены для страниц, которые уже подключают `organisms/app-header-content/`
вручную и не меняются:

- `header-content.css` — `@import` канонического `molecules/base/header-content/header-content.css`;
- `header-content.js` — тонкий загрузчик канонического скрипта (очередь вызовов до загрузки);
- `icon-*.svg` — прежние ассеты (на них есть прямые ссылки в старых страницах);
- `demo.html` — прежний стенд (работает через совместимые css/js).

Новые страницы и продуктовые разновидности подключают только `molecules.base.header-content`
(или дочернюю разновидность) через DSBlocks.