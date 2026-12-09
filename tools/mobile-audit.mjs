// Аудит мобильных компонентов по консенсусу анкеты «Мобильная версия ДС» (04.12.2026).
// Запуск из Design-System: node tools/mobile-audit.mjs [out.json]
import fs from 'node:fs';
import { startServer, openBrowser, sleep } from './lib/page-runner.mjs';

const PAGES = [
  { name: 'Form-Field-Input', file: 'components-mobile/components/Form-Field-Input_DS/demo.html',
    sels: ['.ds-input--m .ds-input__frame', '.ds-input--s .ds-input__frame', '.ds-input--xs .ds-input__frame', '.ds-input__support', '.ds-input--m'] },
  { name: 'Autocomplete', file: 'components-mobile/components/Autocomplete_DS/demo.html',
    sels: ['.ds-input--m .ds-input__frame', '.ds-autocomplete-form', '.ds-select-container', '.ds-select-item'] },
  { name: 'Select', file: 'components-mobile/components/Select_DS/demo.html',
    sels: ['.ds-select-form', '.ds-input--m .ds-input__frame', '.ds-select-item', '.ds-select-container', '.ds-select-container__button'] },
  { name: 'Input-Number', file: 'components-mobile/components/Input-Number_DS/demo.html',
    sels: ['.ds-input--m .ds-input__frame', '.ds-input-number-but-icon:has(.ds-input--m)', '.ds-input-number-but-icon__button', '.ds-input-number-but-icon'] },
  { name: 'Textarea', file: 'components-mobile/components/Textarea_DS/demo.html',
    sels: ['.ds-textarea__input-frame', '.ds-textarea__field', '.ds-textarea'] },
  { name: 'Timepicker', file: 'components-mobile/components/Timepicker_DS/demo.html',
    sels: ['.ds-input-timepicker__frame', '.ds-elements-2', '.ds-select-item', '.ds-timepicker', '.ds-input-timepicker__icon'] },
  { name: 'Datepicker', file: 'components-mobile/components/Datepicker_DS/demo.html',
    sels: ['.ds-input-datepicker__frame', '.ds-datepicker', '.ds-elements', '.ds-input-datepicker__icon', '.ds-control-panel__icon'] },
  { name: 'Chips-Input', file: 'components-mobile/components/Chips-Input_DS/demo.html',
    sels: ['.ds-chips-input__frame', '.ds-chips-input', '.ds-chips'] },
  { name: 'Search', file: 'components-mobile/components/Search_DS/demo.html',
    sels: ['.ds-search', '.ds-search--xs', '.ds-search__icon', '.ds-search__icon-size', '.ds-list-item'] },
  { name: 'Checkbox', file: 'components-mobile/components/Checkbox_DS/demo.html',
    sels: ['.ds-checkbox', '.ds-checkbox-label__form', '.ds-checkbox__box'] },
  { name: 'Radio', file: 'components-mobile/components/Radio-Button_DS/demo.html',
    sels: ['.ds-radio', '.ds-radio-button-label__form', '.ds-radio__box'] },
  { name: 'Slide-Toggle', file: 'components-mobile/components/Slide-Toggle_DS/demo.html',
    sels: ['.ds-slide-toggle', '.ds-slide-toggle__row', '.ds-slide-toggle__track'] },
  { name: 'Dialog', file: 'components-mobile/components/Dialog_DS/demo.html',
    sels: ['.ds-dialog-view', '.ds-dialog-header', '.ds-dialog-content', '.ds-dialog-footer', '.ds-dialog-view__action', '.ds-dialog-footer__button'] },
  { name: 'Status', file: 'components-mobile/components/Status_DS/demo.html',
    sels: ['.ds-status', '.ds-status__label', '.ds-status__icon'] },
  { name: 'Stepper', file: 'components-mobile/components/Stepper_DS/demo.html',
    sels: ['.ds-step', '.ds-stepper--vertical .ds-step', '.ds-stepper'] },
  { name: 'Button', file: 'components-mobile/components/Button_DS/demo.html',
    sels: ['.ds-btn', '.ds-btn--m', '.ds-btn--s', '.ds-btn--xs', '.ds-btn-icon', '.ds-btn-icon--m', '.ds-btn-icon__icon'] },
  { name: 'Card', file: 'components-mobile/components/Card_DS/demo.html',
    sels: ['.ds-card', '.ds-card-view'] },
  { name: 'Snackbar', file: 'components-mobile/components/Snackbar_DS/demo.html',
    sels: ['.ds-snackbar'] },
  { name: 'Chips', file: 'components-mobile/components/Chips_DS/demo.html',
    sels: ['.ds-chips', '.ds-chips-group'] },
  { name: 'Tabs', file: 'components-mobile/components/Tabs_DS/demo.html',
    sels: ['.ds-tab', '.ds-tabs'] },
  { name: 'Sidenav', file: 'components-mobile/components/Sidenav_DS/demo.html',
    sels: ['.ds-sidenav-item', '.ds-sidenav-item--l1', '.ds-sidenav-view', '.ds-element-sidenav', '.ds-element-sidenav__icon'] },
  { name: 'List', file: 'components-mobile/components/List_DS/demo.html',
    sels: ['.ds-list-container__item', '.ds-list-item'] },
  { name: 'Menu', file: 'components-mobile/components/Menu_DS/demo.html',
    sels: ['.ds-menu-item', '.ds-menu-container'] },
  { name: 'Tree', file: 'components-mobile/components/Tree_DS/demo.html',
    sels: ['.ds-tree-item'] },
  { name: 'Expansion-Panel', file: 'components-mobile/components/Expansion-Panel_DS/demo.html',
    sels: ['.ds-expansion__header'] },
  { name: 'Banners', file: 'components-mobile/components/Banners_DS/demo.html',
    sels: ['.ds-banner'] },
];

