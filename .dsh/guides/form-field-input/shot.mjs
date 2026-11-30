// Снимки отдельных блоков страницы-гайда (для просмотра глазами).
// Запуск: node .dsh/guides/form-field-input/shot.mjs
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(process.cwd());
const REL = 'components-web/components/Form-Field-Input_DS/preview.html';
const OUT = path.join(ROOT, '.dsh', 'guides', 'form-field-input', 'shots');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.png': 'image/png', '.json': 'application/json; charset=utf-8', '.md': 'text/plain; charset=utf-8' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://x');
  const file = path.join(ROOT, decodeURIComponent(url.pathname).replace(/^\/+/, ''));
  fs.readFile(file, (err, buf) => {
    if (err) { res.statusCode = 404; res.end('nf'); return; }
    res.setHeader('content-type', MIME[path.extname(file).toLowerCase()] || 'application/octet-stream');
    res.end(buf);
  });
});

async function freePort(start) {
  for (let p = start; p < start + 80; p++) {
    const ok = await new Promise((r) => { const s = http.createServer(); s.once('error', () => r(false)); s.listen(p, '127.0.0.1', () => s.close(() => r(true))); });
    if (ok) return p;
  }
  return start;
}

class CDP {
  constructor(ws) { this.wsUrl = ws; this.id = 0; this.pending = new Map(); }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) { const { resolve, reject } = this.pending.get(m.id); this.pending.delete(m.id); m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result); }
    };
  }
  send(method, params = {}) { const id = ++this.id; return new Promise((res, rej) => { this.pending.set(id, { resolve: res, reject: rej }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  async eval(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r.result.value; }
}

const port = await freePort(8901);
await new Promise((r) => server.listen(port, '127.0.0.1', r));
const cdpPort = await freePort(9351);
const profile = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'ds-shot-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });

fs.mkdirSync(OUT, { recursive: true });
try {
  for (let i = 0; i < 100; i++) { try { const r = await fetch(`http://127.0.0.1:${cdpPort}/json/version`); if (r.ok) break; } catch { } await sleep(200); }
  const page = await (await fetch(`http://127.0.0.1:${cdpPort}/json/new?about:blank`, { method: 'PUT' })).json();
  const cdp = new CDP(page.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');

  const width = Number(process.argv[2] || 1440);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/${REL}?v=${Date.now()}` });
  await sleep(1800);

  const targets = await cdp.eval(`(() => {
    const out = [];
    document.querySelectorAll('main > section').forEach((s, i) => {
      const h2 = s.querySelector('h2'); const id = h2 ? h2.id : 's' + i;
      const r = s.getBoundingClientRect();
      out.push({ name: String(i + 1).padStart(2, '0') + '-' + id, x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height });
    });
    document.querySelectorAll('.g-example').forEach((s, i) => {
      const r = s.getBoundingClientRect();
      out.push({ name: 'ex-' + String(i + 1).padStart(2, '0') + '-' + (s.querySelector('h3') ? s.querySelector('h3').id : i), x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height });
    });
    return out;
  })()`);

  for (const t of targets) {
    if (t.h < 20) continue;
    try {
      const shot = await cdp.send('Page.captureScreenshot', {
        format: 'png', captureBeyondViewport: true,
        clip: { x: Math.round(t.x), y: Math.round(t.y), width: Math.round(t.w), height: Math.min(Math.round(t.h), 6000), scale: 1 },
      });
      fs.writeFileSync(path.join(OUT, `${width}-${t.name}.png`), Buffer.from(shot.data, 'base64'));
      console.log(`${width}-${t.name}.png  ${Math.round(t.w)}×${Math.round(t.h)}`);
    } catch (e) { console.log('skip ' + t.name + ': ' + e.message); }
  }
  cdp.ws.close();
} finally {
  try { chrome.kill(); } catch { }
  try { server.close(); } catch { }
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch { }
}
