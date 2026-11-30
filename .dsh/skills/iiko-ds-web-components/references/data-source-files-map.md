# Источник данных iiko DS: карта файлов (ЗАКОН — данные НЕ в HTML)

Юзер неоднократно поправлял: «Мы вытащили все компоненты и токены из Figma в файлы, у тебя это есть.
Не лезь в Figma — ориентируйся по этим файлам. Ты не те файлы смотришь». Это главная претензия.

## ВСЕ данные уже лежат локально — НЕ ходить в Figma за каждым значением

Источник данных компонента = **эти файлы, собранные воедино**, НЕ жёсткий хардкод в `*.html`
и НЕ живой Figma. Страницы-витрины (`button.html` и пр.) зачастую содержат зашитые копии данных —
их надо сверять/перегенерировать из файлов, а не принимать за правду.

## Карта файлов

### Каталог компонентов
- `/opt/data/figma_catalog.json` — **все 106 компонентов** (только `_DS`-страницы). По каждому:
  `node_id`, `name`, `type`, `page`, `description`, `props` (оси вариантов + значения), `variants_count`.
  Button: node_id `17022:63091`, 153 варианта, оси Size(M/S/XS), Style(Accent/Disable/Negative/Neutral/Positive/Warning),
  Type(Filled/Outlined/Text), State(Default/Disable/Hover/Loading/Press).
- `/tmp/ds-kit/trees/<node_id>.json` — **реальные деревья Figma** по каждому компоненту (точные размеры,
  цвета, `boundVariables`, `style.fontSize/lineHeight/weight`). Ключ для дерева компонента = его `node_id`.
- `/tmp/ds-kit/all_components.json`, `all_sets.json`, `all_sets_variants.json` — полные сеты/варианты.
- `/tmp/ds-kit/found_all.json` — тут поле `page` (соответствие node_id → страница).

### Токены / стили / переменные
- `/opt/data/ds-full.json` — выгрузка v2 (`variables`, `textStyles`, `effectStyles`, `paintStyles`).
  Переменные = цепочки алиасов: `Button/Accent/Filled/Default/Background` → `Button/Accent/Default` →
  `Accent/500` → `#448aff`. Поле `values` (не `valuesByMode`); тип `COLOR` = объект `{r,g,b,a}` (0..1);
  алиас = `{"alias": "VariableID:...", "aliasName": "..."}`.
- `/opt/data/ds-variables.json` — то же, но только переменные.
- `/opt/data/style_map.json` — карта «стиль Figma key → токен `--ds-*`».
- `/opt/data/iiko-ds-web/tokens.css` — **2133 готовых токена** (`--ds-*`), включая семантические
  (`--ds-color-button-*`, `--ds-color-stroke-*`, `--ds-color-text-*`, `--ds-color-icon-*`, `--ds-palette-*`).
- `/opt/data/iiko-ds-web/styles.css` — текстовые/эффект/цветовые стили из Figma.

### Собранная база + CSS
- `/opt/data/iiko-ds-web/iiko-ds-spec.md` — единая инструкция/база (106 карточек, токены вшиты).
- `/opt/data/iiko-ds-web/components/components.css` + ручные `components/{button,badge,checkbox,radio,input,...}.css`.

### По-компонентные данные (описания/вариации)
- `/opt/data/iiko-ds-web/plugin/data/group-<component>.json` — по одному на компонент (`group-button.json`):
  `page`, `set_desc`/`set_md` (описание набора), `variants` (описания по каждой комбинации Size/Style/Type/State).

## Правило работы с файлами
1. Найти канонические файлы по карте выше; читать их **в совокупности** (каталог + дерево + переменные + tokens.css),
   а не клевать по одному значению.
2. При сверке «хардкод в HTML vs данные» — собрать полную таблицу «файловое значение vs зашитое, есть ли дельта»,
   показать юзеру целиком, а не по одному примеру.
3. НЕ гадать, какой файл источник: сначала список кандидатов, при неоднозначности короткий уточняющий вопрос.
   Если юзер уже сказал «данные в файлах, ориентируйся по ним» — это команда, не повод переспрашивать.
4. Держать `RULES.md` открытым (правило №8 «закон»: данные 1:1 из Figma; правило №1 — не начинать без «ок»).
