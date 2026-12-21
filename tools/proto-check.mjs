// Проверка страниц прототипа: открываются ли, грузятся ли стили, нет ли 404 и ошибок JS.
// Запуск: node tools/proto-check.mjs --dir components-mobile/prototypes/recommendations-lab
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const WORKSPACE = path.resolve(ROOT, '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };

const dirRel = arg('dir', 'components-mobile/prototypes/recommendations-lab');
const dirAbs = path.resolve(ROOT, dirRel);
const outJson = path.resolve(ROOT, arg('out', '.dsh/audit/proto-check.json'));
const chromePath = arg('chrome', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.json': 'application/json; charset=utf-8', '.ico': 'image/x-icon' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url || '/', 'http://x').pathname).replace(/^\/+/, '');
  let file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT)) { res.statusCode = 403; res.end('no'); return; }
  /* страницы ДС подключают инспектор из корня воркспейса (../../../_prototype/measure.js):
     в URL из корня сервера «..» обрезается, приходит /_prototype/measure.js — ищем тот же путь от iiko-DS */
  if (!fs.existsSync(file)) {
    const alt = path.resolve(WORKSPACE, rel);
    if (alt.startsWith(WORKSPACE + path.sep) && fs.existsSync(alt)) file = alt;
  }
  fs.readFile(file, (err, buf) => {
    if (err) { res.statusCode = 404; res.end('not found'); return; }
    res.setHeader('content-type', MIME[path.extname(file).toLowerCase()] || 'application/octet-stream');
    res.end(buf);
  });
});
async function freePort(start) {
  for (let p = start; p < start + 60; p++) {
    const ok = await new Promise((resolve) => { const s = http.createServer(); s.once('error', () => resolve(false)); s.listen(p, '127.0.0.1', () => s.close(() => resolve(true))); });
    if (ok) return p;
  }
  return start;
}
async function waitCdp(port, ms = 20000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { try { const r = await fetch(`http://127.0.0.1:${port}/json/version`); if (r.ok) return true; } catch { } await sleep(200); }
  return false;
}
class CDP {
  constructor(ws) { this.wsUrl = ws; this.id = 0; this.pending = new Map(); this.events = []; }
  async connect() { this.ws = new WebSocket(this.wsUrl); await new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; }); this.ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && this.pending.has(m.id)) { const { resolve, reject } = this.pending.get(m.id); this.pending.delete(m.id); m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result); } else if (m.method) this.events.push(m); }; }
  send(method, params = {}) { const id = ++this.id; return new Promise((resolve, reject) => { this.pending.set(id, { resolve, reject }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  async wait(method, timeout = 20000) { const s = Date.now(); while (Date.now() - s < timeout) { const i = this.events.findIndex((e) => e.method === method); if (i >= 0) return this.events.splice(i, 1)[0]; await sleep(50); } return null; }
  async eval(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
  close() { try { this.ws.close(); } catch { } }
}

const pages = fs.readdirSync(dirAbs).filter((f) => f.endsWith('.html')).sort();
const port = await freePort(8900);
await new Promise((r) => server.listen(port, '127.0.0.1', r));
const cdpPort = await freePort(9360);
const profile = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'proto-check-'));
const chrome = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });

const report = { dir: dirRel, base: `http://127.0.0.1:${port}`, checkedAt: new Date().toISOString(), pages: [] };
try {
  if (!(await waitCdp(cdpPort))) throw new Error('CDP не поднялся');
  const target = await (await fetch(`http://127.0.0.1:${cdpPort}/json/new?about:blank`, { method: 'PUT' })).json();
  const cdp = new CDP(target.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Network.enable'); await cdp.send('Log.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  for (const file of pages) {
    cdp.events = [];
    const seen = { failed: [], errs: [] };
    const url = `http://127.0.0.1:${port}/${dirRel.replace(/\\/g, '/')}/${file}?v=${Date.now()}`;
    await cdp.send('Page.navigate', { url });
    await cdp.wait('Page.loadEventFired', 25000);
    await sleep(700);
    /* loadingFailed несёт только requestId — URL берём из requestWillBeSent: по нему видно,
       внешний это ресурс (например шрифты Google) или локальный файл страницы */
    const reqUrls = new Map();
    for (const e of cdp.events) if (e.method === 'Network.requestWillBeSent') reqUrls.set(e.params.requestId, e.params.request.url);
    for (const e of cdp.events) {
      if (e.method === 'Network.responseReceived' && e.params.response.status >= 400 && !/favicon\.ico/i.test(e.params.response.url)) seen.failed.push(e.params.response.status + ' ' + e.params.response.url);
      if (e.method === 'Network.loadingFailed' && !e.params.errorText.includes('ERR_ABORTED')) seen.failed.push(('FAIL ' + (e.params.errorText || '') + ' ' + (reqUrls.get(e.params.requestId) || e.params.requestId || '')).trim());
      if (e.method === 'Runtime.exceptionThrown') seen.errs.push((e.params.exceptionDetails.exception && e.params.exceptionDetails.exception.description) || e.params.exceptionDetails.text);
      if (e.method === 'Log.entryAdded' && e.params.entry.level === 'error' && !/favicon/i.test((e.params.entry.text || '') + (e.params.entry.url || ''))) seen.errs.push('log: ' + e.params.entry.text + (e.params.entry.url ? ' [' + e.params.entry.url + ']' : ''));
    }
    let info = {};
    try {
      info = await cdp.eval(`(() => {
        const sheets = [...document.styleSheets];
        const local = sheets.filter(s => s.href && s.href.startsWith(location.origin));
        const loaded = local.filter(s => { try { return s.cssRules && s.cssRules.length > 0; } catch { return false; } });
        const h1 = document.querySelector('h1');
        const comp = document.querySelectorAll('[class^="ds-"], [class*=" ds-"]').length;
        return {
          title: document.title,
          h1: h1 ? h1.textContent.trim().replace(/\\s+/g, ' ').slice(0, 60) : '',
          height: document.documentElement.scrollHeight,
          sheets: sheets.length, localSheets: local.length, loadedSheets: loaded.length,
          dsElements: comp,
          hasCompare: !!document.querySelector('.compare, .panel'),
          hasScreens: !!document.querySelector('.screens, .phone'),
          bodyText: (document.body.innerText || '').trim().length,
        };
      })()`);
    } catch (e) { info = { error: String(e.message || e) }; }
    report.pages.push({ file, ...info, failed: [...new Set(seen.failed)].slice(0, 10), errors: [...new Set(seen.errs)].slice(0, 10) });
    process.stdout.write(file.padEnd(28) + ' 404:' + String(seen.failed.length).padStart(3) + ' js:' + String(seen.errs.length).padStart(2) + ' styles:' + String(info.loadedSheets ?? '?').padStart(2) + '/' + String(info.sheets ?? '?') + '\n');
  }
  cdp.close();
} finally {
  try { chrome.kill(); } catch { }
  server.close();
  fs.mkdirSync(path.dirname(outJson), { recursive: true });
  fs.writeFileSync(outJson, JSON.stringify(report, null, 2), 'utf8');
  const bad = report.pages.filter((p) => (p.failed && p.failed.length) || (p.errors && p.errors.length));
  console.log('\nстраниц: ' + report.pages.length + ', с проблемами: ' + bad.length);
  console.log('отчёт: ' + outJson);
}
