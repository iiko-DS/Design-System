// Демо из лаборатории рекомендаций «как есть»: разметка примеров уже собрана на
// компонентах ДС (data-mode="mobile" + ds-*), стили обвязки — rec.css лаборатории.
// R88 (01.12.2026): страницы собираются пакетно, поэтому демо берём из эталона лабы,
// а не переписываем руками — это держит 1:1 с эталоном и не теряет компоненты ДС.

export const labHead = [
  `<link rel="stylesheet" href="../../prototypes/recommendations-lab/rec.css">`,
  `<link rel="stylesheet" href="../../../components-web/components/Checkbox_DS/checkbox.css">`,
  `<link rel="stylesheet" href="../../../components-web/components/Checkbox_DS/checkbox-icons.css">`,
  `<link rel="stylesheet" href="../../../components-web/components/Radio-Button_DS/radio.css">`,
  `<link rel="stylesheet" href="../../../components-web/components/Radio-Button_DS/radio-icons.css">`
].join('\n');

// Фабрика рецепта: демо 1:1 из лабы + живой интерактив + проверки.
// o = { slug, name, folder, lead, leadCatalog, css, hint(i,p), script, checks, required }
export function makeRecipe(o) {
  return {
    slug: o.slug,
    name: o.name,
    folder: o.folder,
    lead: o.lead,
    headExtra: labHead,
    css: `.pat__panel { width: 100%; }\n/* flex-item не сжимался ниже содержимого — телефон лабы выезжал за 343 px */\n.pg-pat__phone .pat__phone { min-width: 0; }\n${o.css || ''}`,
    demo(p, i) {
      let h = labDemo(p);
      if (o.fix) h = o.fix(h, p, i);
      const hint = o.hint ? o.hint(i, p) : '';
      return h + (hint ? `<p class="pg-pat__hint">${hint}</p>` : '');
    },
    script: ibase + (o.script || ''),
    checks: o.checks || [],
    leadCatalog: o.leadCatalog || o.lead,
    required: o.required || [],
    thumb: thumbOf(o.folder)
  };
}

const FIXED_W = [
  [/style="width:360px;max-width:100%"/g, 'style="width:100%;max-width:100%"'],
  [/style="width:343px;max-width:100%"/g, 'style="width:100%;max-width:100%"'],
  [/style="width: 360px; max-width: 100%"/g, 'style="width:100%;max-width:100%"'],
  [/style="width:320px;max-width:100%"/g, 'style="width:100%;max-width:100%"']
];

// Глифы, которых нет в спрайте ДС: заменяем на ближайшие из icons.css,
// иначе иконка останется текстом (G5 «все иконки получили спрайт»).
const GLYPH_FIX = {
  help_outline: 'help',
  chevron_right: 'keyboard_arrow_right',
  chevron_left: 'keyboard_arrow_left',
  expand_more: 'keyboard_arrow_down',
  expand_less: 'keyboard_arrow_up',
  inventory_2: 'inventory',
  restore: 'replay',
  restart_alt: 'replay',
  swipe_left: 'gesture',
  swipe_right: 'gesture',
  chat_bubble_outline: 'chat'
};

