Стенды: единые названия строк в таблице замеров (все шесть)

## Что сделать

Названия свойств в таблице замеров на вкладке «Desktop / Mobile» привести к одному набору у всех мобильных стендов. Сейчас расходятся: у Textarea строка «Высота, px» и «Кегль», у Slide-Toggle лишняя «Высота трека», у остальных русские названия.

Канонический набор — ровно 11 строк, в этом порядке, названия как в вёрстке:

1. `height`
2. `padding-top`
3. `padding-right`
4. `padding-bottom`
5. `padding-left`
6. `font-size / font-weight`
7. `line-height`
8. `icon-size`
9. `border-radius`
10. `gap`
11. `touch-target`

Своих названий и дополнительных строк не заводить. Если у компонента есть отдельная часть (трек, кружок, маркер) — она меряется в своей строке канона (`height` — сам компонент, `icon-size` — иконка/кружок), а не новой строкой.

## Где что поправить

- `components-mobile/components/Textarea_DS/demo.html` — «Высота, px» → `height`, «Кегль» → `font-size / font-weight`; остальные строки привести к канону.
- `components-mobile/components/Slide-Toggle_DS/demo.html` — «Высота трека» убрать: значение уходит в `height` (высота трека), высота нажимаемой строки — в `touch-target` (48).
- `components-mobile/components/Select_DS/demo.html`, `Autocomplete_DS/demo.html`, `Form-Field-Input_DS/demo.html`, `Checkbox_DS/demo.html` — только переименовать строки под канон, значения и колонки не менять.

## Границы

- Меняются только подписи строк таблицы. Значения замеров, порядок колонок, блоки двух режимов и остальное содержимое стендов — не трогать.
- Компонентный CSS, `components-web/**`, Figma — не трогать.
- Git: не коммитить, не пушить.

## Отчёт

`.ai/done/stands-measure-rows.md`: таблица «стенд → что было → что стало» по строкам; скриншоты вкладки «Desktop / Mobile» каждого стенда в `.ai/done/stands-measure-rows/`.
