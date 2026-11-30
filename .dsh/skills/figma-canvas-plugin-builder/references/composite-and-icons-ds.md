# Составные компоненты и стандарт иконок (кейс «мобильные компоненты», 2026-09)

Правила из кейса `create-mobile-component`, проверенные на Banners и Dialog (view = header + content + footer).

## 1. Составной компонент → каждая часть получает свою `_mob`

Составной компонент (как **Dialog view**) собирается из отдельных компонентов-частей (Dialog header, Dialog content, Dialog footer). Чтобы каждую часть можно было править **отдельно** в мобильной версии:

1. **Собрать части (пол-компоненты)** — определить вложенные component-инстансы: для каждого `INSTANCE` взять `n.mainComponent`, и если `mainComponent.parent.type === "COMPONENT_SET"` — это часть. (функция `partMasters(node)`).
2. **Рекурсивно** для каждой части, у которой есть **свой** фрейм «📱 Mobile Recommendations»: построить её `_mob` **сначала** (по её собственному блоку «Итого»). Завести `Set` посещённых имён `_mob`-сетов, чтобы не зациклиться.
3. **Потом** собрать `_mob` родителя (сам составной) и `swapComponent()` его part-инстансы на `_mob`-части.

Итог: `Dialog header_mob`, `Dialog content_mob`, `Dialog footer_mob` — независимые редактируемые компоненты; `Dialog view_mob` лишь инстансирует их. Так шапка/контент/футер правятся по отдельности.

Пользовательское требование: «Нужно чтобы можно было править каждый компонент! Отдельно» — части остаются отдельными компонентами, а не плющатся в один.
Порядок сборки: сначала части, потом родитель (иначе `swapComponent` не найдет `_mob`-части, т.к. они ещё не созданы).
Проверка по логу: «· часть: Dialog header → строю её _mob … инстанс 'Dialog header' → Dialog header_mob».

### Обязательные ограничения (иначе «собирает 58 страниц/сетов»)
- `partMasters(node)` должен возвращать **только TOP-LEVEL** инстансы: прокидывать флаг `inInst` и НЕ собирать `INSTANCE`, вложенные внутрь другого `INSTANCE`. Иначе рекурсия уходит в иконки/состояния/кнопки внутри частей и плодит `_mob` для каждого.
- **Ограничить глубину рекурсии** (~1 уровень): части собираются один раз, а их внутренности далее не разбираются (`if(depth<1)`).
- **Карту `_mob` искать ТОЛЬКО на `figma.currentPage`** (`walkNodes(figma.currentPage)`), а НЕ обходить `figma.root.children` (все страницы) — в большом файле ДС это выливается в «58 страниц чего-то собирает» (медленно, лавина).

## 2. Иконки — всегда 20px (стандарт ДС)

- Размер иконки задаёт компонент **«Icon size»** (контейнер 20×20), а НЕ глифы (векторы внутри обычно 12–13px).
- НЕ читать размер глифа как размер иконки. НЕ масштабировать иконки произвольно.
- При свопе вложенных инстансов иконку менять на `Icon_mob` только если он есть; иначе оставлять «Icon size» (20px) — это и есть стандарт.
- Проверка: у `INSTANCE 'Icon size'` контейнер 20×20, внутренний `VECTOR 'icon'` — 12–13px. Это нормально.

## 3. Раскладка новых `_mob`-сетов

Новые компоненты создавать **ПОСЛЕ** (под) фреймом рекомендаций и исходного десктоп-компонента, в аккуратный ряд (`x` сдвигается, `y` = `recs.y + recs.height + gap`), а НЕ внутри/поверх десктоп-компонентов. Десктопный компонент не трогаем (только клонируем).

## 4. Своп вложенного инстанса — БРАТЬ ИМЯ COMPONENT SET, не имя варианта

`inst.mainComponent.name` — это строка **варианта** (`Size=S, Style=Accent, Type=Filled, State=Default`). Если строить `_mob`-имя из неё, получится `Size=S, Style=Accent, Type=Filled, State=Default_mob` — такого сета нет → своп не происходит, а лог забивается `нет Size=S,..._mob`. Это и был баг «кнопки не из мобильной версии».

