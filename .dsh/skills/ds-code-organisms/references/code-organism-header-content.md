# Код-организм «Хедер контента» (header-content) - 10.2026

Первый прогон сборки организма из компонента НОВОЙ ДС в код репозитория `iiko-DS/DS`.
Источник: Figma «Iiko Web DS (New)» `CJBjyS1OnRXqiOqaXYVCVd`, компонент **«Header content» `63308:202539`** (страница «🟡 Header content_ORG»), универсальный - 6 булевых свойств, все true по умолчанию.

## Что из чего (размеры из компонента)

- **стрелка назад** - Icon size (Size=24, Content=Icon; `arrow_back`); слот Element left, гэп 16 до контента;
- **подпись + заголовок** - Text UI: «Label up» = подпись 12/400 #616161 (Caption L), «List item text» = заголовок 24/500 lh32 «Header M (24) / Normal / Medium» #333333; блок 16+32=48;
- **слот «После заголовка»** - Status (Style=Accent, Type=Filled; фон #F5F9FF, текст #448AFF) + Text UI (Caption L 12 #616161 «с 01.10.2024» + иконка `edit` 20); гэп внутри 8, до заголовка 16;
- **поиск** - Search (Size=XS, State=Default): круг 36, фон Accent/50 #F0F5FF, рамки НЕТ, лупа по центру; гэп до кнопок **29** (как в файле!);
- **действия** - Button group (Orientation=Horizontally, Margins=Off) из 3× Button (Size=M, Style=Neutral, Type=Filled, иконка `add` слева, текст «Button»); гэп между кнопками 8;
- корень: HORIZONTAL, space-between, center, высота 48 (HUG), ширина в Figma 976 fixed -> в коде width 100%.

## Файлы организма (`organisms/header-content/`)

- `header-content.css` - каркас: `.hc`, `.hc__left` (гэп 16), `.hc__right` (гэп 29), `.hc__title` (Text UI: гэп 16, min-height 0), `.hc__after` (гэп 8), `.hc__search`, `.hc__actions` + переключатели `data-hc-*="off"` (arrow / subtitle / status / after / search / actions) + `:has(*)`-схлопывание пустых слотов;
- `header-content.js` - `window.HeaderContent`: `apply(root)` (подстановка `<img data-hc-icon>` из папки организма от расположения скрипта) и `set(root, {arrow:false,…})`; больше ничего (клики - дело страницы);
- `demo.html` - стенд: живой блок + 6 тумблеров (как свойства Figma) + 5 конфигураций из фрейма примеров (`63265:138378`: Базовый / Со стрелкой / Со стрелкой и статусом / С подписью / Без поиска - Технологическая карта; тексты кнопок - из примеров);
- `readme.md` - состав, размеры, переключатели, разметка, правила, пробелы;
- `icon-arrow-back.svg` (24), `icon-search.svg` / `icon-edit.svg` / `icon-add.svg` (20) - точные пути из файла иконок, `fill="#616161"` зашит.

## Грабли

1. **Специфичность**: `styles.css` (утилиты) грузится до `components/index.css` - `ds-text-header-m-24-*` проигрывает `ds-text-ui__list-item`; типографику задавать правилом организма (`.hc__title .ds-text-ui__list-item.hc__heading`) на токенах `--ds-font-header-m-24-normal-medium-*`.
2. **Text UI в контексте**: `min-height: 52` и гэп 8 из набора -> в хедере 48 и 16 (обвязка `.hc__title.ds-text-ui`, `.hc__addition.ds-text-ui`).
3. **Search XS** (пробел ДС): `search.css --xs` наследует фон/рамку M/S; правильные значения - токены `--ds-color-search-default-background-xs` (Accent/50) / `-hover-` (Accent/100), рамка не нужна, лупа центрируется. Скоуп - `.hc__search.ds-search--xs` (папка самодостаточна); в клоне продублировано в `components-web/fixes.css` (блок 31) + `fixes.md` №137.
4. **Схлопывание пустых слотов**: `.hc[data-hc-status="off"][data-hc-after="off"] .hc__after{display:none}` + `.hc__after:not(:has(*))` / `.hc__right:not(:has(*))`.
5. **Иконки в кнопках**: `.ds-btn--m .ds-btn__icon svg` правила есть, для `<img>` - размеры атрибутами (20) или кадром `ds-icon-size`.
6. **Ширина**: fixed 976 в Figma -> в коде не фиксировать (корень растягивается, space-between).

## Проверка (числами, что должно сойтись)

высота 48; гэпы 16 / 29 / 16 / 8 (`.hc__left .hc__right .hc__title .hc__after`); круг поиска 36×36, `rgb(240,245,255)`, border 0, justify center; заголовок 24/500; подпись и доп. текст 12/400 #616161 (rgb(97,97,97)); статус bg #F5F9FF, текст #448AFF; стрелка 24 и все иконки `naturalWidth>0` (35 шт на стенде); тумблеры скрывают части и восстанавливают; пустые слоты схлопываются; консоль чистая. Проверять и по file:// - папка самодостаточна.

## Доставка (как отдано юзеру)

Всё локально: собран zip «Хедер-контента-организм.zip» (в корне архива папка `header-content/`), вложением в чат; юзер разворачивает в `DS\organisms\`. Ничего не публиковалось (серверная ссылка была ошибкой и убрана), в git коммитов/пушей нет.
