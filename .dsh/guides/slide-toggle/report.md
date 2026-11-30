# Slide toggle — отчёт проверки `preview.html`

Дата: 26.11.2026. Страница: `components-web/components/Slide-Toggle_DS/preview.html`.
Ссылка: http://127.0.0.1:8899/components-web/components/Slide-Toggle_DS/preview.html

## 1. `check-preview`

`node tools/guides/check-preview.mjs --map slide-toggle`:

| Ширина | Высота | Ошибок | Предупреждений |
|---|---|---|---|
| 1440×900 | 11762 px | 0 | 0 |
| 375×812 | 19763 px | 0 | 0 |

Скриншоты: `.dsh/guides/slide-toggle/preview-1440.png`, `preview-375.png`;
по разделам — `.dsh/guides/slide-toggle/shots/`. Отчёт — `.dsh/guides/slide-toggle.json`.

Проверки, которые прошли: нет `data-guide-template` и `TODO`; 9 разделов с H2 и id; все ссылки
«Содержания» ведут в существующие разделы; нет дублей id и битых картинок; нет горизонтального
переполнения на 1440 и 375; Roboto загрузился; локальные ссылки (`demo.html`, спека, `fixes.md`,
`fixes.css`, мобильные CSS/стенд) отвечают 200; консоль и сеть без ошибок.

## 2. Замеры в браузере (headless Chrome, `.dsh/guides/slide-toggle/probe.mjs`)

| Что | Замер | Ожидание / источник |
|---|---|---|
| Трек | 34×20, радиус 12 | Figma 53326:17047; `slide-toggle.css:46-48` |
| Кружок | 16×16, left 2, top 2; у `checked` — `translateX(14px)` | Figma Oval 53326:17048; css:54-64, 74-76 |
| Зазор трек ↔ подпись | 8 | Figma Title x = трек + 8; css:29 |
| Подпись | 14/20, трекинг 0.5, вес 400, `rgb(51,51,51)` | css:94-100 |
| Support | 12/16, трекинг 0.5, `rgb(97,97,97)`, `padding-left: 42px` | css:102-108 |
| Зазор форма ↔ support | 4 | css:21; Figma support y = форма + 4 |
| Support-пример | корень 603.67×40 (Figma 604×40) | Figma 58366:14976 |
| Иконка слота | 20×20, `rgb(97,97,97)` | Figma 58359:10483; css:114-124 |
| Off / On | `rgb(158,158,158)` / `rgb(68,138,255)` | токены; css:43-51, 71-76 |
| Hover Off / On (заморожен) | `rgb(117,117,117)` / `rgb(57,105,213)` | токены; css:66-79 |
| Disable Off / On | трек `rgb(224,224,224)`, подпись `rgb(158,158,158)` | css:82-91, 156-158 |
| Error support | `rgb(255,82,82)` | css:109-111 |
| Focus | `outline: 2px solid rgb(68,138,255)`, offset 2 | css:146-153 (принудительный `:focus-visible`) |
| Мобильный трек | 52×32, радиус 16; кружок 24, left 4 | `modes.css:159-167` |
| Мобильная строка | 48 | `slide-toggle-touch.css:56-59` |
| Ширина страницы на 375 | `scrollWidth = clientWidth = 375` | нет переполнения |

## 3. Взаимодействие

Проверено в браузере программными кликами по живым примерам:

- клик по подписи — переключает (`false → true`);
- клик по треку — переключает (`true → false`);
- клик по иконке `info` внутри строки — переключает (`false → true`);
- у Disable клик не меняет состояние (`disabled`);
- «только трек»: клик по внешней подписи переключает, имя — через `aria-labelledby`;
- Hover в матрице заморожен стендовым классом, клетки не кликаются (`pointer-events: none`,
  `tabindex="-1"`), у Disable — `disabled`;
- живые переключатели в разделе состояний реагируют на клик и настоящий hover; кольцо фокуса
  появляется на `:focus-visible`.

## 4. Границы

- `components-web/components/Slide-Toggle_DS/demo.html` не изменён.
- `slide-toggle.css`, `components-web/tokens.css`, `components-web/fixes.css` не изменены.
- В git ничего не коммитилось.
- Мобильный пример использует `components-mobile/modes.css` и `slide-toggle-touch.css` только
  через `data-mode="mobile"`; десктопные примеры от них не зависят.

## 5. Что осталось в «Открытых вопросах» страницы

13 пунктов: Focus (нет в наборе), Error (нет в наборе), отступ и ширина support (в наборе 0 и
105 = текст; в примерах 42 и 42 + текст), два способа Disable, имя без Title, support в имени,
контраст Off/Disable, 4 из 30 неиспользуемых токенов, нет `prefers-reduced-motion`, мобильные
расхождения (кружок 24 vs 28, зазор 8 vs 12, иконка 20 vs 24, подпись 14/20 vs 16/24, нет
ellipsis/drag/full-width), `role="switch"`, иконка слота без поведения, длинная подпись.
