// Проверка страницы-гайда компонента ДС (preview.html) в headless Chrome.
//
// Запуск:
//   node tools/guides/check-preview.mjs --map checkbox
//   node tools/guides/check-preview.mjs --page components-web/components/Checkbox_DS/preview.html
//   node tools/guides/check-preview.mjs --all
//
// Что проверяет на 1440×900 и 375×812:
//   - консольные ошибки, исключения, упавшие запросы (404);
//   - следы шаблона (data-guide-template, TODO);
//   - «Содержание»: все ссылки ведут в существующие разделы, ни один H2 не потерян;
//   - дубли id, битые картинки, горизонтальное переполнение;
//   - загрузился ли шрифт, есть ли доступные имена у кнопок-иконок;
//   - локальные ссылки страницы (demo.html, спека, fixes.md) отвечают 200;
//   - снимает скриншоты в .dsh/guides/<key>/.
//
// Пишет report.json и печатает список проблем. Код возврата 1 — есть ошибки.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const MAP_PATH = path.join(HERE, 'previews-map.json');

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : def;
}
const mapKey = arg('map', '');
const pageArg = arg('page', '');
const runAll = process.argv.includes('--all');
const outArg = arg('out', '');
const chromePath = arg('chrome', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe');
const widths = (arg('widths', '1440,375') || '').split(',').map((s) => parseInt(s.trim(), 10)).filter(Boolean);

let map = {};
try { map = JSON.parse(fs.readFileSync(MAP_PATH, 'utf8')); } catch { map = {}; }

function resolvePage() {
  if (mapKey) {
    const cfg = map[mapKey];
    if (!cfg) { console.error('в previews-map.json нет ключа ' + mapKey + ': ' + Object.keys(map).join(', ')); process.exit(2); }
    return { key: mapKey, cfg, rel: cfg.preview };
  }
  if (pageArg) return { key: path.basename(path.dirname(pageArg)), cfg: null, rel: pageArg.replace(/\\/g, '/') };
  return null;
}

const single = resolvePage();
const targets = [];
if (runAll) {
  for (const [key, cfg] of Object.entries(map)) {
    const abs = path.join(ROOT, cfg.preview);
    if (fs.existsSync(abs)) targets.push({ key, cfg, rel: cfg.preview });
    else console.log(`[skip] ${key}: нет файла ${cfg.preview}`);
  }
  if (!targets.length) { console.error('Нет ни одного собранного preview.html — проверять нечего'); process.exit(2); }
} else if (single) {
  targets.push(single);
} else {
  console.error('Нужен --map <ключ>, --page <путь> или --all');
  process.exit(2);
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json; charset=utf-8', '.md': 'text/plain; charset=utf-8' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function freePort(start) {
  for (let p = start; p < start + 60; p++) {
    const ok = await new Promise((resolve) => {
      const s = http.createServer();
      s.once('error', () => resolve(false));
      s.listen(p, '127.0.0.1', () => { s.close(() => resolve(true)); });
    });
    if (ok) return p;
  }
  return start;
}

async function waitCdp(port, ms = 15000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (r.ok) return true;
    } catch { }
    await sleep(200);
  }
  return false;
}

class CDP {
  constructor(wsUrl) { this.wsUrl = wsUrl; this.id = 0; this.pending = new Map(); this.events = []; }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) {
        const { resolve, reject } = this.pending.get(m.id);
        this.pending.delete(m.id);
        m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);
      } else if (m.method) this.events.push(m);
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async wait(method, timeout = 20000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const i = this.events.findIndex((e) => e.method === method);
      if (i >= 0) return this.events.splice(i, 1)[0];
      await sleep(50);
    }
    return null;
  }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 800));
    return r.result.value;
  }
  close() { try { this.ws.close(); } catch { } }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '');
  const file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT)) { res.statusCode = 403; res.end('no'); return; }
  fs.readFile(file, (err, buf) => {
    if (err) { res.statusCode = 404; res.end('not found'); return; }
    res.setHeader('content-type', MIME[path.extname(file).toLowerCase()] || 'application/octet-stream');
    res.end(buf);
  });
});

