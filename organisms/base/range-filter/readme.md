# organisms.base.range-filter — базовый организм DSBlocks

Базовый организм <code>organisms.base.range-filter</code> — диапазонный фильтр числового столбца: меню у якоря (Menu container ДС) с полями «От» / «До» (Input-Number S), пунктом «Нулевая сумма» и футером «Сбросить / Применить».

Единственный источник HTML, CSS и поведения: `organisms/base/range-filter/`.

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="organisms.base.range-filter" defer></script>

<button type="button" id="sumFilterBtn" aria-haspopup="menu" aria-expanded="false">Сумма</button>
<div id="sumMenu" data-ds-block="organisms.base.range-filter"></div>
```

```js
RangeFilter.open(sumMenu, sumFilterBtn, { ariaLabel: 'Фильтр: Сумма', zero: false, from: null, to: null, fromRaw: '', toRaw: '' });
```

### Параметры хоста

| Атрибут | Значение |
|---|---|
| data-rf-config | JSON настроек `{ariaLabel,width,align,zIndex,zero,from,to,fromRaw,toRaw,labels,footer}` |

## API и события

- <code>RangeFilter.render / mount / update(host, config)</code>, <code>open(host, anchor, config)</code>, <code>close(host, reason)</code>, <code>isOpen(host)</code>, <code>getConfig(host)</code>;
- <code>range-filter-apply</code> — <code>{zero, from, to, fromRaw, toRaw, blockId}</code>; <code>range-filter-reset</code>; <code>range-filter-open</code>; <code>range-filter-close</code> — <code>{reason, blockId}</code>.

## Настройки

| Ключ | По умолчанию | Смысл |
|---|---|---|
| ariaLabel | `Фильтр` | aria-label меню |
| width / align / gap / zIndex | `240px` / `start` / `4` / `440` | размер и положение у якоря |
| zero | `false` | отмечена «Нулевая сумма» (поля отключены) |
| fromRaw / toRaw | `''` | значения полей «От» / «До» как введены (с пробелами) |
| from / to | `null` | числовые значения последнего применения |
| labels | `{from:'От', to:'До', fromAria, toAria, zero:'Нулевая сумма', reset:'Сбросить', apply:'Применить', errorNumber:'Введите число', errorRange:'Больше «До»'}` | подписи, aria и тексты ошибок |
| footer | `{resetStyle:'neutral-outlined', applyStyle:'accent-filled'}` | стили кнопок футера |
| closeOnApply / closeOnReset / closeOnEsc / closeOnOutside | `true` | закрытие после действия и по действиям пользователя |
| closeOnScroll | `false` | закрывать при прокрутке (по умолчанию — нет: в таблицах с внутренней прокруткой закрытие делает страница) |

## Поведение и доступность

- Разбор чисел: пробелы любого вида и запятая допускаются (`5 000`, `1,5`); не число — ошибка «Введите число» под полем (`aria-invalid="true"`).
- Диапазон: если «От» больше «До» — ошибка «Больше «До»» у поля «От», применение не происходит.
- «Нулевая сумма»: поля очищаются и отключаются (`.ds-input--disabled`), «Применить» отдаёт `{zero:true, from:null, to:null}`.
- «Применить» недоступно, пока значения не изменили; Esc, клик снаружи, прокрутка и resize закрывают меню; Enter в поле применяет.
- Роли: корень <code>role="menu"</code>, «Нулевая сумма» — <code>role="menuitemcheckbox"</code> с <code>aria-checked</code>; <code>aria-expanded</code> якоря обновляется блоком.

## Ссылки

- Демостенд: [`demo.html`](demo.html)
- Гайд: [`preview.html`](preview.html)
- Выжимка для ИИ: [`for-ai.md`](for-ai.md)
- Архитектура DSBlocks: [`docs/blocks-architecture.md`](../../../docs/blocks-architecture.md), раздел 12
- Механизм DSBlocks: [`docs/ds-blocks.md`](../../../docs/ds-blocks.md)
