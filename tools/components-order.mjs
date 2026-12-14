// Единый список компонентов и их порядок для меню слева — ОДИН источник для всех страниц.
// Правило заказчика (30.11.2026): «есть список компонентов и его порядок, он везде одинаковый,
// просто там, где компонентов нет, мы не показываем, он пропускается».
// Порядок = алфавит по названию компонента; названия — как в Figma (Button icon, Card view, …).
// Чтобы переставить компонент — правится ТОЛЬКО этот файл, дальше `node tools/sync-menus.mjs`.

export const COMPONENT_ORDER = [
  ['Autocomplete_DS', 'Autocomplete'],
  ['Backdrop_DS', 'Backdrop'],
  ['Badge_DS', 'Badge'],
  ['Banners_DS', 'Banners'],
  ['Button_DS', 'Button'],
  ['Button-Group_DS', 'Button group'],
  ['Button-Icon_DS', 'Button icon'],
  ['Button-Toggle_DS', 'Button toggle'],
  ['Card_DS', 'Card view'],
  ['Checkbox_DS', 'Checkbox'],
  ['Chips_DS', 'Chips'],
  ['Chips-Input_DS', 'Chips Input'],
  ['Datepicker_DS', 'Datepicker'],
  ['Dialog_DS', 'Dialog'],
  ['Divider_DS', 'Divider'],
  ['Expansion-Panel_DS', 'Expansion panel'],
  ['Form-Field-Input_DS', 'Form field input'],
  ['Hint-Tooltip_DS', 'Hint'],
  ['Icon-Size_DS', 'Icon size'],
  ['Input-Number_DS', 'Input number'],
  ['List_DS', 'List'],
  ['Logo_DS', 'Logo'],
  ['Menu_DS', 'Menu item'],
  ['Radio-Button_DS', 'Radio button'],
  ['Scroll_DS', 'Scroll'],
  ['Search_DS', 'Search'],
  ['Select_DS', 'Select'],
  ['Sidenav_DS', 'Sidenav'],
  ['Slide-Toggle_DS', 'Slide toggle'],
  ['Snackbar_DS', 'Snackbar'],
  ['Status_DS', 'Status'],
  ['Stepper_DS', 'Stepper'],
  ['Table_DS', 'Table'],
  ['Tabs_DS', 'Tabs'],
  ['Text-UI_DS', 'Text UI'],
  ['Textarea_DS', 'Textarea'],
  ['Timepicker_DS', 'Timepicker'],
  ['Tree_DS', 'Tree'],
  ['UI-Components_DS', 'UI components'],
];

// Какой файл у страницы-пункта меню: стенды — demo.html, гайды — preview.html
export const PAGE_KINDS = {
  stand: { file: 'demo.html', title: 'Компоненты · стенд' },
  guide: { file: 'preview.html', title: 'Компоненты · гайд' },
};

// Дополнительные страницы-варианты в меню слева: пункт встаёт сразу после своего компонента
// и только в своём виде страниц (guide). Где файла нет в слое — пункт пропускается.
// Формат: { after: '<папка компонента>', dir, label, file }.
export const PAGE_VARIANTS = {
  guide: [
    { after: 'Table_DS', dir: 'Table_DS', label: 'Table 2', file: 'preview-v2.html' },
  ],
};