/* Проверки внутри страницы. Возвращают массив {level, text}. */
const PAGE_CHECKS = `(async () => {
  const out = [];
  const err = (text) => out.push({ level: 'error', text });
  const warn = (text) => out.push({ level: 'warn', text });
  const ok = (text) => out.push({ level: 'info', text });

  if (document.body.hasAttribute('data-guide-template')) err('в body остался data-guide-template="1" — шаблон не заполнен');

  const todo = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let tn = null;
  while ((tn = walker.nextNode())) {
    if (!tn.nodeValue || !tn.nodeValue.includes('TODO')) continue;
    const host = tn.parentElement;
    todo.push((host ? host.tagName.toLowerCase() : '#text') + ': ' + tn.nodeValue.trim().slice(0, 60));
  }
  if (todo.length) err('остались пометки TODO (' + todo.length + '): ' + todo.slice(0, 5).join(' | '));

  const h1 = document.querySelector('h1.g-title');
  if (!h1) err('нет H1.g-title');
  const lead = document.querySelector('.g-lead');
  if (!lead || (lead.innerText || '').trim().length < 40) warn('лид пустой или короче 40 символов');

  const sections = Array.from(document.querySelectorAll('main section'));
  if (sections.length < 7) err('разделов меньше 7: ' + sections.length);
  sections.forEach((s, i) => {
    const h2 = s.querySelector('h2.g-sect-title');
    if (!h2) { err('раздел #' + (i + 1) + ' без H2.g-sect-title'); return; }
    if (!h2.id) err('H2 «' + h2.innerText.trim() + '» без id — на него не сослаться');
    const text = (s.innerText || '').replace(h2.innerText, '').replace(/\\s+/g, ' ').trim();
    if (text.length < 40) warn('раздел «' + h2.innerText.trim() + '» почти пустой (' + text.length + ' символов)');
  });

  const nav = Array.from(document.querySelectorAll('.g-toc a[href^="#"], .g-nav a[href^="#"]'));
  if (!nav.length) err('нет ссылок в «Содержании»');
  const hrefs = nav.map((a) => a.getAttribute('href').slice(1));
  const missing = hrefs.filter((id) => !document.getElementById(id));
  if (missing.length) err('ссылки в «Содержании» в никуда: ' + missing.join(', '));
  const h2ids = Array.from(document.querySelectorAll('h2.g-sect-title[id]')).map((h) => h.id);
  const lost = h2ids.filter((id) => !hrefs.includes(id));
  if (lost.length) warn('разделы не попали в «Содержание»: ' + lost.join(', '));

  const ids = {};
  document.querySelectorAll('[id]').forEach((el) => { ids[el.id] = (ids[el.id] || 0) + 1; });
  const dup = Object.keys(ids).filter((id) => ids[id] > 1);
  if (dup.length) err('дубли id: ' + dup.join(', '));

  const brokenImages = Array.from(document.images).filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.currentSrc || img.src);
  if (brokenImages.length) err('битые картинки: ' + brokenImages.join(', '));

  const doc = document.documentElement;
  const over = doc.scrollWidth - doc.clientWidth;
  if (over > 1) {
    const wide = [];
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.right > innerWidth + 1) {
        wide.push(el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\\s+/).join('.') : '') + ' (right ' + Math.round(r.right) + ')');
        if (wide.length >= 3) break;
      }
    }
    err('горизонтальное переполнение ' + over + 'px: ' + wide.join(' | '));
  }

  if (document.fonts && document.fonts.check) {
    const hasRoboto = document.fonts.check('16px Roboto');
    if (!hasRoboto) warn('шрифт Roboto не загрузился (проверьте font.css и путь к fonts/)');
  }
  ok('высота документа: ' + doc.scrollHeight + 'px, ширина: ' + doc.clientWidth + 'px');

  const nameless = [];
  for (const el of document.querySelectorAll('[class*="ds-btn-icon"], .ds-icon-size[role="button"], [class*="ds-button-toggle"] [role="button"]')) {
    if ((el.innerText || '').trim()) continue;
    if (el.closest('[aria-label], [aria-labelledby], [title]')) continue;
    if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title')) continue;
    nameless.push(el.className && typeof el.className === 'string' ? el.className.split(/\\s+/)[0] : el.tagName.toLowerCase());
  }
  if (nameless.length) warn('кнопки-иконки без доступного имени: ' + Array.from(new Set(nameless)).join(', '));

  const links = Array.from(document.querySelectorAll('a[href]'))
    .filter((a) => !a.getAttribute('href').startsWith('#') && !/^(https?:|mailto:|tel:)/.test(a.getAttribute('href')))
    .slice(0, 25);
  const bad = [];
  for (const a of links) {
    try {
      const r = await fetch(a.href, { method: 'HEAD' });
      if (!r.ok) bad.push(a.getAttribute('href') + ' → ' + r.status);
    } catch (e) { bad.push(a.getAttribute('href') + ' → ошибка запроса'); }
  }
  if (bad.length) err('битые локальные ссылки: ' + bad.join(', '));

  return out;
})()`;

const result = { startedAt: new Date().toISOString(), pages: [] };
let exitError = false;

const port = await freePort(8899);
await new Promise((r) => server.listen(port, '127.0.0.1', r));
const cdpPort = await freePort(9340);
const profile = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'ds-guide-'));
const chrome = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });

