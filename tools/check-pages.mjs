// Единый чекер мобильных страниц ДС: гайды и стенды.
// Запуск из Design-System: node tools/check-pages.mjs [guide|stand|all]
import { startServer, openBrowser, sleep } from './lib/page-runner.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { COMPONENT_ORDER } from './components-order.mjs';

const ROOT = 'C:/Users/asukharev/GitHub/iiko-DS/Design-System';
const OUT = path.join(ROOT, '.ai/mobile-pages/check-report.json');

// Все компоненты мобильного слоя по единому списку; гайд проверяем, если он есть на диске.
const COMPONENTS = COMPONENT_ORDER
  .filter(([dir]) => fs.existsSync(path.join(ROOT, 'components-mobile/components', dir, 'demo.html')))
  .map(([dir, label]) => [label, dir]);
const SIZES = [[375, 812], [390, 844], [320, 640], [430, 932]];
const mode = process.argv[2] || 'all';

const report = [];
const save = () => fs.writeFileSync(OUT, JSON.stringify(report, null, 2), 'utf8');

const { server, port } = await startServer(ROOT);
const browser = await openBrowser();
const cdp = browser.cdp;
await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
  source: `window.__errs=[];addEventListener('error',e=>window.__errs.push('error: '+e.message));addEventListener('unhandledrejection',e=>window.__errs.push('rejection: '+e.reason));var _ce=console.error;console.error=function(){window.__errs.push('console: '+Array.prototype.join.call(arguments,' '));_ce.apply(console,arguments);};`,
});

async function checkPage(kind, name, folder) {
  const rel = `components-mobile/components/${folder}/${kind === 'guide' ? 'preview' : 'demo'}.html`;
  const row = { kind, name, file: rel, ok: true, sizes: [], errors: [], notes: [] };
  await browser.goto(`http://127.0.0.1:${port}/${rel}`, 700);
  for (const [w, h] of SIZES) {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
    await sleep(220);
    const m = await browser.eval(`({ vw: innerWidth, doc: document.documentElement.scrollWidth })`);
    row.sizes.push({ w, doc: m.doc, overflow: m.doc > m.vw });
    if (m.doc > m.vw) row.ok = false;
  }
  await cdp.send('Emulation.clearDeviceMetricsOverride');

  if (kind === 'guide') {
    const info = await browser.eval(`(function(){
      /* тексты карточек-паттернов идут дословно из лаборатории (R70/R88) — слова проверяем
         только в наших текстах страницы, как это делает tools/guides/pipeline/verify.mjs */
      var clone = document.body.cloneNode(true);
      [].forEach.call(clone.querySelectorAll('.pg-pat, .g-toc, .g-tocmob__panel'), function(x){ x.parentNode && x.parentNode.removeChild(x); });
      var text = clone.textContent;
      return {
        patterns: document.querySelectorAll('.pg-pat').length,
        parts: document.querySelectorAll('.pg-part').length,
        examples: document.querySelectorAll('.g-stage--phone').length,
        anchors: Array.prototype.filter.call(document.querySelectorAll('.g-nav a'), function(a){
          var href = a.getAttribute('href') || '';
          if (href.charAt(0) !== '#' || href.length < 2) return false;   // ссылки на другие страницы с якорем — не проверяем
          return !document.querySelector(href);                         // битый якорь внутри страницы
        }).length,
        forbidden: ['зазор','не подтверждено','в макете нет','отличия от десктопа','набора _mob'].filter(function(w){ return text.toLowerCase().indexOf(w.toLowerCase())>=0; }),
        hidden: !!document.querySelector('section[hidden] #when'),
        fullSections: !!document.querySelector('#anatomy, #sizes'),
        specHidden: !!document.querySelector('table.g-spec[hidden]'),
        errors: (window.__errs||[]).slice(0,5)
      };
    })()`);
    Object.assign(row, info);
    // «Когда использовать» и таблица размеров скрыты только в полных гайдах (R8);
    // у гайдов «только паттерны» этих секций нет вовсе.
    if (info.anchors || info.forbidden.length || info.errors.length || (info.fullSections && !info.hidden)) row.ok = false;
  } else {
    const info = await browser.eval(`(function(){
      var tabs = Array.prototype.map.call(document.querySelectorAll('[role=tab], .ds-tab'), function(t){ return (t.textContent || '').trim(); });
      var platformTab = tabs.some(function(t){ return /Desktop\\s*\\/\\s*Mobile/i.test(t); });
      var tables = Array.prototype.map.call(document.querySelectorAll('table'), function(t){
        var head = t.querySelector('thead');
        var rows = head ? head.querySelectorAll('tr') : [];
        var first = rows[0] ? rows[0].children : [];
        return {
          id: t.id || '', headRows: rows.length,
          rowspan2: first.length ? Array.prototype.some.call(first, function(th){ return th.rowSpan === 2; }) : false,
          heads: Array.prototype.map.call(first, function(th){ return th.textContent.trim(); })
        };
      });
      var texts = document.body.innerText;
      return {
        h1: document.querySelectorAll('h1').length,
        tabs, platformTab: tabs.some(function(t){ return /Desktop\\s*\\/\\s*Mobile/i.test(t); }),
        hasModes: !!document.querySelector('[data-mode="desktop"], [data-mode="mobile"]'),
        footPath: /components-mobile\\/components\\/[^\\s]+-mobile\\.css|components-mobile\\/components\\/[^\\s]+\\.css/.test(texts),
        errors: (window.__errs||[]).slice(0,5)
      };
    })()`);
    Object.assign(row, info);
    // R49: вкладка «Desktop / Mobile» у мобильного стенда обязательна — это процесс, а не лишнее.
    if (!info.h1 || !info.platformTab || info.errors.length) row.ok = false;
  }
  return row;
}

for (const [name, folder] of COMPONENTS) {
  for (const kind of ['guide', 'stand']) {
    if (mode !== 'all' && mode !== kind) continue;
    if (kind === 'guide' && !fs.existsSync(path.join(ROOT, 'components-mobile/components', folder, 'preview.html'))) continue;
    let row;
    try {
      row = await checkPage(kind, name, folder);
    } catch (e) {
      row = { kind, name, file: folder, ok: false, error: String(e.message || e).slice(0, 200) };
    }
    report.push(row);
    save();
    const extra = row.kind === 'guide'
      ? `паттернов ${row.patterns ?? '—'} · образцов ${row.parts ?? '—'} · примеров ${row.examples ?? '—'}`
      : `h1 ${row.h1} · вкладка Desktop / Mobile: ${row.platformTab ? 'есть' : 'НЕТ'} · md-режимы: ${row.hasModes ? 'есть' : 'нет'}`;
    console.log((row.ok ? 'OK  ' : 'FAIL') + ` ${row.kind.padEnd(5)} ${name.padEnd(14)} ${extra}` +
      ` · переполнение ${row.sizes ? row.sizes.filter(s => s.overflow).length : '?'}/4` +
      (row.forbidden && row.forbidden.length ? ' · слова: ' + row.forbidden.join(',') : '') +
      (row.errors && row.errors.length ? ' · ' + row.errors.join(' | ') : '') +
      (row.error ? ' · ' + row.error : ''));
  }
}

browser.close();
server.close();
console.log('\nвсего OK: ' + report.filter(r => r.ok).length + ' / ' + report.length + ' → ' + OUT);
