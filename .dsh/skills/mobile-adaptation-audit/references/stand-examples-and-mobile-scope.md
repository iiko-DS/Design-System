# Стенды: вкладки примеров + что считается «отрисованной мобильной версией» (2026-11-23)

Две вещи, на которых юзер ловил в один день. Обе — про то, что состав работ нельзя выводить
из догадок: только из файлов.

## 1. Вкладки примеров рисуются, а не перечисляются

Правило юзера (2026-11-23): «в веб версиях есть фреймы с примерами или example — они также должны быть
отрисованы». Мобильный стенд = стенд веб-версии, поэтому **все** вкладки веб-стенда, включая вкладки
примеров, переносятся 1:1: те же блоки, заголовки, тексты (включая опечатки Figma), тот же порядок,
панель в `data-mode="mobile"`. Заголовок вкладки или список названий вместо блоков — не перенос.

Полный список вкладок выписывать ДО планирования, а не по памяти:
`grep -o 'data-vtab="[^"]*"[^>]*>[^<]*' demo.html`. Вкладки примеров называются по-разному:
`<Компонент> (Examples)`, `Примеры`, `Chips Input examples` — поиску по слову «Examples» не верить.
Кейс: у Checkbox вкладок пять (`Basic example`, `Checkbox`, `Checkbox label`, `Checkbox group`,
`Checkbox (Examples)`), а в ТЗ попало четыре — юзер поймал («а почему примеры блок не рисуется?»).

### Компоненты с вкладкой примеров (проверены все 37 веб-стендов, main 8f22c81)

| Компонент | Вкладка | Кадр Figma | Состав |
|---|---|---|---|
| Autocomplete | Autocomplete (Examples) | 58111:3928 | Basic pattern (4), без списка (2), default (2), Fix select width (поле 160 + список 240 + кластер 4 кадра), Disable, Error |
| Badge | Badge (Examples) | 58335:20773 | 9 групп + 2 пункта Sidenav |
| Banners | Banners (Examples) | 56358:10085 | 5 сценариев |
| Button toggle | Button toggle (Examples) | 53553:42223 + 61875:1992 | 9 групп набора + 6 UX-сценариев |
| Card | Card (Examples) | 58755:14094 | 8 групп |
| Checkbox | Checkbox (Examples) | 58195:5346 | 9 блоков: Basic left, support text, error text, group support, group error, group support & error, Basic right, support text (right), error text (right) |
| Chips Input | Chips Input examples | 60567:51660 | Внутри формы, размер S, chips с аватарами, chips с выбором цвета |
| Chips | Chips (Examples) | 59313:39366 | 3 раздела: информационные, интерактивные, переменные в тексте |
| Dialog | Примеры | 58947:11768 | 14 диалогов |
| Expansion panel | Примеры | 58226:10770 | Info/Default collapsed и expand, блок-панель «Нераспределенные», дерево акций |
| Form field input | Примеры | 57781:45298 | 7 групп по 250 px |

У остальных 26 веб-стендов есть только `Basic example` (живой пример) — отдельной вкладки примеров нет.

## 2. «Уже отрисовали в моб версии» = фактические `_mob`-сеты Figma

Список для фразы «только для тех, что уже отрисовали в моб версии» берётся из
`GET /v1/files/CJBjyS1OnRXqiOqaXYVCVd/component_sets` → фильтр по `_mob`.
На 2026-11-23 — **26 сетов у 11 компонентов**:

- Button_DS: `Button_mob` 61827:103096 · `Button group_mob` 61837:4995 · `FAB_mob` 61832:103569 ·
  `Bottom action bar_mob` 61832:103610
- Button toggle_DS: `Button toggle_mob` 62215:10843
- Banners_DS: `Banners_1_mob` 62208:30596
- Dialog_DS: `Dialog view_mob` 62210:37658 · `Dialog header_mob` 62210:37556 · `Dialog content_mob` 62210:37571 ·
  `Dialog footer_mob` 62210:37601 · `Bottom Sheet_mob` 62210:36513 · `Drag handle_mob` 62210:36511 ·
  `Safe area spacer_mob` 62210:36515 · `Backdrop overlay_mob` 62210:36517
- Form field+Input_DS: `Input_mob` 62210:31871
- Input number_DS: `Input number_mob` 62220:58925
- List_DS: `List item_mob` 61965:103803 · `Swipe action layer_mob` 61982:2389
- Menu_DS: `Menu item_mob` 62210:54388 · `Element menu_mob` 62210:54195
- Hint (Tooltip)_DS: `Hint container_mob` 62094:97189
- Status_DS: `Status_mob` 61928:103923
- Stepper_DS: `Step_mob` 62211:63755 · `Stepper line_mob` 62211:68277 · `Stepper button_mob` 62212:68554 ·
  `Element step_mob` 62210:61106

Пересечение «есть `_mob` + есть вкладка примеров»: **Button toggle, Banners, Dialog, Form field input** —
это и есть ответ на задачу «вкладки примеров только для отрисованных компонентов».

Чего НЕ делать (кейс 2026-11-23, реакция юзера: «Бля....только для тех что отрисовали!!! Что мы отрисовали?»):

- не выводить «отрисовано» из наличия папки `components-mobile/components/<Name>_DS/*.css`
  (там лежат файлы октябрьского импорта, стендов и мобильных сетов у этих компонентов нет);
- не брать статусы из `components-mobile/desktop-to-mobile-plan.md` (колонка `_mob` отстаёт от файла);
- не переспрашивать «какие именно» — открыть `component_sets`, назвать имена сетов и их количество.

## 3. Состояние мобильных стендов в репозитории (main 8f22c81, 2026-11-20)

- Готовый мобильный стенд один — `components-mobile/components/Button_DS/demo.html` (волна 1:
  Button / Button group / FAB / Bottom action bar). Он же эталон каркаса для остальных стендов.
- Папки `components-mobile/_stand/` НЕТ — каркас (`demo-bar`, `ds-tabs`, `panel`, style со `snap-*`,
  переключение `data-vtab`/`data-vpanel`) живёт внутри `demo.html` компонента.
- Имена файлов мобильного слоя: волна 1 — `<name>-mobile.css` (`button-mobile.css`), ранние — `*-touch.css`
  (`checkbox-touch.css`, `slide-toggle-touch.css`). Уже импортированный в `components-mobile/components/index.css`
  файл не переименовывать без нужды.
- Локальный клон `ProtoApp-Draft/Design-System` может отставать (2026-11-23: клон от 2026-11-03, main от
  2026-11-20). Перед планированием тянуть актуальные файлы:
  `https://raw.githubusercontent.com/iiko-DS/Design-System/main/<path>`.
