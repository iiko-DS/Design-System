# Table Cells «Документов» — для ИИ

`window.DocumentsTableCells` из `Design-System/molecules/documents/table-cells/table-cells.js`
(копия раздела «Документы»). Что и как редактируется в табличной части «Продукты»/«Услуги» —
по админ-панели iikoWeb (демка v9.9.7, сверено 28.12.2026 по всем 13 типам документов).

**Набор колонок «Продуктов» разный у разных типов документов** (от 5 до 20 колонок) — у каждого типа
свой профиль; колонки и правка берутся только из профиля.

| profile | Тип документа в админке | Колонок | Редактируется (ключ → контрол) |
|---|---|---|---|
| `purchase-products` | Purchase Invoice | 16 | `pack`, `qty`, `fact`, `price`, `vat` |
| `return-products` | Return Invoice | 17 | `pack`, `qty`, `price`, `vat` |
| `expense-products` | Expenditure Invoice | 17 | `size`, `pack`, `qty`, `price`, `vat` |
| `customer-return-products` | Customer Return | 18 | `size`, `pack`, `qty`, `price`, `vat`, `receiptPrice`, `totalIncome` |
| `inventory-products` | Inventory Count | 20 | `qty`, `comment` |
| `writeoff-products` | Write-off Record | 10 | `size`, `pack`, `qty` |
| `transfer-products` | Internal Transfers | 11 | `pack`, `qty` |
| `cooking-products` | Cooking Record | 11 | `size`, `pack`, `qty` |
| `sales-products` | Sales record | 22 | `size`, `pack`, `qty`, `storage`, `price`, `discount`, `vat` |
| `apportion-products` | Apportion Record | 6 | `qty` |
| `substitution-products` | Substitution Record | 5 | `qty` |
| `service-acceptance` | Service Acceptance Record | 10 | `qty`, `account`, `price`, `vat` |
| `service-provision` | Service Provision Record | 11 | `qty`, `account`, `price`, `discount`, `vat` |
| `journal` | журнал «Документы» | — | нет (чекбокс строки — выбор) |
| `postings` | «Счета и проводки» | — | нет |

Полная таблица «тип → все колонки как в админке → что редактируется» — в `readme.md` этого блока.

## Как использовать

1. Подключи до своего скрипта:
   `<script src="../../../Design-System/molecules/documents/table-cells/table-cells.js?v=4"></script>`
2. Редактируемость колонки — только из профиля своего типа документа, своих карт не держать:
   `DocumentsTableCells.control('expense-products', col.key)` → `'input' | 'select' | null`;
   `DocumentsTableCells.editable(profile)` — вся карта; `DocumentsTableCells.options(profile, key)`.
3. Колонки типа — `DocumentsTableCells.profile(name).columns` (в порядке админки) и
   `DocumentsTableCells.profile(name).doc` (тип документа в админке).
4. Ячейка: `input` → `.ds-input-cell` (Input cell Table_DS), `select` → `.ds-select-cell`
   (Select cell); нет контрола — текст (`.ds-table-content-cell__label`).
5. Редактируется только черновик и при праве; у проведённого/без права — текст, подсказка
   `DocumentsTableCells.readonlyTip`.

## Вид номенклатуры — иконка у названия позиции

В админке iikoWeb перед названием позиции (колонка «Название») стоит иконка вида номенклатуры:
16×16 (Icon size 4x ДС — решение заказчика 28.12.2026), цвет #757575, зазор до названия 6 px (в админке 24×24, у нас 16). Иконки — точная выгрузка
SVG из админки:

| `kind` | Вид | Иконка админки |
|---|---|---|
| `product` | Товар | GOODS |
| `item` | Изделие | DISH |
| `semi` | Полуфабрикат | PREPARED |
| `modifier` | Модификатор | MODIFIER |
| `service` | Услуга | SERVICE |
| `rate` | Тариф | RATE |

- Ячейка «Название»: `DocumentsTableCells.nameCell(kind, text)` → готовый элемент
  `.ds-table-content-cell__element.ds-prod-name` (иконка + `.ds-table-content-cell__label`).
- Только иконка: `DocumentsTableCells.kindIcon(kind)` → элемент (или `null`, если вида нет);
  подпись вида — `kindLabel(kind)`; карта — `kinds`.
- Своя раскладка ячейки (например, с бейджем и «⋮») — вставить `kindIcon(kind)` первым ребёнком
  flex-обёртки с классом `ds-prod-name` (он даёт зазор 6 px).

## Единицы у чисел в таблицах (заказчик 28.12.2026)

Каждое число в таблицах раздела — со своей единицей: деньги — «₽» (формат `fmtMoney` страницы,
как в админке: `9 982,91 ₽`), ставки — «%» (`20 %`, `+6,7 %`), количества и фасовки — единица
измерения позиции (`1,000 кг`, `2 шт`, `1 уп`). Коэффициент списания — без единицы.

- `DocumentsTableCells.unitOf(row)` → «шт» / «кг» / «л» / «уп» / «коробка»… (берёт `row.unit` или
  `row.pack`, если это не число) или `''`;
- `DocumentsTableCells.qtyUnit(text, unit)` → `«1,000 кг»`; для «—» и пустого текста единицу не
  добавляет.

## Границы (из админки)

- Суммы не редактируются: Amount excl. VAT и Amount incl. VAT — `input disabled`, плюс VAT amount,
  Unit cost, Total cost, Write-off ratio, себестоимость, остатки — текст.
- Storage (Склад) — `select`, когда в документе не задан один склад; если склад один на документ — текст.
- Инвентаризация: правятся только «Количество в баз. ед.» и «Комментарий».
- Разбор и Замена: правится только «Количество в баз. ед.», колонки «№» нет.
- Сервисные документы: вкладка «Услуги» (не «Продукты»), суммы — недоступные поля.
- Новая таблица/прототип: сверить колонки и правку с админкой по своему типу, потом профиль.
