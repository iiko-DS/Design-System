---
name: figma-plugin-automation
description: Сборка и автоматизация Figma-плагинов через Plugin API.
---

# Автоматизация Figma-плагинов (Plugin API)

Класс-навык по написанию кода Figma-плагина: клонирование компонентов, применение стилей, подмена вложенных инстансов, работа с переменными. Для конкретного кейса «мобильный компонент (_mob)» см. скилл `create-mobile-component`; здесь — общие и проверенные приёмы.

## Правило 0 — текст читать, разбивая по `\n`

Текстовые узлы Figma часто содержат **несколько пуль в одном text-узле через `\n`**. Если читать `n.characters` как одну строку и классифицировать её целиком — классификатор вернёт **первое** совпадение для всего блока (напр. «padding» = `vertPad`) → `font`-изменения теряются, а `vertPad` берёт неверное (последнее) значение.

ФИКС — перед парсингом split:
```js
const texts=[];
for(const n of findTextNodes(frame)) for(const ln of (n.characters||"").split("\n")){
  const s=ln.trim(); if(s) texts.push(s);
}
```

## Правило 1 — Текст менять ТОЛЬКО через `textStyleId`

- НЕ ставить `node.fontSize` / `node.fontName` / `node.lineHeight` — **даже как «запасной» вариант**. Это рвёт привязку к текстовому стилю, и family уходит в заглушку **«Family»** (проверено на практике).
- Только: `await figma.loadFontAsync(style.fontName); node.textStyleId = styleId;` (плюс при range-оверрайдах `node.setRangeTextStyleId(0, len, styleId)` — это тоже стиль).
- **Чтение текущего размера**: у текста, привязанного к стилю/переменной, `node.fontSize = null`. Реальный размер через `node.getStyledTextSegments(["fontSize"])[0].fontSize`, иначе резолвить из `textStyleId`/`styles.text`.
- Найти стиль: `figma.getLocalTextStyles()` (локальные), затем `figma.teamLibrary.getAvailableLibraryStylesAsync()` (библиотека ДС). Лучше — заранее взять точные ID из файла (см. `references/`).

## Правило 2 — Вложенные инстансы: имя через `getMainComponentAsync()`

Для инстансов из **библиотеки** (иконки, кнопки ДС) `instanceNode.mainComponent = null` → имя резолвится в «Неизвестно», подмена на `_mob` не срабатывает.

```js
let mc=null; try{ mc=inst.mainComponent; }catch(e){}
if(!mc){ try{ mc=await inst.getMainComponentAsync(); }catch(e){} }
if(!mc) continue;                                  // библиотечный без доступа — молча
const compName=(mc.parent&&mc.parent.type==="COMPONENT_SET")?mc.parent.name:mc.name;
const base=compName.replace(/_mob$/i,"").trim();
const set=findMobSet(base+"_mob");                 // текущая страница -> все страницы
if(!set) continue;                                 // нет мобильной версии — молча
inst.swapComponent(подходящийВариант);
```

## Правило 3 — НЕ читать `componentPropertyDefinitions` у варианта

`variant.componentPropertyDefinitions` кидает: `Can only get component property definitions of a component set or non-variant component`. Читать только у `COMPONENT_SET` / не-вариантного `COMPONENT`. Вариант подбирать по `variantProperties`:
```js
const vp=inst.variantProperties||{};
const variant=set.children.find(v=>v.type==="COMPONENT" && Object.keys(vp).every(k=>(v.variantProperties||{})[k]===vp[k]))
  || set.children.find(v=>v.type==="COMPONENT") || set;
```

## Правило 4 — Не рвать привязки к переменным

Raw-значение ставить **только если оно отличается** от текущего:
```js
const setIfDiff=(prop,target)=>{ try{ if(target!=null && node[prop]!==target){ node[prop]=target; } }catch(e){} };
```
Свойства без изменений (радиус 12→12, gap 8→8) — **не трогать** (привязка из десктопа переносится на копию). Изменившиеся (верт. паддинг 12→16) — raw **без** привязки.

## Правило 5 — `combineAsVariants` сбрасывает padding — переустановить после

## Правило 6 — Стабильный id + самопроверка

- Figma кэширует плагин по `id`, но **ре-импорт того же манифеста обновляет код на месте**. НЕ поднимать `id` каждым фиксом — плодит свалку у пользователя. Один id. Если не обновилось — закрыть/открыть плагин или перезапустить Figma.
- Не делать отдельные диагностические «мини-плагины» — чинить основную сборку.
- **Самопроверка результата** через Figma REST API (пользователь требует «проверяй сам»): `GET /v1/files/{key}/nodes?ids=<компонент>` → сверить padding/gap/cornerRadius/width/fontSize/textStyleId/имена инстансов с ожиданием. Не гонять пользователя за логами/скриншотами повторно. Токен и файл — см. скилл `figma-api`.

## Связанные файлы

- `references/figma-plugin-building.md` — подробные код-паттерны, точные ошибки и сценарий REST-верификации (проверено на практике).

## На что смотреть дальше

Пересечение с `figma-api` (REST-чтение, токен) и `figma-canvas-plugin-builder` (построение плагинов) — при консолидации учесть, не плодить дубли.
