# Аудит «значения в спеке = точные значения из Figma» — исходные данные

Задача (юзер, 2026-09-02): «Опять все компоненты проверим на соответствие дизайна в Figma и того, что в
инструкции/компонентах/токенах. Все должно быть ТОЧНО, без гадания». Делать в отдельной сессии.
Здесь — только проверенные факты и подход, чтобы не начинать с нуля.

> ⚠️ **Как выполнить по фактам (дубли 2 сканов, `_DS`-фильтр 106, источник имён токенов, готовые ROLE/PRIO-словари и результаты прогона) — см. `references/component-audit-runbook.md`.**

## Проблема (корень — НЕ чинить эвристиками)

Автоген `scripts/gen_components_css.py` создаёт CSS-классы из дерева Figma. Для текста он берёт
**ПЕРВЫЙ** текстовый узел (`find_texts` → `texts[0]`, строка ~530) и называет его `__label`.
Но у многих компонентов **несколько текстовых узлов с разными размерами**, и первый — часто МЕТКА, а не
значение. Отсюда систематические ошибки шрифта.

## Уже проверено фактами (НОНЕ догадка)

### Пример-баг (подтверждён деревом): табличные ячейки/строки
Все 4 компонента (`Table content cell 52954:1253`, `Table content row 60105:56764`,
`Table header cell 60098:45424`, `Table header row 53556:3571`) имеют 3 текста:
- `Label up` / `Label down` = **12px** (`caption-l-12`)
- **`Cell value` = 14px** (`body-s-14`) — это ОСНОВНОЕ значение ячейки (то, что юзер видит в макете ~14px)

В сгенерированном CSS `.ds-table-content-cell__label` = **12px** (взял первый = `Label up`), а должно быть
**14px** (`Cell value`). Токен основного текста: `--ds-font-body-s-14-normal-regular-size` = 14px.

### Масштаб: 61 из 106 компонентов имеют >1 разного font-size текста
То есть автоген в 61 компоненте мог взять «не тот» шрифт. Список (имя → размеры/имена текстов):
- List item: `List item text` 14px (главный) vs `Label up/down` 12px
- Menu item: `Menu item text` 14px vs `Label up/down` 12px
- Select item: `Select item text` 14px vs `Label`/`Subtitle`
- Input / Select form / Textarea / Input cell / Input Timepicker/Datepicker / Autocomplete / Element Form Field /
  Element cell / Chips Input / Table Chips Input: `Input text` 14/16px vs `Hint/Support/Text` 12px
- Card view / Card header: `Title` 20px vs `Label up/down` 16px vs `Content` 14px
- Checkbox label / Radio button label: `Checkbox label` 14px vs `Support` 12px
- Snackbar: `Snackbar title with link`/`Content` 14px vs `Snackbar description` 12px
- Dialog header: `Title` 20px vs `Description` 16px
- Slide toggle: `Title` 14px vs `Support` 12px
- и др. Полный список — прогнать скрипт ниже.

## Точные значения УЖЕ есть — надо только сопоставить верный узел → класс

Источник: `/tmp/ds-kit/trees/<node_id>.json` — реальные деревья Figma, там вшиты точные `style.fontSize`,
`style.fontWeight`, цвет, `boundVariables` (токен) каждого TEXT-узла. Никакой геометрии/гадания.

### Скрипт, который выдаёт «какой текст главный» по каждому компоненту
```python
import json, glob
for f in glob.glob('/tmp/ds-kit/trees/*.json'):
    d=json.load(open(f)); doc=d.get('document',{})
    if not (doc.get('id') or doc.get('name')): continue
    sizes={}
    def w(n):
        if n.get('type')=='TEXT':
            fs=(n.get('style') or {}).get('fontSize')
            if fs is not None: sizes.setdefault(fs,[]).append(n.get('name'))
        for c in (n.get('children') or []): w(c)
    w(doc)
    if len(sizes)>1:
        print(f"{doc.get('name')[:30]:32s} " + "; ".join(
            f"{k}px({sorted(set(v))[:3]})" for k,v in sorted(sizes.items())))
```

## Как чинить ПРАВИЛЬНО (детерминированный семантический маппинг, НЕ эвристика)

Не «первый» и не «наибольший размер» — а **словарь имён узлов Figma → роль/класс**:
- Главное значение/текст → `__label`: `Cell value`, `Input text`, `List item text`, `Menu item text`,
  `Select item text`, `Text`, `Content` (когда это контент), `Chip text`, `Search text`, `Checkbox label`.
