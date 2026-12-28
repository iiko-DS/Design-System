#!/usr/bin/env node
// Быстрая проверка прототипа за один проход: один сервер, один Chrome, состояния × ширины.
// Запуск из Design-System:
//   node tools/proto-verify.mjs --file ProtoApp-Draft/<...>/page.html \
//     --states default,check,panel --widths 320,375,390,430,768,1024,1440 \
//     --recipe <рецепт проверок .mjs> --shots _verify-tmp/shots/<имя> --json .dsh/audit/proto-verify.json
//
// Рецепт (необязательно) — ESM с default export:
//   { states, widths, settle, stateParam, skipGeneric,
//     checks: [{ id, title, severity, expr, onlyWidths, skipWidths, onlyStates, skipStates }],
//     screens: [{ name, state, width, height, selector, fullPage }] }
// expr — JS-выражение, выполняемое в странице; возвращает массив строк-нарушений.
// Generic-проверки (L1): js-errors, horizontal-overflow, broken-anchors, empty-icons, broken-images, network-failed,
// a11y-axe (axe-core v4.14.1: только структурные правила — ARIA, доступные имена, label; color-contrast не берётся
// (цвет — решение токенов ДС), оболочка ревью (.dsr-*) исключена; запускается один раз на состояние — на максимальной
// ширине; по умолчанию severity warn, --a11y-severity error; отключается --skip-generic a11y-axe).
// Отладка MCP-харнесса: npx @modelcontextprotocol/inspector node tools/ds-mcp.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startServer, openBrowser, sleep } from './lib/page-runner.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DS = path.resolve(HERE, '..');
const WORKSPACE = path.resolve(DS, '..');

const arg = (name, def) => {
  const i = process.argv.indexOf('--' + name);
  return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : def;
};
const flag = (name) => process.argv.includes('--' + name);

const fileArg = arg('file', null);
if (!fileArg) {
  console.error('нужен --file <путь к html относительно корня iiko-DS>');
  process.exit(2);
}
const fileAbs = path.isAbsolute(fileArg) ? fileArg : path.resolve(WORKSPACE, fileArg);
if (!fs.existsSync(fileAbs)) { console.error('нет файла: ' + fileAbs); process.exit(2); }
const fileRelPosix = path.relative(WORKSPACE, fileAbs).split(path.sep).join('/');
if (fileRelPosix.startsWith('..')) { console.error('файл вне воркспейса: ' + fileAbs); process.exit(2); }

let recipe = {};
const recipeArg = arg('recipe', null);
if (recipeArg) {
  const rp = path.isAbsolute(recipeArg) ? recipeArg : path.resolve(WORKSPACE, recipeArg);
  if (!fs.existsSync(rp)) { console.error('нет рецепта: ' + rp); process.exit(2); }
  const mod = await import(pathToFileURL(rp).href + '?t=' + Date.now());
  recipe = mod.default || mod;
}

