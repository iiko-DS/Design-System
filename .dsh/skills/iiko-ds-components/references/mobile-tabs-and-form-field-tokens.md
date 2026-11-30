# Моб. табы и токены полей — факты с путями (проверено 2026-11-23)

Собрано по коду репозитория `iiko-DS/Design-System`, не по памяти.

## Мобильные Tabs: переполнение — только скролл

Источник: `components-mobile/components/Tabs_DS/tabs-mobile.css`
(подключён в `components-mobile/components/index.css`, строка 49).

- высота таба: 32 → **48 px** (MD3 primary/secondary tab 48 dp; Angular Material 48 при density 0);
  второй уровень (`ds-tabs--lvl2`) — тоже 48;
- индикатор остаётся **2 px** (MD3 secondary = 2; 3 — только primary);
- переполнение: `flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none` + `-webkit-overflow-scrolling: touch`,
  скроллбар скрыт (`::-webkit-scrollbar { height: 0 }`);
- **перенос строк на мобиле — дефект**; стрелки прокрутки `ds-scroll-tabs` (`components-web/components/Tabs_DS/scroll-tabs.css`) — только десктоп.

### Частая причина «табы обрезаются на стенде»

Локальный override в `demo.html` спорит с ДС. Реальный случай: `Slide-Toggle_DS/demo.html`, строка ~41 —
`.view .ds-tabs { margin-bottom: 24px; flex-wrap: wrap; }`. `flex-wrap: wrap` ломает мобильную прокрутку,
поэтому третий-четвёртый таб уезжает за край. Лечение: убрать override, не писать своих правил для табов —
только `ds-tabs` / `ds-tab` + `tabs-mobile.css`. Также снимать внешние `overflow: hidden` и фиксированные
ширины у контейнера полосы.

Проверка: на 360/390/430 px `document.scrollingElement.scrollWidth == clientWidth` (страница без горизонтального
скролла), а `scrollWidth` самой полосы табов больше `clientWidth` — это норма.

## Паддинги Form field / Textarea: 16 в мобиле, 12 в вебе — это fallback

- `components-mobile/modes.css`, строки ~181–184: `--ds-form-field-m-size-pad-input-{top,bottom,left,right}:
  var(--ds-space-4x)` (16 px). Рядом комментарий с обоснованием: MD3 56dp / Angular Material 56 при density 0,
  паддинги 16 → 16 + 16 + 24 = 56; кегль ввода не меньше 16 px, иначе iOS зумит поле.
- `components-web/components/Textarea_DS/textarea.css`, строка 39: `padding: var(--ds-form-field-pad-textarea-top, 4px)
  var(--ds-form-field-m-size-pad-input-right, 12px) …` — **12 px здесь fallback параметра `var()`, а не значение**.
  В мобильном режиме тот же токен равен 16, поэтому «12 → 16» — это не правка числа на число.
- Открытый вопрос (сверять с макетом `_mob`, а не решать самому): у веба для textarea есть отдельный
  верхний токен `--ds-form-field-pad-textarea-top` (fallback 4 px), а моб. CSS берёт общий `pad-input-top` 16.

## Закон значений (юзер, 2026-11-23)

Токены и привязки к компонентам — всегда, как в веб-версии. Цифра допустима **только** если токена нет
или ответа нет — и тогда обязательно пишется, почему (CSS-комментарий + `fixes.md` + отчёт). Цифра без
обоснования — дефект. Мобильные значения — только у самого большого размера; S/XS остаются десктопными
(S не поднимать до 44 — решение юзера 2026-11-20).
