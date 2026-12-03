// Проверки гайда: статика (тексты/состав) + живая (ширины, якоря, JS, интерактив) + скриншоты.
import fs from 'node:fs';
import path from 'node:path';
import { startServer, openBrowser, sleep } from '../../lib/page-runner.mjs';
import { normWs, stripTags } from './lib.mjs';

const FORBIDDEN = ['не подтверждено', 'в макете нет', 'отличия от десктопа', 'набора _mob'];

// Видимые тексты страницы без дословных текстов лаборатории (у них свои правила).
function ownTexts(html) {
  const cleaned = html
    .replace(/<article class="pg-pat"[\s\S]*?<\/article>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/g, ' ');
  return stripTags(cleaned).toLowerCase();
}

export function staticCheck({ patterns, html, name, required }) {
  const issues = [];
  const facts = {};

  // карточки
  const cards = [...html.matchAll(/<article class="pg-pat" id="([^"]+)">([\s\S]*?)<\/article>/g)]
    .map((m) => ({ id: m[1], body: m[2] }));
  facts.cards = cards.length;
  if (cards.length !== patterns.length) issues.push(`карточек ${cards.length}, в лаборатории ${patterns.length}`);

  // дословная сверка текстов
  const byId = Object.fromEntries(cards.map((c) => [c.id, c.body]));
  for (const p of patterns) {
    const body = byId[p.id];
    if (!body) { issues.push('нет карточки ' + p.id); continue; }
    const text = normWs(stripTags(body));
    for (const [k, v] of [['заголовок', p.title], ['Пример', p.ex], ['Что происходит', p.what], ['Что делать нам', p.todo], ['источник', p.src]]) {
      const needle = normWs(v).replace(/^источники:\s*/i, '');
      if (needle && !normWs(text).includes(needle) && !normWs(text).includes(needle.split('(')[0].trim())) {
        issues.push(`${p.id}: текст «${k}» не совпадает с лабораторией`);
      }
    }
    if (!/class="pg-pat__src"/.test(body)) issues.push(p.id + ': нет скрытого источника');
  }

  // источники скрыты
  if (!/\.pg-pat__src \{ display: none/.test(html)) issues.push('CSS: .pg-pat__src не скрыт');

  // запрещённые слова — только в наших текстах
  const own = ownTexts(html);
  const bad = FORBIDDEN.filter((w) => own.includes(w.toLowerCase()));
  facts.forbidden = bad;
  if (bad.length) issues.push('запрещённые слова: ' + bad.join(', '));

  // состав ДС: компоненты проверяет сам рецепт
  for (const needle of required || []) {
    if (!html.includes(needle)) issues.push('в демо нет обязательного элемента: ' + needle);
  }

  // шапка R74
  for (const cls of ['g-home', 'g-back', 'g-topbar__title', 'g-topbar__note', 'g-branch', 'g-platform-toggle']) {
    if (!html.includes(cls)) issues.push('шапка: нет ' + cls);
  }
  if (!html.includes(`${name} — мобильный гайд</span>`)) issues.push('шапка: заголовок не «Имя — мобильный гайд»');
  if (!/search-index\.js/.test(html) || !/guide\.js\?v=13/.test(html)) issues.push('нет скриптов поиска шапки');

  // меню/содержание
  const tocLinks = [...html.matchAll(/<a class="g-nav__sub" href="#([^"]+)"/g)].map((m) => m[1]);
  facts.toc = tocLinks.length;
  for (const p of patterns) if (!tocLinks.includes(p.id)) issues.push('содержание: нет пункта ' + p.id);

  // компоненты (факты для отчёта)
  facts.forms = (html.match(/class="ds-select-form ds-select-form--/g) || []).length;
  facts.items = (html.match(/class="ds-select-item ds-select-item--/g) || []).length;
  facts.sheets = (html.match(/class="ds-select-container pg-sel-sheet/g) || []).length;
  facts.radios = (html.match(/class="ds-radio"/g) || []).length;
  facts.chips = (html.match(/class="ds-chips /g) || []).length;
  facts.search = (html.match(/class="ds-search ds-search--/g) || []).length;

  return { issues, facts };
}

export async function liveCheck({ rel, checks }) {
  const ROOT = 'C:/Users/asukharev/GitHub/iiko-DS/Design-System';
  const { server, port } = await startServer(ROOT);
  const browser = await openBrowser();
  const cdp = browser.cdp;
  const live = { sizes: [], anchors: [], errors: [], icons: null, results: [] };
  try {
    await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true });
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `window.__errs=[];addEventListener('error',e=>window.__errs.push('error: '+e.message));addEventListener('unhandledrejection',e=>window.__errs.push('rejection: '+e.reason));var _ce=console.error;console.error=function(){window.__errs.push('console: '+Array.prototype.join.call(arguments,' '));_ce.apply(console,arguments);};`
    });
    const url = `http://127.0.0.1:${port}/${rel}`;
    await browser.goto(url, 1000);

    for (const [w, h] of [[320, 640], [375, 812], [390, 844], [430, 932], [768, 1024], [1024, 1366], [1440, 900]]) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
      await sleep(200);
      const m = await browser.eval(`({ vw: innerWidth, doc: document.documentElement.scrollWidth })`);
      live.sizes.push({ w, over: m.doc > m.vw + 1, doc: m.doc });
    }
    await cdp.send('Emulation.clearDeviceMetricsOverride');
    await sleep(150);

    const base = await browser.eval(`(function(){
      var anchors = Array.prototype.filter.call(document.querySelectorAll('.g-nav a, .g-toc a'), function(a){
        var href = a.getAttribute('href') || '';
        if (href.charAt(0) !== '#') return false;
        return !document.querySelector(href);
      }).map(function(a){ return a.getAttribute('href'); });
      var icons = [].slice.call(document.querySelectorAll('.material-icons'));
      var miss = icons.filter(function(el){ return !Array.prototype.some.call(el.classList, function(c){ return /^i-/.test(c); }); }).length;
      return { anchors: anchors, icons: { total: icons.length, miss: miss }, errors: (window.__errs || []).slice(0, 10),
        cards: document.querySelectorAll('article.pg-pat').length };
    })()`);
    live.anchors = base.anchors;
    live.icons = base.icons;
    live.errors = base.errors;
    live.cards = base.cards;

    for (const c of checks || []) {
      let val = null;
      try { val = await browser.eval(c.js); } catch (e) { val = 'ERR: ' + e.message; }
      live.results.push({ name: c.name, ok: val === true, val });
    }

    // ── общие проверки стандарта (R83, блок 2) — для любой страницы
    const generic = [
      { id: 'G1', name: 'G1: иконки в полях — у правого края, без видимой серой подложки, 20 px', js: `(function(){function solid(el){if(!el)return false;var s=getComputedStyle(el);var c=s.backgroundColor;var b=getComputedStyle(el,'::before');var c2=b.content!=='none'?b.backgroundColor:'rgba(0, 0, 0, 0)';return (c&&c!=='rgba(0, 0, 0, 0)'&&c!=='transparent')||(c2&&c2!=='rgba(0, 0, 0, 0)'&&c2!=='transparent');}var bad=[];[].forEach.call(document.querySelectorAll('.ds-input__frame, .ds-input-timepicker__frame, .ds-input-datepicker__frame, .ds-input-number-but-icon__text'),function(fr){var ic=fr.querySelector('.ds-input__icon, .ds-input-timepicker__icon, .ds-input-datepicker__icon');if(!ic||ic.hidden)return;var ib=ic.getBoundingClientRect(),fb=fr.getBoundingClientRect();var gap=Math.round(fb.right-ib.right);var state=ic.querySelector('.ds-icon-size--state');var painted=solid(ic)||solid(state);if(!(gap>=4&&gap<=28)||painted)bad.push(gap);});return bad.length===0;})()` },
      { id: 'G2', name: 'G2: выбранные/активные состояния видны (контраст ≥2)', js: `(function(){function bgOf(el){var e=el;while(e){var c=getComputedStyle(e).backgroundColor;if(c&&c!=='rgba(0, 0, 0, 0)'&&c!=='transparent')return c;e=e.parentElement;}return 'rgb(255, 255, 255)';}function lum(c){var m=c.match(/[0-9.]+/g).map(Number);var a=[m[0],m[1],m[2]].map(function(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);});return 0.2126*a[0]+0.7152*a[1]+0.0722*a[2];}var sel=[].slice.call(document.querySelectorAll('.ds-elements--selected, .ds-elements-2--selected, .ds-tab--active, .ds-select-item[aria-selected="true"]'));var bad=0;sel.forEach(function(s){var t=s.querySelector('.ds-elements__label, .ds-elements-2__label, .ds-select-item__label')||s;var c1=lum(getComputedStyle(t).color), c2=lum(bgOf(s));var r1=Math.max(c1,c2),r2=Math.min(c1,c2);var cr=(r1+0.05)/(r2+0.05);if(cr<2)bad++;});return bad===0;})()` },
      { id: 'G3', name: 'G3: тач-цели в примерах (кнопки/табы/пункты/слоты) ≥44', js: `(function(){var bad=0;[].forEach.call(document.querySelectorAll('article.pg-pat .ds-btn, article.pg-pat .ds-tab, article.pg-pat .ds-menu-item, .pg-tp-slot'),function(el){var r=el.getBoundingClientRect();if(r.width<1||r.height<1)return;if(Math.min(r.width,r.height)>=44)return;var a=getComputedStyle(el,'::after');var aw=parseFloat(a.width)||0, ah=parseFloat(a.height)||0;if(Math.max(aw,ah)>=44)return;bad++;});return bad===0;})()` },
      { id: 'G4', name: 'G4: ни одна карточка не переполняется по ширине', js: `(function(){var bad=0;[].forEach.call(document.querySelectorAll('article.pg-pat .pg-pat__stage'),function(s){if(s.scrollWidth>s.clientWidth+1)bad++;});return bad===0;})()` },
      { id: 'G5', name: 'G5: все иконки получили спрайт (i-*)', js: `(function(){var miss=0;[].forEach.call(document.querySelectorAll('.material-icons'),function(el){if(!Array.prototype.some.call(el.classList,function(c){return /^i-/.test(c);}))miss++;});return miss===0;})()` }
    ];
    for (const g of generic) {
      let val = null;
      try { val = await browser.eval(g.js); } catch (e) { val = 'ERR: ' + e.message; }
      live.results.push({ name: g.name, ok: val === true, val, generic: true });
    }

    // визуальная проверка: скриншоты шапки и первых трёх карточек
    const shotDir = 'C:/Users/asukharev/GitHub/iiko-DS/_verify-tmp/shots/' + (rel.split('/')[2] || 'page');
    fs.mkdirSync(shotDir, { recursive: true });
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 1000, deviceScaleFactor: 1, mobile: false });
    await sleep(150);
    const ids = await browser.eval(`[].slice.call(document.querySelectorAll('article.pg-pat')).slice(0, 3).map(function(a){ return a.id; })`);
    const shots = [];
    async function shot(sel, file) {
      const r = await browser.eval(`(function(){var el=document.querySelector(${JSON.stringify(sel)}); if(!el) return null; var x=el.getBoundingClientRect(); return {x:x.x+scrollX,y:x.y+scrollY,w:x.width,h:x.height};})()`);
      if (!r) return null;
      const png = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: r.x, y: r.y, width: r.w, height: Math.min(560, r.h), scale: 1 } });
      const f = path.join(shotDir, file);
      fs.writeFileSync(f, Buffer.from(png.data, 'base64'));
      return f;
    }
    const bar = await shot('.g-topbar', 'topbar.png');
    if (bar) shots.push(bar);
    let k = 0;
    for (const id of ids) {
      const f = await shot('#' + id + ' .pg-pat__stage', 'card-' + (++k) + '-' + id + '.png');
      if (f) shots.push(f);
    }
    live.shots = shots;
    await cdp.send('Emulation.clearDeviceMetricsOverride');

    // эталон: скриншот «Примера» самого стенда — с ним сверяемся глазами (R82)
    try {
      const folder = rel.split('/')[2];
      await browser.goto(`http://127.0.0.1:${port}/components-mobile/components/${folder}/demo.html`, 900);
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 1000, deviceScaleFactor: 1, mobile: false });
      await sleep(350);
      const ref = await browser.eval(`(function(){var p=document.querySelector('[data-vpanel="basic"] .snap-live') || document.querySelector('[data-vpanel="basic"]') || document.querySelector('.snap-sect'); if(!p) return null; var r=p.getBoundingClientRect(); return {x:r.x+scrollX,y:r.y+scrollY,w:r.width,h:r.height};})()`);
      if (ref) {
        const png = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: ref.x, y: ref.y, width: Math.max(120, ref.w), height: Math.min(520, Math.max(120, ref.h)), scale: 1 } });
        const f = path.join(shotDir, 'stand-basic.png');
        fs.writeFileSync(f, Buffer.from(png.data, 'base64'));
        live.shots.push(f);
      }
      await cdp.send('Emulation.clearDeviceMetricsOverride');
    } catch (e) { /* стенд может не иметь basic — не блокер */ }
  } finally {
    try { await cdp.send('Emulation.clearDeviceMetricsOverride'); } catch (e) {}
    browser.close();
    server.close();
  }
  return live;
}
