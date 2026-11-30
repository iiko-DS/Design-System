# Страница гайда, понятная четырём читателям

**Статус: бэклог, а не задача.** Юзер держит страницу в «лайт»-версии: сейчас на ней только разделы
правил, живые примеры и **ссылки на стенд и Figma**. Всё, что ниже (блоки для четырёх читателей,
таблицы вариантов и токенов, «Смотрите также») — материал на будущее: на страницу не выносить без
прямой просьбы, текст держать в `.ai/backlog-<component>-page.md`.

Гайд компонента читают не только дизайнеры: новый дизайнер, разработчик, продукт и руководитель.
На базовом уровне страница должна им ответить без похода в код и Figma. Юзер спрашивает это прямо:
«проверь страницу на полезность — все ли им будет понятно».

## Ссылки на стенд и Figma — делаются сразу, не в бэклог

В мобильных гайдах это уже так, десктоп повторяет:

```html
<!-- preview.html, шапка -->
<span class="g-topbar__note">Компонент · веб · стенд: <a href="demo.html">demo.html</a> · Figma:
  <a href="https://www.figma.com/design/<key>?node-id=17022-63091" target="_blank" rel="noopener">Button</a></span>

<!-- demo.html, .demo-bar -->
<span>Гайд: <a href="preview.html">preview.html</a> · Figma: <a href="…?node-id=…">Button</a></span>
```

В URL `node-id` через дефис, в API — через двоеточие. Перед вставкой проверить узел:
`GET /v1/files/<key>/nodes?ids=<a:b>&depth=1` → `document.name`/`type` (`COMPONENT_SET`).

## Какие разделы закрывают чьи вопросы

| Кому | Что читает | Что уносит |
|---|---|---|
| Дизайнер | «Пять ролей», «Сколько акцента», «Размер по месту», «Варианты и классы» | какой вариант взять под задачу и сколько акцента можно на экран |
| Разработчик | «Варианты и классы», «Классы и токены», «Клавиатура и тач» | какой класс поставить, какие токены задают геометрию, как ведёт себя loading/disabled |
| Продакт | «Когда использовать», «Тексты кнопок», примеры | где кнопка уместна, какая подпись правильная, что считается браком |
| Руководитель | «Главное за минуту» и примеры | как это выглядит в продукте и почему так |

Поэтому на странице, кроме правил и примеров, нужны четыре служебных блока:

1. **«Кому что здесь нужно»** — таблица `Кому | Что читать | Что забрать`, ссылки на якоря самой страницы.
2. **«Главное за минуту»** — 4 пункта по одной строке: одно главное действие на область; кнопка =
   действие, адрес = Link, «нажата/не нажата» = Button toggle; размеры по месту; опасное действие
   только Negative и заливкой в диалоге.
3. **«Варианты и классы»** — таблица `Вариант | Класс | Когда брать` (accent/neutral text/positive/
   warning/negative × filled/outlined/text), ниже живой ряд этих вариантов с подписями.
4. **«Классы и токены»** для разработчика: `ds-btn--m|s|xs`, `ds-btn-group--horizontal|vertical`,
   `ds-btn-icon`, `ds-button-toggle`, `ds-btn--loading`, `disabled` + `aria-disabled`, слот иконки
   (`<span class="material-icons">` → `data-ds-icon`), `padding: 8 px 12 px` у M, высоты 36/28/24,
   `--ds-btn-border-radius`, `:focus-visible` 2 px. Токен не найден — писать «токена нет, значение
   в `button.css`» и выносить в отчёт, а не выдумывать имя.
5. **«Смотрите также»** в конце: `demo.html`, мобильный гайд, ссылка на набор Figma.

## Оформление таблиц: `.pg-tokens`, не `.g-spec`

Эталон — мобильный гайд (`components-mobile/components/Button-Icon_DS/preview.html`, «Токены размеров»).
CSS переносится в общий `guide.css`, чтобы десктоп и мобайл были одинаковыми:

```css
.pg-tokens-wrap { max-width: 860px; margin: 0 0 12px; border-radius: 8px;
  box-shadow: 0 0 0 1px var(--ds-color-stroke-default, #e0e0e0); background: #fff; overflow-x: auto; }
.pg-tokens { width: 100%; border-collapse: collapse; font-size: 13px; line-height: 18px; }
.pg-tokens caption { padding: 10px 16px; text-align: left; font-size: 12px; line-height: 16px;
  color: var(--ds-color-text-secondary, #616161); border-bottom: 1px solid var(--ds-color-stroke-default, #e0e0e0); }
.pg-tokens th { padding: 10px 16px; text-align: left; font-size: 12px; line-height: 16px; font-weight: 500;
  color: var(--ds-color-text-secondary, #616161); background: var(--ds-palette-neutral-50, #f5f5f5);
  border-bottom: 1px solid var(--ds-color-stroke-default, #e0e0e0); white-space: nowrap; }
.pg-tokens td { padding: 12px 16px; border-bottom: 1px solid var(--ds-color-stroke-default, #e0e0e0); vertical-align: top; }
.pg-tokens tbody tr:last-child td { border-bottom: 0; }
.pg-tokens code { font-family: 'Roboto Mono', Consolas, monospace; font-size: 12px; }
```

Разметка: `div.pg-tokens-wrap > table.pg-tokens` с `caption`, `thead th scope="col"`, `tbody td`.
Внутри ячеек — только текст и `<code>` для токенов; `<b>` не ставить (жирность и так 500 у заголовков).

## Выравнивание блоков с группами кнопок

Проблема, которую видно сразу: в колонках «Horizontally / Vertically» кнопки стоят на разной высоте,
подписи на разных линиях, левый край групп не совпадает.

- контейнер `display:grid; grid-template-columns:repeat(2,max-content); gap:24px 40px; align-items:start`;
- в ячейке сверху площадка фиксированной высоты (`min-height:96px`), кнопки прижаты к верху;
- подпись под площадкой — одна строка на одном уровне у всех ячеек;
- пары «Хорошо/Плохо» — такие же площадки одной высоты, иначе кнопки съезжают относительно текста;
- между текстом и рядом кнопок 16 px (юзер: «кнопки прилипли к тексту»).

## Шрифты и отступы

- Заголовки и акценты — `font-weight:500`; искать и убирать `600`/`700` на странице («жирный слишком
  жирный»).
- `.example-window` padding 16, внутри 16, между примерами 32; таблица в примере — во всю ширину,
  справа и снизу пустых полос нет.
- Числа всегда с единицей: `8 px`, `36 px`, `1,5 с`; названия параметров — по-английски (`padding`, `gap`).

## Приёмка такой страницы (без скриншота)

```
grep -c 'Обновлён' = 0
grep -c 'зазор' = 0
grep -ci 'гап\|паддинг' = 0
grep -c 'font-weight: 6\|font-weight: 7' = 0
grep -c 'g-nav__h2' = 2
grep -c 'h3[id^="ex-"]' = числу подпунктов примеров
```

Плюс программно: каждый `href="#…"` находит элемент с таким id (проверка якорей), все таблицы —
`.pg-tokens`, в тексте нет числа примеров (ни «семь», ни «три»), примеры кликаются, `errors: []`,
нет горизонтального скролла на 1280 / 1024 / 768.

Подпись раздела примеров — без количества: примеры будут добавляться, и счёт в тексте устаревает
в тот же день.
