---
name: design-system-code-library
description: "Use when a Figma design system needs HTML/CSS components."
---

# Design system → чистые HTML/CSS компоненты (прослойка)

Класс задач: перевести дизайн-систему из Figma в код — база чистых HTML/CSS компонентов («прослойка»), из которой продакты/дизайнеры собирают прототипы, а разработчики забирают код и накручивают свой фреймворк (Angular и т.п.). Не зависит от фреймворковой библиотеки фронта.

## Архитектура

```
Figma (источник правды) → DS.json (выгрузка токенов) → tokens.css (CSS-переменные)
        ↓
components/*.css — стили ТОЛЬКО через var(--ds-*), хардкоды запрещены
        ↓
каталог index.html + отдельная страница на каждый компонент → GitHub Pages
```

- Источник правды — Figma. Всё остальное производное.
- **tokens.css не править вручную** — только перегенерация скриптом из DS.json.
- Структура сайта повторяет структуру файла ДС в Figma (см. «Предпочтения юзера»).

## Структура репо (рабочая, iiko-ds-web)

```
index.html            — каталог «🔵 Готово» (только готовые компоненты, карточки-превью)
button.html, input.html, checkbox.html, radio.html, badge.html — по странице на компонент
showcase.css          — стили каталога (НЕ компоненты; компонентный CSS — в components/)
tokens.css            — генерируется из DS.json
components/*.css      — button / input / selection (checkbox+radio) / badge
guides/               — guide-components.md + guide-prototyping.md
```

## Шаги (инструменты)

### 1. Инвентаризация и выгрузка из Figma
- См. скилл `figma-api`: компоненты-варианты через `/component_sets`, статус «готово» = страницы после маркера «🔵Готово 🧾» (каждый готовый компонент — отдельная страница CANVAS), nodes API с depth≥6, рендер-эталоны через `/v1/images`.
- Собрать полные данные вариантов: `/opt/data/scripts/collect_full.py` → `ds_components_full.json` (259 нод), сводки через `analyze.py`/`btn_summary.py`/`input_summary.py`/`sel_summary.py`.

### 2. Токены → tokens.css (`/opt/data/scripts/ds_tokens.py`)
- Читает DS.json → `:root { --ds-* }`: палитра (Base Color), семантические (Color), цвета компонентов (группа **Component** — там лежат Badge/*, Button/*, Icon/* токены!), size/space/radius/stroke, typography, тени (собираются из X/Y/Blur/Spread/Color слоёв в один box-shadow).
- **Pitfall: имена токенов уже содержат префикс группы** (`Space/1x`, `Radius/2x`) — не добавлять свой префикс, иначе получится `--ds-space-space-1x`. Исключение: группы Base Color/Color/Component префикса в имени не имеют — там нужен `--ds-palette-*` / `--ds-color-*`.
- 8-значные hex (`#2121211f`) → `rgba(...)`, `#ffffff00` → transparent.
- После правки конвертера перегенерировать и перепроверить все компоненты.

### 3. Компоненты (HTML-фрагмент + CSS на переменных)
- Состояния: hover/press — нативные `:hover`/`:active`; disabled — атрибут `disabled` (кнопка/инпут) или класс `--disabled`; error — класс `--error`; focus — `:focus-within` на рамке инпута.
- Кнопка: `--xs/--s/--m` (24/28/36px), стили `--accent/--neutral/--positive/--negative/--warning`, типы `--filled/--outlined/--text`. Внимание: Warning Outlined/Text — цвет текста #EA7806 (press-цвет), не #FFAB40; Text-тип имеет белый фон (не transparent).
- **Иконки состояний (checkbox/radio): Material Icons шрифт + `::before { content: 'check_box_outline_blank' }`, переключение по `:checked`/`:indeterminate`** — HTML одинаков для всех состояний, ничего не нужно менять руками.
- **Pitfall специфичности**: `.ds-checkbox--error .ds-checkbox__box` (0,2,0) ПРОИГРЫВАЕТ `.ds-checkbox__input:checked + .ds-checkbox__box` (0,3,0) — checked+error даст акцентный цвет вместо красного. Решение: `.ds-checkbox--error .ds-checkbox__input:checked + .ds-checkbox__box` (0,4,0). Тот же паттерн для disabled.
- Группы (из Figma): вертикаль gap 8px (`--space-2x`), горизонталь gap 32px (`--space-8x`); button group — gap 8px.
- Шрифт Roboto 400/500 + Material Icons подключаются Google Fonts CDN в <head>.

### 4. Автопроверка (`/opt/data/scripts/check_tokens.py`)
- Каждый `var(--ds-*)` в компонентах существует в tokens.css.
- Ни одного хардкод-цвета/значения в компонентном CSS (комментарии игнорируются).

### 5. Верификация в браузере
- Локальный сервер (`python3 -m http.server <port>` с background=true), `browser_navigate` + `browser_console`: `getComputedStyle` ключевых элементов сверять с Figma-спецификацией (цвета, высоты, радиусы, паддинги); контент иконок — `getComputedStyle(el, '::before').content`.
- Ошибки в консоли — `browser_console` без expression.

### 6. Публикация (`/opt/data/scripts/publish_ds_web.py`)
- GitHub API без gh CLI: `POST /user/repos` (auto_init), `PUT /repos/{owner}/{repo}/contents/{path}` с base64; **sha256-change detection** — файл заливается только при изменении (state JSON хранит sha256 + file_sha); для обновления существующего файла нужен его sha (GET contents).
- Pages: `POST /repos/{owner}/{repo}/pages` `{"source":{"branch":"main","path":"/"}}`; билд ~20-60 сек (первые 404 — нормально, ретраить).
- Проверка: curl HTTP 200 на все страницы после билда.

## Предпочтения юзера (iiko, обязательны)

1. **Каждый компонент — отдельная страница**, структура страницы повторяет структуру компонента в Figma: раздел «Варианты» (все состояния как в ДС) → вложенные компоненты (label/group) → «Примеры использования» (если есть в Figma).
2. **Каталог содержит ТОЛЬКО готовые компоненты** («🔵Готово 🧾») — никаких «скоро»/частично готовых в каталоге, пока юзер не попросит.
3. Дизайн-система — свод законов: все стили только из токенов; веса шрифтов только 400/500; иконки Material 20px.
4. Отчёты/изменения — компактно, на русском; сначала информация в чат, создание — после подтверждения.

## References

- `references/iiko-ds-web.md` — конкретика сессии: пути, скрипты, извлечённые из Figma спецификации 5 компонентов (геометрия/цвета по состояниям), найденные подводные камни.
