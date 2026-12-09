// Проверка всех 8 мобильных гайдов: 375/390/320/430 — переполнение, консоль, якоря, состав.
// Запуск: node tools/check-guides.mjs
import { startServer, openBrowser, sleep } from './lib/page-runner.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { COMPONENT_ORDER } from './components-order.mjs';

const ROOT = 'C:/Users/asukharev/GitHub/iiko-DS/Design-System';
const MOB = path.join(ROOT, 'components-mobile/components');
const COMPONENTS = COMPONENT_ORDER
  .filter(([dir]) => fs.existsSync(path.join(MOB, dir, 'preview.html')))
  .map(([dir, name]) => [name, dir]);
const SIZES = [[375, 812], [390, 844], [320, 640], [430, 932]];

const { server, port } = await startServer('C:/Users/asukharev/GitHub/iiko-DS/Design-System');
const browser = await openBrowser();
const cdp = browser.cdp;

await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
  source: `window.__errs=[];addEventListener('error',e=>window.__errs.push('error: '+e.message));addEventListener('unhandledrejection',e=>window.__errs.push('rejection: '+e.reason));var _ce=console.error;console.error=function(){window.__errs.push('console: '+Array.prototype.join.call(arguments,' '));_ce.apply(console,arguments);};`,
});

const REPORT = [];
for (const [name, folder] of COMPONENTS) {
  const rel = `components-mobile/components/${folder}/preview.html`;
  const row = { name, file: rel, ok: true, sizes: [], patterns: 0, parts: 0, examples: 0, anchors: 0, forbidden: [], hidden: true, specHidden: true, errors: [] };
  try {
    await browser.goto(`http://127.0.0.1:${port}/${rel}`, 700);
    for (const [w, h] of SIZES) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
      await sleep(250);
      const m = await browser.eval(`({ vw: innerWidth, doc: document.documentElement.scrollWidth })`);
      row.sizes.push({ w, vw: m.vw, doc: m.doc, overflow: m.doc > m.vw });
      if (m.doc > m.vw) row.ok = false;
    }
    const info = await browser.eval(`(function(){
      /* паттерны — дословно из лаборатории (R70/R88): слова проверяем в наших текстах */
      var clone = document.body.cloneNode(true);
      [].forEach.call(clone.querySelectorAll('.pg-pat, .g-toc, .g-tocmob__panel'), function(x){ x.parentNode && x.parentNode.removeChild(x); });
      var text = clone.textContent;
      return {
        patterns: document.querySelectorAll('.pg-pat').length,
        parts: document.querySelectorAll('.pg-part').length,
        examples: document.querySelectorAll('.g-stage--phone').length,
        anchors: Array.prototype.filter.call(document.querySelectorAll('.g-nav a'), function(a){ return a.hash && !document.querySelector(a.hash); }).length,
        forbidden: ['зазор','не подтверждено','в макете нет','отличия от десктопа','набора _mob'].filter(function(w){ return text.toLowerCase().indexOf(w.toLowerCase()) >= 0; }),
        hidden: !!document.querySelector('section[hidden] #when'),
        fullSections: !!document.querySelector('#anatomy, #sizes'),
        specHidden: !!document.querySelector('table.g-spec[hidden]'),
        errors: (window.__errs||[]).slice(0,5)
      };
    })()`);
    Object.assign(row, info);
    if (info.anchors || info.forbidden.length || info.errors.length || (info.fullSections && !info.hidden)) row.ok = false;
  } catch (e) {
    row.ok = false;
    row.errors.push('fail: ' + e.message.slice(0, 200));
  }
  REPORT.push(row);
  await cdp.send('Emulation.clearDeviceMetricsOverride');
  console.log((row.ok ? 'OK  ' : 'FAIL') + ' ' + name.padEnd(14) + ' паттернов ' + String(row.patterns).padStart(2) + ' · образцов ' + String(row.parts).padStart(2) + ' · примеров ' + row.examples + ' · переполнение ' + row.sizes.filter(s => s.overflow).length + '/4' + (row.forbidden.length ? ' · слова: ' + row.forbidden.join(',') : '') + (row.errors.length ? ' · ошибки: ' + row.errors.join(' | ') : ''));
}

fs.writeFileSync('C:/Users/asukharev/GitHub/iiko-DS/Design-System/.ai/mobile-pages/check-guides.json', JSON.stringify(REPORT, null, 2), 'utf8');
browser.close();
server.close();
console.log('\nвсего OK: ' + REPORT.filter(r => r.ok).length + ' / ' + REPORT.length);
