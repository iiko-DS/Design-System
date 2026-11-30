# Проверенные цифры и формулировки (сверка 2026-11-18)

> Правило: в отчёт идут только геометрические цифры и арифметика высоты; контраст в стенды и ТЗ не выводим
> (решение юзера 2026-11-20). Формулировки в кавычках — дословные с указанных страниц; всё остальное — пересказ без кавычек.

## Apple HIG — Buttons
URL: https://developer.apple.com/design/human-interface-guidelines/buttons

- «As a general rule, a button needs a hit region of at least 44x44 pt — in visionOS, 60x60 pt — to ensure that people can select it easily, whether they use a fingertip, a pointer, their eyes, or a remote.»
- «Always include a press state for a custom button. Without a press state, a button can feel unresponsive, making people wonder if it's accepting their input.»

Вывод для отчёта: 44×44 — это **зона нажатия**, а не высота кнопки. Кнопка может быть ниже, зона добивается паддингами/hit-area.

## WCAG 2.2 — Target Size
URL: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html

- 2.5.8 Target Size (Minimum), **AA**: таргет не меньше 24×24 CSS px, либо достаточный отступ (24-px окружность вокруг не пересекается с соседними).
- 2.5.5 Target Size (Enhanced), **AAA**: 44×44 CSS px.
- В документе прямо сказано, что 24 — компромисс под все указательные устройства, а 44 — порог enhanced-версии.

Вывод: ссылка «WCAG требует 44» — неверна. 44 — это AAA/HIG, AA — 24.

## WCAG 2.2 — Contrast
- 1.4.3 (AA): обычный текст ≥4.5:1; крупный ≥3:1. Крупный = ≥18pt (24px) или ≥14pt bold (≈18.66px, вес 700).
- 1.4.6 (AAA): ≥7:1.
- 16px / weight 500 крупным текстом НЕ является → требование 4.5:1.

## Material Design 3 — Buttons / specs
URL: https://m3.material.io/components/buttons/specs (прочитано 2026-11-18)

- «Small button padding: 24dp» (M3) и «Not recommended. Use 16dp» / «16dp» (M3 Expressive).
- Size: в M3 — Small (default); в **M3 Expressive** — шкала XS, M, L, XL. То есть «кнопка всегда 40dp» — устаревшее утверждение.
- «Other color roles can be used as long as the container and text have a 3:1 contrast ratio.» — M3 сам допускает 3:1 для текста на контейнере; WCAG для текста требует больше. В отчёте разводить эти два требования, не путать.

## Контраст токенов iiko (посчитано)

| Пара | Отношение | Вердикт |
|---|---|---|
| `#FFFFFF` на `#448AFF` (акцентная заливка) | **3.32:1** | M3 ок (3:1), WCAG AA для 16px — нет (нужно 4.5) |
| `#448AFF` текст на `#FFFFFF` (Text/Outlined) | **3.32:1** | то же: AA не проходит |
| `#9E9E9E` на `#EBEBEB` (disabled) | **2.25:1** | disabled формально исключён из WCAG, но в цеху/на солнце «исчезает» |
| `#FFFFFF` на `#2C6BD8` (пример затемнения) | **≈5.0:1** | AA проходит |

Вывод: контраст — свойство **токена**, мобильный слой его только наследует. Решение (затемнить заливку / ввести large-кнопку 18.66px bold / зафиксировать исключение) принимается до сборки компонента.

## Что проверять арифметикой

- Высота 44 при вертикальных паддингах 16 → под контент остаётся 12px; иконка 20 не влезает. Значит «паддинги 16» = только горизонтальные, вертикальные 12.
- Две кнопки в ряд на 375px: (375 − 2×16 − 8) / 2 ≈ 167px на кнопку. Подпись 16/500 длиннее ~10–11 символов уже не влезает с паддингами 16.
