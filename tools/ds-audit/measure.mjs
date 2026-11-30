// Универсальные замеры компонента ДС в headless Chrome.
// Запуск: node tools/ds-audit/measure.mjs --stand components-mobile/components/Radio-Button_DS/demo.html \
//   --mode mobile --selectors .ds-radio --out .dsh/audit/radio
// Поднимает статический сервер от корня репозитория и Chrome с CDP, меряет и пишет measurements.json.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : def;
}
const mapKey = arg('map', '');
let cfg = null;
if (mapKey) {
  try { cfg = JSON.parse(fs.readFileSync(path.join(HERE, 'components-map.json'), 'utf8'))[mapKey]; } catch { cfg = null; }
  if (!cfg) { console.error('в components-map.json нет ключа ' + mapKey); process.exit(2); }
}
const mode = arg('mode', 'mobile');
const stand = arg('stand', cfg ? (cfg.stands || {})[mode] : undefined);
const selectors = (arg('selectors', cfg ? cfg.selectors.join(',') : '') || '').split(',').map((s) => s.trim()).filter(Boolean);
const outDir = path.resolve(arg('out', path.join(ROOT, '.dsh', 'audit', mapKey || 'run')));
const chromePath = arg('chrome', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe');

if (!stand || selectors.length === 0) {
  console.error('Нужны --stand <путь к demo.html от корня> и --selectors ".ds-a,.ds-b" (или --map <ключ>)');
  process.exit(2);
}
fs.mkdirSync(outDir, { recursive: true });

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json; charset=utf-8' };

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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function freePort(start) {
  for (let p = start; p < start + 40; p++) {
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

const port = await freePort(8899);
await new Promise((r) => server.listen(port, '127.0.0.1', r));
const cdpPort = await freePort(9340);
const profile = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'ds-audit-'));
const chrome = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });

