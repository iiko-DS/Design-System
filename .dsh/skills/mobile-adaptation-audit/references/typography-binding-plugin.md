# Типографика `_mob` → переменные: рецепт плагина (обновлено 2026-11-18, итог по Button)

Класс задач: «текст в `_mob` должен быть на тех же токенах, что на десктопе», «убери сырые кегли из `_mob`».
REST узлы не правит — только плагин.

## Итоговое решение по Button (не переигрывать)

**44 / 14 / паддинги 16-12. Шрифт на мобиле НЕ меняется, режимом не переключается.**
Кегль в `_mob` = тот же `Body/Font size/S` + `Body/Line height/S`, что у десктопа, и тот же стиль
`Body S (14) / Normal / Medium`. Высота 44 = 12 + 20 + 12. Кегль 16 и высота 48 отменены вместе
(48 требует 16/24 либо подгонки паддингов до 14 — юзер это отверг).

Ветка «переключаемый кегль» (переменные `Button/M size/Text size` с Mobile = `Body/Font size/M`
и новая `Button/M size/Line height` 20/24) была отработана в плагине и **отброшена**: она нужна только
если один и тот же `Button` должен сам становиться 16 в мобильном фрейме. При отдельном `_mob` это лишние
сущности. Если юзер снова попросит «пусть режим переключает шрифт» — сначала напомнить цену
(2 переменные + снятие стиля с 153 текстов) и то, что итог по кнопке уже 14/44.

## Куда привязывать (ID стабильны на 2026-11)

| Свойство text-ноды | Переменная | Значение |
|---|---|---|
| `fontFamily` | `VariableID:16777:3181` Font Family/Family | Roboto |
| `fontWeight` | `VariableID:16777:3183` Font Weight/Medium | 500 |
| `fontSize` (моб, итог) | `VariableID:16784:5492` Body/Font size/S | 14 |
| `lineHeight` (моб, итог 44) | `VariableID:16784:5496` Body/Line height/S | 20 |
| `letterSpacing` 0,5 | `VariableID:16784:9028` Letter spacing/S | 0,5 |
| `letterSpacing` 0 | `VariableID:16784:9032` Letter spacing/None | 0 |
| (отброшенная ветка) fontSize | `VariableID:53241:1047` Body/Font size/M | 16 |
| (отброшенная ветка) lineHeight 48 | `VariableID:53241:3138` Body/Line height/M | 24 |

ID — из выгрузки variables-export (`ds-variables.json`), формат `VariableID:<a>:<b>`.

## API

```js
const fn = t.fontName; if (fn !== figma.mixed) await figma.loadFontAsync(fn);
t.textStyleId = "";                       // снять стиль: значения остаются, панель стилей больше не держит кегль
t.setBoundVariable("fontFamily", v.family);
t.setBoundVariable("fontWeight", v.weight);
t.setBoundVariable("fontSize", v.size);
t.setBoundVariable("lineHeight", v.lh);
t.setBoundVariable("letterSpacing", v.lsS); // letterSpacing — объект {value,unit}
```

`figma.variables.getVariableByIdAsync(id)` работает и для локальных, и для библиотечных переменных —
в отличие от `getLocalVariablesAsync()`, который библиотечные не отдаёт (по имени ищем только локальные).

## Обязательные предохранители (все выяснились на прогонах)

1. **Не заходить внутрь `INSTANCE`** — текст инстанса наследуется от мастера, привязка создаёт оверрайд:
   `if (node.type === "INSTANCE") return;`
2. **Не трогать `Size=S` и `Size=XS`** — у них свои кегли (14 / Caption 12). Размер брать из имени
   родителя-COMPONENT (`/Size=(M|S|XS)/`), обрабатывать только `M`; у `_mob` свойства `Size` нет → считаем M.
3. **Ограничить область кнопками**: `findAll(n => n.type === "COMPONENT_SET" && /^Button(_mob)?$/.test(n.name))`.
   Без этого обход зацепит `Button group`, `Bottom action bar`, `FAB` и навесит на них кнопочные переменные.
4. **Явная ошибка при пустом результате.** Если текстов нет (стоим не на той странице / выделены инстансы) —
   `throw` с текстом «Открой страницу Button_DS и сними выделение». Иначе плагин радостно пишет «0 из 0»,
   и это читается как «всё уже привязано».
5. **`createVariable` с фолбэком**: если переменная с таким именем уже есть (локально или в библиотеке),
   вызов падает — ловить, перечитывать `getLocalVariablesAsync()` и брать найденную.
6. **Проверять результат по файлу после запуска**, а не по сообщению плагина: `boundVariables.fontSize`
   у текста варианта и `styles.text = null`.

## Форма доставки

Один плагин «ДС: мобильные операции» (`/opt/data/ds-mobile-ops.zip`, вырос из `universal-mob-builder`):
операции «Собрать `_mob`» и «Шрифт: снять стиль → переменные». Область — выделение, иначе сеты
`Button`/`Button_mob` на текущей странице. Сообщение в main: `{type:"bindTypo"}`.
При любой правке кода менять `id` в `manifest.json` (иначе Figma запустит кэш) и гонять `node --check`.

Снятие стиля вручную юзеру недоступно («я не могу это сделать в принципе») — только плагином,
поэтому операция снятия стиля обязательна, даже если привязки не нужны.
