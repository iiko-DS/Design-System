---
name: figma-plugin-api
description: Figma plugin API грабли для автоматизации ДС.
---

# Figma plugin API — проверенные грабли (iiko DS)

Триггер: пишешь или отлаживаешь код Figma-плагина, который автоматизирует работу с компонентами дизайн-системы — читает фреймы рекомендаций, клонирует компоненты, меняет текст, подменяет вложенные инстансы, правит sizing. Переиспользуй эти грабли, чтобы не падать и не «ломать верстку».

Все пункты ниже проверены на реальном файле ДС iiko (файл `CJBjyS1OnRXqiOqaXYVCVd`).

## 1. Текст-узлы с НЕСКОЛЬКИМИ строками (\n внутри одного узла) — ГЛАВНОЕ

Figma хранит несколько буллетов/пунктов в **одном** text-узле, разделяя их `\n`:
```
'• Padding top/bottom: 12px → 16px\n• Text size основной: 14px → 16px\n• Text size Tip: 12px → 14px'
```
Если читать `node.characters` как одну строку и вызывать классификатор («какой это параметр: padding/font/gap…») на всём блоке, он вернёт **первое** совпадение для ВСЕХ `Npx → Mpx` из этого блока. Симптомы, которые это даёт:
- `font`-изменения **вообще не создаются** → шрифт не меняется;
- вертикальный паддинг берёт **последнее** значение блока (напр. `14` вместо нужного `16`).

**Фикс:** перед парсингом ОБЯЗАТЕЛЬНО разбить на строки:
```js
const texts=[];
for(const n of findTextNodes(frame)) for(const ln of (n.characters||"").split("\n")){ const s=ln.trim(); if(s) texts.push(s); }
```
Только после разбиения каждая пуля обрабатывается отдельно и получает свой правильный тип.

## 2. `componentPropertyDefinitions` нельзя читать у варианта COMPONENT
Падает с ошибкой: `Can only get component property definitions of a component set or non-variant component`.
- `componentPropertyDefinitions`/`componentProperties` читаются **только** у COMPONENT_SET или не-вариантного COMPONENT.
- У вариантов (детей COMPONENT_SET) для подбора читай `variantProperties` (это можно). Это защищает от краша всей сборки.

## 3. `inst.mainComponent` = null у библиотечных инстансов
У инстансов из **подключённой библиотеки** `InstanceNode.mainComponent` возвращает null → имя компонента не определяется, пишется «Неизвестно», подмена срывается.
**Фикс:** `await inst.getMainComponentAsync()` (асинхронно, работает и для библиотечных).

## 4. `_mob`-компоненты часто живут в библиотеке ДС, а не в локальном файле
Поиск только в `figma.root.children` / текущей странице их **не найдёт** (в `/component_sets` и `/components` локального файла их нет). Искать в библиотеке:
```js
try{ const sets=await figma.teamLibrary.getAvailableComponentSetsAsync();
  const s=sets.find(x=>x.name===name);
  if(s&&s.key) return await figma.importComponentByKeyAsync(s.key);
}catch(e){}
// аналогично getAvailableComponentsAsync() для одиночных компонентов
```
Импортированный компонент потом можно использовать в `swapComponent`.

## 5. Порядок подмены вложенных инстансов
Если подменить обёртку (напр. `Button group` → `Button group_mob`) **раньше**, чем вложенные кнопки (`Button`), обёртка **затирает** их десктопными → мобильный размер не применится.
**Фикс:** идти от самых глубоких инстансов к верхним (сортировать по глубине desc), и **не трогать родителя**, если внутри уже есть подменённый `_mob` (иначе затрёт его).

## 6. Full-width на горизонтальном auto-layout не должен замораживать высоту
`counterAxisSizingMode="FIXED"` у **горизонтального** auto-layout замораживает **высоту** (cross-axis). Если контент (мобильные кнопки 44px + паддинг) выше замороженного значения — всё вылезает и «вёрстка ломается».
**Фикс:** для HORIZONTAL — высоту (`counterAxisSizingMode`) в `"AUTO"`, ширину (`primaryAxisSizingMode`) в `"FIXED"`. Для VERTICAL — наоборот (ширину STRETCH/FIXED).

## 7. Figma кэширует плагин по `id` манифеста
Если поднимать `manifest.id` на каждую правку — в Figma насоздаётся десяток плагинов и наступит путаница. Держать **один стабильный id**; реимпорт того же манифеста обновляет код на месте. Если не подхватило — закрыть/открыть плагин или перезапустить Figma (не плодить версии).

## 8. Шрифт — только через `textStyleId`
Raw `fontSize`/`fontName`/`lineHeight` рвут привязку к текстовому стилю ДС (семейство деградирует до «Family», размер при этом может стать правильным). Менять текст ТОЛЬКО через `node.textStyleId = <id стиля>` (+ `loadFontAsync(st.fontName)` перед этим). Чтение текущего размера у стилевого текста: `node.fontSize` часто `null` → `node.getStyledTextSegments(["fontSize"])`.

## Как проверять результат САМОМУ (важно, пользователь требует)
Не гонять пользователя за скриншотами/логами на каждой итерации и не собирать вслепую. Агент видит файл ДС через Figma REST API — проверяй сам, что реально собралось:
```bash
# найти собранный сет на странице
curl -s -H "X-Figma-Token: $TOKEN" "https://api.figma.com/v1/files/$FILE/nodes?ids=...&depth=1"
# прочитать фактические значения: padding*/itemSpacing/cornerRadius/layoutMode/
# primaryAxisSizingMode/counterAxisSizingMode/absoluteBoundingBox.height,
# а для текста — style.fontSize и styles.text (id текстового стиля)
```
Сверять с правилами («Итого»): шрифт (id стиля), паддинги, радиус, ширину, высоту, подменённые `_mob`-инстансы. Показывать пользователю таблицу «Правило → Должно → Факт → ✅/❌» и править точечно. Токен и файл ДС — см. скилл `figma-api`.

## Детали
`references/figma-plugin-api-pitfalls.md` — разбор конкретных кейсов (симптомы, что смотреть в API/логе, проверенная логика парсинга).