const result = { stand, mode, selectors, startedAt: new Date().toISOString(), viewport: null, elements: [], checks: [] };
try {
  if (!(await waitCdp(cdpPort))) throw new Error('CDP не поднялся');
  const page = await (await fetch(`http://127.0.0.1:${cdpPort}/json/new?about:blank`, { method: 'PUT' })).json();
  const cdp = new CDP(page.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  const vp = mode === 'mobile' ? { width: 375, height: 812, deviceScaleFactor: 3, mobile: true } : { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false };
  await cdp.send('Emulation.setDeviceMetricsOverride', vp);
  if (mode === 'mobile') await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  result.viewport = vp;
  const url = `http://127.0.0.1:${port}/${stand.replace(/\\/g, '/').replace(/^\//, '')}?v=${Date.now()}`;
  result.url = url;
  await cdp.send('Page.navigate', { url });
  await cdp.wait('Page.loadEventFired');
  await sleep(800);
  await cdp.eval(`(() => { document.querySelectorAll('[hidden]').forEach((e) => e.removeAttribute('hidden')); return true; })()`);
  await sleep(300);
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 });

  for (const sel of selectors) {
    const ok = await cdp.eval(`(() => { const el = document.querySelector('[data-mode="mobile"] ${sel}:not([data-mode="desktop"] *)') || document.querySelector(${JSON.stringify(sel)}); window.__el = el; return !!el; })()`);
    if (!ok) { result.elements.push({ selector: sel, found: false }); continue; }
    await cdp.eval(`(() => { window.__el.scrollIntoView({ block: 'center' }); return true; })()`);
    await sleep(200);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 });
    await sleep(150);
    const info = await cdp.eval(`(() => {
      const el = window.__el; const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el); const a = getComputedStyle(el, '::after');
      const iconOnly = !(el.innerText || '').trim() && !!el.querySelector('svg');
      return {
        selector: ${JSON.stringify(sel)},
        rect: { w: +r.width.toFixed(1), h: +r.height.toFixed(1) },
        style: { padding: cs.padding, font: cs.fontSize + '/' + cs.lineHeight, minHeight: cs.minHeight, radius: cs.borderRadius, bg: cs.backgroundColor, color: cs.color, position: cs.position },
        after: { w: a.width, h: a.height, minW: a.minWidth, minH: a.minHeight },
        aria: { label: el.getAttribute('aria-label'), role: el.getAttribute('role'), pressed: el.getAttribute('aria-pressed'), checked: el.getAttribute('aria-checked'), busy: el.getAttribute('aria-busy') },
        tabIndex: el.tabIndex,
        disabled: el.disabled === true || el.getAttribute('disabled') !== null,
        iconOnly,
        restBg: cs.backgroundColor,
      };
    })()`);
    const c = await cdp.eval(`(() => { const r = window.__el.getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; })()`);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c.x, y: c.y });
    await sleep(250);
    info.hoverBg = await cdp.eval(`getComputedStyle(window.__el).backgroundColor`);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 });
    await sleep(150);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: c.x, y: c.y, button: 'left', clickCount: 1 });
    await sleep(150);
    info.pressBg = await cdp.eval(`getComputedStyle(window.__el).backgroundColor`);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: c.x, y: c.y, button: 'left', clickCount: 1 });
    await sleep(250);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 });
    await sleep(150);
    if (mode === 'mobile') {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c.x, y: c.y, id: 1, force: 1 }] });
      await sleep(100);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await sleep(400);
      info.afterTapBg = await cdp.eval(`getComputedStyle(window.__el).backgroundColor`);
      info.stickyHover = info.restBg !== info.afterTapBg;
    }
    const hit = await cdp.eval(`(() => {
      const el = window.__el; const r = el.getBoundingClientRect();
      const pts = [['top', r.x + r.width / 2, r.y - 6], ['bottom', r.x + r.width / 2, r.y + r.height + 6], ['left', r.x - 6, r.y + r.height / 2], ['right', r.x + r.width + 6, r.y + r.height / 2]];
      const out = {};
      for (const [k, x, y] of pts) {
        if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) { out[k] = 'out'; continue; }
        const h = document.elementFromPoint(x, y);
        out[k] = h ? (el.contains(h) ? 'self' : 'other') : 'none';
      }
      return out;
    })()`);
    info.hitOutside = hit;
    result.elements.push({ found: true, ...info });
  }

  // generic checks
  for (const el of result.elements) {
    if (!el.found) { result.checks.push({ sel: el.selector, level: 'info', text: 'элемент не найден на стенде' }); continue; }
    const tapW = Math.max(el.rect.w, parseFloat(el.after.minW) || 0);
    const tapH = Math.max(el.rect.h, parseFloat(el.after.minH) || 0);
    if (mode === 'mobile' && Math.min(tapW, tapH) < 44) result.checks.push({ sel: el.selector, level: 'warn', text: `тач-цель ${tapW}×${tapH} меньше 44` });
    if (el.stickyHover) result.checks.push({ sel: el.selector, level: 'warn', text: 'hover залипает после тапа: фон ' + el.afterTapBg + ' вместо ' + el.restBg });
    if (el.iconOnly && !el.aria.label) result.checks.push({ sel: el.selector, level: 'warn', text: 'icon-only без aria-label' });
    if (el.disabled && el.tabIndex >= 0) result.checks.push({ sel: el.selector, level: 'info', text: 'disabled остаётся в табуляции' });
  }
  result.finishedAt = new Date().toISOString();
} catch (e) {
  result.error = String(e && e.message ? e.message : e);
} finally {
  try { chrome.kill(); } catch { }
  try { server.close(); } catch { }
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch { }
  fs.writeFileSync(path.join(outDir, 'measurements.json'), JSON.stringify(result, null, 2), 'utf8');
  const warnings = result.checks.filter((c) => c.level === 'warn').length;
  console.log(`замеры: ${result.elements.filter((e) => e.found).length}/${result.elements.length}, предупреждений: ${warnings}`);
  for (const c of result.checks) console.log(`  [${c.level}] ${c.sel}: ${c.text}`);
  console.log('файл: ' + path.join(outDir, 'measurements.json'));
  if (result.error) { console.error('ОШИБКА: ' + result.error); process.exitCode = 1; }
}