const DEFAULT_WIDTHS = [320, 375, 390, 430, 768, 1024, 1440];
const parseList = (v) => String(v).split(',').map((s) => s.trim()).filter(Boolean);
const states = parseList(arg('states', arg('state', recipe.states ? recipe.states.join(',') : 'default')));
const widths = parseList(arg('widths', (recipe.widths || DEFAULT_WIDTHS).join(','))).map(Number).filter((n) => n > 0);
const settle = Number(arg('settle', recipe.settle ?? 500));
const reloadPerWidth = flag('reload-per-width') || !!recipe.reloadPerWidth;
const stateParam = recipe.stateParam === undefined ? 'state' : recipe.stateParam;
const skipGeneric = new Set([...(recipe.skipGeneric || []), ...parseList(arg('skip-generic', ''))]);
const AXE_PATH = path.join(HERE, 'vendor', 'axe.min.js');
const axeSeverity = arg('a11y-severity', 'warn') === 'error' ? 'error' : 'warn';
const useAxe = !skipGeneric.has('a11y-axe') && fs.existsSync(AXE_PATH);
if (!skipGeneric.has('a11y-axe') && !useAxe) console.error('a11y-axe: нет tools/vendor/axe.min.js — проверка доступности пропущена');
// Только структурные правила: ошибки ARIA, доступных имён, label — их чинят в разметке прототипа.
// color-contrast намеренно не берётся: цвета задают токены ДС, в прототипе это не чинится (шум).
const AXE_RULES = [
  'aria-allowed-attr', 'aria-required-attr', 'aria-required-children', 'aria-required-parent',
  'aria-valid-attr', 'aria-valid-attr-value', 'aria-roles', 'aria-hidden-focus',
  'aria-dialog-name', 'aria-command-name', 'aria-input-field-name', 'aria-toggle-field-name',
  'button-name', 'link-name', 'label', 'select-name', 'input-button-name', 'label-content-name-mismatch',
  'nested-interactive', 'scrollable-region-focusable', 'duplicate-id-aria',
  'image-alt', 'svg-img-alt', 'role-img-alt',
];
const AXE_EXCLUDE = [['[class*="dsr-"]:not(body):not(html)']];
const AXE_WIDTH = Math.max(...widths);
const jsonArg = arg('json', null);
const shotsArg = arg('shots', null);

let checks = [];
if (typeof recipe.checks === 'function') checks = await recipe.checks({ file: fileAbs, states, widths });
else if (Array.isArray(recipe.checks)) checks = recipe.checks;
checks = (checks || []).filter(Boolean).map((c, i) => ({
  id: c.id || ('check-' + (i + 1)),
  title: c.title || c.id || 'Проверка',
  severity: c.severity === 'warn' ? 'warn' : 'error',
  expr: String(c.expr || ''),
  onlyWidths: c.onlyWidths ? c.onlyWidths.map(Number) : null,
  skipWidths: c.skipWidths ? c.skipWidths.map(Number) : null,
  onlyStates: c.onlyStates || null,
  skipStates: c.skipStates || null,
}));

const GENERIC = [
  { id: 'js-errors', title: 'JS-ошибки (error / console.error / rejection)', severity: 'error' },
  { id: 'horizontal-overflow', title: 'Горизонтальное переполнение', severity: 'error' },
  { id: 'broken-anchors', title: 'Битые якоря', severity: 'error' },
  { id: 'empty-icons', title: 'Пустые иконки', severity: 'error' },
  { id: 'broken-images', title: 'Битые картинки', severity: 'error' },
];
if (useAxe) GENERIC.push({ id: 'a11y-axe', title: 'Доступность (axe-core, WCAG 2.2 A/AA)', severity: axeSeverity });

const { server, port } = await startServer(WORKSPACE);
const baseUrl = `http://127.0.0.1:${port}`;
const browser = await openBrowser(arg('chrome', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'));
const cdp = browser.cdp;
await cdp.send('Network.enable');
await cdp.send('Log.enable');
await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
  source: `window.__dsErrors=[];addEventListener('error',e=>window.__dsErrors.push('error: '+e.message));addEventListener('unhandledrejection',e=>window.__dsErrors.push('rejection: '+e.reason));var __ce=console.error;console.error=function(){window.__dsErrors.push('console: '+Array.prototype.join.call(arguments,' '));__ce.apply(console,arguments);};`,
});
if (useAxe) {
  await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: fs.readFileSync(AXE_PATH, 'utf8') });
}

const urlForState = (state, bust) => {
  const base = `${baseUrl}/${fileRelPosix.split('/').map(encodeURIComponent).join('/')}`;
  const q = [];
  if (stateParam && state && state !== '-') q.push(stateParam + '=' + encodeURIComponent(state));
  if (bust) q.push('_r=' + Date.now());
  return q.length ? base + '?' + q.join('&') : base;
};

const started = Date.now();
const results = [];
let evalErrors = 0;

