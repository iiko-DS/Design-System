# Table Cells — «Документы»
Копия раздела «Документы» (`molecules/documents/table-cells/table-cells.js`, `window.DocumentsTableCells`).
Один источник правды: **какие колонки у табличной части «Продукты»/«Услуги» каждого типа документа** и
**что в них редактируется** (Input cell / Select cell), а что — только текст.
Сверено с админ-панелью iikoWeb (демка `chain-demka.iikoweb.ru`, v9.9.7, 28.12.2026): по каждому из
13 типов из меню CREATE создан черновик, заполнены обязательные поля, в карточке открыта вкладка
«Продукты» («Услуги» у сервисных документов), добавлена первая позиция — сняты заголовки колонок и
состояние контролов в строке (input / input disabled / select / текст).

## Колонки и редактируемость по типам документов (админка iikoWeb)

| Профиль (`DocumentsTableCells`) | Тип документа в админке | Вкладка | Колонок | Колонки (как в админке, в её порядке) | Редактируется |
|---|---|---|---|---|---|
| `purchase-products` | Приходная накладная (Purchase Invoice) | Продукты | 16 | № · Name · SKU · Supplier item name · Supplier code · Packing unit · Base units per packing unit · Number of packing units · Quantity in base U/M · Actual quantity · Storage · Packaging price incl. VAT · VAT Rate · Amount excl. VAT · VAT amount · Amount incl. VAT | pack, qty, fact, price, vat |
| `return-products` | Возврат поставщику (Return Invoice) | Продукты | 17 | № · Name · SKU · Supplier item name · Supplier code · Packing unit · Base units per packing unit · Number of packing units · Quantity in base U/M · Storage · Packaging price incl. VAT · VAT Rate · Amount excl. VAT · VAT amount · Amount incl. VAT · Unit cost · Total cost | pack, qty, price, vat |
| `expense-products` | Расходная накладная (Expenditure Invoice) | Продукты | 17 | № · Name · SKU · Size · Packing unit · Number of packing units · Base units per packing unit · Quantity in base U/M · Storage · Packaging price incl. VAT · VAT Rate · Amount excl. VAT · VAT amount · Amount incl. VAT · Write-off ratio · Unit cost · Total cost | size, pack, qty, price, vat |
| `customer-return-products` | Возврат от клиента (Customer Return) | Продукты | 18 | № · Name · SKU · Supplier item name · Supplier code · Size · Packing unit · Base units per packing unit · Number of packing units · Quantity in base U/M · Storage · Packaging price incl. VAT · VAT Rate · Amount excl. VAT · VAT amount · Amount incl. VAT · Receipt unit price · Total income | size, pack, qty, price, vat, receiptPrice, totalIncome |
| `inventory-products` | Инвентаризация (Inventory Count) | Продукты | 20 | № · Name · SKU · Size · Packing unit · Base units per packing unit · Number of packing units · Quantity in base U/M · Actual qty · U/M · Book qty · U/M · Unit cost · Actual amount · Book amount · Difference · U/M · Difference · amount · Comment | qty, comment |
| `writeoff-products` | Списание (Write-off Record) | Продукты | 10 | № · Name · SKU · Size · Packing unit · Base units per packing unit · Number of packing units · Quantity in base U/M · Unit cost · Total cost | size, pack, qty |
| `transfer-products` | Перемещение (Internal Transfers) | Продукты | 11 | № · Name · SKU · Packing unit · Base units per packing unit · Number of packing units · Quantity in base U/M · Unit cost · Total cost · Stock Balance <склад 1> · Stock Balance <склад 2> | pack, qty |
| `cooking-products` | Приготовление (Cooking Record) | Продукты | 11 | № · Name · SKU · Size · Packing unit · Base units per packing unit · Number of packing units · Quantity in base U/M · Write-off ratio · Unit cost · Total cost | size, pack, qty |
| `sales-products` | Реализация / продажи (Sales record) | Продукты | 22 | № · Name · SKU · Size · Packing unit · Base units per packing unit · Number of packing units · Quantity in base U/M · Storage · Packaging price incl. VAT · Amount incl. VAT · Discount · VAT Rate · VAT amount · Amount excl. VAT · Write-off ratio · Unit cost · Total cost · Stock balance before sale · units · Stock balance after sale · units | size, pack, qty, storage, price, discount, vat |
| `apportion-products` | Разбор (Apportion Record) | Продукты | 6 | Name · SKU · Quantity in base U/M · Unit cost · Total cost · Stock Balance <склад> | qty |
| `substitution-products` | Замена (Substitution Record) | Продукты | 5 | Name · SKU · Quantity in base U/M · Unit cost · Total cost | qty |
| `service-acceptance` | Приёмка услуг (Service Acceptance Record) | Услуги | 10 | № · Name · SKU · Quantity · Write-off account · Price per unit incl. VAT · Amount incl. VAT · VAT Rate · VAT amount · Amount excl. VAT | qty, account, price, vat |
| `service-provision` | Оказание услуг (Service Provision Record) | Услуги | 11 | № · Name · SKU · Quantity · Revenue account · Price per unit incl. VAT · Amount incl. VAT · Discount · VAT Rate · VAT amount · Amount excl. VAT | qty, account, price, discount, vat |
| `journal` | журнал «Документы» | — | — | общий журнал (9 колонок + выбор) | нет: чекбокс строки — выбор, не правка |
| `postings` | «Счета и проводки» | — | — | проводки | нет |

## Что это значит (правила из админки)

