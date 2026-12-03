// Очередь утверждённых компонентов (R70, 30.11.2026) — гайды «только паттерны».
// Идём по списку по очереди: check inputs → build → verify → next.
export const ROOT = 'C:/Users/asukharev/GitHub/iiko-DS/Design-System';
export const LAB = ROOT + '/components-mobile/prototypes/recommendations-lab';
export const MOB = ROOT + '/components-mobile/components';
export const WEB = ROOT + '/components-web/components';
export const STATUS = 'C:/Users/asukharev/GitHub/iiko-DS/_verify-tmp/guide-status';

// Порядок — ровно как утверждён с заказчиком (R70).
export const QUEUE = [
  { slug: 'autocomplete',   name: 'Autocomplete',        folder: 'Autocomplete_DS' },
  { slug: 'select',         name: 'Select',              folder: 'Select_DS' },
  { slug: 'search',         name: 'Search',              folder: 'Search_DS' },
  { slug: 'datepicker',     name: 'Datepicker',          folder: 'Datepicker_DS' },
  { slug: 'timepicker',     name: 'Timepicker',          folder: 'Timepicker_DS' },
  { slug: 'input-number',   name: 'Input number',        folder: 'Input-Number_DS' },
  { slug: 'tabs',           name: 'Tabs',                folder: 'Tabs_DS' },
  { slug: 'menu',           name: 'Menu item',           folder: 'Menu_DS' },
  { slug: 'sidenav',        name: 'Sidenav',             folder: 'Sidenav_DS' },
  { slug: 'stepper',        name: 'Stepper',             folder: 'Stepper_DS' },
  { slug: 'tree',           name: 'Tree',                folder: 'Tree_DS' },
  { slug: 'expansion-panel',name: 'Expansion panel',     folder: 'Expansion-Panel_DS' },
  { slug: 'scroll',         name: 'Scroll',              folder: 'Scroll_DS' },
  { slug: 'table',          name: 'Table',               folder: 'Table_DS' },
  { slug: 'list',           name: 'List',                folder: 'List_DS' },
  { slug: 'chips',          name: 'Chips',               folder: 'Chips_DS' },
  { slug: 'chips-input',    name: 'Chips Input',         folder: 'Chips-Input_DS' },
  { slug: 'card',           name: 'Card view',           folder: 'Card_DS' },
  { slug: 'badge',          name: 'Badge',               folder: 'Badge_DS' },
  { slug: 'status',         name: 'Status',              folder: 'Status_DS' },
  { slug: 'divider',        name: 'Divider',             folder: 'Divider_DS' },
  { slug: 'logo',           name: 'Logo',                folder: 'Logo_DS' },
  { slug: 'dialog',         name: 'Dialog',              folder: 'Dialog_DS' },
  { slug: 'snackbar',       name: 'Snackbar',            folder: 'Snackbar_DS' },
  { slug: 'hint-tooltip',   name: 'Hint',                folder: 'Hint-Tooltip_DS' },
  { slug: 'banners',        name: 'Banners',             folder: 'Banners_DS' },
  { slug: 'backdrop',       name: 'Backdrop',            folder: 'Backdrop_DS' },
  { slug: 'icon-size',      name: 'Icon size',           folder: 'Icon-Size_DS' },
  { slug: 'text-ui',        name: 'UI components',       folder: 'UI-Components_DS' }
];

export function entryOf(slug) {
  return QUEUE.find((c) => c.slug === slug) || null;
}
