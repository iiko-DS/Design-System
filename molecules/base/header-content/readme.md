# header-content — базовая молекула DSBlocks

Шапка раздела или документа: стрелка назад, подпись и заголовок, статус, дополнительные элементы,
поиск, действия (основные и дополнительные) и меню дополнительных действий. Один источник HTML, CSS и
поведения — папка `molecules/base/header-content/`.

- **DSBlocks id:** `molecules.base.header-content`
- **Версия:** `1.1.0`
- **Файлы:** `manifest.js`, `header-content.js` (render/mount/update + поведение), `header-content.css`,
  SVG-иконки, `demo.html`, `readme.md`, `for-ai.md`
- **Совместимость:** `organisms/app-header-content/` — `@import` CSS и загрузчик JS; статическая
  разметка `.hc` без `data-hc-rendered` продолжает работать (иконки, `set`, `applyConfigs`, меню).

## Подключение

```html
<script src="../../../connect.js" data-no-header data-no-sidenav
        data-blocks="molecules.base.header-content" defer></script>

<header id="hc" data-ds-block="molecules.base.header-content"></header>
```

Страница передаёт только пустой хост и параметры — разметку `.hc`, иконки, действия, меню и поиск
строит `HeaderContent.render(host, config)` по `settings` манифеста и атрибутам хоста. Копировать
внутреннюю разметку `.hc` в страницу не нужно. Дефолты (`settings`): `title: «Заголовок раздела»`,
`subtitle: «Подзаголовок раздела»`, статус «Активная», дополнение «с 01.10.2024» с иконкой `edit`,
поиск `Search text`, три кнопки `Button` с иконкой `add`, меню `Печать / Копировать / Удалить`.

## Параметры хоста

Части включаются/выключаются `data-hc-<часть>="off"` (или `"on"` / отсутствие атрибута — включено):

| Часть | Атрибут `off` | Ключ `parts` | Компонент ДС |
|---|---|---|---|
| Стрелка назад | `data-hc-arrow="off"` | `arrow` | Icon size 6x (24) + `icon-arrow-back.svg` |
| Подпись | `data-hc-subtitle="off"` | `subtitle` | Text UI Label up (Caption L 12) |
| Статус | `data-hc-status="off"` | `status` | Status (`ds-status--{style} ds-status--{type}`) |
| Дополнительные элементы | `data-hc-after="off"` | `after` | Text UI (Caption L 12 + иконка) / слот `.hc__extra` |
| Поиск | `data-hc-search="off"` | `search` | Search XS (круг 36) → поле Search S |
| Действия | `data-hc-actions="off"` | `actions` | Button group: Button / Button icon |
| Меню действий | `data-hc-menu="off"` | `menu` | Button icon (`more-vert`) + Menu |

Тексты и данные (простые параметры хоста):

| Атрибут | Назначение |
|---|---|
| `data-hc-title` | Заголовок |
| `data-hc-subtitle-text` | Текст подписи |
| `data-hc-status-text`, `data-hc-status-class` | Метка и классы Status (`ds-status …`) |
| `data-hc-after-text`, `data-hc-after-icon` | Текст и имя базовой SVG-иконки дополнения |
| `data-hc-search-placeholder`, `data-hc-search-label`, `data-hc-search-title` | Плейсхолдер, `aria-label`, `title` поиска |
| `data-hc-search-id`, `data-hc-search-status-id` | ID поля `.hc-search` и live-region результата |
| `data-hc-search-custom` | Страница сама обслуживает поиск (хук; базовые клики поиска выключены) |
| `data-hc-search-keep` | Поиск-фильтр таблицы: поле не закрывается кликом вне него и Esc вне поля (только крестик «Закрыть поиск» и Esc в поле) — можно отмечать строки, сортировать, работать с таблицей, не теряя запрос |
| `data-hc-config` | JSON-переопределение сложных настроек: `actions`, `menu`, `status`, `slots` и др. (функции-hooks задаются только программно в `config`) |
| дочерние узлы с `data-hc-slot="extra"` | Слот «После заголовка» (структурное расширение без правки базы) |

Примеры:

```html
<!-- Только заголовок и одно действие; без стрелки, подписи, статуса, дополнения, поиска и меню -->
<header data-ds-block="molecules.base.header-content"
        data-hc-arrow="off" data-hc-subtitle="off" data-hc-status="off"
        data-hc-after="off" data-hc-search="off" data-hc-menu="off"
        data-hc-title="Приходные накладные"
        data-hc-config='{"actions":[{"label":"Создать","style":"accent-filled"}]}'></header>
```

## API

`window.HeaderContent`:

| Метод | Назначение |
|---|---|
| `render(host, config?, slots?)` / `mount(host, config?, slots?)` / `update(host, config?, slots?)` | Построить/перестроить разметку блока в `host` по `config` (без `config` — настройки манифеста + атрибуты хоста) |
| `set(root, parts)` | Переключить части: `{ arrow, subtitle, status, after, search, actions, menu }` → `data-hc-*="off"` |
| `apply(root)` | Подставить `src` для `img[data-hc-icon]` |
| `applyConfigs(root)` | Применить `DSBlocks.config(id).parts` к статической разметке `.hc[data-ds-block]` (совместимость) |
| `getConfig(host)` | Вернуть нормализованный config отрендеренного блока |
| `closeMenus()` | Закрыть открытые меню |
| `parts`, `id` | Список ключей частей, id блока |

