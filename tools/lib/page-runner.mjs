// Общий прогон страниц в headless Chrome: локальный сервер + CDP.
// Используется tools/rules-lint.mjs и tools/proto-baseline.mjs.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.webp': 'image/webp', '.json': 'application/json; charset=utf-8', '.ico': 'image/x-icon',
};

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function freePort(start) {
  for (let p = start; p < start + 80; p++) {
    const ok = await new Promise((resolve) => {
      const s = http.createServer();
      s.once('error', () => resolve(false));
      s.listen(p, '127.0.0.1', () => s.close(() => resolve(true)));
    });
    if (ok) return p;
  }
  throw new Error('нет свободного порта от ' + start);
}

export async function startServer(root) {
  const rootDir = path.resolve(root);
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url || '/', 'http://x').pathname).replace(/^\/+/, '');
    const file = path.join(rootDir, rel);
    if (!path.resolve(file).startsWith(rootDir)) { res.statusCode = 403; res.end('no'); return; }
    fs.readFile(file, (err, buf) => {
      if (err) { res.statusCode = 404; res.end('not found'); return; }
      res.setHeader('content-type', MIME[path.extname(file).toLowerCase()] || 'application/octet-stream');
      res.end(buf);
    });
  });
  const port = await freePort(8900);
  await new Promise((r) => server.listen(port, '127.0.0.1', r));
  return { server, port };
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
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      const i = this.events.findIndex((e) => e.method === method);
      if (i >= 0) return this.events.splice(i, 1)[0];
      await sleep(50);
    }
    return null;
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 300));
    return r.result.value;
  }
  close() { try { this.ws.close(); } catch { } }
}

/**
 * Открывает браузер с CDP. Возвращает { page, close }.
 * chromePath — путь к chrome.exe.
 */
export async function openBrowser(chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', opts = {}) {
  if (!fs.existsSync(chromePath)) throw new Error('нет Chrome: ' + chromePath);
  const cdpPort = await freePort(9360);
  const profile = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'ds-run-'));
  const win = opts.width && opts.height ? ['--window-size=' + opts.width + ',' + opts.height] : [];
  const proc = spawn(chromePath, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', ...win,
    '--remote-debugging-port=' + cdpPort, '--user-data-dir=' + profile, 'about:blank',
  ], { stdio: 'ignore', windowsHide: true });

  const end = Date.now() + 20000;
  let wsUrl = null;
  while (Date.now() < end && !wsUrl) {
    try {
      const r = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
      const list = await r.json();
      const page = list.find((t) => t.type === 'page');
      if (page) wsUrl = page.webSocketDebuggerUrl;
    } catch { }
    if (!wsUrl) await sleep(200);
  }
  if (!wsUrl) { try { proc.kill(); } catch { } throw new Error('CDP не поднялся'); }

  const cdp = new CDP(wsUrl);
  await cdp.connect();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  return {
    cdp,
    async goto(url, waitMs = 900) {
      await cdp.send('Page.navigate', { url });
      await cdp.wait('Page.loadEventFired', 20000);
      await sleep(waitMs); // дать подгрузиться шрифтам/скриптам
    },
    eval: (expr) => cdp.eval(expr),
    close() {
      cdp.close();
      try { proc.kill(); } catch { }
      // Профиль Chrome — временный (см. mkdtemp выше). Без уборки он остаётся в %TEMP%
      // навсегда: за несколько прогонов набралось 726 папок и диск кончился (ENOSPC).
      // Ждём, пока Windows отпустит файлы, и пробуем несколько раз.
      let tries = 0;
      const drop = () => {
        try { fs.rmSync(profile, { recursive: true, force: true }); }
        catch { if (++tries < 10) setTimeout(drop, 400); }
      };
      setTimeout(drop, 400);
    },
  };
}
