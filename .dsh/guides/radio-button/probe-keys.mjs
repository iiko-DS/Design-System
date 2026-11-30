// Проверка клавиатуры и фокуса на живой странице-гайде: Tab, стрелки, кольцо фокуса.
// node .dsh/guides/radio-button/probe-keys.mjs
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const ROOT = path.resolve('.');
const pageRel = 'components-web/components/Radio-Button_DS/preview.html';
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.png': 'image/png' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const freePort = async (start) => {
  for (let p = start; p < start + 60; p++) {
    const ok = await new Promise((res) => { const s = http.createServer(); s.once('error', () => res(false)); s.listen(p, '127.0.0.1', () => s.close(() => res(true))); });
    if (ok) return p;
  }
  return start;
};
const waitCdp = async (port, ms = 15000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) { try { const r = await fetch(`http://127.0.0.1:${port}/json/version`); if (r.ok) return true; } catch {} await sleep(200); }
  return false;
};
class CDP {
  constructor(wsUrl) { this.wsUrl = wsUrl; this.id = 0; this.pending = new Map(); }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && this.pending.has(m.id)) { const { resolve, reject } = this.pending.get(m.id); this.pending.delete(m.id); m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result); } };
  }
  send(method, params = {}) { const id = ++this.id; return new Promise((resolve, reject) => { this.pending.set(id, { resolve, reject }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  async eval(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 900)); return r.result.value; }
  async key(key, code, keyCode, type = 'keyDown') {
    await this.send('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
  }
  async press(key, code, keyCode) { await this.key(key, code, keyCode, 'rawKeyDown'); await this.key(key, code, keyCode, 'keyUp'); }
  close() { try { this.ws.close(); } catch {} }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  const file = path.join(ROOT, decodeURIComponent(url.pathname).replace(/^\/+/, ''));
  fs.readFile(file, (err, buf) => { if (err) { res.statusCode = 404; res.end('not found'); return; } res.setHeader('content-type', MIME[path.extname(file).toLowerCase()] || 'application/octet-stream'); res.end(buf); });
});

const port = await freePort(8921);
await new Promise((r) => server.listen(port, '127.0.0.1', r));
const cdpPort = await freePort(9370);
const profile = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'ds-keys-'));
const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', ['--headless=new', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });

const state = `(() => {
  const scope = (id) => document.getElementById(id).closest('.g-example');
  const g = scope('example-one');
  const items = Array.from(g.querySelectorAll('.ds-radio__input'));
  const active = document.activeElement;
  const idx = items.indexOf(active);
  return {
    activeName: active ? active.getAttribute('name') : null,
    activeType: active ? active.type : null,
    index: idx,
    checked: items.map((i) => i.checked),
    boxAttr: active && active.closest('.ds-radio') ? true : false,
    ring: idx >= 0 ? (() => { const b = active.nextElementSibling; const s = getComputedStyle(b); return s.outlineStyle + '|' + s.outlineWidth + '|' + s.outlineColor + '|' + s.outlineOffset; })() : null
  };
})()`;

try {
  if (!(await waitCdp(cdpPort))) throw new Error('CDP не поднялся');
  const page = await (await fetch(`http://127.0.0.1:${cdpPort}/json/new?about:blank`, { method: 'PUT' })).json();
  const cdp = new CDP(page.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/${pageRel}?v=${Date.now()}` });
  await sleep(1200);

  // фокус внутрь примера 1: клик по заголовку раздела, затем Tab до группы
  await cdp.eval(`document.getElementById('example-one').scrollIntoView({block:'center'})`);
  await sleep(300);
  await cdp.eval(`document.body.focus()`);
  // наводим порядок: клик по заголовку примера (не интерактивно) и Tab
  const log = [];
  for (let i = 0; i < 40; i++) {
    await cdp.press('Tab', 'Tab', 9);
    await sleep(120);
    const s = await cdp.eval(state);
    if (s.activeName === 'rb-sklad') { log.push({ step: 'Tab #' + (i + 1), ...s }); break; }
    if (i === 39) log.push({ step: 'не дошли', ...s });
  }
  // стрелка вниз
  await cdp.press('ArrowDown', 'ArrowDown', 40);
  await sleep(200);
  log.push({ step: 'ArrowDown', ...(await cdp.eval(state)) });
  // стрелка вверх
  await cdp.press('ArrowUp', 'ArrowUp', 38);
  await sleep(200);
  log.push({ step: 'ArrowUp', ...(await cdp.eval(state)) });
  // Tab — выход из группы
  await cdp.press('Tab', 'Tab', 9);
  await sleep(200);
  log.push({ step: 'Tab (выход)', ...(await cdp.eval(state)) });
  // Space на пункте внутри группы
  await cdp.press('Space', 'Space', 32);
  await sleep(200);
  log.push({ step: 'Space', ...(await cdp.eval(state)) });

  console.log(JSON.stringify(log, null, 2));
} finally {
  try { chrome.kill(); } catch {}
  try { server.close(); } catch {}
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}