- **Набор колонок «Продуктов» РАЗНЫЙ у разных типов документов** — от 5 (Substitution Record) до 20
  (Sales record): у каждого типа свой профиль, брать колонки и правку только из него.
- **Общая логика правки:** размер и фасовка (`select`), количество (фасовок / в баз. ед. — где как в
  админке), фактическое количество, цена, ставка НДС, скидка, комментарий — `input`; «Услуги» —
  количество, счёт (списание/доход), цена, скидка, НДС.
- **Суммы не редактируются:** Amount excl. VAT, Amount incl. VAT (в админке это `input disabled`),
  Amount, VAT amount, Unit cost, Total cost, Write-off ratio, себестоимости, остатки — текст.
- **Склад (Storage)** — `select`, когда в документе не задан один склад («Storage for all products» на
  вкладке «Детали»); если склад один на документ — в строке текст. В наших РН-прототипах склад задан в
  «Деталях», поэтому колонка «Склад» текстовая; если склад не один — `wh: 'select'`.
- **Инвентаризация** — правится только «Количество в баз. ед.» и «Комментарий».
- **Разбор / Замена** — правится только «Количество в баз. ед.», колонки «№» в таблице нет.
- **Сервисные документы** — вместо вкладки «Продукты» вкладка «Услуги»; суммы — недоступные поля.
- В строке — иконка «Удалить» (у сервисных документов — тоже).

## Вид номенклатуры — иконка у названия позиции

В админке iikoWeb перед названием позиции (колонка «Название») стоит иконка вида номенклатуры —
16×16 (Icon size 4x ДС — решение заказчика 28.12.2026), цвет #757575, зазор до названия 6 px (в админке 24×24, у нас 16). Иконки — точная выгрузка
SVG из админки, одна иконка на вид:

| `kind` | Вид | Иконка админки |
|---|---|---|
| `product` | Товар | GOODS |
| `item` | Изделие | DISH |
| `semi` | Полуфабрикат | PREPARED |
| `modifier` | Модификатор | MODIFIER |
| `service` | Услуга | SERVICE |
| `rate` | Тариф | RATE |

- Ячейка «Название» — `nameCell(kind, text)`: `.ds-table-content-cell__element.ds-prod-name` с
  иконкой и `.ds-table-content-cell__label` (зазор 6 px — класс `ds-prod-name`).
- Только иконка — `kindIcon(kind)` (элемент `.ds-icon-size--6x.ds-prod-kind` или `null`).
- Подпись вида — `kindLabel(kind)`; карта видов — `kinds`.

## Единицы у чисел в таблицах

Заказчик 28.12.2026: «если у нас есть колонка со стоимостью, с ценой, суммой — нужно везде
проставлять рубли; если ставки — проценты; если фасовки — килограммы, граммы, коробки…».
Правило для всех таблиц раздела: у каждого числа — своя единица.

| Что за число | Как показывать | Откуда единица |
|---|---|---|
| Деньги (цена, сумма, себестоимость, дебет/кредит/остаток) | `149,00 ₽` | `fmtMoney` страницы (знак рубля, как в админке) |
| Ставки и отклонения (Ставка НДС, скидка, отклонение) | `20 %`, `+6,7 %` | `fmtPct` / `+ ' %'` |
| Количества и фасовки (количество фасовок, баз. ед. в фасовке, количество в баз. ед., фактическое количество, фасовка, приход/расход/остаток) | `1,000 кг`, `2 шт`, `1 уп` | `qtyUnit(text, unitOf(row))` — единица позиции: `row.unit` или `row.pack` (шт, кг, г, л, уп, коробка…) |
| Коэффициент списания | `1,000` (без единицы) | — |

- `unitOf(row)` → строка-единица («шт», «кг»…) или `''`, если поле не единица (число, «—»);
- `qtyUnit(text, unit)` → `text + ' ' + unit` (если текста нет или это «—» — без единицы);
- Деньги и проценты — форматтеры страницы (`fmtMoney`, `fmtPct`), знак рубля и процент — как в
  админке iikoWeb (`9 982,91 ₽`, `20,00 %`).

## API

`window.DocumentsTableCells`: `profiles`, `profile(name)` (профиль целиком: `title`, `doc` — тип в
админке, `columns` — колонки как в админке, `editable` — карта `{ колонка: 'input' | 'select' }`),
`editable(profile)` (копия карты), `control(profile, key)` → `'input' | 'select' | null`,
`isEditable(profile, key)`, `options(profile, key)` — варианты Select cell,
`kindLabel(kind)`, `kindIcon(kind)`, `nameCell(kind, text)`, `kinds`, `readonlyTip`,
`unitOf(row)`, `qtyUnit(text, unit)`.

## Подключение

```html
<script src="../../../Design-System/molecules/documents/table-cells/table-cells.js?v=4"></script>
```

до скрипта прототипа. Ячейка — атом ДС Table_DS: `.ds-input-cell` (Input cell) или
`.ds-select-cell` (Select cell); в покое — текст без фона и рамки. Редактируется только черновик и
при праве (проведённый документ / нет права — ячейка показывается текстом, подсказка `readonlyTip`).

## Где используется

- `ProtoApp-Draft/Склад/Документы/documents-price-fill.js`, `расходная-накладная.js` —
  профиль `expense-products` (`PROD_EDIT_COLS`).
- `ProtoApp-Draft/Склад/Документы/documents-mass-delete.js` — профиль `purchase-products` (`EDITABLE`:
  фасовка, количество фасовок, фактическое количество, цена, ставка НДС).
- Правило — `Design-System/.ai/RULES-web.md` § 18.
