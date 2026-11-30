# iiko-ds-web — конкретика сессии (2026-08)

Рабочая библиотека: `/opt/data/iiko-ds-web/` → https://anders7rusk.github.io/iiko-ds-web/ (репо Anders7Rusk/iiko-ds-web, публичный).

## Скрипты (в /opt/data/scripts/)

| Скрипт | Назначение |
|---|---|
| `ds_tokens.py` | DS.json → tokens.css (1081 переменная). НЕ править tokens.css вручную. |
| `check_tokens.py` | var(--ds-*) существуют + нет хардкод-цветов в components/*.css. Прогонять после любых правок CSS. |
| `publish_ds_web.py` | Создание репо + заливка изменённых файлов (список в FILES) + включение Pages. Токен /opt/data/.gh-token. |
| `collect_full.py` | Пакетный nodes-фетч вариантов → /opt/data/ds_components_full.json. |
| `figma_dump.py` / `figma_detail.py` | Дерево/детальный дамп Figma-ноды. |
| `analyze.py` / `btn_summary.py` / `input_summary.py` / `sel_summary.py` | Сводки вариантов (геометрия, цвета состояний, тексты). |
| `figma_refs.py` | Рендер-эталоны → /opt/data/figma_refs/ (18 PNG). |

## Спецификации компонентов (из Figma, страницы «🔵Готово 🧾»)

### Button — Size XS/S/M × Style × Type(Filled/Outlined/Text) × State
- XS 91×24 (pad 6/6/4/4, gap 4, текст 12px/500, иконки 16px); S 109×28 (pad 8/8/4/4, gap 4); M 125×36 (pad 12/12/8/8, gap 8). Радиус 8px. Текст M/S 14px/500, ls 0.5.
- Цвета по состояниям (Default/Hover/Press):
  - Accent Filled: #448AFF / #3969D5 / #2651B5, текст #FFF
  - Accent Outlined/Text: bg #FFF / #F5F9FF / #E8F0FF, рамка #448AFF, текст #448AFF
  - Neutral Filled: #FFF / #FAFAFA / #EBEBEB, текст #333; Outlined рамка #E0E0E0
  - Positive: #14B456 / #119C34 / #0F852C; lite-фоны #FFF / #F3FCF7 / #E0F8EA
  - Negative: #FF5252 / #F4372F / #DE1A12; lite #FFF / #FFF8F8 / #FFE5E5
  - Warning: #FFAB40 / #FE8C06 / #EA7806; **Warning Outlined/Text текст #EA7806 (не #FFAB40!)**
  - Disable: Filled #EBEBEB, Outlined #FFF+рамка #EBEBEB, Text #FFF; текст #9E9E9E; Loading = Disable + спиннер
- Button group: row/col, gap 8; Margins=On — pad 8/16.

### Input — Size M/S/XS × Variant(Populated/Empty/No label up) × State
- M 250×48 (rad 12, pad 12, gap 8); S 250×36 (rad 12, pad 12); XS 250×28 (pad 8/8/4/4, прозрачный фон, rad не задан — ставить 12px как S/M).
- Рамка: Default bg #F8F9FC (Accent/5!) рамка #E0E0E0; Hover bg #F5F5F5 рамка #9E9E9E; Focus bg #F8F9FC рамка #448AFF, label #448AFF; Error рамка #FF5252, label/support #FF5252; Disable bg #F5F5F5 рамка #EBEBEB, всё #9E9E9E.
- Тексты: label 12px/400 #616161; input 16px/400 #333 (XS 14px); placeholder #D6D6D6; support 12px/400 #616161.
- Populated: label сверху 12px; Empty: label внутри как placeholder 16px (для кода: M-инпут с label + placeholder).

### Checkbox / Radio (Material иконки 20px, Vector 15-16px внутри)
- Иконки: check_box_outline_blank / check_box / indeterminate_check_box; radio_button_unchecked / radio_button_checked.
- Normal: deselected #616161, selected/indeterminate #448AFF; Error: всё #FF5252; Disable: всё #9E9E9E. Hover/Press цвета не меняют.
- Label: 14px/400 #333, ls 0.25, gap 8; support 12px #616161 с отступом слева 28px.
- Группы: vertical gap 8, horizontal gap 32.

### Badge
- Counter 19×18, rad 9999, текст 12px/500 #FFF, pad 0 4px; Point 8×8 круг.
- Стили: Accent #448AFF / Positive #14B456 / Warning #FFAB40 / Negative #FF5252.

## Найденные подводные камни (в дополнение к SKILL.md)

1. **DS.json группа Component** — в ней токены компонентов (Badge/*, Button/*, Icon/*, Stroke/*, Surface/*, Text/*, Backdrop/* и т.д.), не сами компоненты. Без неё в tokens.css не будет `--ds-color-badge-*`, `--ds-color-button-*`.
2. Первый вариант `check_tokens.py` ругался на `--ds-color-badge-*` — признак того, что группа Component не была включена в генератор.
3. `getComputedStyle(el, '::before').content` возвращает `"check_box"` в кавычках — нормально, парсить без кавычек.
4. При заливке нового файла в существующее репо нужен sha существующего файла (GET contents), иначе 422.
5. GitHub Pages после включения: первые ~20-60 сек отдаёт 404 — ретраить, не паниковать.