const isLocal = (u) => {
  try { const x = new URL(u); return x.hostname === '127.0.0.1' || x.hostname === 'localhost'; } catch { return false; }
};
const netFailures = (events) => {
  const req = new Map();
  for (const e of events) if (e.method === 'Network.requestWillBeSent') req.set(e.params.requestId, e.params.request.url);
  const out = [];
  for (const e of events) {
    if (e.method === 'Network.responseReceived') {
      const r = e.params.response;
      if (r.status >= 400 && !/favicon\.ico/i.test(r.url) && isLocal(r.url)) out.push(r.status + ' ' + r.url);
    }
    if (e.method === 'Network.loadingFailed' && !/ERR_ABORTED/.test(e.params.errorText || '')) {
      const u = req.get(e.params.requestId) || '';
      if (!u || isLocal(u)) out.push('FAIL ' + (e.params.errorText || '') + ' ' + u);
    }
  }
  return [...new Set(out)].slice(0, 20);
};

const genericCode = `
const SKIP = ${JSON.stringify([...skipGeneric])};
if (AXE_ON && typeof axe !== 'undefined') {
  try {
    var ax = await axe.run({ exclude: ${JSON.stringify(AXE_EXCLUDE)} }, {
      runOnly: { type: 'rule', values: ${JSON.stringify(AXE_RULES)} },
      resultTypes: ['violations'],
    });
    if (ax.violations.length) {
      g.push({ id: 'a11y-axe', violations: ax.violations.slice(0, 30).map(function (v) {
        var t = v.nodes && v.nodes[0] && v.nodes[0].target ? String(v.nodes[0].target[0]) : '?';
        return '[' + (v.impact || '?') + '] ' + v.id + ' ×' + v.nodes.length + ' — ' + t;
      }) });
    }
  } catch (e) {
    g.push({ id: 'a11y-axe', violations: ['ошибка axe: ' + (e && e.message || e)] });
  }
}
if (!SKIP.includes('js-errors')) {
  const errs = (window.__dsErrors || []).slice(0, 20);
  if (errs.length) g.push({ id: 'js-errors', violations: errs });
}
if (!SKIP.includes('horizontal-overflow')) {
  const sw = document.documentElement.scrollWidth, vw = window.innerWidth;
  if (sw > vw + 1) g.push({ id: 'horizontal-overflow', violations: ['scrollWidth ' + sw + ' > viewport ' + vw] });
}
if (!SKIP.includes('broken-anchors')) {
  const bad = [];
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    const h = a.getAttribute('href');
    if (!h || h === '#') return;
    let id = h.slice(1);
    try { id = decodeURIComponent(id); } catch (e) { }
    if (!document.getElementById(id) && !document.getElementsByName(id).length) bad.push(h + ' → нет элемента');
  });
  if (bad.length) g.push({ id: 'broken-anchors', violations: bad.slice(0, 20) });
}
if (!SKIP.includes('empty-icons')) {
  const bad = [];
  document.querySelectorAll('.material-icons').forEach(function (el) {
    // по L1.5 иконка с классом i-* валидна (глиф задаётся классом), пустой текст у неё — норма
    const hasI = Array.prototype.some.call(el.classList, function (c) { return c.indexOf('i-') === 0; });
    if (hasI) return;
    if (el.getClientRects().length === 0) return;
    if (!(el.textContent || '').trim() && el.childElementCount === 0) bad.push('пустой material-icons: ' + el.outerHTML.slice(0, 120));
  });
  document.querySelectorAll('svg[data-ds-icon]').forEach(function (el) {
    if (el.getClientRects().length === 0) return;
    if (el.childElementCount === 0 && !(el.textContent || '').trim()) bad.push('пустой svg[data-ds-icon]: ' + el.outerHTML.slice(0, 120));
  });
  if (bad.length) g.push({ id: 'empty-icons', violations: bad.slice(0, 20) });
}
if (!SKIP.includes('broken-images')) {
  const bad = [];
  document.querySelectorAll('img[src]').forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) bad.push(img.getAttribute('src'));
  });
  if (bad.length) g.push({ id: 'broken-images', violations: bad.slice(0, 20) });
}
`;