const WIDTH = Number(process.env.W || 375);
const HEIGHT = Number(process.env.H || 812);
const outFile = process.argv[2] || ('.ai/mobile-pages/runs/audit-' + new Date().toISOString().slice(0, 10) + '.json');

const MEASURE = (sels) => `(() => {
  const sels = ${JSON.stringify(sels)};
  const chrome = '.demo-nav, .demo-bar, .g-topbar, .pane-nav, .g-nav, .guide-nav';
  const inMobile = (el) => !el.closest('[data-mode="desktop"]') && !el.closest(chrome);
  const info = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const p = el.parentElement;
    const pr = p ? p.getBoundingClientRect() : null;
    return {
      w: +r.width.toFixed(1), h: +r.height.toFixed(1),
      pw: pr ? +pr.width.toFixed(1) : null,
      pt: cs.paddingTop, prp: cs.paddingRight, pb: cs.paddingBottom, pl: cs.paddingLeft,
      fs: cs.fontSize, lh: cs.lineHeight, minH: cs.minHeight, maxH: cs.maxHeight,
      br: cs.borderTopLeftRadius, ovx: cs.overflowX, pos: cs.position,
      cls: el.className && String(el.className).slice(0, 80)
    };
  };
  const out = { viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio }, sels: {} };
  for (const sel of sels) {
    let els = [];
    try { els = Array.from(document.querySelectorAll(sel)).filter(inMobile); } catch (e) { }
    const items = els.map(info);
    const hs = items.filter((i) => i.h > 0).map((i) => i.h);
    const visItems = items.filter((i) => i.w > 0 && i.h > 0);
    const ws = visItems.map((i) => i.w);
    out.sels[sel] = {
      count: els.length,
      visible: hs.length,
      minH: hs.length ? Math.min.apply(null, hs) : null,
      maxH: hs.length ? Math.max.apply(null, hs) : null,
      minW: ws.length ? Math.min.apply(null, ws) : null,
      maxW: ws.length ? Math.max.apply(null, ws) : null,
      vis: visItems.slice(0, 4),
      items: items.slice(0, 4)
    };
  }
  const bar = (el) => { if (!el) return null; const cs = getComputedStyle(el); return { ow: el.offsetHeight, ch: el.clientHeight, sw: cs.scrollbarWidth }; };
  out.scrollbars = {
    tabs: bar(Array.from(document.querySelectorAll('.ds-tabs')).find(inMobile)),
    chips: bar(Array.from(document.querySelectorAll('.ds-chips-group')).find(inMobile))
  };
  return out;
})()`;

const { server, port } = await startServer('C:/Users/asukharev/GitHub/iiko-DS/Design-System');
const browser = await openBrowser(undefined, { width: WIDTH, height: HEIGHT });
const result = { date: new Date().toISOString(), width: WIDTH, pages: {} };
try {
  await browser.cdp.send('Emulation.setDeviceMetricsOverride', {
    width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: true,
  });
  for (const p of PAGES) {
    const url = `http://127.0.0.1:${port}/${p.file}`;
    try {
      await browser.goto(url, 500);
      const clicked = await browser.eval(`(() => { const b = document.querySelector('[data-vtab="platform"]'); if (!b) return false; b.click(); return true; })()`);
      await sleep(350);
      const data = await browser.eval(MEASURE(p.sels));
      data.tabPlatform = clicked;
      result.pages[p.name] = data;
      console.log('OK', p.name, 'vw=' + data.viewport.w);
    } catch (e) {
      result.pages[p.name] = { error: String(e && e.message || e).slice(0, 300) };
      console.log('ERR', p.name, e && e.message);
    }
  }
} finally {
  fs.writeFileSync(outFile, JSON.stringify(result, null, 1));
  browser.close();
  server.close();
  console.log('saved', outFile);
}