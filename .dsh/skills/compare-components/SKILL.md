---
name: compare-components
description: "Сравнение компонента с MD3 и iOS: таблица с превью."
---

> **Адаптация под Hermes:** это скил, созданный юзером внутри агента Figma (Fabric) и экспортированный оттуда (`.md`). Оригинал строит таблицу на холсте через **`evaluate_script`** — это внутренний механизм агента Fabric, которого у Hermes НЕТ. Здесь я (Hermes) читаю данные компонента через Figma REST API (`/v1/files/{key}` — варианты, padding, radius, font, icon size, fills) и **строю таблицу через плагин** (по образцу `mobile-recommendations`: я готовлю JSON/код, юзер запускает плагин). Правила оформления (Roboto, #14B456 для совпадений, русские примечания, выравнивание Preview) соблюдаются полностью. Если юзер просит именно интерактивный запуск внутри Figma — предложить плагин или встроенный агент Fabric.

---

# Сравнение компонентов с платформенными аналогами

Создаёт фрейм-таблицу для сравнения компонента из нашей дизайн-системы с аналогами из Material Design 3 и Apple HIG (iOS). Включает спецификации и визуальные превью.

**ЭТО ОСНОВНАЯ ВЕРСИЯ ОФОРМЛЕНИЯ. Не отклоняйся от спецификации ниже.**

## Когда использовать

Когда нужно сравнить наш компонент с платформенными аналогами — по размерам, отступам, типографике, поведению и внешнему виду.

## Правила оформления (обязательные)

1. **Шрифт:** ТОЛЬКО Roboto (Bold, Medium, Regular). Никаких Inter или других шрифтов.
2. **Язык:** параметры, заголовки секций, значения — на английском. Примечания (notes) — на РУССКОМ.
3. **Цветовое кодирование:** совпадающие значения (напр. 32px ≈ 32dp) подсвечиваются #14B456 (зелёный) во ВСЕХ колонках. Несовпадающие — #262626.
4. **Без UPPER case:** заголовки секций в обычном регистре, без textCase UPPER, без letterSpacing.
5. **Примечания:** практические рекомендации, НЕ пересказ таблицы. Actionable советы: что перенять, на что обратить внимание при адаптации.

## Шаги

### 1. Определи компонент

Спроси пользователя, какой компонент сравниваем, если не указан. Найди его в файле через evaluate_script — получи layer tree, все варианты, свойства (padding, radius, font, icon size, fills).

### 2. Собери спецификации

Для каждой платформы (наш компонент, MD3, iOS) собери:
- Size (width × height, hug/fixed)
- Corner radius
- Padding
- Spacing
- Typography: font, size, line height
- Icons: size, position
- Background colors
- Variants/states

Для нашего компонента — считай из файла. Для MD3 и iOS — актуальные гайдлайны. Добавь ссылки на источники.

### 3. Построй таблицу через evaluate_script

Создай ВСЁ в ОДНОМ вызове. Спецификация СТРОГО фиксирована:

#### Главный контейнер
- Frame, horizontal auto-layout
- primaryAxisSizingMode: AUTO, counterAxisSizingMode: AUTO
- padding: 32 со всех сторон
- itemSpacing: 48
- cornerRadius: 16
- fill: #F7F7F7, stroke: #D9D9D9 weight 1
- name: "Comparison: [Component name] vs MD3 vs iOS"

#### Колонки (3 штуки)
- Frame, vertical auto-layout
- width: 400px FIXED, height: AUTO
- itemSpacing: 6
- fills: none, clipsContent: false

#### Заголовок колонки
- Название: Roboto Bold 20px, #1A1A1A
- Подзаголовок: Roboto Regular 12px, #808080 ("Your current component" / "Material Design 3" / "Apple Human Interface Guidelines")
- Ссылки (колонки 2 и 3): Roboto Medium 11px, #007AFF, underline + hyperlink. Горизонтальный фрейм, spacing 16.
- Колонка 1 (без ссылок): невидимый spacer той же высоты что ссылки (~13px), fills: none — для выравнивания начала описания.

#### Разделитель
- Rectangle, 1px height, fill #D9D9D9 opacity 0.5, layoutSizingHorizontal: FILL

#### Заголовок секции
- Roboto Bold 10px, #666666, обычный регистр

#### Строка параметра
- Frame, horizontal auto-layout, SPACE_BETWEEN, counterAxisSizingMode: AUTO
- itemSpacing: 12, fills: none, layoutSizingHorizontal: FILL
- Label: Roboto Medium 12px, #737373
- Value: Roboto Medium 12px, #262626 (или #14B456 при совпадении), textAlignHorizontal: RIGHT

#### Примечание (notes)
- Roboto Regular 11px, #616161
- textAutoResize: HEIGHT, layoutSizingHorizontal: FILL
- Язык: РУССКИЙ. Содержание: actionable рекомендации.

#### Spacer перед Preview
- Невидимый фрейм (name: "Spacer", fills: none, layoutSizingHorizontal: FILL)
- Будет использован для выравнивания (layoutGrow: 1)

#### Секция Preview
- Заголовок "Preview" — стиль заголовка секции
- Контейнер: Frame, horizontal auto-layout с wrap
- cornerRadius: 8, fill: #FFFFFF, stroke: #D9D9D9 weight 1
- padding: 16, itemSpacing: 10, counterAxisSpacing: 10
- primaryAxisAlignItems: CENTER, counterAxisAlignItems: CENTER
- layoutSizingHorizontal: FILL, counterAxisSizingMode: AUTO

### 4. Визуальные превью

- **Наш компонент:** instances из файла, 3 характерных варианта
- **MD3:** чипы через evaluate_script:
  - Frame, horizontal auto-layout, height 32, radius 8
  - Outlined: transparent + stroke #79747E 1px, padding 6/16
  - Elevated: fill #E8DEF8, padding 6/16
  - Icon: Ellipse 18×18, #65558F
  - Text: Roboto Medium 14/20, #1D1B20, itemSpacing: 8
- **iOS:** тэги через evaluate_script:
  - Frame, horizontal auto-layout, radius 14 (capsule)
  - fill: цвет opacity 0.12, padding 5/12
  - Icon: Ellipse 16×16, Text: Roboto Medium 13/18
  - itemSpacing: 4
  - Colors: #007AFF, #34C759, #FF9500

### 5. Позиционирование

figma.currentPage.findPlacement({ relativeTo: sourceNode })

### 6. Финальное выравнивание (ОБЯЗАТЕЛЬНО после создания контента)

Выполнить строго в этом порядке:

1. **Sizing фикс:** рекурсивно пройти все фреймы:
   - VERTICAL → primaryAxisSizingMode = 'AUTO'
   - HORIZONTAL → counterAxisSizingMode = 'AUTO'

2. **Preview контейнеры → одинаковая высота:**
   - Найти все Preview фреймы, получить max высоту
   - Установить всем counterAxisSizingMode = 'FIXED', resize до maxH

3. **Колонки → одинаковая высота:**
   - Временно: primaryAxisSizingMode = 'AUTO' на всех колонках
   - Найти max высоту колонок
   - Установить всем primaryAxisSizingMode = 'FIXED', resize до maxH

4. **Spacer → grow:** на spacer-фрейме перед Preview → layoutGrow = 1

5. **Проверка:** сделать screenshot, убедиться что Preview на одном уровне.

---

## Самообучение скила

После применения скила и обсуждения результатов в чате, если в ходе диалога выявлены улучшения, доработки, новые подходы или дополнительные навыки, которые носят **универсальный** характер (применимы к любому запуску скила, а не только к текущей локальной задаче), — **всегда спрашивай пользователя**, хочет ли он внести эти улучшения в тело скила.

Примеры универсальных улучшений:
- Новое правило проверки / классификации
- Улучшенный формат вывода
- Дополнительный шаг в алгоритме
- Исправление логики, которая работала некорректно
- Новый edge-case, который нужно обрабатывать

**Не предлагать** вносить в скил:
- Конкретные имена компонентов / переменных из текущего файла
- Одноразовые фиксы для конкретной ситуации
- Контекст, привязанный к конкретному проекту
