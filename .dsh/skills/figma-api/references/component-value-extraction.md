# Как собрать реальные значения компонента (для анализа / рекомендаций по скилу)

Требование «данные из реальных источников, не выдумывать» — как извлечь значения конкретного компонента.
Проверено на **Input Timepicker** (2026-09-07, файл CJBjyS1OnRXqiOqaXYVCVd).

## 1. Найти сам компонент
- `GET /v1/files/{key}/component_sets` → среди сетов искать по имени (`Input Timepicker` → node_id
  `58982:9561`).
- ⚠️ Если «компонент» из URL юзера оказался `CANVAS` (страница) или `FRAME` (фрейм Examples) — это НЕ сам
  компонент, а шоурум/страница. Открывать именно `COMPONENT_SET`.
- Варианты: `GET /v1/files/{key}/nodes?ids=<set>&depth=6` → `children` = дочерние `COMPONENT`
  (у Input Timepicker: `Type=Empty` / `Type=Populated`). Значения variant-свойств — из ИМЁН вариантов.

## 2. Прочитать значения из узла (не угадывать)
По дереву варианта: `absoluteBoundingBox` (размеры), `fills`+`boundVariables.color` (цвет → VariableID),
`cornerRadius`, паддинги/`itemSpacing`, `primaryAxisSizingMode`/`counterAxisSizingMode` (зоны роста),
`TEXT`-узлы (`characters`/`fontSize`/`fontWeight`/`fills`/`styles.text`).
Обходить скриптом из `/opt/data` — write_file в `/tmp` запрещён, heredoc в terminal может зависнуть в
ожидании апрува (см. Pitfall 9). Пиши `.py` через write_file в `/opt/data`, затем `python3 <файл>`.

## 3. Резолвить цвет → имя токена
hex (`#f8f9fc`) → `/opt/data/.hermes/desktop-attachments/DS.json` (10 групп; токены компонентов в группе
`Component`, имя `Input/Input filled background`, `var` = алиас).
⚠️ Один hex бьётся в десятки токенов → брать КОМПОНЕНТНЫЙ (`Input/...`), не палитру (`Color`).

## 4. Иконки
- `fills` инстанса иконки в узле ВРЁТ (`#ffffff` — не цвет отрисовки). Реальный глиф/цвет — только на рендере.
- `INSTANCE.componentId` → `GET /v1/images?ids=<id>&format=svg` → `null` для библиотечных иконок
  (известный тупик, см. Pitfall 20). Обход: рендерить `format=png&scale=4` **САМ ВАРИАНТ-ХОСТ**
  (id дочернего COMPONENT варианта), НЕ сам componentId.
- У Input Timepicker правая иконка часов = `schedule_time` (20×20, вектор 17×17).

## 5. Проверить расхождения (обязательно)
- Сравнить цвета между вариантами: у Timepicker `Empty` значение ЧЧ.ММ = #616161 (`Text/Secondary`), а
  `Populated` значение = #d6d6d6 (`Text/Placeholder`) — **токен-баг** (заполненное светлее пустого).
- Сравнить иконку со стандартом: вектор 17×17 внутри слота 20×20 ≠ 20px (Size/5x) → расхождение с ДС.
- Любые расхождения — отдельный блок отчёта «⚠️ Расхождения в данных», и это баг самой ДС, не мобильная правка.

## 6. Визуальное подтверждение
Прозрачный PNG → после конвертации центр чёрный → цвета по краям фигуры; формы/структуру (иконку, текст)
смотреть через `vision_analyze`, иначе «теряются».