try {
  if (!(await waitCdp(cdpPort))) throw new Error('CDP не поднялся');
  const page = await (await fetch(`http://127.0.0.1:${cdpPort}/json/new?about:blank`, { method: 'PUT' })).json();
  const cdp = new CDP(page.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Log.enable');
  await cdp.send('Network.enable');

  for (const target of targets) {
    const outDir = path.resolve(outArg || path.join(ROOT, '.dsh', 'guides', target.key));
    fs.mkdirSync(outDir, { recursive: true });
    const abs = path.join(ROOT, target.rel);
    const pageResult = { key: target.key, page: target.rel, title: target.cfg ? target.cfg.title : target.key, viewports: [], checks: [] };
    if (!fs.existsSync(abs)) {
      pageResult.checks.push({ level: 'error', text: 'файла нет: ' + target.rel });
      exitError = true;
      result.pages.push(pageResult);
      console.log(`\n${target.rel}: файла нет`);
      continue;
    }
    console.log(`\n${target.rel}`);

    for (const width of widths) {
      cdp.events = [];
      const mobile = width <= 500;
      const vp = mobile
        ? { width: 375, height: 812, deviceScaleFactor: 2, mobile: true }
        : { width: width, height: 900, deviceScaleFactor: 1, mobile: false };
      await cdp.send('Emulation.setDeviceMetricsOverride', vp);
      await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: mobile, maxTouchPoints: mobile ? 5 : 1 });
      const url = `http://127.0.0.1:${port}/${target.rel}?v=${Date.now()}`;
      await cdp.send('Page.navigate', { url });
      await cdp.wait('Page.loadEventFired');
      await sleep(900);

      const consoleErrors = [];
      const logErrors = [];
      const netErrors = [];
      for (const ev of cdp.events) {
        if (ev.method === 'Runtime.exceptionThrown') {
          consoleErrors.push((ev.params.exceptionDetails && ev.params.exceptionDetails.text) || 'исключение');
        } else if (ev.method === 'Runtime.consoleAPICalled' && ev.params.type === 'error') {
          consoleErrors.push((ev.params.args || []).map((a) => a.value || a.description || '').join(' ').slice(0, 300));
        } else if (ev.method === 'Log.entryAdded' && ev.params.entry.level === 'error') {
          if (!/favicon\.ico/.test(ev.params.entry.url || '')) logErrors.push(ev.params.entry.text + (ev.params.entry.url ? ' — ' + ev.params.entry.url : ''));
        } else if (ev.method === 'Network.responseReceived' && ev.params.response.status >= 400) {
          if (!/\/favicon\.ico$/.test(ev.params.response.url)) netErrors.push(ev.params.response.status + ' ' + ev.params.response.url);
        } else if (ev.method === 'Network.loadingFailed') {
          netErrors.push('failed ' + ev.params.errorText + ' ' + (ev.params.requestId || ''));
        }
      }

      let checks = [];
      try {
        checks = await cdp.eval(PAGE_CHECKS);
      } catch (e) {
        checks = [{ level: 'error', text: 'проверки не выполнились: ' + (e && e.message ? e.message : e) }];
      }
      const uniq = (arr) => Array.from(new Set(arr)).slice(0, 12);
      for (const t of uniq(consoleErrors)) checks.push({ level: 'error', text: 'консоль: ' + t });
      for (const t of uniq(logErrors)) checks.push({ level: 'error', text: 'ошибка загрузки: ' + t });
      for (const t of uniq(netErrors)) checks.push({ level: 'error', text: 'сеть: ' + t });

      const height = await cdp.eval('document.documentElement.scrollHeight');
      const vpResult = { viewport: vp, url, documentHeight: height, checks };
      pageResult.viewports.push(vpResult);

      const errors = checks.filter((c) => c.level === 'error');
      const warns = checks.filter((c) => c.level === 'warn');
      console.log(`  ${vp.width}×${vp.height}: высота ${height}px, ошибок ${errors.length}, предупреждений ${warns.length}`);
      for (const c of checks) {
        if (c.level === 'info') continue;
        console.log(`    [${c.level}] ${c.text}`);
      }

      // скриншот всей страницы
      try {
        const metrics = await cdp.send('Page.getLayoutMetrics');
        const size = metrics.cssContentSize || metrics.contentSize;
        const clip = { x: 0, y: 0, width: Math.ceil(size.width), height: Math.min(Math.ceil(size.height), 20000), scale: 1 };
        const shot = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip });
        const file = path.join(outDir, `preview-${vp.width}.png`);
        fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
        vpResult.screenshot = path.relative(ROOT, file).replace(/\\/g, '/');
        console.log('    скриншот: ' + vpResult.screenshot);
      } catch (e) {
        checks.push({ level: 'warn', text: 'скриншот не снялся: ' + (e && e.message ? e.message : e) });
      }
    }

    const all = pageResult.viewports.flatMap((v) => v.checks);
    if (all.some((c) => c.level === 'error')) exitError = true;
    result.pages.push(pageResult);
  }
  result.finishedAt = new Date().toISOString();
} catch (e) {
  exitError = true;
  result.error = String(e && e.message ? e.message : e);
  console.error('ОШИБКА: ' + result.error);
} finally {
  try { chrome.kill(); } catch { }
  try { server.close(); } catch { }
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch { }
  const outRoot = path.resolve(outArg || path.join(ROOT, '.dsh', 'guides'));
  fs.mkdirSync(outRoot, { recursive: true });
  const fileName = runAll ? 'all' : (targets[0] && targets[0].key) || 'run';
  fs.writeFileSync(path.join(outRoot, `${fileName}.json`), JSON.stringify(result, null, 2), 'utf8');
  console.log('\nотчёт: ' + path.relative(ROOT, path.join(outRoot, `${fileName}.json`)).replace(/\\/g, '/'));
  if (exitError) process.exitCode = 1;
}
