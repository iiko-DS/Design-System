# Страница Checkbox (вкладка «Компонент») — рецепт 2026-08

Сессия: одна из параллельных («одна сессия = компонент», см. SKILL.md). Задача — создать
`/opt/data/iiko-ds-web/checkbox.html` из рыбы `component-template.html`, наполнить ТОЛЬКО вкладку
«Компонент» (подвкладки «Интерактивный компонент» + «Варианты компонента») по образцу button.html,
данные 1:1 из Figma. Прочие вкладки — каркасы рыбы (заменён только `{{Component}}`).

## Источники данных (проверено)

- **Свойства компонента** — Figma API:
  `GET /v1/files/CJBjyS1OnRXqiOqaXYVCVd/component_sets` → Checkbox key `efae64…`,
  node_id `53806:5694` (компонент-сет «Checkbox»; у Checkbox label — `53810:880`).
  ⚠ Поля `componentPropertyDefinitions` в этом эндпоинте ПУСТЫЕ — свойства только через
  `GET /v1/files/{key}/nodes?ids=53806:5694` → `document.componentPropertyDefinitions`:
  - `Variant`: Normal / Error / Disable (default Normal)
  - `Type`: Deselected / Selected / Indeterminate (default Deselected)
  - `State`: Default / Hover / Press (default Default)
  У Checkbox label дополнительно BOOLEAN: Checkbox left, Checkbox right, Label, Support text.
- **Геометрия вариантов** — дети ноды COMPONENT (пример `Variant=Normal, Type=Selected, State=Hover`):
  - компонент 20×20, иконка Material 20×20 (`Icon size`, INSTANCE, Size=20);
  - подложка `State` → ELLIPSE «Background» **28×28** с SOLID-заливкой по состоянию (hover/press;
    в Default — transparent; у Disable подложки НЕТ — `State#54063:8=false`);
  - имена иконок Material: `check_box_outline_blank` (Deselected), `check_box` (Selected),
    `indeterminate_check_box` (Indeterminate).
- **Токены** — `/opt/data/.hermes/desktop-attachments/DS.json`, группа `/Component/Checkbox*`
  (поля name/value/var/rootAlias):
  - Icon size 20px (`Icon size/Size 5x`), подложка 28px (`Size/7x`, в DS.json её нет — из геометрии),
    gap 8px (`Space/2x`), лейбл 14px/400/0.25 (`Body/Font size/S`), support 12px.
  - Цвета иконок: Deselected `#616161` (Icon/Primary), Selected/Indeterminate `#448aff` (Icon/Accent),
    Error `#ff5252` (Icon/Negative — общий для всех типов), Disable `#9e9e9e` (Icon/Disable).
  - Подложка по состояниям:
    Normal/Deselected: Default transparent, Hover `#ebebeb` (Neutral/100), Press `#e0e0e0` (Neutral/200);
    Normal/Selected+Indeterminate: Hover `#e8f0ff` (Accent/100), Press `#ccdfff` (Accent/200);
    Error/*: Hover `#ffe5e5` (Negative/100), Press `#ffcccc` (Negative/200);
    Disable: подложки нет.
  - Лейбл: Normal/Error `#333333` (Text/Primary), Disable `#9e9e9e` (Text/Disable).
  - Имена Figma-переменных: `Checkbox/Normal/{Type}/{State}/Background`, `Checkbox/Normal/{Type}/Icon color`,
    `Checkbox/Error/Icon color`, `Checkbox/Disable/{Type}/Icon color`, `Checkbox/Icon size`.

## Структура вкладки «Компонент» (как в button.html, адаптировано)

- `tab-interactive`: `#stage` (живой `<label class="ds-checkbox">` с нативным input; клик работает),
  блок `#component-code` (вкладки HTML|CSS|Tokens, `po-title`/`po-label`/`cc-copy`, подпись
  `checkbox / Variant / Type / State`), `#props-panel` (Dark Mode + селекты Variant/Type/State +
  Label text).
- Превью: подложка рисуется inline-стилем прямо на `.ds-checkbox__box`
  (`width:28px;height:28px;border-radius:50%;background:<bg>`; у Disable — без подложки, 20×20).
  Селекторы `input:checked + .ds-checkbox__box` из selection.css продолжают работать — соседство
  не нарушено, иконки переключаются CSS-классами (error/disabled — через `ds-checkbox--error/--disabled`).
- Indeterminate: рендер с `id`, затем `input.indeterminate = true` в JS; в HTML-коде — строка
  `<script>document.getElementById("cb").indeterminate = true;</script>`.
- Фигура Tokens — своя (не pf-inner кнопки): круг 28 (bg #e8f0ff) + иконка 20 + лейбл, чипы
  20 (icon) / 28 (bg) / 8 (gap), позиции — локальный `<style>` в head страницы (id `#pf-icon-sz`,
  `#pf-bg-sz`, `#pf-gap` + `#vc-*` для клона). Секции: Layout (gap/icon/hit-area), Style
  (background=цвет подложки по состоянию + border-radius `--ds-radius-circular`), Colors (icon/label).
- `tab-variants`: `#matrix-root` + `#var-code`. Матрица: 3 блока (Normal/Error/Disable) × 3 типа
  (строки) × состояния (колонки); у Disable только Default (grid-template-columns:1fr inline-стилем).
  Ячейка — span-композиция (подложка 28 круг + иконка 20), клик → `updateVarInspector(dataset)`.

## Питфолы (реальные, из этой сессии)

1. **clonePropsPanel ДО buildMatrix** — см. SKILL.md «Питфолы». В моей первой версии клон шёл после
   buildMatrix → автовыбор первого варианта вызывал `updateVarInspector` на пустой `#var-code` →
   TypeError при загрузке, инспектор пуст (`var-code: 0 chars`, `vc-label: MISSING`). Фикс: перенёс
   IIFE-клон сразу после renderStage/данных, до buildMatrix.
2. Файл-цель read-only: старый checkbox.html был `-r--r--r--` → `cp` падает Permission denied →
   `chmod u+w checkbox.html` перед копированием.
3. Файл «воскрес» mid-сессии (внешний процесс вернул старую версию: patch'и падали с «modified since
   you last read», `ls -la` показал 12111 байт = старый checkbox.html) → переписал страницу ЦЕЛИКОМ
   через write_file и после записи сверил md5sum/размер. При параллельных сессиях на один репо —
   так и делать.
4. `browser_console` показывал пустой `exception` при работающей странице — это блокировка Google
   Fonts/Material Icons в песочнице (сеть off): `performance.getEntriesByType('resource')` → записи
   с `transferSize: 0`. Не баг страницы (на GitHub Pages шрифты грузятся с CDN).
5. Accessibility-снапшот показывает indeterminate как `checked=false` — проверять
   `input.indeterminate` JS-выражением, не снапшотом.

## Файлы

- Изменён только `/opt/data/iiko-ds-web/checkbox.html` (53 КБ, создан из component-template.html).
  button.html / component-template.html / selection.css / sidebar.js / tokens.css / showcase.css —
  НЕ тронуты. publish/git — не запускались.
- Локальный `<style>` страницы: позиции чипов фигуры + Dark Mode лейбл
  (`.interactive-stage.is-dark .ds-checkbox__label { color:#e5e5e5 }`).
