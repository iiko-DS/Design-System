# Схема страницы компонента в стиле Figma Site

Эталон юзера: `https://shed-emoji-32584595.figma.site/` (опубликованная страница «Button Component Page»).
Требование: «По каждому компоненту нужна такая информация в таком виде, как пример кнопка Button».
Проверено 2026-08 на button.html (iiko-ds-web).

## Верхние вкладки (подчёркнутые, по ДС: активный = акцентный текст + линия 2px)

`Компонент | Описание | Анатомия | Поведение | Токены`

## Компонент (2 под-вкладки)

### Интерактивный компонент
- Заголовок «Интерактивный компонент» + подпись «Настройте свойства кнопки и скопируйте код.»
- Сцена (stage) с живым превью + панель контролов справа (колонка):
  - Dark Mode (switch — тёмный фон сцены);
  - Size (select: M/S/XS), Style (select), Type (select: Filled/Outlined/Text), State (select: Default/Hover/Press/Disabled);
  - Icon left / Icon right / Text (switches);
  - Button text (textbox).
- Под сценой — код-блок с сгенерированным HTML (классы ds-btn), кнопка «Копировать».
- Превью: state Hover/Press применяется inline-стилями цвета из данных; Disabled — атрибут.
- JS: один обработчик на все контролы (event 'input'), перерисовывает превью + код + подпись сцены.

### Варианты компонента (интерактивная матрица + инспектор токенов)
- Подпись: «Нажмите на любую кнопку в таблице ниже, чтобы увидеть подробную информацию о используемых
  дизайн-токенах для этого состояния.»
- **Двухколоночный лейаут** (`.matrix-layout`): матрица слева (`minmax(0,1fr)`) + **инспектор справа**
  (`.inspector`, 420px, `position: sticky; top: 24px`, карточка: border 1px #E4E4E7, radius 12px,
  полупрозрачный фон slate-50 ~rgba(248,248,250,0.7)); на <1100px — одна колонка.
- Матрица на каждый стиль: колонки = типы (Filled/Outlined/Text), строки подписаны **normal / compact**
  (не M/S!) и внутри default/hover/press (мелкие серые подписи). Кнопки с inline-цветами состояний.
  В конце матрицы — отдельные блоки **Disabled** (3 типа × normal/compact) и **Loader**
  (filled × normal/compact, disabled-кнопка со спиннером `.ds-spinner` вместо иконки).
- Клик по кнопке матрицы → **выезжающий инспектор** (аналог «Component Inspect Token» из figma.site):
  - Шапка: слева заголовок «Component Inspect Token» + подпись-путь `button / accent / filled / default`
    (10px, mono, muted) — как в оригинале; справа **сегмент-переключатель Tokens / CSS**
    (`.inspector__seg`: капсула #F3F3F5, активный сегмент белый с тенью).
  - **Tokens** — секции: **Layout** (height: var(--ds-size-9x, 36px); padding: var(--ds-space-3x, 12px)
    var(--ds-space-2x, 8px); gap), **Style** (border-radius: var(--ds-radius-2x, 8px); background;
    box-shadow: none), **Colors** (background / border / text: var-имя → значение + свотч 14px).
    Каждая строка: свойство → `var(...)` (фиолетовый) → значение (muted) [+ свотч].
  - **CSS** — полный CSS варианта с fallback-значениями:
    `height: var(--ds-size-9x, 36px); background: var(--ds-color-button-accent-default, #448AFF);`.
  - Плейсхолдер до первого клика: «Выберите вариант в матрице…» (скрывается при выборе).
- Реализация: JS генерирует всю матрицу из объекта данных, делегирование клика на контейнер
  (event.target.closest('.matrix-btn')), data-атрибуты style/type/size/state; `fillInspector(d)`
  заполняет поля инспектора из того же объекта данных; сегменты Tokens/CSS — простое переключение
  display двух контейнеров (tokens/css), активный сегмент сохраняется при следующем клике по матрице.
- Заголовок панели контролов конструктора — **«Свойства компонента»** (как в оригинале; в старых версиях
  заголовка не было — юзер это отметил: «Сейчас нет например свойств компонента»).

## Описание
- Описание компонента (параграф).
- Секции вариантов: каждая с заголовком «X variant», текстом-назначением и примерами кнопок.
- Примеры использования: «С иконками» (иконка слева для действий, справа для навигации),
  «Опасные действия» (Negative + Cancel).
- Рекомендации: «✓ Делайте» и «✕ Не делайте» (списки).

## Анатомия
- Блоки геометрии: Horizontal Padding, Vertical Padding & Height, Border Radius.
  Каждый: визуал (кнопка + размерные метки 12px/8px и т.п.) + CSS-строка с токенами
  (`NORMAL padding-inline: var(--ds-space-3x); /* 12px */`).
- Состав с иконками: кнопка с номерами-бейджами 1/2/3 + легенда
  (1. Иконка слева — Material 20px; 2. Label; 3. Иконка справа, может не использоваться).

## Поведение
- Вступление про обратную связь.
- «Интерактивная песочница»: живые кнопки (hover/press нативные).
- Блоки Hover / Press / Focus: описание (150–200ms; 50–100ms; focus ring) + ANIMATION DEMO
  (кнопки «Hover Me», «Click Me»).
- «Интерактивный Loader»: клик → спиннер (CSS-крутилка .ds-spinner, 16px, белая на акцентной) +
  disabled на 1.5–2с, потом возврат.
- «Группировка»: горизонтальная (Cancel/Confirm) и вертикальная (Sign In / Create Account).

## Токены (2 под-вкладки)

### Варианты
- Нотация форматов: `[style] = accent, neutral, positive, negative, warning, disable`;
  `[type] = filled, outlined, text`; `[state] = default, hover, press, disable`.
  Три примера имени: итоговый токен `button.accent.filled.bg.color.default`,
  Figma-переменная `Button/Accent/Filled/Default/Background`, CSS-переменная `--ds-color-button-accent-default`.
- Табы стилей (пилюли) → табы типов → таблица: колонки **Описание | Токен | Значение | Пример**.
  Группы строк: Background / Border / Label / Icon / Shadow × состояния (default/hover/press/disable).
  Пример-кнопка: inline-цвета состояния (hover/press — видно сразу), disabled — атрибут.
- Данные: один JS-объект `BTN.colors[style][type][state] = {bg, border, label}` + функция-маппинг
  на var-имена (lite-префикс для outlined/text: `--ds-color-button-*-lite-*`; disable → neutral-disable;
  label filled → `--ds-color-text-inversive`).

### Размеры
- Таблица: **Описание | Токен | <колонки размеров>** (для кнопки: XS/S/M).
  Строки: высота, min-width, spacing (gap), padding-left/right, border-radius, border-width,
  типографика лейбла (файл: `button.[size].height` и т.п.).

## Ключевые питфолы (см. также SKILL.md)
- Вложенные табы: при клике активировать цепочку предков-панелей, иначе вложенная панель
  прячет родителя (панель «Токены» исчезает при клике на «Варианты»).
- Таблицу/матрицу строить сразу при загрузке (не ждать первого клика по табу).
- Матрица = 100+ кнопок — строить из данных, не вручную.