// Дополнения к демо из лаборатории: если в «Примере» текста назван элемент, которого
// в разметке лабы нет, добавляем его настоящим компонентом ДС (R96: текст = демо).
export const CARD_EXTRAS = {
  'pat-autocomplete-9': '<button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" type="button"><span class="ds-btn__label">Найти</span></button>',
  'pat-search-2': '<button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" type="button"><span class="ds-btn__label">Отмена</span></button>',
  'pat-datepicker-4': '<span class="ds-input__hint">12 мая 2026 г.</span>',
  'pat-datepicker-23': '<span class="ds-input__hint">Дата вне диапазона — выберите день в периоде</span>',
  'pat-timepicker-19': '<div style="display:flex;gap:8px"><span class="ds-input__hint">начало</span><span class="ds-input__hint">конец</span></div>',
  'pat-input-number-13': '<span class="ds-input__hint">не указано</span>',
  'pat-tabs-9': '<span class="ds-text-ui__label-down">Прокрутите полосу: дальше есть ещё</span>',
  'pat-menu-4': '<span class="ds-text-ui__label-down">Кухня / Меню / Пицца — путь хлебной крошкой</span>',
  'pat-sidenav-4': '<span class="ds-text-ui__label-down">Панель не прячем навсегда: иконка открытия всегда в шапке</span>',
  'pat-scroll-3': '<span class="ds-text-ui__label-down">Колонка «Сумма» плавает при прокрутке</span>',
  'pat-scroll-19': '<div style="display:flex;gap:8px"><button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined" type="button"><span class="ds-btn__label">Предыдущий</span></button><button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined" type="button"><span class="ds-btn__label">Следующий</span></button></div>',
  'pat-table-20': '<span class="ds-table-header-cell__label">Суммы</span>',
  'pat-table-21': '<span class="ds-input__hint">Элементов на страницу</span>',
  'pat-list-6': '<span class="ds-list-item__label-down">Название не рвётся на полуслове</span>',
  'pat-list-14': '<button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" type="button"><span class="ds-btn__label">Сбросить</span></button>',
  'pat-chips-input-2': '<button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" type="button"><span class="ds-btn__label">Готово</span></button>',
  'pat-card-0': '<span class="ds-card__label-down">На узком экране уплотняем сетку до одной карточки</span>',
  'pat-card-2': '<span class="ds-card__label-down">Высота карточек одна — заголовки не прыгают</span>',
  'pat-badge-13': '<span class="ds-badge ds-badge--counter ds-badge--negative" aria-label="Непрочитанных: 99 плюс">99+</span>',
  'pat-status-14': '<span class="ds-status ds-status--filled ds-status--positive"><span class="ds-status__label">В пути</span></span>',
  'pat-logo-2': '<div style="display:flex;gap:8px"><span class="ds-text-ui__label-down">Логотип на светлом</span><span class="ds-text-ui__label-down">Логотип на тёмном</span></div>',
  'pat-snackbar-1': '<button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" type="button"><span class="ds-btn__label">Подробнее</span></button>',
  'pat-snackbar-20': '<div class="ds-snackbar ds-snackbar--single ds-snackbar--light"><div class="ds-snackbar__body"><span class="ds-snackbar__label">Нет связи</span></div></div>',
  'pat-hint-tooltip-4': '<button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" type="button"><span class="ds-btn__label">Почему?</span></button>',
  'pat-hint-tooltip-20': '<button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" type="button"><span class="ds-btn__label">Что это такое</span></button>',
  'pat-icon-size-15': '<span class="ds-text-ui__label-down">Иконка не тонет рядом с крупным текстом</span>',
  'pat-icon-size-17': '<span class="material-icons" style="font-size:16px">print</span><span class="ds-text-ui__label-down">Иконка принтера 16 px — штрихи слились</span>'
};

// Разметка примера: внутренности data-part="body" внутри обвязки лабы.
export function labDemo(p) {
  let h = String((p && (p.body || p.slot)) || '').trim();
  for (const [re, to] of FIXED_W) h = h.replace(re, to);
  for (const [from, to] of Object.entries(GLYPH_FIX)) {
    h = h.replace(new RegExp('>\\s*' + from + '\\s*<', 'g'), '>' + to + '<');
  }
  const extra = (p && CARD_EXTRAS[p.id]) || '';
  const inner = h + (extra ? `<div style="display:flex;flex-direction:column;gap:8px;align-items:flex-start;margin-top:8px">${extra}</div>` : '');
  if (!/class="pat__panel"/.test(h)) return `<div class="pg-pat__phone"><div class="pat__panel">${inner}</div></div>`;
  return `<div class="pg-pat__phone">${inner}</div>`;
}

// Общий интерактив мобильных компонентов (R40/R71: где паттерн про действие — пример живой).
// activate: один активный из группы; toggle: каждый сам по себе.
export const ibase = `
(function () {
  window.__demo = window.__demo || {};
  window.__demo.activate = function (root, sel, cls) {
    var items = [].slice.call((root || document).querySelectorAll(sel));
    items.forEach(function (el) {
      el.addEventListener('click', function () {
        var scoped = el.closest('.pat__panel') || root || document;
        [].forEach.call(scoped.querySelectorAll(sel), function (x) { x.classList.remove(cls); });
        el.classList.add(cls);
      });
    });
  };
  window.__demo.toggle = function (root, sel, cls) {
    [].forEach.call((root || document).querySelectorAll(sel), function (el) {
      el.addEventListener('click', function () { el.classList.toggle(cls); });
    });
  };
  window.__demo.on = function (root, sel, ev, fn) {
    [].forEach.call((root || document).querySelectorAll(sel), function (el) {
      el.addEventListener(ev, function (e) { fn(el, e); });
    });
  };
})();
`;

