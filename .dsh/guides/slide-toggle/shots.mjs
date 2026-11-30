// Скриншоты секций страницы-гайда Slide toggle в headless Chrome.
// node .dsh/guides/slide-toggle/shots.mjs [width]
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const ROOT = path.resolve('.');
const pageRel = 'components-web/components/Slide-Toggle_DS/preview.html';
const OUT = path.resolve('.dsh/guides/slide-toggle/shots');
const width = parseInt(process.argv[2] || '1440', 10);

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
  close() { try { this.ws.close(); } catch {} }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  const file = path.join(ROOT, decodeURIComponent(url.pathname).replace(/^\/+/, ''));
  fs.readFile(file, (err, buf) => { if (err) { res.statusCode = 404; res.end('not found'); return; } res.setHeader('content-type', MIME[path.extname(file).toLowerCase()] || 'application/octet-stream'); res.end(buf); });
});

const port = await freePort(8913);
await new Promise((r) => server.listen(port, '127.0.0.1', r));
const cdpPort = await freePort(9362);
const profile = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'ds-shots-'));
const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', ['--headless=new', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });

const targets = [
  ['sec-when', 'main section:nth-of-type(1)'],
  ['sec-anatomy', 'main section:nth-of-type(2)'],
  ['sec-variants', 'main section:nth-of-type(3)'],
  ['sec-states', 'main section:nth-of-type(4)'],
  ['ex-basic', '#example-basic'],
  ['ex-support', '#example-support'],
  ['ex-icon', '#example-icon'],
  ['ex-error', '#example-error'],
  ['ex-disabled', '#example-disabled'],
  ['ex-only', '#example-only'],
  ['sec-texts', 'main section:nth-of-type(6)'],
  ['sec-a11y', 'main section:nth-of-type(7)'],
  ['sec-mobile', 'main section:nth-of-type(8)'],
  ['sec-links', 'main section:nth-of-type(9)'],
];

fs.mkdirSync(OUT, { recursive: true });
try {
  if (!(await waitCdp(cdpPort))) throw new Error('CDP не поднялся');
  const page = await (await fetch(`http://127.0.0.1:${cdpPort}/json/new?about:blank`, { method: 'PUT' })).json();
  const cdp = new CDP(page.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width <= 500 });
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/${pageRel}?v=${Date.now()}` });
  await sleep(1500);

  for (const [name, sel] of targets) {
    const box = await cdp.eval(`(() => {
      const el = document.querySelector(${JSON.stringify(sel)});
      if (!el) return null;
      const boxEl = el.closest('article') || el;
      const r = boxEl.getBoundingClientRect();
      return { x: r.x, y: r.y + window.scrollY, w: r.width, h: r.height };
    })()`);
    if (!box) { console.log('[skip] ' + name); continue; }
    const shot = await cdp.send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: Math.max(0, Math.floor(box.x) - 8), y: Math.max(0, Math.floor(box.y) - 8), width: Math.ceil(box.w) + 16, height: Math.ceil(box.h) + 16, scale: 1 },
    });
    const file = path.join(OUT, `${name}-${width}.png`);
    fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    console.log(`${name}-${width}.png  ${Math.round(box.w)}×${Math.round(box.h)}`);
  }
} finally {
  try { chrome.kill(); } catch {}
  try { server.close(); } catch {}
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}
