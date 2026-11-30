# Починка автогена компонентов: `gen_components_css.py`

Сев 2026-09-02: прототипы «не те шрифты, не те отступы». Причина — НЕ весь автоген, а один баг выбора текста.
Это же точка, где юзер жёстко требует «думай как разработчик», «данные есть, что тут гадать»,
«не гадать по имени/весу», и «все компоненты», и «инструкция одна = iiko-ds-spec.md».

## Факт: сломан был ТОЛЬКО текст, box-значения уже были 1:1

`node_css()` уже читал `boundVariables` (токены) + Dev Mode геометрию и выдавал
`var(--ds-token, <точный_px>)` — паддинги/радиусы/высоты/цвета/тени совпадали с Figma.
Строгая проверка (резолв токена → px, сравнение с фактом дерева) дала **0 реальных расхождений**
в box; «расхождения» были ложными — я сравнивал строку токена с числом.
**Поэтому сначала изолируй: гоняй резолв-токена→px, а не строку-token vs число.**

## Баг: `__label` брал `texts[0]`

В `gen_set()` типографика `__label` шла из `texts[0]` — первого текстового узла в дереве,
который часто НЕ значение (таблица: `Label up` 12px вместо `Cell value` 14px;
инпут: подпись поля `Text`/`Label` 12px вместо значения `Input text` 14px).
У 59 из 106 компонентов несколько текстов разного кегля → систематически кривой шрифт.

## Фикс (не эвристика — детерминированная конфигурация)

1. Ввели `pick_main_text(texts, name)` — выбор по **имени-роли** узла, а не порядку/весу:
   главный = `value` (`Input text`, `Cell value`, `List item text`, `Title`, `Content`…) >
   generic (`Text`, `Label` — только если нет специфичного) > helper (`Label up/down`, `Support*`,
   `Hint*`, `Subtitle`, `Counter`, `Placeholder`) — никогда не main.
   **Внутри input/cell-семейства `Text`(12px) — это подпись поля, а `Input text`(14px) — значение;
   специфичные имена-значения обязаны быть ВЫШЕ общих**, иначе регрессия (14 → 12px).
2. Для неоднозначных (в одном компоненте несколько value-подобных текстов разного кегля) — **явная
   курируемая карта** `LABEL_MAIN = {component: "main text node name"}` (Chips Input → "Input text",
   Dialog view → "Title", Control Panel → "Month", Sidenav View → "Title L2", Select item →
   "Select item text", …). Это как раз «нулевое гадание»: читаешь вариант → переменные → Dev Mode →
   главный текст.
3. Гейт «пустышка без визуала» дропал компоненты с текстом, но без визуального base (`Element cell`,
   `Elementare cell`). Смягчён: `has_label = any(find_texts(n) for _, n in variants)` — не дропать,
   если текст есть хотя бы в одном варианте. `Expansion table panel` (0 вариантов) и `Icon size`
   (метрики иконки, без текста) остаются дропнутыми — им генерить нечего (факт, не недодел).

## КРИТИЧНО: после правки `components.css` пересобрать СПЕКУ и залить

`iiko-ds-spec.md` — это «инструкция одна». `build_spec.py` **встраивает** `components.css`
(строка ~251, раздел «Полные CSS-стили всех компонентов»). Значит после любой правки
`components.css` спека **устаревает**: в ней остаётся старый CSS с багом, пока не пересоберёшь.

Пайплайн после правки компонентов (не пропускать!):
```bash
python3 scripts/gen_components_css.py   # регенерация components/components.css
python3 scripts/build_spec.py           # регенерация iiko-ds-spec.md (иначе — STALE)
python3 scripts/publish_ds_web.py       # публикация GH Pages (RULES §4 — всегда автоматом)
```
Проверка «наполнилось ли»: grep в sprite `iiko-ds-spec.md` ключевого значения
(`.ds-table-content-cell__label` → `body-s-14` = 14px, а не `caption-l-12`).

Каталог фидов: `figma_catalog.json` (106 `_DS`); `SKIP_MANUAL` — компоненты, покрытые
ручными file (`button/input/selection/badge/card/navigation/expansion/stepper.css`) — автоген их не трогает.
Покрытие считать с учётом BEM-под-классов ручных файлов (`.ds-card__header`, `.ds-card__content`,
`.ds-card__footer`, `.ds-stepper__divider`), а не по слаг-имени «Card header» → он не «card-header».
