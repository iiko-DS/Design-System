# Сборка и публикация прототипа ДС (iiko-ds-web)

> Закон №1 (только ДС-компоненты) — в `references/law-components-only-ds.md`. Здесь — практика
> сборки и ПУБЛИКАЦИИ прототипа, реальные компоненты и ловушки. Проверено на product-catalog (2026-09).

## Где живёт прототип и как публикуется (ВАЖНО, часто путают)
- Прототипы ДС лежат в **`/opt/data/iiko-ds-web/prototypes/<name>.html`** рядом с
  `birthday-gift.html`, `receiving.html`, `production-settings.html`, `order-confirmation.html`.
- **CSS подключается ССЫЛКАМИ, НЕ вставкой в файл** (самодостаточность здесь не нужна):
  ```html
  <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../tokens.css?v=310">
  <link rel="stylesheet" href="../components/components.css?v=310">
  <link rel="stylesheet" href="../components/button.css?v=310">
  <link rel="stylesheet" href="../components/input.css?v=310">
  <link rel="stylesheet" href="../components/card.css?v=310">
  ```
  Компонентные CSS подключай по тем, что реально используешь (button.css, input.css, card.css,
  components.css для автоген-поиска/таблицы/arrow и т.д.). `?v=N` — cache-bust, растёт с каждым
  publish (grep `\?v=[0-9]+` в репо за текущим N).
- Публикация — **`scripts/publish_ds_web.py`** на GitHub Pages: добавь путь в `DEFAULT` списка
  скрипта, запусти `python3 scripts/publish_ds_web.py prototypes/<name>.html` → URL
  `https://anders7rusk.github.io/iiko-ds-web/prototypes/<name>.html`. CDN GH Pages кэширует ~30–60s.
- **НЕ '/var/www' и НЕ 'hermes.iiko.ru:8300'** — это путь KDS-конструктора (см.
  interactive-html-prototype/references/publishing-iiko.md). Прототип-страница ДС — только
  `iiko-ds-web/prototypes/` + GH Pages.

## Иконки
- Набор ДС = **35 SVG-векторов** в `/opt/data/iiko-ds-web/icons/*.svg` (они же в `iiko-ds-spec.md`
  раздел «Иконки (SVG-вектор…)»). Иконки вставляются **inline SVG** 20×20 `viewBox="0 0 24 24"`
  `<path fill="currentColor"/>` внутри `.ds-btn__icon` / `.ds-input__icon` и т.д., со атрибутом
  `data-icon="<имя>"` (условность для QA).
- Если нужен глиф, которого НЕТ в наборе (напр. `factory`, `category`, `exit_to_app`, `visibility`,
  `shopping_cart_checkout`, `filter_alt_off`) — это Material Icons, тянуть из официального SVG:
  `https://fonts.gstatic.com/s/i/materialicons/<name>/v1/24px.svg` (200 → вставить пути как
  `<path d="…" fill="currentColor"/>`, убрать служебный `<rect fill="none">`). Пометить, что это
  НЕ из ДС-набора.

## Реальные ДС-компоненты vs автоген-заглушки (критично!)
- **Рабочие (использовать):** `ds-card` (+`__header/__title/__content`, `--shadow`/`--outlined`),
  `ds-btn`, `ds-btn-icon`, `ds-btn-group`, `ds-input`, `ds-search`, `ds-banner`, `ds-tabs`/`ds-tab`,
  `ds-slide-toggle`, `ds-checkbox`, `ds-radio`, `ds-badge`, `ds-arrow`, `ds-step`/`ds-stepper`.
- **Автоген-заглушки (плоские, раскладку НЕ дают):** `ds-table-header/content-row/cell`
  (ячейка = `__label`, сетки колонок нет), `ds-expansion-panel/group/content` (у панели вообще нет
  разметки), `ds-input-number-but-icon` (набор пустых `__button/__container`), `ds-list-item`,
  `ds-menu-item`. Помечено в спеке: «остальные сгенерированы автоматически… при первом использовании
  сверить с макетом».
- ТАБЛИЦУ, СТЕППЕР кол-ва, EXPANSION-панель и СПИСОК категорий рабочие прототипы собирают
  **сами классами на ДС-токенах** (birthday-gift: `pos-table`/`pos-cell`, `stepper`; receiving:
  `ds-stepper` для мастера). Так что: есть настоящий ДС-компонент → его; нет живого (только заглушка)
  → по закону «СТОП и спросить», обычно согласуют токены по образцу принятых прототипов.

## Как строить (генератором, не regex-правками)
- Собирай страницу **Python-генератором** (напр. `build_<name>.py`): функции `icon(cls,name)`,
  `stepper(val)`, `row(...)`, держащие SVG в словаре. Так проще и не портится разметка.
- **Ловушка f-string + JS:** JSON-скобки JS конфликтуют с f-string. Выноси `<script>` из f-строки
  в отдельную обычную строку-константу и подставляй `html.replace('</body>', SCRIPT+'</body>')`.
- **НЕ редактируй большой HTML регекс-заменами импульсивно** — в этой сессии выборочные подмены
  `.replace/re.sub` перепутали блоки (иконки и подписи кнопок сдвинулись). Любой дефект → перегенерируй
  файл целиком генератором, верифицируй grep/read (не regex-проверками).
- Интерактив: `data-price="<число>"` на строке таблицы; делегированный клик (add/remove/panel), при
  qty=0 вешать `ds-btn--disabled` на «−», пересчёт «Товаров» и «Общая сумма». Своя раскладка сетки
  (toolbar/body/sidebar/main/footer) — норма (для каркаса ДС-компонента нет).

## Проверка
- Локально: `cd /opt/data/iiko-ds-web && python3 -m http.server <порт>` (из корня репо, чтобы
  `../components/*.css` резолвились). browser_dom/computed: ds-card белый/радиус/заголовок 20px,
  акцент #448AFF, без docOverflow, js_errors=0, интерактив кликами.
- Живой URL после publish: `curl -s ...prototypes/<name>.html` → 200 + байты.
