// Замеры страницы-гайда в headless Chrome: computed-стили и габариты ключевых узлов.
// node .dsh/guides/radio-button/probe.mjs [width]
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const ROOT = path.resolve('.');
const pageRel = 'components-web/components/Radio-Button_DS/preview.html';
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

const port = await freePort(8911);
await new Promise((r) => server.listen(port, '127.0.0.1', r));
const cdpPort = await freePort(9360);
const profile = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'ds-probe-'));
const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', ['--headless=new', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });

const EXPR = `(async () => {
  const out = {};
  const r = (el) => { const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width * 100) / 100, h: Math.round(b.height * 100) / 100 }; };
  const cs = (el, props) => { const c = getComputedStyle(el); const o = {}; for (const p of props) o[p] = c[p]; return o; };

  const stageMatrix = document.querySelectorAll('.g-stage');
  const stateStage = Array.from(stageMatrix).find((s) => s.querySelector('.st-hover'));

  // 1. заморозка состояний: цвет ::after
  out.frozen = Array.from(stateStage.querySelectorAll('.ds-radio')).map((el) => {
    const after = getComputedStyle(el.querySelector('.ds-radio__box'), '::after');
    return { cls: el.className, bg: after.backgroundColor, w: after.width, h: after.height, display: after.display };
  });

  // 2. индикатор и подпись
  const scope = (id) => document.getElementById(id).closest('.g-example');
  const liveRadio = scope('example-one').querySelector('.ds-radio');
  out.liveRadio = { box: r(liveRadio), boxSize: cs(liveRadio.querySelector('.ds-radio__box'), ['width', 'height', 'color', 'backgroundImage']).width, gap: cs(liveRadio, ['gap']).gap, label: cs(liveRadio.querySelector('.ds-radio__label'), ['fontSize', 'lineHeight', 'letterSpacing', 'color']) };

  // 3. матрица лейблов: габариты витрины и слоты
  const vitrine = document.querySelector('.ds-radio-button-label');
  out.vitrine = { size: r(vitrine), form: r(vitrine.querySelector('.ds-radio-button-label__form')), icon: r(vitrine.querySelector('.ds-radio-button-label__icon')), text: r(vitrine.querySelector('.ds-radio-button-label__цвет-и-палитра')), textStyle: cs(vitrine.querySelector('.ds-radio-button-label__цвет-и-палитра'), ['fontSize', 'lineHeight', 'letterSpacing', 'color', 'backgroundColor']) };

  // 4. support: индент и зазор
  const grp3 = scope('example-error').querySelector('.ds-radio-group');
  const supportErr = grp3.querySelector('.ds-radio__support');
  out.supportError = { box: r(supportErr), cs: cs(supportErr, ['marginLeft', 'marginTop', 'fontSize', 'lineHeight', 'letterSpacing', 'color']) };
  const hint = document.querySelector('#sklad-hint');
  out.supportUp = { box: r(hint), cs: cs(hint, ['marginLeft', 'marginTop', 'marginBottom', 'letterSpacing', 'color']) };

  // 5. группы
  const g1 = scope('example-one').querySelector('.ds-radio-group');
  out.groupVertical = { size: r(g1), gap: cs(g1, ['gap', 'flexDirection']).gap, steps: Array.from(g1.querySelectorAll('.ds-radio')).map((el) => Math.round(el.getBoundingClientRect().height)) };
  const gh = scope('example-horizontal').querySelector('.ds-radio-group');
  out.groupHorizontal = { size: r(gh), gap: cs(gh, ['gap', 'flexDirection']).gap, items: Array.from(gh.querySelectorAll('.ds-radio')).map((el) => ({ w: Math.round(el.getBoundingClientRect().width), h: Math.round(el.getBoundingClientRect().height) })) };

  // 6. заголовок группы (Field label)
  const fl = document.querySelector('.ds-field-label');
  out.fieldLabel = { size: r(fl), cs: cs(fl, ['fontSize', 'lineHeight', 'fontWeight', 'color']) };

  // 7. ошибка: цвет support и индикатора
  const errLabel = grp3.querySelector('.ds-radio--error .ds-radio__box');
  out.errorRadio = { iconBg: getComputedStyle(errLabel).backgroundImage.slice(0, 60), supportColor: getComputedStyle(supportErr).color };

  // 8. disabled
  const dis = scope('example-disabled').querySelector('.ds-radio--disabled .ds-radio__box');
  out.disabled = { iconBg: getComputedStyle(dis).backgroundImage.slice(-40), labelColor: getComputedStyle(scope('example-disabled').querySelector('.ds-radio--disabled .ds-radio__label')).color };

  // 9. фокус: кольцо
  const focusProbe = scope('example-one').querySelector('.ds-radio__input');
  focusProbe.focus();
  const fb = scope('example-one').querySelector('.ds-radio__box');
  out.focus = cs(fb, ['outlineStyle', 'outlineWidth', 'outlineColor', 'outlineOffset']);

  // 10. шрифт и общее
  out.font = { roboto: document.fonts.check('14px Roboto'), docH: document.documentElement.scrollHeight, docW: document.documentElement.clientWidth };
  return out;
})()`;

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
  const res = await cdp.eval(EXPR);
  console.log(JSON.stringify(res, null, 2));
} finally {
  try { chrome.kill(); } catch {}
  try { server.close(); } catch {}
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}
