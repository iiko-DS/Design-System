# Button в организмах: правила композиции

Цель — чтобы кнопка не ломала макет при сборке из неё футеров, ячеек, тулбаров и страниц. Правила общие для всех компонентов, примеры — на Button.

## Принципы

1. **Кнопка не задаёт ширину и отступы.** Ширину задаёт контейнер или группа, отступы — раскладка. Внутри кнопки только её собственные паддинги.
2. **По умолчанию HUG.** `width: 100%` — только через `--full-width` в мобильном баре/группе, не на самой кнопке.
3. **Расстояние между кнопками — только `Button group`** (`--ds-button-group-gap`), без `margin` у кнопки.
4. **Порядок:** второстепенные слева, главная последняя справа. Больше трёх — лишнее в меню.
5. **Иконки — слотами**, icon-only — `Button icon` или `aria-label`.
6. **Длинная подпись** — `max-width: 100%` + `min-width: 0` + ellipsis, без вылезания.
7. **Во flex/grid** — `flex: 0 1 auto`, `min-width: 0`; иконки `flex-shrink: 0`.
8. **Кольцо фокуса** — 2 px + offset 2; родитель с `overflow: hidden` обязан иметь padding ≥ 4 px, иначе кольцо обрежется.
9. **Тач-зона 48** — не должна перекрывать соседние элементы; в плотных рядах её отключаем, а не уменьшаем визуал.
10. **Тёмная тема, RTL, zoom 200 %, forced-colors** — проверяются для каждого контекста, а не «потом».

## Контексты

| Контекст | Как ставить | Что проверить |
|---|---|---|
| Футер диалога | `Button group --horizontal --margins`, вправо, главная последняя | не растянута на всю ширину; отступ 8/16 |
| Ячейка таблицы | `Button icon` XS/S или текстовая XS | тач-зона не перекрывает соседнюю строку; высота строки 36 не растёт |
| Тулбар | S, icon-only для действий | высота полосы не растёт; тултипы |
| Форма | M, primary; на мобиле — full-width | ширина по контейнеру, не по тексту |
| Две кнопки в ряд | `Button group`, gap 8 | обе HUG; порядок: secondary → primary |
| Мобильный бар действий | full-width primary (+ secondary) | gap 8 и тач 48 не перекрываются |
| Пустое состояние / баннер | M или S, по центру | не перетягивает внимание, если действие не главное |
| Узкий блок 320 px | HUG + ellipsis | нет горизонтального скролла, текст обрезан |

## Разметка (рецепты)

**Футер диалога**

```html
<div class="ds-btn-group ds-btn-group--horizontal ds-btn-group--margins">
  <button type="button" class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined">
    <span class="ds-btn__label">Отмена</span>
  </button>
  <button type="button" class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled">
    <span class="ds-btn__label">Сохранить</span>
  </button>
</div>
```

**Действия в строке таблицы**

```html
<span class="ds-btn-group ds-btn-group--horizontal">
  <button type="button" class="ds-btn-icon ds-btn-icon--xs ds-btn-icon--neutral ds-btn-icon--text"
          aria-label="Изменить">
    <span class="ds-btn-icon__icon" aria-hidden="true">…</span>
  </button>
</span>
```

**Мобильная форма**

```html
<button type="button" class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled ds-btn--full-width">
  <span class="ds-btn__label">Продолжить</span>
</button>
```

**Длинная подпись**

```html
<!-- кнопка не шире контейнера, подпись обрезается с ellipsis -->
<div style="max-width: 280px">
  <button type="button" class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined">
    <span class="ds-btn__label">Очень длинное название действия</span>
  </button>
</div>
```

## Антипаттерны

- `style="width: 100%"` на кнопке вместо контейнера/группы.
- `margin-left: 8px` между кнопками вместо `Button group`.
- `height: 36px` на кнопке ради «ровной строки» — высота должна быть HUG.
- Иконка внутри подписи (`<span class="label">icon text</span>`) вместо слота.
- Icon-only без `aria-label`.
- Переопределение цветов кнопки на странице («пусть будет зелёная») — только стиль ДС.
- Тач-зона 48 в плотной таблице без отключения — перекрывает соседние строки.
- Кольцо фокуса внутри `overflow: hidden` без padding.

## Матрица проверки контекстов

Для каждого компонента перед приёмкой:

1. 320, 375, 768, 1440 px — нет горизонтального скролла, нет обрезки текста без ellipsis.
2. Zoom 200 % — высота HUG, текст не режется.
3. RTL (`dir="rtl"`) — иконки и порядок кнопок зеркальны, отступы логические.
4. Тёмная тема — фон outlined/text прозрачный, кольцо фокуса видно.
5. `forced-colors: active` — рамка и фокус видны.
6. Длинная подпись, две кнопки, одинокая кнопка, icon-only.
7. В диалоге, таблице, тулбаре, форме, баре действий.

Результат — скриншоты или замеры по каждому пункту, а не «выглядит нормально».