const activeChecks = (state, width) => checks.filter((c) => {
  if (c.onlyStates && !c.onlyStates.includes(state)) return false;
  if (c.skipStates && c.skipStates.includes(state)) return false;
  if (c.onlyWidths && !c.onlyWidths.includes(width)) return false;
  if (c.skipWidths && c.skipWidths.includes(width)) return false;
  return true;
});

for (const state of states) {
  // Один переход на состояние; ширины меняются через Emulation (reload — по флагу).
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: widths[0], height: 900, deviceScaleFactor: 1, mobile: false });
  cdp.events.length = 0;
  await browser.goto(urlForState(state), settle);
  results.push({
    id: 'network-failed',
    title: 'Сетевые ошибки (локальные 4xx/5xx/failed)',
    severity: 'error',
    state,
    width: '*',
    violations: netFailures(cdp.events),
  });

  for (let wi = 0; wi < widths.length; wi++) {
    const width = widths[wi];
    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
    if (reloadPerWidth && wi > 0) {
      cdp.events.length = 0;
      await browser.goto(urlForState(state, true), settle);
    } else {
      await sleep(90);
    }
    const active = activeChecks(state, width);
    const recipeJson = JSON.stringify(active.map((c) => ({ id: c.id, title: c.title, severity: c.severity, expr: c.expr })));
    const axeOn = useAxe && width === AXE_WIDTH;
    const expr = `(async () => {
      const g = [];
      const AXE_ON = ${axeOn ? 'true' : 'false'};
      ${genericCode}
      const recipe = ${recipeJson};
      for (const c of recipe) {
        try {
          const out = await (0, eval)('(' + c.expr + ')');
          const arr = Array.isArray(out) ? out : (out ? [out] : []);
          if (arr.length) g.push({ id: c.id, title: c.title, severity: c.severity, violations: arr.slice(0, 30).map(String) });
        } catch (e) {
          g.push({ id: c.id, title: c.title, severity: c.severity, violations: ['ошибка проверки: ' + (e && e.message || e)] });
        }
      }
      return g;
    })()`;
    let out = [];
    try {
      out = await browser.eval(expr) || [];
    } catch (e) {
      evalErrors++;
      out = [{ id: 'eval', title: 'Выполнение проверок', severity: 'error', violations: [String(e && e.message || e).slice(0, 300)] }];
    }
    const byId = new Map(out.map((o) => [o.id, o]));
    for (const g of GENERIC) {
      if (skipGeneric.has(g.id)) continue;
      if (g.id === 'a11y-axe' && !axeOn) continue;
      const b = byId.get(g.id);
      results.push({ id: g.id, title: g.title, severity: g.severity, state, width, violations: b ? b.violations : [] });
    }
    for (const c of active) {
      const b = byId.get(c.id);
      results.push({ id: c.id, title: c.title, severity: c.severity, state, width, violations: b ? b.violations : [] });
    }
    if (out.some((o) => o.id === 'eval')) {
      results.push({ id: 'eval', title: 'Выполнение проверок', severity: 'error', state, width, violations: out.find((o) => o.id === 'eval').violations });
    }
  }
}

