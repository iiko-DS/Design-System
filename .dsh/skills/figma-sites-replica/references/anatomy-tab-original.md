# Вкладка «Анатомия» Button — структура (из figma.site) + ДАННЫЕ из DS.json (выверено 2026-08-21, v=72)

Проект: /opt/data/iiko-ds-web/button.html → anders7rusk.github.io/iiko-ds-web. План: /opt/data/.hermes/plans/2026-08-19_button-tabs-этапы.md (этап 4). Тот же паттерн понадобится для вкладок «Анатомия» других компонентов (Badge, Checkbox, Radio, Input).

## ⚠️ ГЛАВНОЕ ПРАВИЛО (v=72)
Эталон figma.site = ТОЛЬКО структура/вёрстка. ДАННЫЕ (заголовки секций, названия размеров, иконки, лейбл, цвета, значения) — ТОЛЬКО из DS.json / токенов нашей кнопки. Эталон привязан к старой ДС и даёт неверные данные, копировать их НЕЛЬЗЯ.
Эталон давал (ОТВЕРГНУТО): легаси-нейминг «Primary/Default , Secondary/Default, Tertiary/Default»; только 2 размера Normal/Compact; иконки lucide plus 16px; лейбл «Default»; рамка нейтрала rgba(0,0,0,.1); стиль neutral посекционно.
Исправлено (v=72): стиль Accent, размеры M/S/XS, иконки Material «add», лейбл «Button», заголовки по нашим стилям.

## Структура вкладки (3 секции, h2 НЕТ)
Вкладка начинается СРАЗУ с h3 — h2 «Анатомия» и описания НЕТ. Контейнер: max-width 896px (max-w-4xl), отступ между секциями 64px (gap-16).

1. h3 «Accent / Filled / Default» — секция gap 48px (gap-12), внутри 3 подсекции gap 16px (gap-4): **Horizontal Padding**, **Vertical Padding & Height**, **Border Radius**.
2. h3 «Accent / Icon Left» — секция gap 24px (gap-6): зона h-300 + легенда (2 пункта).
3. h3 «Accent / Icon Left Right» — то же + легенда из 3 пунктов.

Заголовки: h3 18px/700 #111827 (gray-900); h4 14px/600 #374151 (gray-700).

## Зона-подложка (.anatomy-stage)
- Секции размеров: padding 80px 0 (py-20), flex row, gap 192px (gap-48), центрирование; добавить flex-wrap (правило «адаптив у всех блоков»).
- Секции иконок: height 300px, padding 0, кнопки в ряд (3 размера).
- Общее: border 1px dashed #C7D2FE (indigo-200), bg rgba(248,250,252,.5) (slate-50/50), radius 8px.

## Кнопки-демо (.an-btn) — РЕАЛЬНЫЕ размеры, НЕЛЬЗЯ менять
Размеры кнопки фиксированы (правило «не трогать размеры кнопки»). НЕкликабельные (cursor default, без обработчиков).

| Размер | Высота | Pad-X | Pad-Y | Gap | Текст | Иконка |
|---|---|---|---|---|---|---|
| M | 36px | 12px | 8px | 8px | 14px/500 | 20px |
| S | 28px | 8px | 4px | 4px | 14px/500 | 20px |
| XS | 24px | 6px | 4px | 4px | 12px/500 | 16px |

- Стиль Accent: bg #448AFF (var Button/Accent/Default), color #fff; тень 0 2px 2px #E0E0E0 + 0 1px 1px #D6D6D6; радиус 8.
- Иконки в диаграммах: **Material «add»** (`<span class="an-btn__ic material-icons">add</span>`), размер 20px (M/S) / 16px (XS) — НЕ lucide.
- Лейбл: «Button» (наша кнопка), НЕ «Default».
- Подпись размера над кнопкой: absolute top −40px, 14px/400 #6B7280 (gray-500), по центру.

## Размерные линии и подсветки
- Подсветка паддинга (.an-pad): absolute, bg rgba(99,102,241,.1) (indigo-500/10) + border 1px rgba(99,102,241,.2) (indigo-500/20), pointer-events none.
- Горизонтальная линия (.an-measure-h): absolute bottom −32px, flex-col по центру; линия 1px #818CF8 (indigo-400), засечки по краям (8×1) — псевдоэлементами ::before/::after; подпись 10px #64748B (slate-500), mt 4.
- Вертикальная (.an-measure-v): absolute, flex по центру; линия 1px, засечки сверху/снизу (1×8); подпись слева (mr 8) или справа (ml 8).
- Высота (Vertical): линия слева (left −48px), подпись «36px»/«28px»/«24px» ПЕРЕД линией; паддинги сверху/снизу: подсветка 100%×pad + линия справа (right −48px) с подписью ПОСЛЕ линии.
- Радиус (.an-radius): уголок снизу-слева bg rgba(236,72,153,.2) (pink-500/20) + border-top/right rgba(236,72,153,.4) (pink-500/40), 8×8, border-bottom-left-radius 8; пунктир вниз 1px dashed #F472B6 (pink-400) h12; подпись «8px» 10px #64748B font-medium.
- Рамка иконки (.an-icon-box): absolute, border 1px dotted #A5B4FC (indigo-300), размера иконки (20px M/S, 16px XS), по центру иконки (left = паддинг).

## Нумерация частей (.an-num, #0052CC — Jira-синий)
- Позиции (Icon Left): №1 → центр иконки (left = паддинг + иконка/2, translateX(-50%)); №2 → центр label (left = паддинг+иконка+gap+половина label). (Icon Left Right): №1 → центр левой иконки, №2 → left 50%, №3 → right (паддинг + иконка/2) — все translateX(-50%).
- Кружок 20px radius 50% bg #0052CC, текст 10px/700 белый, shadow 0 1px 2px rgba(0,0,0,.05); стебель 1×16 bg #0052CC (border-left 1px dashed rgba(255,255,255,.5)); точка 4px radius 50% #0052CC. Всё на top −40px.
- Легенда: 14px #4B5563 (gray-600), gap 4, p margin 0, номера `<b>` bold #0052CC.

## Код-блоки (.an-code) — реальные значения
- bg #F8FAFC (slate-50), border 1px #F1F5F9 (slate-100), radius 8, padding 16, gap 8, моно 12px.
- Строка: метка размера (M/S/XS) — 10px uppercase letter-spacing .05em #9CA3AF (gray-400), w 56, font-sans; свойство #9333EA (purple-600); «:» чёрный; значение #111827 (gray-900).
- Horizontal: `M padding-inline: 12px;` / `S padding-inline: 8px;` / `XS padding-inline: 6px;`
- Vertical (6 строк): `M padding-block: 8px;` / `M height: 36px;` / `S padding-block: 4px;` / `S height: 28px;` / `XS padding-block: 4px;` / `XS height: 24px;`
- Radius: `M border-radius: 8px;` / `S border-radius: 8px;` / `XS border-radius: 8px;`

## Ошибки сессии (не повторять)
- **CSS-класс в HTML из ключа данных — строчный регистр**. `sz` из dict `{"M","S","XS"}` → `an-btn--M` ≠ CSS `.an-btn--m`. Фикс: `sz.lower()`. Симптом: высоты 18/24 вместо 36/28/24, иконки не различаются по размеру. Проверять computed по размерам.
- **Позиционные селекторы :first/:last-child** задевали `.an-line` — линия сдвигалась. Защита `:not(.an-line)`.
- **Слепо копировать эталон** — эталон даёт устаревшие данные (см. ГЛАВНОЕ ПРАВИЛО). Данные — из DS.json.
