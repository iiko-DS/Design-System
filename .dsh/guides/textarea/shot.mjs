// Замеры и снимки страницы-гайда Textarea.
// Запуск: node .dsh/guides/textarea/shot.mjs [ширина]
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(process.cwd());
const REL = 'components-web/components/Textarea_DS/preview.html';
const OUT = path.join(ROOT, '.dsh', 'guides', 'textarea', 'shots');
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
  async eval(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 800)); return r.result.value; }
}

const MEASURE = `(() => {
  const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.left * 10) / 10, y: Math.round(r.top * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 }; };
  const CS = (el) => { if (!el) return null; const c = getComputedStyle(el); return { pad: c.paddingTop + ' ' + c.paddingRight + ' ' + c.paddingBottom + ' ' + c.paddingLeft, bg: c.backgroundColor, border: c.borderTopColor, radius: c.borderTopLeftRadius, fs: c.fontSize, lh: c.lineHeight, ls: c.letterSpacing, color: c.color, height: c.height }; };
  const q = (s) => document.querySelector(s);
  const sec = (id) => document.getElementById(id).closest('section');
  const out = {};

  /* клетка матрицы Populated Default (раздел 3) */
  const popRoot = sec('variants').querySelectorAll('.g-mx > div')[1].querySelector('.ds-textarea');
  const popFrame = popRoot && popRoot.querySelector('.ds-textarea__input-frame');
  const popContent = popRoot && popRoot.querySelector('.ds-textarea__input-content');
  const popSupport = popRoot && popRoot.querySelector('.ds-textarea__support');
  const popScroll = popRoot && popRoot.querySelector('.ds-scroll');
  out.populated = { root: R(popRoot), frame: R(popFrame), frameCS: CS(popFrame), content: R(popContent), support: R(popSupport), scroll: R(popScroll), scrollCS: CS(popScroll) };

  /* клетка Empty Default */
  const emptyRoot = sec('variants').querySelectorAll('.g-mx > div')[0].querySelector('.ds-textarea');
  out.empty = { root: R(emptyRoot), frame: R(emptyRoot.querySelector('.ds-textarea__input-frame')), frameCS: CS(emptyRoot.querySelector('.ds-textarea__input-frame')), content: R(emptyRoot.querySelector('.ds-textarea__input-content')) };

  /* живое поле из примера 1 (Empty) */
  const live1 = document.getElementById('ta-comment').closest('.ds-textarea');
  out.liveEmpty = { root: R(live1), frame: R(live1.querySelector('.ds-textarea__input-frame')), content: R(live1.querySelector('.ds-textarea__input-content')), field: R(document.getElementById('ta-comment')), capHidden: getComputedStyle(document.querySelector('label[for="ta-comment"]')).position };

  /* живое поле из примера 2 (Populated) */
  const live2 = document.getElementById('ta-note').closest('.ds-textarea');
  out.livePop = { root: R(live2), frame: R(live2.querySelector('.ds-textarea__input-frame')), content: R(live2.querySelector('.ds-textarea__input-content')), field: R(document.getElementById('ta-note')), cap: R(live2.querySelector('.g-ta__cap')) };

  /* длинный текст: рамка не растёт, полоса и ползунок */
  const liveLong = document.getElementById('ta-long').closest('.ds-textarea');
  const strip = liveLong.querySelector('.ds-scroll');
  const knob = liveLong.querySelector('.ds-scroll__knob');
  out.longText = { frame: R(liveLong.querySelector('.ds-textarea__input-frame')), fieldScrollH: document.getElementById('ta-long').scrollHeight, fieldClientH: document.getElementById('ta-long').clientHeight, strip: R(strip), stripHidden: strip.hidden, knob: R(knob) };

  /* disabled */
  const dis = document.getElementById('ta-dis-filled').closest('.ds-textarea');
  out.disabled = { frameCS: CS(dis.querySelector('.ds-textarea__input-frame')), fieldColor: getComputedStyle(document.getElementById('ta-dis-filled')).color, rootColor: getComputedStyle(dis).color };

  /* подпись 12/16, поддержка 12/16 */
  out.caption = CS(document.querySelector('label[for="ta-note"]'));
  const sup = document.getElementById('ta-note-support');
  out.support = { cs: CS(sup), box: R(sup.parentElement), scrollW: sup.parentElement.scrollWidth, clientW: sup.parentElement.clientWidth };

  /* ошибка: рамка красная (обвязка), фокус её не перекрашивает */
  out.error = { frame: CS(document.getElementById('ta-err').closest('.ds-textarea').querySelector('.ds-textarea__input-frame')) };

  /* мобильный пример */
  const mob = document.querySelector('[data-mode="mobile"] .ds-textarea');
  out.mobile = { root: R(mob), frame: R(mob.querySelector('.ds-textarea__input-frame')), frameCS: CS(mob.querySelector('.ds-textarea__input-frame')), field: R(mob.querySelector('.ds-textarea__field')), support: R(mob.querySelector('.ds-textarea__support')) };

  /* общее */
  out.doc = { h: document.documentElement.scrollHeight, w: document.documentElement.clientWidth, over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  out.fonts = document.fonts.check('16px Roboto');
  return out;
})()`;

