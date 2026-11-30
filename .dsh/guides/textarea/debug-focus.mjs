// Отладка живого поля: почему на фокус не переключается состояние.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(process.cwd());
const REL = 'components-web/components/Textarea_DS/preview.html';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.md': 'text/plain; charset=utf-8' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://x');
  const file = path.join(ROOT, decodeURIComponent(url.pathname).replace(/^\/+/, ''));
  fs.readFile(file, (err, buf) => { if (err) { res.statusCode = 404; res.end('nf'); return; } res.setHeader('content-type', MIME[path.extname(file).toLowerCase()] || 'application/octet-stream'); res.end(buf); });
});
async function freePort(start) { for (let p = start; p < start + 80; p++) { const ok = await new Promise((r) => { const s = http.createServer(); s.once('error', () => r(false)); s.listen(p, '127.0.0.1', () => s.close(() => r(true))); }); if (ok) return p; } return start; }
class CDP {
  constructor(ws) { this.wsUrl = ws; this.id = 0; this.pending = new Map(); this.events = []; }
  async connect() { this.ws = new WebSocket(this.wsUrl); await new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; }); this.ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && this.pending.has(m.id)) { const { resolve, reject } = this.pending.get(m.id); this.pending.delete(m.id); m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result); } else if (m.method) this.events.push(m); }; }
  send(method, params = {}) { const id = ++this.id; return new Promise((res, rej) => { this.pending.set(id, { resolve: res, reject: rej }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  async eval(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 900)); return r.result.value; }
}
const port = await freePort(8903);
await new Promise((r) => server.listen(port, '127.0.0.1', r));
const cdpPort = await freePort(9353);
const profile = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'ds-dbg-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${profile}`, '--no-first-run', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
try {
  for (let i = 0; i < 100; i++) { try { const r = await fetch(`http://127.0.0.1:${cdpPort}/json/version`); if (r.ok) break; } catch { } await sleep(200); }
  const page = await (await fetch(`http://127.0.0.1:${cdpPort}/json/new?about:blank`, { method: 'PUT' })).json();
  const cdp = new CDP(page.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Log.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/${REL}?v=${Date.now()}` });
  await sleep(1500);
  const out = await cdp.eval(`(async () => {
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    const f = document.getElementById('ta-comment');
    const res = { handlers: typeof window.DSPatterns, hasFocus: document.hasFocus() };
    let fired = 0;
    f.addEventListener('focus', () => { fired++; });
    f.focus();
    await wait(80);
    res.afterFocus = { fired, active: document.activeElement && document.activeElement.id, same: document.activeElement === f, cls: f.closest('.ds-textarea').className };
    f.blur(); await wait(30);
    res.afterBlur = { active: document.activeElement && document.activeElement.tagName, cls: f.closest('.ds-textarea').className };
    /* ручной вызов того, что должен делать обработчик */
    const root = f.closest('.ds-textarea');
    res.roots = document.querySelectorAll('.g-ta-live [data-ta]').length;
    res.dataTa = root.getAttribute('data-ta');
    return res;
  })()`);
  console.log(JSON.stringify(out, null, 2));
  console.log('LOG', JSON.stringify(cdp.events.filter(e => e.method === 'Log.entryAdded' || e.method === 'Runtime.exceptionThrown').slice(0, 5), null, 2));
  cdp.ws.close();
} finally { try { chrome.kill(); } catch { } try { server.close(); } catch { } try { fs.rmSync(profile, { recursive: true, force: true }); } catch { } }
