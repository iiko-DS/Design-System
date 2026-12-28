# Header Content — выжимка для сборки прототипов

Базовая молекула ДС (DSBlocks id `molecules.base.header-content`): шапка раздела или документа.
Живой образец — [`demo.html`](demo.html); полное описание — [`readme.md`](readme.md); механизм —
[`docs/ds-blocks.md`](../../../docs/ds-blocks.md). Для ИИ: страница задаёт только пустой хост и
параметры, разметку и поведение строит молекула.

## Быстрый старт

1. Подключи ДС и молекулу: `<script src="…/connect.js" data-blocks="molecules.base.header-content" defer></script>`.
2. Поставь пустой хост: `<header data-ds-block="molecules.base.header-content" ...></header>`.
   Внутреннюю разметку `.hc` не копируй.
3. Параметры — атрибутами хоста:
   - части: `data-hc-arrow="off"`, `data-hc-subtitle="off"`, `data-hc-status="off"`,
     `data-hc-after="off"`, `data-hc-search="off"`, `data-hc-actions="off"`, `data-hc-menu="off"`
     (или `"on"`; по умолчанию всё включено, кроме `menu`);
   - текст: `data-hc-title`, `data-hc-subtitle-text`, `data-hc-status-text`, `data-hc-status-class`,
     `data-hc-after-text`, `data-hc-after-icon`, `data-hc-search-placeholder`, `data-hc-search-label`,
     `data-hc-search-title`, `data-hc-search-id`, `data-hc-search-status-id`;
   - действия/меню/слоты: `data-hc-config='{"actions":[…],"menu":{…}}'` (JSON) или программно
     `HeaderContent.render(host, config, slots)`; функции-hooks (`hooks.onAction/onSearch`) — только
     программно в `config`.
4. События блока: `header-content-action` (`{action,label,kind}`), `header-content-search`
   (`{state,value}`), `header-content-rendered`. Клики по стрелке, кнопкам, меню и поиску обслуживает
   блок; страница только слушает события или задаёт hooks/`config.slots`.
5. Для продукта не копируй HTML/CSS/JS базы: разновидность с `parent: 'molecules.base.header-content'`,
   правилами в `config.js` и тонким адаптером передаёт Settings в `HeaderContent.render/mount/update`
   (пример — `molecules/documents/header-content/`).

## Состав частей

Корень — хост; после рендера к нему добавляются `.hc` и `data-hc-rendered="1"`. Часть выключается
`data-hc-<часть>="off"`, `HeaderContent.set(root, { … })` или настройкой `settings.parts`.

| Часть | Атрибут `off` | Ключ `parts` | Компонент ДС |
|---|---|---|---|
| Стрелка назад | `data-hc-arrow="off"` | `arrow` | Icon size 6x (24) |
| Подпись | `data-hc-subtitle="off"` | `subtitle` | Text UI Label up |
| Статус | `data-hc-status="off"` | `status` | Status |
| Дополнение | `data-hc-after="off"` | `after` | Text UI + иконка / слот `.hc__extra` |
| Поиск | `data-hc-search="off"` | `search` | Search XS → поле Search S |
| Действия | `data-hc-actions="off"` | `actions` | Button group: Button / Button icon |
| Меню действий | `data-hc-menu="off"` | `menu` | Button icon + Menu |

## API

- `HeaderContent.render(host, config?, slots?)` / `mount` / `update` — построить/перестроить блок.
- `HeaderContent.set(root, parts)` — переключить части.
- `HeaderContent.apply(root)` — подставить SVG-иконки `img[data-hc-icon]`.
- `HeaderContent.applyConfigs(root)` — применить `parts` к легаси-разметке `.hc[data-ds-block]`.
- `HeaderContent.getConfig(host)`, `HeaderContent.closeMenus()`.
- Hooks: `config.hooks.onAction(detail, host)`, `config.hooks.onSearch(detail, host)`.
- Поиск страницы: `data-hc-search-custom` на хосте (база не перехватывает клики/ввод поиска).
- Поиск-фильтр таблицы: `data-hc-search-keep` на хосте — поле не закрывается кликом вне него и Esc вне поля (закрывают крестик «Закрыть поиск» и Esc в поле). Событие `header-content-search { state:'close', value:'' }` при этом не приходит: запрос и результат фильтра живут, пока пользователь работает с таблицей.

## Где смотреть

- [`demo.html`](demo.html) — пресеты ширины, 7 тумблеров частей, конфигурации из параметров и меню.
- Продуктовый пример: [`molecules/documents/header-content/`](../../documents/header-content/readme.md)
  (`config.js` + тонкий адаптер), реальная страница —
  `ProtoApp-Draft/Склад/Документы/documents.html`.