const port = await freePort(8902);
await new Promise((r) => server.listen(port, '127.0.0.1', r));
const cdpPort = await freePort(9352);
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
  /* headless без фокуса документа не рассылает focus/blur — включаем эмуляцию фокуса */
  await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true }).catch(() => { });

  const width = Number(process.argv[2] || 1440);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width <= 500 });
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: width <= 500, maxTouchPoints: width <= 500 ? 5 : 1 });
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/${REL}?v=${Date.now()}` });
  await sleep(1800);

  try {
    const topShot = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: 1100, scale: 1 } });
    fs.writeFileSync(path.join(OUT, `${width}-00-top.png`), Buffer.from(topShot.data, 'base64'));
    console.log(`00-top ${width}×1100`);
  } catch (e) { console.log('top shot fail: ' + e.message); }
  const m = await cdp.eval(MEASURE);
  console.log(JSON.stringify(m, null, 2));

  /* живая проверка: фокус, ввод, полоса */
  const live = await cdp.eval(`(async () => {
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    const f = document.getElementById('ta-comment');
    const root = f.closest('.ds-textarea');
    const frame = root.querySelector('.ds-textarea__input-frame');
    const out = {};
    out.emptyBefore = { h: Math.round(frame.getBoundingClientRect().height), cap: getComputedStyle(document.querySelector('label[for="ta-comment"]')).position };
    f.focus(); await wait(60);
    out.focused = {
      h: Math.round(frame.getBoundingClientRect().height),
      capPos: getComputedStyle(document.querySelector('label[for="ta-comment"]')).position,
      border: getComputedStyle(frame).borderTopColor,
      cls: root.className,
      placeholder: f.placeholder
    };
    /* ввод 12 строк */
    f.value = Array.from({length: 12}, (_, i) => 'строка ' + (i + 1)).join('\\n');
    f.dispatchEvent(new Event('input', { bubbles: true }));
    await wait(120);
    const strip = root.querySelector('.ds-scroll');
    out.typed = {
      h: Math.round(frame.getBoundingClientRect().height),
      scrollH: f.scrollHeight, clientH: f.clientHeight,
      stripHidden: strip.hidden, stripBox: strip.getBoundingClientRect().height,
      knob: Math.round(root.querySelector('.ds-scroll__knob').getBoundingClientRect().height),
      scrollTop: f.scrollTop
    };
    /* колесо над полем */
    f.scrollTop = 0;
    f.dispatchEvent(new WheelEvent('wheel', { deltaY: 120, bubbles: true }));
    await wait(60);
    out.afterWheel = { scrollTop: f.scrollTop };
    /* blur с текстом — остаётся Populated */
    f.blur(); await wait(60);
    out.blur = { cls: root.className, capPos: getComputedStyle(document.querySelector('label[for="ta-comment"]')).position };
    /* очистка — снова Empty, полоса скрыта */
    f.value = ''; f.dispatchEvent(new Event('input', { bubbles: true })); await wait(120);
    out.cleared = { cls: root.className, h: Math.round(frame.getBoundingClientRect().height), stripHidden: strip.hidden, placeholder: f.placeholder };
    /* disabled: фокус не ставится */
    const d = document.getElementById('ta-dis-filled'); d.focus();
    out.disabledFocus = document.activeElement === d;
    return out;
  })()`);
  console.log('LIVE ' + JSON.stringify(live, null, 2));

  /* настоящая прокрутка колесом над длинным полем (Input.dispatchMouseEvent) */
  await cdp.eval(`(() => {
    const f = document.getElementById('ta-long');
    const abs = f.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: Math.max(0, abs - 320), behavior: 'instant' });
    return true;
  })()`);
  await sleep(400);
  const wheelBox = await cdp.eval(`(() => {
    const r = document.getElementById('ta-long').getBoundingClientRect();
    return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), rectTop: Math.round(r.top), scrollY: Math.round(window.scrollY) };
  })()`);
  const before = await cdp.eval(`({ top: document.getElementById('ta-long').scrollTop, knob: Math.round(document.getElementById('example-scroll').closest('.g-example').querySelector('.ds-scroll__knob').getBoundingClientRect().top) })`);
  for (let i = 0; i < 4; i++) {
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: wheelBox.x, y: wheelBox.y, deltaX: 0, deltaY: 120, button: 'none', pointerType: 'mouse' });
    await sleep(120);
  }
  const after = await cdp.eval(`({ top: document.getElementById('ta-long').scrollTop, knob: Math.round(document.getElementById('example-scroll').closest('.g-example').querySelector('.ds-scroll__knob').getBoundingClientRect().top), stripHidden: document.getElementById('example-scroll').closest('.g-example').querySelector('.ds-scroll').hidden })`);
  console.log('WHEEL box=' + JSON.stringify(wheelBox) + ' before=' + JSON.stringify(before) + ' after=' + JSON.stringify(after));
  await cdp.eval(`window.scrollTo(0, 0)`);

  /* живой hover: наводим мышь на рамку поля примера 2 и читаем фон/рамку */
  await cdp.eval(`(() => {
    const f = document.getElementById('ta-note');
    const abs = f.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: Math.max(0, abs - 320), behavior: 'instant' });
    return true;
  })()`);
  await sleep(300);
  const hoverBox = await cdp.eval(`(() => {
    const r = document.getElementById('ta-note').closest('.ds-textarea').querySelector('.ds-textarea__input-frame').getBoundingClientRect();
    return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
  })()`);
  const beforeHover = await cdp.eval(`(() => { const c = getComputedStyle(document.getElementById('ta-note').closest('.ds-textarea').querySelector('.ds-textarea__input-frame')); return { bg: c.backgroundColor, border: c.borderTopColor }; })()`);
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: hoverBox.x, y: hoverBox.y, button: 'none', pointerType: 'mouse' });
  await sleep(250);
  const afterHover = await cdp.eval(`(() => { const c = getComputedStyle(document.getElementById('ta-note').closest('.ds-textarea').querySelector('.ds-textarea__input-frame')); return { bg: c.backgroundColor, border: c.borderTopColor }; })()`);
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5, button: 'none', pointerType: 'mouse' });
  await sleep(200);
  console.log('HOVER before=' + JSON.stringify(beforeHover) + ' after=' + JSON.stringify(afterHover));
  await cdp.eval(`window.scrollTo(0, 0)`);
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