let savedShots = [];
let shotsMs = 0;
const shotsStartedAt = Date.now();
if (shotsArg) {
  const shotsDir = path.isAbsolute(shotsArg) ? shotsArg : path.resolve(WORKSPACE, shotsArg);
  fs.mkdirSync(shotsDir, { recursive: true });
  const screens = Array.isArray(recipe.screens) && recipe.screens.length
    ? recipe.screens
    : states.map((state) => ({ name: state, state, width: 1440 }));
  let shotState = null;
  for (const s of screens) {
    const state = s.state === undefined ? states[0] : s.state;
    const width = Number(s.width || 1440);
    const height = Number(s.height || 900);
    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    // Снимки одного состояния — без повторной загрузки страницы: меняются только ширина и скролл.
    if (shotState !== state) {
      cdp.events.length = 0;
      await browser.goto(urlForState(state), settle);
      shotState = state;
    } else {
      await browser.eval('(() => { window.scrollTo(0, 0); return true; })()');
      await sleep(120);
    }
    let clip = null;
    if (s.selector) {
      try {
        await browser.eval(`(() => { const el = document.querySelector(${JSON.stringify(s.selector)}); if (el) el.scrollIntoView({ block: 'start', inline: 'nearest' }); return !!el; })()`);
        await sleep(150);
        const rect = await browser.eval(`(() => { const el = document.querySelector(${JSON.stringify(s.selector)}); if (!el) return null; const r = el.getBoundingClientRect(); const x = Math.max(0, r.x), y = Math.max(0, r.y); return { x, y, w: Math.min(r.width, window.innerWidth - x), h: Math.min(r.height, window.innerHeight - y) }; })()`);
        if (rect && rect.w > 0 && rect.h > 0) clip = { x: rect.x, y: rect.y, width: rect.w, height: rect.h, scale: 1 };
        else console.error('скриншот ' + (s.name || state) + ': селектор не найден — ' + s.selector);
      } catch (e) { console.error('скриншот ' + (s.name || state) + ': ' + e.message); }
    }
    let params = { format: 'png', fromSurface: true };
    if (s.fullPage) {
      const lm = await cdp.send('Page.getLayoutMetrics');
      const size = lm.cssContentSize || lm.contentSize;
      params = { format: 'png', fromSurface: true, captureBeyondViewport: true, clip: { x: 0, y: 0, width: Math.round(size.width), height: Math.round(size.height), scale: 1 } };
    } else if (clip) {
      params.clip = clip;
    }
    const { data } = await cdp.send('Page.captureScreenshot', params);
    const name = String(s.name || (state + '-' + width)).replace(/[^\wа-яА-ЯёЁ.-]+/g, '_');
    const outPath = path.join(shotsDir, name + '.png');
    fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
    savedShots.push(path.relative(WORKSPACE, outPath).split(path.sep).join('/'));
  }
  shotsMs = Date.now() - shotsStartedAt;
}

const fails = results.filter((r) => r.severity !== 'warn' && r.violations.length);
const warns = results.filter((r) => r.severity === 'warn' && r.violations.length);
const checked = results.length;
const report = {
  at: new Date().toISOString(),
  file: fileRelPosix,
  states,
  widths,
  recipe: recipeArg || null,
  ms: Date.now() - started,
  timings: { checksMs: shotsStartedAt - started, shotsMs },
  counts: {
    total: checked,
    checked,
    failed: fails.length,
    warns: warns.length,
    violations: fails.reduce((a, r) => a + r.violations.length, 0) + warns.reduce((a, r) => a + r.violations.length, 0),
  },
  failed: fails.concat(warns).map((r) => ({ id: r.id, title: r.title, severity: r.severity, state: r.state, width: r.width, violations: r.violations.slice(0, 10) })),
  shots: savedShots,
  evalErrors,
};

for (const r of fails.concat(warns)) {
  console.log(`${r.severity === 'warn' ? 'WARN' : 'FAIL'} ${r.state}@${r.width} — ${r.id} — ${r.title}: ${r.violations.slice(0, 4).join('; ')}`);
}
console.log(`\nвсего: ${checked} · проверено: ${checked} · FAIL: ${fails.length}` + (warns.length ? ` · warn: ${warns.length}` : '') + ` · ${(Date.now() - started) / 1000 > 0.1 ? ((Date.now() - started) / 1000).toFixed(1) : '0.1'} с`);
if (savedShots.length) console.log('скриншоты: ' + savedShots.length + ' → ' + savedShots[0].replace(/\/[^/]+$/, ''));

if (jsonArg) {
  const out = path.isAbsolute(jsonArg) ? jsonArg : path.resolve(DS, jsonArg);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(report, null, 2), 'utf8');
  console.log('отчёт: ' + out);
}

browser.close();
server.close();
process.exitCode = fails.length ? 1 : 0;
