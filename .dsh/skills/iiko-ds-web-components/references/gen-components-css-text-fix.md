# Автоген компонентов: главный текст `__label` (ген_components_css.py)

Задача (юзер, 2026-09-02): «Собери компоненты один в один как в Figma». Прототипы ломались:
не тот шрифт у `ds-*__label`. Корень — `texts[0]` (первый TEXT-узел).

## Корень бага

`gen_components_css.py` брал `texts[0]` — первый текстовый узел в порядке дерева. У многих
компонентов первый текст — это **метка/подпись** (`Label up` 12px, поля `Text`-подпись), а не
**значение** (`Cell value` 14px, `Input text` 14–16px). Отсюда систематически неверный кегль
и «не те отступы/шрифты» в собранных прототипах.

## Исправление — ДЕТЕРМИНИРОВАННО, без «гадания по размеру»

Принцип (юзер): классы соответствуют **семантике узла по имени**, не порядку/весу/размеру.
Для конкретного варианта (напр. Button · Neutral · Filled · Default) всё детерминировано:
`boundVariables` → токены, Dev Mode → геометрия, главный текст → один очевидный узел.

Три уровня выбора в `pick_main_text(texts, name)`:
1. **`LABEL_MAIN`** — явная карта `компонент → главный узел` для неоднозначных, когда в одном
   компоненте несколько value-похожих текстов разного размера. Примеры: `Chips Input→Input text`,
   `Chips input cell→Input text`, `Table Chips Input→Input text`, `Dialog view→Title`,
   `Select item→Select item text`, `Sidenav View→Title L2`, `Control Panel→Month`,
   `Autocomplete/Select form/Input Datepicker/Input Timepicker→Input text`.
2. **Роль по имени** (без LABEL_MAIN): `value` (Cell value, Input text, List item text…) →
   `title` (Title, Title L2, Header) → `generic` (Text, Label, Description) → `helper`
   (Label up/down, Support, Support text, Hint, Hint text, Subtitle, Counter, Caption, Placeholder).
3. При равенстве — первый по порядку дерева.

## Критическая ловушка: input/cell (регрессия)

В input/cell-семействе `Text`/`Label` (12px) — это **подпись поля**, а `Input text`/`Cell value` —
**значение** (14–16px). Если generic `Text`/`Label` поставить в тот же ранг value, они выигрывают
по порядку → инпуты/ячейки уезжают с 14px на 12px (регрессия). Правильно: **специфичные имена-значения
(`Input text`, `Cell value`, `List item text`…) должны быть ВЫШЕ общих** (`Text`, `Label`, `Content`).

## Покрытие каталога (факты)

- `figma_catalog.json` — 106 компонентов (страницы `_DS`).
- **`SKIP_MANUAL`** — ручные файлы (button/input/selection/badge/card/navigation/expansion/stepper.css),
  автоген их НЕ генерит (классы BEM: `.ds-card__header`, `.ds-stepper`, `.ds-expansion`…). Они точные.
- Автоген даёт остальные. «Пропущено» — два честных пустых: `Expansion table panel` (0 вариантов),
  `Icon size` (метрики иконки, без текста) — генерить нечего.
- Гейт «нет визуала → пропуск» (`meaningful`) расширить: **не дропать, если текст есть в ЛЮБОМ
  варианте** (`any(find_texts(n) for _, n in variants)`), а не только в представителе — иначе
  `Element cell`/`Elementare cell` с теск-представителем `Variant=Icon size` выпадут.

## Чек-лист проверки (не верь строке — резолвь токен)

1. **Box-значения** (отступы/радиусы/высоты/цвета/тени): у генератора `var(--ds-token, 8px)` —
   фолбек-px = факт Figma. Проверка: резолвить токен из `tokens.css` → px, сравнивать с деревом.
   Сравнивать токен-строку с числом — НЕВЕРНО (ложные срабатывания).
2. **Шрифт `__label`**: резолвить size в px, вес — **по слову** в имени токена
   (`--ds-font-body-s-14-normal-medium-size`: "14" = РАЗМЕР, вес = medium=500). «400 в строке токена»
   не даёт вес — там 14.
3. `--ds-typography-font-size-3-5x` = 3.5×4 = 14px — это валидный размер, не баг проверки.
4. Ручные `SKIP_MANUAL` файлы — не трогать. Бэкап `components.css.bak-*` перед пересборкой.

## Правило процесса (исправление поведения)

Юзер жёстко: «**Что тут гадать?**» — ничего не гадать: вариант → `boundVariables` (токены) →
Dev Mode (геометрия) → главный текст. Не делать «аудит» вместо сборки, не называть семантику
«угадыванием», не гонять бесконечные self-проверки против деревьев — собрал, резолвнул, отдал.
