# Разбор компонента «Banners» (iiko Web DS) — 2026-08-18

Рабочий пример анализа компонента на привязку к токенам и баги. Файл DS: `CJBjyS1OnRXqiOqaXYVCVd` (Iiko Web DS — New).

## Исходные данные

- Ссылка юзера: `figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/...?node-id=54367-2214` → страница `54367:2214`.
- `GET /v1/files/{key}/nodes?ids=54367:2214` → 1 MB JSON (страница целиком, вместе с COMPONENT_SET внутри).
- Узел оказался **CANVAS «🟡🔵Banners»** (страница), а не компонент: дети = COMPONENT_SET «Banners» (54367:2566), INSTANCE «Header components», FRAME «Banners examples».

## Техника (шаги)

1. `scripts/figma_fetch.py <key> 54367:2214` → `/tmp/f_node.json`.
2. execute_code: найти COMPONENT_SET по имени; обойти поддерево:
   - `boundVariables` на узле (ключи: fills, rectangleCornerRadii, padding*, itemSpacing, individualStrokeWeights, size, lineHeight, letterSpacing, fontWeight, fontFamily, fontSize, effects) — каждое значение `{"type":"VARIABLE_ALIAS","id":"VariableID:<file>:<id>"}`;
   - хардкод = узел с fills/fontSize/fontFamily/effects, но без соответствующего ключа в boundVariables;
   - styleId (fillStyleId/textStyleId) — у инстансов в этом файле отсутствуют (значения зашиты).
3. Варианты: у COMPONENT_SET дети-COMPONENT (12 шт: 6 стилей × 2 ориентации). Сравнить: размеры (H 570×52 / V 570×80), layoutMode, паддинги (16/12/16/12), радиус (12), gap (H=12, V=8), fill-переменную (у каждого стиля своя).
4. Кнопки: уникальные комбинации (fill, strokes, effects, radius) по всем вариантам — нашлось 2 (белая #FFFFFF и акцентная #448AFF, радиус 8, 2× DROP_SHADOW #212121, без обводки).
5. Тексты: characters + style (fontSize/weight/lineHeightPx) по всем вариантам → найден выброс: Tip = 12px/16, остальные 14px/20.

## Найденные замечания (формат отчёта)

1. 🔴 Средний: Tip — текст 12px/16 vs 14px/20 у остальных (узлы 60725:61423/61428).
2. 🟡 Низкий: gap H=12 vs V=8 (в ДС единый токен спейсинга).
3. 🟡 Низкий: белая кнопка #FFFFFF без обводки на белом Neutral — выделяется только тенью (в ДС у secondary — Stroke #E0E0E0).
4. 🟢 Инфо: плейсхолдеры «Banner text» / «Button» / иконка «add».
5. 🟢 Инфо: иконка «notifications» — вектор 13.3×16.7 vs 11.7×11.7 у остальных.

## Вывод по доставке

- Юзер сначала попросил комментами в Figma, потом ОТМЕНИЛ («не нужно писать комментарии от моего имени») → комментарии удалены (DELETE по id), отчёт отдан markdown-файлом, затем — плагином внутрь Figma (страница «Анализ Banners»).
- Урок: по умолчанию отдавать анализ файлом; комменты — только по явной просьбе; помнить, что комментарии подписаны владельцем токена.
