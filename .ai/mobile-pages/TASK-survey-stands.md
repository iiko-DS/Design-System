# Задача: примеры на странице опроса — только из стендов ДС

Файл страницы: `Design-System/.ai/mobile-pages/survey.html`
Публикуемая копия: `ProtoApp-Draft/survey/index.html` (пересобирается скриптом, см. ниже).

## Метод (главное)

Ничего не собирать руками. Для каждого компонента:

1. Открыть стенд: `Design-System/components-web/components/<Имя>_DS/demo.html`
   (мобильный вариант — `Design-System/components-mobile/components/<Имя>_DS/demo.html`).
2. Взять реальный экземпляр разметки со стенда как есть (`outerHTML`).
3. Перенести в пример без пересборки; демо-классы стенда (`snap-*`) не тащить.
4. Менять только то, что спрашивает вопрос (высота / отступ / радиус / ширина), и **только в мобильном блоке**.

## Правила

1. Если в заголовке вопроса перечислены компоненты — в примере должны быть ВСЕ они.
2. Десктоп-блок показывает текущее ДС и **не меняется** при смене ответа.
3. Ответ меняет только мобильный блок.
4. Подписи под примерами — только реальные замеры (высота/ширина в px).
5. Каждый вариант ответа должен менять картинку (кроме «своё значение» — там поле ввода).

## Состояние на момент передачи

Вопросов на странице: 20. Переполнений блоков: 0.

Совпадают с заголовком (компоненты в примере = перечень в заголовке):
1, 3, 5, 6, 7, 8, 11, 13, 14, 16.

Сделано по стендам:
- 3 — Input + Textarea + Select item; мобила 48 (отступы 12/16) ↔ 56 (8/16), десктоп фиксирован 48.
- 5 — Sidenav item + Tab + Timepicker (`ds-input-timepicker`) + Stepper step (`ds-step`).
- 6 — Menu item + Select item + List item + Tree item.
- 7 — Expansion + List item + Hint + Sidenav item.
- 8 — Button + Sidenav item + Chip + List item (обрезка: 1 строка с «…» / 2 строки).
- 11 — Sidenav + Stepper + Table (`ds-table-header-row` / `ds-table-content-row`).
- 13 — Chips group + Button group + Button icon group + Icon group.
- 14 — Checkbox (`ds-checkbox-wrap`) + Radio (`ds-radio` + `radio-icons.css`) + Slide toggle (`ds-slide-toggle__row/__track/__title`).
- 16 — Dialog + Button + Card (`ds-card ds-card--filled`, header/content/footer).
- 20 — Tabs (Общие/Товары/История) + Chips + Button toggle (`ds-button-toggle` с сегментами `ds-btn`).

## Осталось (4 карточки)

| № | Заголовок | Нужно добавить |
|---|---|---|
| 4 | Ширина полей, списков и шторок | список (`.ds-list-container`), шторку |
| 15 | Боковые отступы в панелях и шапке (Dialog, шторки, баннер, шапка приложения) | шторку, баннер (`.ds-banner`), шапку приложения |
| 17 | Полноэкранные Dialog, Search, Datepicker | Search (`.ds-search`), Datepicker |
| 19 | Учёт safe area: нижний бар, шторки, снекбар, шапка | шторку, снекбар (`.ds-snackbar`), шапку |

## Технические детали страницы

- Переключение платформ: `.sv-demo__panel` (десктоп) и `.sv-demo__panel--mob` (мобила); стили — `components-web/**` и `components-mobile/**`.
- Подключённые css: `components-web/font.css`, `tokens.css`, `components/index.css`, `Checkbox_DS/checkbox.css`, `Checkbox_DS/checkbox-icons.css`, `Radio-Button_DS/radio-icons.css`, `components-mobile/modes.css`, `components-mobile/components/index.css`, `components-web/fixes.css`, `icons/icons.css`.
- Хелперы примеров: `note`, `hit`, `btn`, `ic`, `field`, `chip`, `listItem`, `listContainer`, `dialog`, `panel`, `expansion`, `checkbox`, `tabs`, `menu`, `iconBox`, `part`, `stack`, `menuRow`, `selectRow`, `treeRow`, `textareaHtml`, `statusHtml`, `snackbarHtml`, `hintHtml`, `navItem`, `radioHtml`, `toggleHtml`, `btnToggleHtml`.
- Иконки: `<svg class="i-<name>" data-ds-icon="1">` внутри `<span class="ds-icon-size ds-icon-size--5x">`.
- Рендер: `R.<id>` = `{ desktop, mobile }`; `DEMO_BY_ID` связывает вопрос с рендером.

## Пересборка копии (после каждой правки)

```powershell
$src = "Design-System\.ai\mobile-pages\survey.html"; $dst = "ProtoApp-Draft\survey\index.html"
$t = [IO.File]::ReadAllText((Resolve-Path $src), [Text.Encoding]::UTF8)
$t = $t.Replace('../../components-web/','../../Design-System/components-web/')
     .Replace('../../components-mobile/','../../Design-System/components-mobile/')
     .Replace('../../icons/','../../Design-System/icons/')
[IO.File]::WriteAllText((Resolve-Path $dst), $t, (New-Object Text.UTF8Encoding($false)))
```

## Проверка перед словом «готово»

1. Скриншот каждой изменённой карточки (десктоп + мобила) — посмотреть глазами.
2. Замеры: заголовок → какие компоненты в примере (подписи совпадают).
3. Переключить каждый вариант ответа: десктоп не изменился, мобила изменилась.
4. Переполнения: `scrollWidth > clientWidth` = 0 по всем `.sv-demo__stage`.
5. Ошибки JS в консоли = 0.
