# molecules.base.menu — базовая молекула DSBlocks

Базовая молекула <code>molecules.base.menu</code> — всплывающее меню на Menu container ДС у якоря: список действий; чек-лист с поиском, «Выбрать все», группами, перетаскиванием пунктов и футером «Сбросить / Применить».

Единственный источник HTML, CSS и поведения: `molecules/base/menu/`.

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="molecules.base.menu" defer></script>

<button type="button" id="btnCreate" aria-haspopup="menu" aria-expanded="false">Создать</button>
<div id="createMenu" data-ds-block="molecules.base.menu"></div>
```

```js
Menu.open(createMenu, document.getElementById('btnCreate'), {
  ariaLabel: 'Создать документ', align: 'end',
  items: [{ key: 'purchase', label: 'Приходная накладная' }]
});
```

### Параметры хоста

| Атрибут | Значение |
|---|---|
| data-mn-items | JSON массива пунктов `{key,label,group,checked,disabled,icon}` |
| data-mn-title | заголовок меню |
| data-mn-aria-label | aria-label меню |
| data-mn-config | JSON настроек (альтернатива атрибутам) |

## API и события

- <code>Menu.render / mount / update(host, config)</code> — построить меню;
- <code>Menu.open(host, anchor, config)</code> — открыть у якоря (config — данные на это открытие); <code>close(host, reason)</code>, <code>isOpen(host)</code>, <code>closeAll(except)</code>;
- <code>setItems(host, items)</code>, <code>setQuery(host, query)</code>, <code>getValue(host)</code> (выбранные ключи), <code>getOrder(host)</code>, <code>getConfig(host)</code>;
- <code>menu-open</code>, <code>menu-close</code> — <code>{reason,blockId}</code>;
- <code>menu-select</code> — <code>{key,label,item,blockId}</code>; <code>menu-change</code> — <code>{value,order,blockId}</code>;
- <code>menu-apply</code> — <code>{value,order,items,blockId}</code>; <code>menu-reset</code> — <code>{value,order,blockId}</code>.

## Настройки

| Ключ | По умолчанию | Смысл |
|---|---|---|
| ariaLabel / title | `Меню` / `''` | подпись меню и заголовок (часть `title` появляется при непустом title) |
| width / align / gap / zIndex | `240px` / `start` / `4` / `440` | размер и положение у якоря (`end` — правым краем к якорю, как у кнопки «Создать») |
| items | `[]` | пункты: `{key,label,group,checked,disabled,icon}` |
| checkable | `false` | пункты с Checkbox ДС |
| reorderable | `false` | ручка перетаскивания `drag_indicator` и перестановка (кроме `disabled`) |
| markChecked | `false` | подсветка выбранных пунктов (`ds-menu-item--checked`) |
| groupDividers | `false` | разделители между группами (`item.group`) |
| search | `false` | Search S вверху; фильтрует пункты по подстроке, во время поиска «Выбрать все» скрыт |
| searchPick | `false` | при активном поиске значение выбирается сразу: чекбоксы скрыты, пункт `menuitem`, «Применить» скрыта, клик/Enter → `menu-select` и закрытие |
| keyboardNav | `false` | пункты в Tab-порядке: стрелки вверх/вниз, Enter/Пробел переключают пункт, в поиске Enter выбирает первый |
| selectAll | `false` | пункт «Выбрать все» с Checkbox (indeterminate при частичном выборе) |
| footer | `null` | `{reset, apply, resetStyle, applyStyle}`; «Применить» недоступно, пока не изменили |
| defaults | `null` | `{value, order}` — состояние кнопки «Сбросить» (по умолчанию — состояние на открытии) |
| requireOne | `false` | «Применить» недоступно, если не выбран ни один пункт |
| closeOnApply / closeOnSelect / closeOnReset | `true` / `true` / `false` | закрытие после действия |
| closeOnEsc / closeOnOutside / closeOnScroll | `true` / `true` / `false` | закрытие по Esc, клику снаружи и (опционально) прокрутке; в таблицах с внутренней прокруткой закрытие по скроллу делает страница |
| parts | `{}` | переопределение частей: `{title, search, selectAll, footer, scrollbar}` |

## Доступность

- Корень — <code>role="menu"</code> с <code>aria-label</code>; пункты — <code>role="menuitem"</code> (список) или <code>role="menuitemcheckbox"</code> с <code>aria-checked</code>; у <code>disabled</code> — <code>aria-disabled="true"</code>.
- <code>aria-expanded</code> якоря выставляется блоком при открытии/закрытии.
- Esc, клик снаружи, прокрутка и resize закрывают меню (настраивается <code>closeOn*</code>).

## Ссылки

- Демостенд: [`demo.html`](demo.html)
- Гайд: [`preview.html`](preview.html)
- Выжимка для ИИ: [`for-ai.md`](for-ai.md)
- Архитектура DSBlocks: [`docs/blocks-architecture.md`](../../../docs/blocks-architecture.md), раздел 12
- Механизм DSBlocks: [`docs/ds-blocks.md`](../../../docs/ds-blocks.md)