События (всплывают от хоста; `detail` содержит `blockId`, `config`):

- `header-content-action` — `{ action, label, kind: 'button' | 'menu' | 'back' }`;
- `header-content-search` — `{ state: 'open' | 'input' | 'close', value }`;
- `header-content-rendered` — после `render`/`update`.

Hooks в config: `hooks.onAction(detail, host)`, `hooks.onSearch(detail, host)` (вызываются после события;
ошибка hook не ломает блок).

## Settings → Slots → Hooks

1. **Settings** — `settings` манифеста и `config` объекта: части, тексты, статус, поиск, `actions`,
   `menu`. Продуктовая разновидность задаёт свои правила в `config.js` и передаёт вычисленные Settings
   в `HeaderContent.render/mount/update`, не строя DOM базы.
2. **Slots** — структурные отличия: `config.slots = { extra: <Node|HTML|массив>, actions: … }` или
   дочерние элементы хоста с `data-hc-slot="extra"` (переносятся в слот при рендере).
3. **Hooks** — поведение: события `header-content-action` / `header-content-search`, hooks в config,
   `data-hc-search-custom` (поиск остаётся за страницей). Общее изменение поведения — в базу.

Продуктовая разновидность регистрируется с `parent: 'molecules.base.header-content'`; её `manifest.js`
содержит метаданные и `resources` (`config.js` + тонкий адаптер), а `config.js` — единственный источник
продуктовых правил. Своего HTML/CSS/рендерера у разновидности нет.

## Разметка, классы и размеры

`render` создаёт компоненты ДС: `ds-text-ui`, `ds-icon-size` (`--6x`, `--5x`, `--state`), `ds-status`,
`ds-search ds-search--xs` / `ds-search ds-search--s`, `ds-btn-group ds-btn-group--horizontal`, `ds-btn` (M),
`ds-btn-icon` (M), `ds-menu-container`, `ds-menu-item`, `ds-divider`. Классы молекулы: `hc`, `hc__left`,
`hc__right`, `hc__title`, `hc__back`, `hc__subtitle`, `hc__heading`, `hc__after`, `hc__status`,
`hc__addition`, `hc__extra`, `hc__search`, `hc-search`, `hc-search__input`, `hc-search__clear`,
`hc-search__close`, `hc__actions`, `hc__menu`, `hc__menu-toggle`, `hc__menu-popover`, `hc__menu-item`.

| Что | Значение | Токен / переменная |
|---|---|---|
| Высота строки | 48 (32 без подписи) | — |
| Стрелка ↔ заголовок, заголовок ↔ слот | 16 | `--hc-gap` = `--ds-space-4x` |
| Внутри слота «После заголовка» | 8 | `--hc-after-gap` = `--ds-space-2x` |
| Поиск ↔ действия | 29 по умолчанию | `--hc-right-gap` (вариант/страница может задать 24) |
| Между кнопками действий | 8 | Button group (`--ds-button-group-gap`) |
| Стрелка/слот от низа блока | 4 | `--hc-line-offset` = `--ds-space-1x` |
| Заголовок | 24 / 32, 500, 0.5px | `--ds-font-header-m-24-normal-medium-*` |
| Подпись, доп. элемент | 12 / 16, 400 | `--ds-font-caption-l-12-normal-regular-*` |
| Поиск | 36×36, фон Accent/50, ховер Accent/100 | `--ds-color-search-*-background-xs` |
| Меню (popover) | по контенту, min-width 240, отступ 8, по правому краю | `ds-menu-container` + `.hc__menu-popover` |

Поиск: круглая Search XS раскрывается в поле Search S (лупа + ввод + очистка + `search-off`); стили
поля — в базовом `header-content.css` (общие для всех страниц и демо). Иконки — только
`img[data-hc-icon="…"]` из папки молекулы (`arrow-back`, `search`, `edit`, `add`, `close`, `search-off`,
`more-vert`); Material Icons — через `iconSource: 'material'` в действиях продукта.

## Поведение и доступность

- В отрендеренном хосте блок сам обслуживает клики/клавиатуру: кнопки действий, пункты меню,
  стрелка назад, раскрытие/закрытие поиска, очистка, Esc, клик мимо; отправляет события и hooks.
- Меню: клик по `.hc__menu-toggle` открывает/закрывает, Esc и клик мимо закрывают (фокус возвращается),
  стрелки ↑/↓/Home/End — навигация, Enter/Space — выбор; `aria-disabled="true"` не активируется.
- Статическая разметка `.hc` без `data-hc-rendered` — легаси-режим: иконки/меню работают, клики
  стрелки/поиска/кнопок остаются за страницей (как раньше).
- Доступность: стрелка и поиск — `role="button" tabindex="0"` с `aria-label`; кнопка меню —
  `aria-haspopup="menu" aria-expanded`; список — `role="menu"`, пункты — `role="menuitem"`; кнопки-
  иконки без подписи имеют `aria-label`; live-region поиска — `.hc-search__status`.

## Где смотреть

- [`demo.html`](demo.html) — живой блок с тумблерами частей и пресетами ширины, примеры параметров
  `data-hc-*`, расширенная конфигурация с меню и поиском.
- [`for-ai.md`](for-ai.md) — краткая выжимка для ИИ.
- `ProtoApp-Draft/Склад/Документы/header-content-test.html` — легаси-пример статической разметки;
  `ProtoApp-Draft/Склад/Документы/documents.html` — реальная страница «Документов» на продуктовой
  конфигурации.
