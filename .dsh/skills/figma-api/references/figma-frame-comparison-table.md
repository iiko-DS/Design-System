# Figma frame: comparison table (компонент vs MD3 vs iOS)

Измерено с реального эталона в файле — `node 62026:452` «Comparison: Hint container_mob vs MD3 Rich Tooltip vs iOS Popover», 2026-09-07. Это окончательная спека сравнения 3 платформ. **Копировать эти значения как есть, не выдумывать.**

> ⚠️ Цвета в тексте скила `compare-components` (#14B456, #616161) могут отличаться от реальности. Сверять по узлу: реально **match = `#14b557`**, note = **`#8c8c8c`**.

## Главный контейнер
- layoutMode: HORIZONTAL
- primaryAxisSizingMode: AUTO, counterAxisSizingMode: AUTO
- layoutSizingHorizontal: HUG, layoutSizingVertical: HUG, layoutWrap: NO_WRAP
- padding: 32 со всех сторон, itemSpacing: 48
- cornerRadius: 16, fill: #F7F7F7, stroke: #D9D9D9 weight 1
- name: `Comparison: <Component> vs MD3 vs iOS`

## Колонка (×3)
- layoutMode: VERTICAL, itemSpacing: 6
- primaryAxisSizingMode: FIXED, counterAxisSizingMode: FIXED
- layoutSizingHorizontal: FIXED, layoutSizingVertical: FIXED
- layoutAlign: INHERIT, layoutWrap: NO_WRAP
- ширина: 400px, высота: по max (шаг 6)

## Заголовок колонки
- Название: Roboto Bold 20px, #1A1A1A
- Подзаголовок: Roboto Regular 12px, #808080 («Your current component» / «Material Design 3» / «Apple Human Interface Guidelines»)
- Ссылки (колонки 2 и 3): Roboto Medium 11px, #007AFF, underline + hyperlink. Horizontal-фрейм, itemSpacing 16, layoutSizingHorizontal HUG.
- Колонка 1 (без ссылок): невидимая «Link spacer» 400×13, FILL/FIXED, layoutAlign STRETCH.

## Разделитель
- Rectangle, width 400, height 1, layoutSizingHorizontal FILL, layoutSizingVertical FIXED, layoutAlign STRETCH, fill #D9D9D9 opacity 0.5.

## Заголовок секции
- Roboto Bold 10px, #666666, обычный регистр.

## Строка параметра (label/value)
- layoutMode: HORIZONTAL, itemSpacing 12, primaryAxisAlignItems SPACE_BETWEEN
- primaryAxisSizingMode: FIXED, layoutSizingHorizontal FILL, layoutSizingVertical HUG, layoutAlign STRETCH, layoutWrap NO_WRAP
- Label: Roboto Medium 12px, #737373
- Value: Roboto Medium 12px, #262626 (или #14b557 при совпадении), textAlignHorizontal RIGHT

## Примечание (notes)
- Roboto Regular 11px, #8c8c8c, lineHeight ~15px, layoutAlign FILL
- Язык: РУССКИЙ. Actionable рекомендации (не пересказ таблицы).

## Spacer перед Preview
- layoutSizingHorizontal FILL, layoutSizingVertical FILL, layoutAlign STRETCH, layoutGrow 1.

## Секция Preview
- Заголовок «Preview» — стиль заголовка секции
- Контейнер: layoutMode HORIZONTAL, layoutWrap WRAP, itemSpacing 10, counterAxisSpacing 10
- cornerRadius 8, fill #FFFFFF, stroke #D9D9D9 weight 1, padding 16 все стороны
- primaryAxisSizingMode FIXED, counterAxisSizingMode FIXED, layoutSizingHorizontal FILL, layoutSizingVertical FIXED (шаг 6: resize до maxH), layoutAlign STRETCH
- primaryAxisAlignItems CENTER, counterAxisAlignItems CENTER

## Превью-элементы
- Наш компонент: INSTANCE из файла (3 характерных варианта)
- MD3: чип Frame HORIZONTAL, radius 8, padding 16/16/6/6; Outlined (transparent + stroke #79747E 1px) / Elevated (fill #E8DEF8); Ellipse 18×18 #65558F; Roboto Medium 14 #1D1B20; itemSpacing 8
- iOS: тэг-capsule Frame HORIZONTAL, radius 14, padding 12/12/5/5, fill цвет opacity 0.12; Ellipse 16×16, Roboto Medium 13 #262626; itemSpacing 4; цвета #007AFF / #34C759 / #3A82F7

## Шаг 6 — финальное выравнивание (ОБЯЗАТЕЛЬНО)
1. Preview-контейнерам `layoutSizingVertical=\"FIXED\"` + `resize(COLW, maxH)` (max по всем трём).
2. Колонкам `resize(COLW, maxH)` (max по всем трём).
Без этого внешний контейнер HUG не растягивается → фрейм схлопывается в полоску / текст налагается.

## Строка данных Button_mob (для справки, 2026-09-07)
Сет `61827:103096`, 51 вариант, базовый Accent/Filled/Default: 138×44, radius 8, pad 16/12/16/12, itemSpacing 8, fill #448AFF (alias Brand/Accent/Default), icon 20×20 (слот State 28×28, вектор 12×12 — расхождение), Roboto 16/500 white.