- Заголовок → `__title`: `Title`.
- Тело/описание → `__content`/`__description`: `Description`, `Content` (в контексте тела).
- Вспомогательные (НЕ выносить в главный `__label`): `Label up`, `Label down`, `Support`, `Support text`,
  `Hint`, `Hint text`, `Subtitle`, `Counter`.

Основной принцип: **классы соответствуют СЕМАНТИКЕ узла по его имени**, а не порядку или размеру.
Сверить 1:1 с Figma (Dev Mode / дерево) — не выдумывать.

## Чек-лист для сессии-аудита
1. Прогнать скрипт выше — получить точный список 61 компонента.
2. Для каждого определить «главный» текст по имени узла (через semantic-маппинг).
3. Пересобрать `gen_components_css.py` на основе маппинга (не `texts[0]`).
4. Сверить результат рендером (browser_vision) по нескольким ключевым (таблица, list, input, card, select).
5. Убедиться, что не изменились уже-выверенные вручную `components/{button,input,card,selection,navigation}.css`
   (они ТОЧНЫЕ, их не трогать автогеном).

## РЕЗУЛЬТАТ (2026-09-02, применено) — что реально работает

Проверка после пересборки — готовым скриптом `scripts/verify_components_labels.py` (резолвит токены→px и сверяет
`__label` с дефолтным вариантом). Факты:

1. **Чин нужен ТОЛЬКО для текста `__label`.** Box-значения (padding/radius/height/width/background/border/box-shadow)
   в `components.css` УЖЕ 1:1 с Figma: автоген пишет `var(--ds-токен, <точный px из Figma>)`, и фолбек совпадает с фактом
   (строгая проверка дала 0 реальных расхождений). Проблема прототипов была только в шрифте `__label`.

2. **Фикс `texts[0]` → семантика по имени, НО обязательно + курируемая карта `LABEL_MAIN`.** Чистая эвристика
   приоритета имён НЕДОСТАТОЧНА: в одном компоненте бывает ДВА value-подобных текста разного размера, и любой
   «первый/наибольший/по-весу» выбирает не тот. Из деревьев: `Dialog view` — `Title` 20px vs кнопка `Content` 14px;
   `Chips Input` — `Input text` 16px vs `Chip text` 14px; `Sidenav View` — `Title L2` 16px vs `caption-m-10`.
   Поэтому в `gen_components_css.py` добавлен **явный словарь `LABEL_MAIN` (имя компонента → главный узел)**:
   Chips Input / Chips input cell / Table Chips Input → `Input text`; Dialog view → `Title`; Control Panel → `Month`;
   Datepicker → `Date`; Timepicker → `Month`; Select item → `Select item text`; Sidenav View → `Title L2`;
   Autocomplete / Select form / Input Datepicker / Input Timepicker → `Input text`; Search → `Search text`.
   Итог: **51/52** верных `__label` (оставшаяся — дубль имени в каталоге, `Control Panel` месяц 500 vs 400).

3. **Правильный способ проверки (иначе ЛОЖНЫЕ срабатывания).** Нельзя сравнивать токен-СТРОКУ с числом — это дало
   «49/60» с кучей фейлов. Надо: **резолвить `var(--ds-*)` → px по `tokens.css`** и сверять с фактом **дефолтного
   представителя** (`State=Default` + `Size=M`, ровно как выбирает `pick()`), а не с «первым текстом в дереве». Вес
   кодируется словом в имени токена: `regular=400, medium=500, bold=700` — не парсить цифру из `-s-14-normal-`.

4. **Девовский подход** (юзер: «думай как разработчик»): не латать guess-веса, а детерминированная явная конфигурация —
   для неоднозначного компонента явное правило выбора узла, всё остальное строго из токенов/дерева.

5. **Каталог-клапаны:** `figma_catalog.json` (106) + `SKIP_MANUAL` — автоген гонит только НЕ ручные
   (Button/Input/Checkbox/Radio/Badge/Tabs/Divider/Banners/Expansion/Card/Stepper/Slide toggle/Button icon уходят в
   ручные `button.css/input.css/...`; автоген их не трогает). «Пропущено без блока» — не баг: `Element cell`/`Elementare
   cell` (контейнеры-ячейки без единого главного лейбла), `Expansion table panel` (0 вар), `Icon size` (иконка);
   стрелки/делители/иконки/лого/бэкдроп — невизуальные (нет текста).
