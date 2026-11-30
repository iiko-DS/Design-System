// Замеры страницы-гайда Button toggle (headless Chrome по CDP) + скриншоты зон.
// Запуск: node .dsh/guides/button-toggle/probe.mjs
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..', '..');
const PAGE = 'components-web/components/Button-Toggle_DS/preview.html';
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

const port = await freePort(8900);
await new Promise((r) => server.listen(port, '127.0.0.1', r));
const cdpPort = await freePort(9410);
const profile = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'ds-probe-'));
const chrome = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });

const MEASURE = `(() => {
  const cs = (el, p) => el ? getComputedStyle(el).getPropertyValue(p) : null;
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { w: +r.width.toFixed(2), h: +r.height.toFixed(2), x: +r.x.toFixed(1), y: +r.y.toFixed(1) }; };
  const q = (s, root) => (root || document).querySelector(s);
  const out = {};

  // корни и сегменты в матрице вариантов
  const mxRoots = Array.from(document.querySelectorAll('.g-mx .ds-button-toggle'));
  out.matrix = mxRoots.map(function (root) {
    const segs = Array.from(root.querySelectorAll('.ds-btn, .ds-btn-icon'));
    return {
      label: root.getAttribute('aria-label'),
      cls: root.className,
      root: box(root),
      pad: cs(root, 'padding-top') + '/' + cs(root, 'padding-right'),
      gap: cs(root, 'gap'),
      radius: cs(root, 'border-radius'),
      border: cs(root, 'border-top-width') + ' ' + cs(root, 'border-top-color'),
      bg: cs(root, 'background-color'),
      segs: segs.map(function (s) { const b = box(s); return { w: b.w, h: b.h, radius: cs(s, 'border-radius'), border: cs(s, 'border-top-width') + ' ' + cs(s, 'border-top-color') }; })
    };
  });

  // отдельные кнопки-сегменты: размеры и типовые цвета
  const mk = (cls, txt) => {
    const el = document.createElement('button'); el.type = 'button'; el.className = cls;
    if (txt) { const s = document.createElement('span'); s.className = 'ds-btn__label'; s.textContent = txt; el.appendChild(s); }
    else el.setAttribute('aria-label', 'x');
    document.body.appendChild(el);
    const b = box(el);
    const st = { w: b.w, h: b.h, pad: cs(el, 'padding-top') + '/' + cs(el, 'padding-left'), font: cs(el, 'font-size') + '/' + cs(el, 'line-height'), bg: cs(el, 'background-color'), color: cs(el, 'color'), border: cs(el, 'border-top-width') + ' ' + cs(el, 'border-top-color'), shadow: cs(el, 'box-shadow').slice(0, 48) };
    el.remove(); return st;
  };
  out.segments = {
    textM: mk('ds-btn ds-btn--m ds-btn--neutral ds-btn--text', 'Список'),
    textS: mk('ds-btn ds-btn--s ds-btn--neutral ds-btn--text', 'Список'),
    textXS: mk('ds-btn ds-btn--xs ds-btn--neutral ds-btn--text', 'Список'),
    iconM: mk('ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--text'),
    iconS: mk('ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--text'),
    iconXS: mk('ds-btn-icon ds-btn-icon--xs ds-btn-icon--neutral ds-btn-icon--text'),
    accentFilled: mk('ds-btn ds-btn--m ds-btn--accent ds-btn--filled', 'Список'),
    accentOutlined: mk('ds-btn ds-btn--m ds-btn--accent ds-btn--outlined', 'Список'),
    positiveFilled: mk('ds-btn ds-btn--m ds-btn--positive ds-btn--filled', 'Да'),
    warningFilled: mk('ds-btn ds-btn--m ds-btn--warning ds-btn--filled', 'Средний'),
    negativeFilled: mk('ds-btn ds-btn--m ds-btn--negative ds-btn--filled', 'Нет')
  };
  const dis = document.createElement('button'); dis.type = 'button'; dis.className = 'ds-btn ds-btn--m ds-btn--neutral ds-btn--text'; dis.disabled = true;
  dis.innerHTML = '<span class="ds-btn__label">Архив</span>'; document.body.appendChild(dis);
  out.segments.disabled = { h: box(dis).h, color: cs(dis, 'color'), bg: cs(dis, 'background-color') };
  dis.remove();

  out.icons = { masks: document.querySelectorAll('.material-icons[data-ds-icon]').length, all: document.querySelectorAll('.material-icons').length, box: box(q('.g-mx .ds-btn-icon .ds-icon-size')) };
  out.states = document.querySelectorAll('#states .ds-button-toggle').length;
  out.sections = Array.from(document.querySelectorAll('main section')).map(function (s) { const r = box(s); const h = s.querySelector('h2'); return { id: h ? h.id : '', h2: h ? h.textContent.trim() : '', h: r.h, y: r.y }; });
  out.docHeight = document.documentElement.scrollHeight;
  out.font = document.fonts.check('16px Roboto');

  // мобильный блок
  const mobRoot = q('.g-mobile-box .ds-button-toggle');
  if (mobRoot) {
    const segs = mobRoot.querySelectorAll('.ds-btn');
    out.mobile = {
      rootW: +mobRoot.getBoundingClientRect().width.toFixed(1),
      scrollW: mobRoot.scrollWidth,
      clientW: mobRoot.clientWidth,
      segH: +segs[0].getBoundingClientRect().height.toFixed(1),
      tap: getComputedStyle(segs[0], '::after').minWidth,
      overflowX: cs(mobRoot, 'overflow-x')
    };
  }
  const mobIconRoot = q('[aria-label="Мобильный M Icon"]');
  if (mobIconRoot) {
    const seg = mobIconRoot.querySelector('.ds-btn-icon');
    out.mobileIcon = { h: +seg.getBoundingClientRect().height.toFixed(1), w: +seg.getBoundingClientRect().width.toFixed(1) };
  }
  return out;
})()`;

