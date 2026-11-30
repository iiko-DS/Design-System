// Замеры страницы-гайда Button icon (headless Chrome по CDP) + локальные скриншоты зон.
// Запуск: node .dsh/guides/button-icon/probe.mjs
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..', '..');
const PAGE = 'components-web/components/Button-Icon_DS/preview.html';
const OUT = path.join(HERE);
const SHOTS = path.join(OUT, 'shots');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.png': 'image/png' };

async function freePort(start) {
  for (let p = start; p < start + 80; p++) {
    const ok = await new Promise((resolve) => {
      const s = http.createServer();
      s.once('error', () => resolve(false));
      s.listen(p, '127.0.0.1', () => s.close(() => resolve(true)));
    });
    if (ok) return p;
  }
  return start;
}

async function waitCdp(port, ms = 15000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { const r = await fetch(`http://127.0.0.1:${port}/json/version`); if (r.ok) return true; } catch { }
    await sleep(200);
  }
  return false;
}

class CDP {
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map(); }
  async connect() {
    this.ws = new WebSocket(this.ws);
    await new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) {
        const { resolve, reject } = this.pending.get(m.id);
        this.pending.delete(m.id);
        m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => { this.pending.set(id, { resolve, reject }); this.ws.send(JSON.stringify({ id, method, params })); });
  }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 600));
    return r.result.value;
  }
}

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url || '/', 'http://x').pathname).replace(/^\/+/, '');
  const file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT)) { res.statusCode = 403; res.end('no'); return; }
  fs.readFile(file, (err, buf) => {
    if (err) { res.statusCode = 404; res.end('not found'); return; }
    res.setHeader('content-type', MIME[path.extname(file).toLowerCase()] || 'application/octet-stream');
    res.end(buf);
  });
});

const port = await freePort(8899);
await new Promise((r) => server.listen(port, '127.0.0.1', r));
const cdpPort = await freePort(9400);
const profile = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'ds-probe-'));
const chrome = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });

const MEASURE = `(() => {
  const cs = (el, p) => el ? getComputedStyle(el).getPropertyValue(p) : null;
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { w: +r.width.toFixed(2), h: +r.height.toFixed(2), x: +r.x.toFixed(1), y: +r.y.toFixed(1) }; };
  const q = (s, root) => (root || document).querySelector(s);
  const out = {};

  const btn = (cls) => { const el = document.createElement('button'); el.type = 'button'; el.className = cls; el.setAttribute('aria-label', 'x'); document.body.appendChild(el); const r = box(el); const st = { w: r.w, h: r.h, bg: cs(el, 'background-color'), color: cs(el, 'color'), border: cs(el, 'border-top-width') + ' ' + cs(el, 'border-top-color'), radius: cs(el, 'border-radius'), shadow: cs(el, 'box-shadow').slice(0, 60) }; el.remove(); return st; };

  out.sizeClasses = {
    m: btn('ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--filled'),
    s: btn('ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--filled'),
    xs: btn('ds-btn-icon ds-btn-icon--xs ds-btn-icon--neutral ds-btn-icon--filled')
  };
  out.colors = {
    neutralFilled: btn('ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--filled'),
    neutralOutlined: btn('ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--outlined'),
    accentFilled: btn('ds-btn-icon ds-btn-icon--m ds-btn-icon--accent ds-btn-icon--filled'),
    accentText: btn('ds-btn-icon ds-btn-icon--m ds-btn-icon--accent ds-btn-icon--text'),
    negativeFilled: btn('ds-btn-icon ds-btn-icon--m ds-btn-icon--negative ds-btn-icon--filled'),
    disabled: btn('ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--filled')
  };
  const dis = document.createElement('button'); dis.type = 'button'; dis.className = 'ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--filled'; dis.disabled = true; dis.setAttribute('aria-label', 'x'); document.body.appendChild(dis);
  out.colors.disabled = { w: box(dis).w, h: box(dis).h, bg: cs(dis, 'background-color'), color: cs(dis, 'color'), border: cs(dis, 'border-top-color') };
  const disOut = document.createElement('button'); disOut.type = 'button'; disOut.className = 'ds-btn-icon ds-btn-icon--m ds-btn-icon--negative ds-btn-icon--outlined'; disOut.disabled = true; disOut.setAttribute('aria-label', 'x'); document.body.appendChild(disOut);
  out.colors.disabledNegativeOutlined = { bg: cs(disOut, 'background-color'), color: cs(disOut, 'color'), border: cs(disOut, 'border-top-color') };
  dis.remove(); disOut.remove();

  out.matrixButtons = document.querySelectorAll('.g-mx .ds-btn-icon').length;
  out.iconGlyphs = document.querySelectorAll('.material-icons[data-ds-icon]').length;
  out.glyphBox = box(q('.g-mx .ds-btn-icon .ds-icon-size'));
  out.loadingRings = document.querySelectorAll('.g-spin__ring').length;
  out.loadingVisibleRings = Array.from(document.querySelectorAll('.g-spin__ring')).filter(function (el) { return getComputedStyle(el).display !== 'none'; }).length;

  const groups = document.querySelectorAll('.ds-btn-icon-group');
  out.groups = Array.from(groups).map(function (g) { const r = box(g); return { w: r.w, h: r.h, gap: cs(g, 'gap'), dir: cs(g, 'flex-direction') }; });

  const exSizes = document.querySelectorAll('#example-sizes .ds-btn-icon');
  out.exampleSizes = Array.from(exSizes).map(function (el) { const r = box(el); return { w: r.w, h: r.h, cls: el.className }; });

  const mobileBtn = q('[data-mode="mobile"] .ds-btn-icon');
  out.mobileBtn = mobileBtn ? { w: box(mobileBtn).w, h: box(mobileBtn).h, tap: getComputedStyle(mobileBtn, '::after').minWidth } : null;
  out.mobileRing = mobileBtn ? cs(mobileBtn, 'outline') : null;

  const secs = Array.from(document.querySelectorAll('main section')).map(function (s) { const r = box(s); return { h2: s.querySelector('h2') ? s.querySelector('h2').textContent.trim() : '', id: s.querySelector('h2') ? s.querySelector('h2').id : '', h: r.h, y: r.y }; });
  out.sections = secs;
  out.docHeight = document.documentElement.scrollHeight;
  out.font = document.fonts.check('16px Roboto');
  return out;
})()`;

