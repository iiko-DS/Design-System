<!-- Источник: Figma Iiko Web DS (New) CJBjyS1OnRXqiOqaXYVCVd, GET /v1/files/{key}/component_sets, 29.11.2026.
     Тексты описаний — дословно. Индекс пересобран 30.11.2026 из файлов descriptions/.
     Проверка: сумма наборов по файлам = числу наборов в своде, повторов нет. -->

# Описания компонентов ДС — индекс

Источник: Figma `Iiko Web DS (New)` `CJBjyS1OnRXqiOqaXYVCVd`, `/component_sets`, 29.11.2026.

| компонент | файл | наборов | с описанием | нет / чужое |
|---|---|---|---|---|
| _наборы-без-страницы-гайда | `descriptions/_наборы-без-страницы-гайда.md` | 50 | 33 | Banners_1_mob, Datepicker, Elements, Expansion block panel, List item_mob, Swipe action layer_mob, Paginator, Paginator elipsis, Element step, Element step_mob, Step_mob, Stepper button_mob, Stepper line_mob, Timepicker, Menu Footer, Menu Header, Sidebar |
| Badge | `descriptions/Badge.md` | 1 | 1 | — |
| Button-Group | `descriptions/Button-Group.md` | 3 | 1 | Bottom action bar_mob, Button group_mob |
| Button-Icon | `descriptions/Button-Icon.md` | 3 | 2 | FAB_mob |
| Button-Toggle | `descriptions/Button-Toggle.md` | 3 | 2 | Button toggle_mob |
| Button | `descriptions/Button.md` | 4 | 3 | Button_mob |
| Card | `descriptions/Card.md` | 4 | 4 | — |
| Checkbox | `descriptions/Checkbox.md` | 3 | 3 | — |
| Chips-Input | `descriptions/Chips-Input.md` | 2 | 1 | Chips Input |
| Chips | `descriptions/Chips.md` | 2 | 2 | — |
| Dialog | `descriptions/Dialog.md` | 12 | 4 | Backdrop overlay_mob, Bottom Sheet_mob, Dialog content_mob, Dialog footer_mob, Dialog header_mob, Dialog view_mob, Drag handle_mob, Safe area spacer_mob |
| Divider | `descriptions/Divider.md` | 2 | 2 | — |
| Form-Field-Input | `descriptions/Form-Field-Input.md` | 5 | 4 | Input_mob |
| Hint-Tooltip | `descriptions/Hint-Tooltip.md` | 5 | 4 | Hint container_mob |
| Icon-Size | `descriptions/Icon-Size.md` | 6 | 6 | — |
| Input-Number | `descriptions/Input-Number.md` | 6 | 4 | Input number, Input number_mob |
| Menu | `descriptions/Menu.md` | 6 | 4 | Element menu_mob, Menu item_mob |
| Radio-Button | `descriptions/Radio-Button.md` | 3 | 3 | — |
| Search | `descriptions/Search.md` | 1 | 1 | — |
| Select | `descriptions/Select.md` | 6 | 5 | Select item |
| Slide-Toggle | `descriptions/Slide-Toggle.md` | 1 | 1 | — |
| Status | `descriptions/Status.md` | 2 | 1 | Status_mob |
| Table | `descriptions/Table.md` | 9 | 9 | — |
| Text-UI | `descriptions/Text-UI.md` | 1 | 1 | — |
| Textarea | `descriptions/Textarea.md` | 1 | 0 | Textarea |

Всего наборов: **141** (в своде 141).

- `ds-descriptions.md` — все наборы с полными текстами (плоский список).
- `ds-descriptions.json` — машинный вид (чужие тексты не хранятся, стоит флаг `foreign`).
- Мобильные наборы (`*_mob`) — 26, в файлах помечены «в этом проходе не применяем».
- Наборы без описания — 40.
- `_наборы-без-страницы-гайда.md` — наборы компонентов, у которых пока нет страницы гайда (List, Tabs, Stepper, Datepicker и др.); хранятся, чтобы описания не терялись.

**Правило:** в файл компонента попадают ВСЕ его наборы — рабочий, мобильные и старый Draft с пометкой.
**Проверка после пересборки:** сумма `node-id` по файлам = числу наборов в своде, повторов нет.
