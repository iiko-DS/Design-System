// cdp_check.mjs — проверка собранной HTML-страницы ДС без Playwright: системный Chrome + CDP.
// Node 22+ (встроенный WebSocket), никаких npm-пакетов.
//
//   node cdp_check.mjs <url|путь.html> [--probe probe.js] [--width 1440] [--height 1200] [--no-reload]
//
// Без --probe печатает базовую сводку: заголовок, переполнение по ширине, ошибки консоли.
// С --probe: содержимое файла выполняется в странице как async-выражение (return — то, что нужно
// напечатать); промис дожидается. Перед замером страница перезагружается, иначе она сохраняет
// состояние от прошлого запуска (кнопки остаются нажатыми, поля — заполненными) и «начальное»
// состояние врёт.
//
// Пример probe.js — замер кнопок и живых сценариев:
//   const q = s => document.querySelector(s), cs = e => getComputedStyle(e);
//   const out = {};
//   out.m = Math.round(q('.ds-btn--m').getBoundingClientRect().height);
//   const lb = q('[data-loading]'); lb.click();
//   await new Promise(r => setTimeout(r, 150));
//   out.loading = { cls: lb.className, disabled: lb.disabled,
//                   spinner: cs(lb, '::after').width,   // ПСЕВДОЭЛЕМЕНТ: второй аргумент обязателен
//                   w: Math.round(lb.getBoundingClientRect().width) };
//   return out;

import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const argv = process.argv.slice(2);
const opt = (name, def) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : def; };
let target = argv.find(a => !a.startsWith('--') && argv[argv.indexOf(a) - 1] !== '--probe'
  && argv[argv.indexOf(a) - 1] !== '--width' && argv[argv.indexOf(a) - 1] !== '--height');
if (!target) { console.error('usage: node cdp_check.mjs <url|path.html> [--probe p.js] [--width 1440] [--height 1200] [--no-reload]'); process.exit(2); }
const url = /^[a-z]+:\/\//i.test(target) ? target : pathToFileURL(target).href;
const probePath = opt('--probe', null);
const width = opt('--width', '1440');
const height = opt('--height', '1200');
const reload = !argv.includes('--no-reload');
const PORT = Number(opt('--port', 9333));

const CHROME_CANDIDATES = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);

const { existsSync } = await import('node:fs');
const chrome = CHROME_CANDIDATES.find(p => existsSync(p));
if (!chrome) { console.error('chrome not found — set CHROME=/path/to/chrome'); process.exit(2); }

const profile = mkdtempSync(join(tmpdir(), 'cdp-profile-'));
const child = spawn(chrome, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  `--window-size=${width},${height}`, url,
], { stdio: 'ignore' });

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function findPage() {
  for (let i = 0; i < 80; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find(t => t.type === 'page' && /^(file|https?):/.test(t.url));
      if (page) return page;
    } catch { /* порт ещё не поднялся */ }
    await sleep(250);
  }
  throw new Error('CDP did not answer on port ' + PORT);
}

const page = await findPage();
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
const errors = [];
ws.addEventListener('message', ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
  if (m.method === 'Runtime.exceptionThrown') errors.push('EXCEPTION: ' + (m.params.exceptionDetails.text || ''));
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push('LOG: ' + m.params.entry.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
    errors.push('CONSOLE: ' + m.params.args.map(a => a.value ?? a.description).join(' '));
  }
});
await new Promise(r => ws.addEventListener('open', r));
const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });

await send('Runtime.enable');
await send('Log.enable');
await send('Page.enable');
if (reload) { await send('Page.reload', { ignoreCache: true }); await sleep(1500); }
else { await sleep(800); }

const expr = probePath
  ? readFileSync(probePath, 'utf8')
  : `(() => { const se = document.scrollingElement;
      return { title: document.title, viewport: se.clientWidth, scrollWidth: se.scrollWidth,
               overflowX: se.scrollWidth > se.clientWidth + 1,
               sections: [...document.querySelectorAll('section[id], .panel[id]')].map(s => s.id) }; })()`;

const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
if (r.result?.exceptionDetails) {
  console.log('PROBE EXCEPTION: ' + JSON.stringify(r.result.exceptionDetails, null, 1));
} else {
  console.log(JSON.stringify(r.result.result.value, null, 1));
}
console.log('\n=== CONSOLE / ERRORS ===\n' + (errors.length ? errors.join('\n') : 'none'));
ws.close();

// гасим свой инстанс целиком (не трогая браузер юзера — у него другой профиль)
child.kill();
if (process.platform === 'win32') {
  spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
}
process.exit(0);
