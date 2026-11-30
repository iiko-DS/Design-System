// Замеры страницы через Chrome DevTools Protocol (без зависимостей).
//
// 1) Запустить Chrome:
//    chrome.exe --headless=new --no-sandbox --disable-gpu --remote-debugging-port=9335
//               --user-data-dir=<temp>\chrome-audit
// 2) node scripts/measure.mjs <url> <selector> [--port 9335] [--width 1440] [--height 1000]
//                               [--pseudo hover|active] [--wait 250] [--unhide] [--first]
//
// Печатает JSON: rect, computed-стили, позиции иконки/подписи, размер ::after.
import fs from 'node:fs';

const args = process.argv.slice(2);
const positional = args.filter(a => !a.startsWith('--'));
const [url, selector] = positional;
if (!url || !selector) {
  console.error('usage: node measure.mjs <url> <selector> [--port 9335] [--pseudo hover|active] [--unhide] [--first]');
  process.exit(1);
}
const flag = name => args.includes('--' + name);
const opt = (name, def) => {
  const i = args.indexOf('--' + name);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : def;
};
const port = Number(opt('port', 9335));
const width = Number(opt('width', 1440));
const height = Number(opt('height', 1000));
const wait = Number(opt('wait', 250));
const pseudo = opt('pseudo', '');

class CDP {
  constructor(wsUrl) { this.wsUrl = wsUrl; this.id = 0; this.pending = new Map(); this.events = []; }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = ev => {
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
  async waitEvent(method, timeout = 20000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const i = this.events.findIndex(e => e.method === method);
      if (i >= 0) return this.events.splice(i, 1)[0];
      await new Promise(r => setTimeout(r, 50));
    }
    throw new Error('timeout waiting ' + method);
  }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 800));
    return r.result.value;
  }
  close() { try { this.ws.close(); } catch {} }
}

const page = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
const cdp = new CDP(page.webSocketDebuggerUrl);
await cdp.connect();
await cdp.send('Page.enable');
await cdp.send('Runtime.enable');
await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
await cdp.send('Page.navigate', { url });
await cdp.waitEvent('Page.loadEventFired');
await new Promise(r => setTimeout(r, 600));

if (flag('unhide')) {
  await cdp.eval(`(() => { document.querySelectorAll('[hidden]').forEach(e => e.hidden = false); return true; })()`);
}

if (pseudo) {
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const doc = await cdp.send('DOM.getDocument', { depth: -1 });
  const q = await cdp.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector });
  if (!q.nodeId) throw new Error('selector not found: ' + selector);
  await cdp.send('CSS.forcePseudoState', { nodeId: q.nodeId, forcedPseudoClasses: pseudo === 'active' ? ['hover', 'active'] : ['hover'] });
  await new Promise(r => setTimeout(r, wait));
}

const selectorJson = JSON.stringify(selector);
const result = await cdp.eval(`(() => {
  const sel = ${selectorJson};
  const list = ${flag('first') ? 'Array.from(document.querySelectorAll(sel)).slice(0,1)' : 'Array.from(document.querySelectorAll(sel))'};
  const out = [];
  for (const el of list) {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const icon = el.querySelector('.ds-btn__icon, .ds-btn-icon__icon, [class*="__icon"]');
    const label = el.querySelector('.ds-btn__label, [class*="__label"]');
    const ir = icon && icon.getBoundingClientRect();
    const lr = label && label.getBoundingClientRect();
    const after = getComputedStyle(el, '::after');
    out.push({
      tag: el.tagName,
      cls: String(el.className || ''),
      text: (el.textContent || '').trim().slice(0, 60),
      attrs: [...el.attributes].map(a => a.name + '=' + a.value).join(' ').slice(0, 300),
      box: [+r.width.toFixed(2), +r.height.toFixed(2)],
      x: +(r.left + scrollX).toFixed(2),
      y: +(r.top + scrollY).toFixed(2),
      pad: cs.padding,
      gap: cs.columnGap,
      radius: cs.borderTopLeftRadius,
      font: cs.fontSize + '/' + cs.lineHeight + ' ' + cs.fontWeight + ' ls ' + cs.letterSpacing,
      bg: cs.backgroundColor,
      color: cs.color,
      border: cs.borderTopWidth + ' ' + cs.borderTopColor,
      shadow: cs.boxShadow,
      outline: cs.outline + ' offset ' + cs.outlineOffset,
      icon: ir && { x: +(ir.left - r.left).toFixed(2), y: +(ir.top - r.top).toFixed(2), w: +ir.width.toFixed(2), h: +ir.height.toFixed(2), color: getComputedStyle(icon).color },
      label: lr && { x: +(lr.left - r.left).toFixed(2), y: +(lr.top - r.top).toFixed(2), w: +lr.width.toFixed(2), h: +lr.height.toFixed(2) },
      after: { content: after.content, w: after.width, h: after.height, minW: after.minWidth, minH: after.minHeight },
      overflow: { x: el.scrollWidth - el.clientWidth, y: el.scrollHeight - el.clientHeight }
    });
  }
  return { count: list.length, items: out };
})()`);

console.log(JSON.stringify(result, null, 1));
cdp.close();