```js
const comp = inst.mainComponent;
const compName = (comp.parent && comp.parent.type === "COMPONENT_SET") ? comp.parent.name : comp.name; // "Button"
const mobName = compName.replace(/_mob$/i,"") + "_mob";
const mobTarget = MOB_MAP[mobName]; // карта _mob-сетов на текущей странице
```

- Искать `_mob` по суффиксу во **всём дереве текущей страницы** (можно внутри фреймов, одиночный COMPONENT или COMPONENT_SET), а не только среди верхних children.
- Подбирать вариант: `COMPONENT_SET` → дочерний `COMPONENT` с совпадающим числом `componentProperties`, иначе первый; одиночный `COMPONENT` → сам.

## 5. Шрифт: raw-размер НЕ должен быть за `if(стиль найден)`; резолвер стиля — fall-through

Классический «шрифт не меняется N версий подряд» (Banners): и `textStyleId = ст.id`, и запасной `fontName`+`fontSize=target` были **внутри `if(стильНайден)`**. Если `figma.getStyleById(id)` возвращает `null` (стиль не резолвится — библиотечный/копия: id файла-скоуп), а резолвер ещё и **преждевременно `return null`** вместо fall-through на поиск по имени (`figma.getLocalTextStyles()` / `figma.teamLibrary.getAvailableLibraryStylesAsync()` по имени «Body M (16)»), то **весь** блок (включая raw-размер) пропускался → текст оставался 14. Плюс сам текст был style-driven (`fontSize=null`), так что `from` тоже не совпадал.

```js
const stObj = await resoleStyleId(targetPx); // может вернуть null
for (const t of ownTextNodes(node)) {
  if (stObj) { /* t.textStyleId=stObj.id; t.setRangeTextStyleId(0,len,stObj.id); */ }   // стиль — если нашёлся
  // ГАРАНТИЯ: raw-размер ставится ВСЕГДА, независимо от стиля
  await figma.loadFontAsync({family:"Roboto",style:"Regular"}); t.fontName=...; t.fontSize=targetPx; t.lineHeight=...;
}
async function resoleStyleId(px){
  const h = DS_TEXT_STYLE_ID[String(px)];
  if (h) { try { const st = figma.getStyleById(h); if (st) return {id:h, name:st.name||h}; } catch(e){ return {id:h,name:h}; } }
  const st = await textStyleForPx(px); return st ? {id:st.id, name:st.name||st.id} : null; // fall-through, НЕ return null преждевременно
}
```

## API-приёмы (проверены в 2026-09)

- Читать текущий размер текста, привязанного к стилю: `node.fontSize === null` → `const sid = node.textStyleId || node.styles?.text; const st = figma.getStyleById(sid); cur = st.fontSize`. Сменить размер — только `node.textStyleId = targetSt.id` (+ `node.setRangeTextStyleId(0, len, targetSt.id)`), НЕ raw fontSize/lineHeight (по правилу ДС). Но ДЛЯ ГАРАНТИИ видимой смены размера — raw `fontSize` ставить безусловно (см. §5), а стиль сверху, если нашёлся.
- Текстовые стили ДС (Normal/Regular): 16px = Body M `35:1159`; 14px = Body S `35:1237`; 12px = Caption L `35:1387`; 10 = `36:1640`; 18 = `53206:99`; 20 = `35:733`; 24 = `29:122`; 34 = `35:616`. Шрифт Roboto, w400. (ID файла-специфичны — в другой копии/файле брать по имени через `getLocalTextStyles`/`getAvailableLibraryStylesAsync`.)
- Составной: `for(const part of partMasters(set)){ if(findRecoFrame(part.name)) await buildMobRecursive(part,page,visited); }` — сначала части, с `depth`-капом.
- Своп инстанса на `_mob`-вариант: `inst.swapComponent(variant)`; вариант подбирать по совпадению числа componentProperties, иначе первый.
- Кнопки в баннере — инстансы `Button` 36px (<44 touch-target). Заменятся на `Button_mob` только если он существует; иначе остаются десктопными (в логе «нет Button_mob, оставлен десктопный»).
- Плагин работает по `figma.currentPage.selection[0]` — правит ТОЛЬКО выбранный компонент (если COMPONENT — берём его COMPONENT_SET-родителя).