try {
  if (!(await waitCdp(cdpPort))) throw new Error('CDP не поднялся');
  const page = await (await fetch(`http://127.0.0.1:${cdpPort}/json/new?about:blank`, { method: 'PUT' })).json();
  const cdp = new CDP(page.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const url = `http://127.0.0.1:${port}/${PAGE}?v=${Date.now()}`;
  await cdp.send('Page.navigate', { url });
  await sleep(1800);

  const metrics = await cdp.eval(MEASURE);
  fs.writeFileSync(path.join(OUT, 'probe.json'), JSON.stringify({ url, at: new Date().toISOString(), metrics }, null, 2), 'utf8');
  console.log(JSON.stringify(metrics, null, 1).slice(0, 4000));

  fs.mkdirSync(SHOTS, { recursive: true });
  async function shot(name, x, y, w, h) {
    const r = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x, y, width: w, height: h, scale: 1 } });
    fs.writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from(r.data, 'base64'));
    console.log('shot:', name, w + 'x' + h);
  }
  // зоны: матрица, ряд состояний, размеры, группа, мобильный
  // Проверка живого Loading: клик по триггеру → кольцо, disabled, aria-busy; через 1,6 с — обратно.
  const interact = await cdp.eval(`(async () => {
    const box = document.querySelector('[data-loading-target]');
    const btn = box.querySelector('.ds-btn-icon');
    const ring = box.querySelector('.g-spin__ring');
    const state = () => ({ ring: getComputedStyle(ring).display, disabled: btn.disabled, busy: btn.getAttribute('aria-busy') });
    const before = state();
    document.querySelector('[data-start-loading]').click();
    await new Promise((r) => setTimeout(r, 300));
    const during = state();
    await new Promise((r) => setTimeout(r, 1500));
    const after = state();
    return { before, during, after };
  })()`);
  fs.writeFileSync(path.join(OUT, 'probe-interact.json'), JSON.stringify(interact, null, 2), 'utf8');
  console.log('loading:', JSON.stringify(interact));

  for (const vp of [{ w: 1440, h: 900, tag: '1440' }, { w: 375, h: 812, tag: '375' }]) {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: vp.w, height: vp.h, deviceScaleFactor: 1, mobile: vp.w <= 500 });
    await cdp.send('Page.navigate', { url });
    await sleep(1400);
    const zones = await cdp.eval(`(() => {
      const pick = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.max(0, r.x - 8), y: r.y + window.scrollY - 8, w: Math.min(1200, r.width + 16), h: r.height + 16 }; };
      const inArticle = (id) => document.getElementById(id).closest('article').querySelector('.g-stage');
      const statesSec = document.getElementById('states').closest('section');
      const stages = statesSec.querySelectorAll('.g-stage');
      return {
        matrix: pick(document.querySelector('.g-mx')),
        states: pick(stages[0]),
        rings: pick(stages[1]),
        sizes: pick(inArticle('example-sizes')),
        group: pick(inArticle('example-group')),
        row: pick(inArticle('example-row')),
        toolbar: pick(inArticle('example-toolbar')),
        mobile: pick(document.getElementById('mobile').closest('section').querySelector('.g-stage')),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        doc: document.documentElement.scrollHeight
      };
    })()`);
    const overflow = zones.overflow; const doc = zones.doc;
    delete zones.overflow; delete zones.doc;
    console.log(`[${vp.tag}] переполнение ${overflow}px, высота ${doc}px`);
    for (const [k, z] of Object.entries(zones)) {
      if (z) await shot(vp.tag + '-' + k, z.x, z.y, Math.ceil(z.w), Math.ceil(z.h));
    }
  }
} finally {
  try { chrome.kill(); } catch { }
  try { server.close(); } catch { }
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch { }
}