// ── Тач-наведение в примерах (заказчик 01.12.2026): вместо курсора-указателя при наведении
// показывается зона нажатия пальцем 44 × 44. Только в демо-блоках паттернов, страницу не трогаем.
export const touchHintCss = `
  /* В примерах нет десктопного курсора-указателя: наведение читается как палец (R91) */
  .pat__panel .ds-chips,
  .pat__panel .ds-btn,
  .pat__panel .ds-btn-icon,
  .pat__panel .ds-select-item,
  .pat__panel .ds-menu-item,
  .pat__panel .ds-list-item,
  .pat__panel .ds-tab,
  .pat__panel .ds-checkbox,
  .pat__panel .ds-radio,
  .pat__panel .ds-slide-toggle,
  .pat__panel [data-sheet-open] { cursor: default; }
  .pg-touch { position: fixed; left: 0; top: 0; width: 44px; height: 44px; margin: -22px 0 0 -22px; border-radius: 50%;
    border: 1px dashed var(--ds-color-accent-500, #448aff); background: rgba(68, 138, 255, 0.12);
    pointer-events: none; z-index: 40; display: none; }
  .pg-touch.is-on { display: block; }
  @media (hover: none) { .pg-touch { display: none !important; } }
`;

export const touchHintJs = `
(function () {
  if (!window.matchMedia || !window.matchMedia('(hover: hover)').matches) return;
  var dot = document.createElement('div');
  dot.className = 'pg-touch';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);
  var SEL = '.pat__panel .ds-chips, .pat__panel .ds-btn, .pat__panel .ds-btn-icon, .pat__panel .ds-select-item, .pat__panel .ds-menu-item, .pat__panel .ds-list-item, .pat__panel .ds-tab, .pat__panel .ds-checkbox, .pat__panel .ds-radio, .pat__panel .ds-slide-toggle, .pat__panel [data-sheet-open]';
  function place(el) {
    if (!el) { dot.classList.remove('is-on'); return; }
    var r = el.getBoundingClientRect();
    dot.style.left = (r.left + r.width / 2) + 'px';
    dot.style.top = (r.top + r.height / 2) + 'px';
    dot.classList.add('is-on');
  }
  document.addEventListener('mouseover', function (e) { place(e.target.closest && e.target.closest(SEL)); });
  document.addEventListener('mouseleave', function () { dot.classList.remove('is-on'); });
  window.addEventListener('scroll', function () { dot.classList.remove('is-on'); }, true);
})();
`;

// Класс активного состояния, которого нет в разметке лабы (только токены ДС).
export const ACTIVE_CSS = {
  'ds-sidenav-item': `
  .pat__panel .ds-sidenav-item.is-active { background: var(--ds-color-accent-500, #448aff); color: var(--ds-color-text-inversive, #fff); }
  .pat__panel .ds-sidenav-item.is-active .ds-sidenav-item__label { color: var(--ds-color-text-inversive, #fff); }`,
  'ds-list-item': `
  .pat__panel .ds-list-item.is-active { background: var(--ds-color-brand-neutral-100, #f0f0f0); }`,
  'ds-menu-item': `
  .pat__panel .ds-menu-item.is-active { background: var(--ds-color-palette-neutral-100, #ebebeb); }`,
  'ds-chip': `
  .pat__panel .ds-chips__chip.is-active { background: var(--ds-color-accent-50, #e8f0ff); border-color: var(--ds-color-accent-500, #448aff); }`
};

// Превью карточки каталога: берём ровно то, что уже нарисовано у компонента в каталоге
// (стили .idx-pv-* живут в components-mobile/components/index.html).
import fs from 'node:fs';
import path from 'node:path';
import { MOB } from '../queue.mjs';

export function thumbOf(folder) {
  try {
    const html = fs.readFileSync(path.join(MOB, 'index.html'), 'utf8');
    const at = html.indexOf(`${folder}/demo.html`);
    if (at < 0) return '';
    const liStart = html.lastIndexOf('<li class="idx-card">', at);
    const liEnd = html.indexOf('</li>', at);
    const card = html.slice(liStart < 0 ? 0 : liStart, liEnd < 0 ? at + 2000 : liEnd);
    const m = card.match(/<span class="idx-pv">([\s\S]*?)<\/span>\s*<h3/);
    if (m) return m[1].trim();
    const m2 = card.match(/<span class="idx-pv">([\s\S]*?)<\/span>/);
    return m2 ? m2[1].trim() : '';
  } catch (e) { return ''; }
}
