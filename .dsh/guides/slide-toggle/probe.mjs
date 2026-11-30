// Замеры страницы-гайда Slide toggle в headless Chrome.
// node .dsh/guides/slide-toggle/probe.mjs [width]
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const ROOT = path.resolve('.');
const pageRel = 'components-web/components/Slide-Toggle_DS/preview.html';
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

const port = await freePort(8912);
await new Promise((r) => server.listen(port, '127.0.0.1', r));
const cdpPort = await freePort(9361);
const profile = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'ds-probe-'));
const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', ['--headless=new', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });

const EXPR = `(async () => {
  const out = {};
  const r = (el) => { const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width * 100) / 100, h: Math.round(b.height * 100) / 100 }; };
  const cs = (el, props) => { const c = getComputedStyle(el); const o = {}; for (const p of props) o[p] = c[p]; return o; };
  const scope = (id) => document.getElementById(id).closest('.g-example');

  // 1. базовый: трек, кружок, строка, тексты
  const afterStyle = (el) => { const c = getComputedStyle(el, '::after'); return { width: c.width, height: c.height, left: c.left, top: c.top, transform: c.transform, borderRadius: c.borderRadius, backgroundColor: c.backgroundColor }; };
  const basic = scope('example-basic');
  const track = basic.querySelector('.ds-slide-toggle__track');
  const root = basic.querySelector('.ds-slide-toggle');
  out.basic = {
    root: r(root), row: r(basic.querySelector('.ds-slide-toggle__row')), track: r(track),
    trackStyle: cs(track, ['width','height','borderRadius','backgroundColor']),
    knob: afterStyle(track),
    gap: cs(basic.querySelector('.ds-slide-toggle__row'), ['gap']).gap,
    title: cs(basic.querySelector('.ds-slide-toggle__title'), ['fontSize','lineHeight','fontWeight','letterSpacing','color']),
    titleBox: r(basic.querySelector('.ds-slide-toggle__title'))
  };
  out.iconKnob = afterStyle(scope('example-icon').querySelector('.ds-slide-toggle__track'));

  // 2. support: отступ, зазор, шрифт, ширина
  const sup = scope('example-support');
  const supEl = sup.querySelector('.ds-slide-toggle__support');
  out.support = {
    root: r(sup.querySelector('.ds-slide-toggle')),
    row: r(sup.querySelector('.ds-slide-toggle__row')),
    support: r(supEl),
    pad: cs(supEl, ['paddingLeft','fontSize','lineHeight','letterSpacing','color']),
    rootGap: cs(sup.querySelector('.ds-slide-toggle'), ['gap']).gap
  };

  // 3. иконка
  const icon = scope('example-icon').querySelector('.ds-slide-toggle__icon');
  out.icon = { box: r(icon), color: getComputedStyle(icon).color, svg: r(icon.querySelector('svg')) };

  // 4. error / disabled
  out.error = { color: getComputedStyle(scope('example-error').querySelector('.ds-slide-toggle__support')).color };
  const dis = scope('example-disabled').querySelectorAll('.ds-slide-toggle--disabled');
  out.disabled = Array.from(dis).map((el) => ({ track: getComputedStyle(el.querySelector('.ds-slide-toggle__track')).backgroundColor, title: getComputedStyle(el.querySelector('.ds-slide-toggle__title')).color, knob: afterStyle(el.querySelector('.ds-slide-toggle__track')) }));
  const liveOn = document.getElementById('states').closest('section').querySelectorAll('.g-stage .ds-slide-toggle__input')[1];
  out.liveCheckedKnob = afterStyle(liveOn.nextElementSibling);

  // 5. матрица: заморозка Hover и Disable
  const m = document.getElementById('variants').closest('section');
  out.matrix = {
    cells: m.querySelectorAll('.g-matrix__cell').length,
    pointer: getComputedStyle(m.querySelector('.g-matrix__cell')).pointerEvents,
    tabindex: Array.from(m.querySelectorAll('.ds-slide-toggle__input')).map((i) => i.getAttribute('tabindex')),
    hoverOff: getComputedStyle(m.querySelectorAll('.snap-st-hover .ds-slide-toggle__track')[0]).backgroundColor,
    hoverOn: getComputedStyle(m.querySelectorAll('.snap-st-hover .ds-slide-toggle__input:checked + .ds-slide-toggle__track')[0]).backgroundColor,
    disableOff: getComputedStyle(m.querySelectorAll('.ds-slide-toggle--disabled .ds-slide-toggle__track')[0]).backgroundColor
  };

  // 6. фокус
  const fInput = basic.querySelector('.ds-slide-toggle__input');
  fInput.focus();
  out.focus = { active: document.activeElement === fInput, track: cs(track, ['outlineStyle','outlineWidth','outlineColor','outlineOffset']) };

  // 7. взаимодействие: клик по подписи, треку, иконке; disabled не переключается
  const clickTest = (el, input) => { const before = input.checked; el.click(); return { before, after: input.checked }; };
  const bInput = basic.querySelector('.ds-slide-toggle__input');
  out.clickTitle = clickTest(basic.querySelector('.ds-slide-toggle__title'), bInput);
  out.clickTrack = clickTest(basic.querySelector('.ds-slide-toggle__track'), bInput);
  const iInput = scope('example-icon').querySelector('.ds-slide-toggle__input');
  out.clickIcon = clickTest(scope('example-icon').querySelector('.ds-slide-toggle__icon'), iInput);
  const dInput = scope('example-disabled').querySelector('.ds-slide-toggle__input');
  const dBefore = dInput.checked;
  dInput.click();
  out.clickDisabled = { before: dBefore, after: dInput.checked, disabled: dInput.disabled };
  const oInput = scope('example-only').querySelector('.ds-slide-toggle__input');
  const oBefore = oInput.checked;
  scope('example-only').querySelector('.g-setting-row__label').click();
  out.clickOnlyLabel = { before: oBefore, after: oInput.checked, name: oInput.getAttribute('aria-labelledby') };

  // 8. мобильный пример
  const mob = document.querySelector('#mobile').closest('section').querySelector('.g-mobile');
  const mTrack = mob.querySelector('.ds-slide-toggle__track');
  const mRoot = mob.querySelector('.ds-slide-toggle');
  const mRow = mob.querySelector('.ds-slide-toggle__row');
  out.mobile = {
    mode: mob.getAttribute('data-mode'),
    root: r(mRoot), row: r(mRow), track: r(mTrack),
    trackStyle: cs(mTrack, ['width','height','borderRadius']),
    knob: afterStyle(mTrack)
  };

  // 9. общее
  out.page = { docH: document.documentElement.scrollHeight, docW: document.documentElement.clientWidth, scrollW: document.documentElement.scrollWidth };
  out.font = { roboto: document.fonts.check('14px Roboto') };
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
  // фокус-кольцо проверяем принудительным :focus-visible — программный .focus()
  // не всегда включает focus-visible, а правило живёт именно на нём
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const doc = await cdp.send('DOM.getDocument');
  const node = await cdp.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#example-basic ~ .g-stage .ds-slide-toggle__input' });
  await cdp.send('CSS.forcePseudoState', { nodeId: node.nodeId, forcedPseudoClasses: ['focus', 'focus-visible'] });
  res.focusForced = await cdp.eval(`(() => { const t = document.querySelector('#example-basic ~ .g-stage .ds-slide-toggle__track'); const c = getComputedStyle(t); return { outlineStyle: c.outlineStyle, outlineWidth: c.outlineWidth, outlineColor: c.outlineColor, outlineOffset: c.outlineOffset }; })()`);
  console.log(JSON.stringify(res, null, 2));
} finally {
  try { chrome.kill(); } catch {}
  try { server.close(); } catch {}
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}