try {
  if (!(await waitCdp(cdpPort))) throw new Error('CDP не поднялся');
  const page = await (await fetch(`http://127.0.0.1:${cdpPort}/json/new?about:blank`, { method: 'PUT' })).json();
  const cdp = new CDP(page.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const url = `http://127.0.0.1:${port}/${PAGE}?v=${Date.now()}`;
  await cdp.send('Page.navigate', { url });
  await sleep(1800);

  const metrics = await cdp.eval(MEASURE);
  fs.writeFileSync(path.join(OUT, 'probe.json'), JSON.stringify({ url, at: new Date().toISOString(), metrics }, null, 2), 'utf8');
  console.log(JSON.stringify(metrics, null, 1).slice(0, 6000));

  // ── Hover и Press: настоящая мышь по центру сегмента (Input.dispatchMouseEvent) ──
  const segPoint = (selector, index) => cdp.eval(`(() => {
    const root = document.querySelector('${selector}');
    const el = root.querySelectorAll('.ds-btn, .ds-btn-icon')[${index}];
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  })()`);
  const bgOf = (selector, index) => cdp.eval(`(() => {
    const root = document.querySelector('${selector}');
    const el = root.querySelectorAll('.ds-btn, .ds-btn-icon')[${index}];
    const s = getComputedStyle(el);
    return { bg: s.backgroundColor, color: s.color, border: s.borderTopColor };
  })()`);
  const mouse = (type, x, y, extra = {}) => cdp.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: 1, ...extra });

  const plain = '[aria-label="Невыбранный сегмент"]';
  const selOut = '[aria-label="Выбранный в Outlined"]';
  const p1 = await segPoint(plain, 0);
  const p2 = await segPoint(selOut, 0);
  const rest = { plain: await bgOf(plain, 0), selected: await bgOf(selOut, 0) };
  await mouse('mouseMoved', p1.x, p1.y);
  await sleep(280);
  const hover = await bgOf(plain, 0);
  await mouse('mouseMoved', p2.x, p2.y);
  await sleep(280);
  const hoverSelected = await bgOf(selOut, 0);
  await mouse('mouseMoved', p1.x, p1.y);
  await mouse('mousePressed', p1.x, p1.y);
  await sleep(280);
  const press = await bgOf(plain, 0);
  await mouse('mouseReleased', p1.x, p1.y);
  // фокус-кольцо: настоящий Tab до первого сегмента-кнопки
  await cdp.send('Runtime.evaluate', { expression: 'document.querySelector(".g-skip").focus()' });
  let focusInfo = null;
  for (let i = 0; i < 60; i++) {
    await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
    const info = await cdp.eval(`(() => { const el = document.activeElement; const s = el ? getComputedStyle(el) : null; return { cls: el ? (el.className || '') : '', tag: el ? el.tagName : '', outline: s ? s.outlineWidth + ' ' + s.outlineStyle + ' ' + s.outlineColor : null, offset: s ? s.outlineOffset : null }; })()`);
    if (info.cls.indexOf('ds-btn') !== -1) { focusInfo = info; break; }
  }
  fs.writeFileSync(path.join(OUT, 'probe-pseudo.json'), JSON.stringify({ rest, hover, hoverSelected, press, focusInfo }, null, 2), 'utf8');
  console.log('hover/press/focus:', JSON.stringify({ rest, hover, hoverSelected, press, focusInfo }));

  // ── клики: single / multiple / allow-none / disabled / keyboard ──
  const interact = await cdp.eval(`(async () => {
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    const info = (root) => {
      const segs = Array.from(root.querySelectorAll('[data-seg]'));
      return segs.map(s => ({ on: s.getAttribute('aria-pressed'), cls: s.className, bg: getComputedStyle(s).backgroundColor, color: getComputedStyle(s).color }));
    };
    const out = {};

    const modes = document.querySelector('[aria-label="Режим отображения"]');
    out.modesBefore = info(modes);
    modes.querySelectorAll('[data-seg]')[1].click();          // выбрать «Сетку»
    await wait(260);
    out.modesAfterSecond = info(modes);
    modes.querySelectorAll('[data-seg]')[1].click();          // повторный клик по выбранному — single, ничего не меняется
    await wait(260);
    out.modesAfterSelected = info(modes);

    const multi = document.querySelector('[data-multi]');
    out.multiBefore = info(multi);
    multi.querySelectorAll('[data-seg]')[2].click();          // третья метка — включить
    await wait(260);
    out.multiAfterOn = info(multi);
    multi.querySelectorAll('[data-seg]')[0].click();          // первая — снять
    await wait(260);
    out.multiAfterOff = info(multi);

    const none = document.querySelector('[data-allow-none]');
    out.noneBefore = info(none);
    none.querySelectorAll('[data-seg]')[0].click();
    await wait(260);
    out.noneAfterPick = info(none);
    none.querySelectorAll('[data-seg]')[0].click();
    await wait(260);
    out.noneAfterClear = info(none);

    const disRoot = document.querySelector('[aria-label="Просмотр, один вариант заблокирован"]');
    const disSeg = disRoot.querySelector('.ds-btn:disabled');
    disSeg.click();
    await wait(260);
    out.disabled = { pressed: disSeg.getAttribute('aria-pressed'), cls: disSeg.className, pointer: getComputedStyle(disSeg).pointerEvents, tabbable: !disSeg.disabled };
    return out;
  })()`);
  fs.writeFileSync(path.join(OUT, 'probe-interact.json'), JSON.stringify(interact, null, 2), 'utf8');
  console.log('interact:', JSON.stringify(interact).slice(0, 1200));

  // ── скриншоты зон ──
  fs.mkdirSync(SHOTS, { recursive: true });
  async function shot(name, x, y, w, h) {
    const r = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x, y, width: Math.ceil(w), height: Math.ceil(h), scale: 1 } });
    fs.writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from(r.data, 'base64'));
    console.log('shot:', name, Math.ceil(w) + 'x' + Math.ceil(h));
  }
  for (const vp of [{ w: 1440, h: 900, tag: '1440' }, { w: 375, h: 812, tag: '375' }]) {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: vp.w, height: vp.h, deviceScaleFactor: 1, mobile: vp.w <= 500 });
    await cdp.send('Page.navigate', { url });
    await sleep(1400);
    const zones = await cdp.eval(`(() => {
      const pick = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.max(0, r.x - 8), y: r.y + window.scrollY - 8, w: Math.min(1220, r.width + 16), h: r.height + 16 }; };
      const stageIn = (id) => { const a = document.getElementById(id).closest('article'); return a ? a.querySelector('.g-stage') : null; };
      const statesSec = document.getElementById('states').closest('section');
      const stg = statesSec.querySelectorAll('.g-stage');
      return {
        matrix: pick(document.querySelector('.g-mx')),
        states: pick(stg[0]),
        types: pick(stg[1]),
        modes: pick(stageIn('example-modes')),
        period: pick(stageIn('example-period')),
        multiple: pick(stageIn('example-multiple')),
        disable: pick(stageIn('example-disable')),
        sizes: pick(stageIn('example-sizes')),
        color: pick(stageIn('example-color')),
        mobile: pick(document.getElementById('mobile').closest('section').querySelector('.g-stage')),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        doc: document.documentElement.scrollHeight
      };
    })()`);
    const { overflow, doc } = zones;
    delete zones.overflow; delete zones.doc;
    console.log(`[${vp.tag}] переполнение ${overflow}px, высота ${doc}px`);
    for (const [k, z] of Object.entries(zones)) if (z) await shot(vp.tag + '-' + k, z.x, z.y, z.w, z.h);
  }
} finally {
  try { chrome.kill(); } catch { }
  try { server.close(); } catch { }
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch { }
}





