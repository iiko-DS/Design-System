#!/usr/bin/env node
// Baseline-замеры страниц прототипа: снимок метрик и сравнение после правок.
//
//   node tools/proto-baseline.mjs --dir ../../ProtoApp-Draft/VIT/Banners --save
//   node tools/proto-baseline.mjs --dir ../../ProtoApp-Draft/VIT/Banners --check
//
// Метрики: размеры страницы, ширины колонок таблиц, высоты строк, число переполнений,
// количество компонентных элементов. Снимок — .dsh/audit/baseline/<slug>.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser, startServer } from './lib/page-runner.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DS = path.resolve(HERE, '..');
const WORKSPACE = path.resolve(DS, '..');

const arg = (n, d) => {
  const i = process.argv.indexOf('--' + n);
  return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d;
};
const dirArg = arg('dir', null);
if (!dirArg) { console.error('нужен --dir <папка>'); process.exit(1); }

const dir = path.resolve(WORKSPACE, dirArg);
if (!fs.existsSync(dir)) { console.error('нет папки: ' + dir); process.exit(1); }

const slug = path.relative(WORKSPACE, dir).split(path.sep).join('-');
const baseDir = path.join(DS, '.dsh', 'audit', 'baseline');
const baseFile = path.join(baseDir, slug + '.json');

const METRICS = `(() => {
  const r = (v) => Math.round(v);
  const out = {
    title: document.title,
    width: document.documentElement.scrollWidth,
    height: document.documentElement.scrollHeight,
    overflow: [...document.querySelectorAll('body *')].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'auto').length,
    components: document.querySelectorAll('[class*="ds-"]').length,
    tables: [...document.querySelectorAll('table')].map(t => ({
      cols: [...t.querySelectorAll('thead th')].map(th => r(th.getBoundingClientRect().width)),
      rows: t.querySelectorAll('tbody tr').length
    })),
    rows: [...document.querySelectorAll('tbody tr')].slice(0, 25).map(row => r(row.getBoundingClientRect().height))
  };
  return out;
})()`;

const pages = fs.readdirSync(dir).filter((f) => f.endsWith('.html')).sort();
if (!pages.length) { console.error('страниц нет'); process.exit(1); }

const { server, port } = await startServer(WORKSPACE);
const browser = await openBrowser(arg('chrome', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'));

const current = {};
for (const f of pages) {
  const url = `http://127.0.0.1:${port}/${path.relative(WORKSPACE, path.join(dir, f)).split(path.sep).join('/')}`;
  try {
    await browser.goto(url);
    current[f] = await browser.eval(METRICS);
  } catch (e) {
    current[f] = { error: String(e).slice(0, 200) };
  }
}
browser.close();
server.close();

function diffPage(name, was, now) {
  const out = [];
  if (was.error || now.error) return [`${name}: ошибка замера`];
  for (const key of ['width', 'height', 'overflow', 'components']) {
    if (was[key] !== now[key]) out.push(`${name} · ${key}: ${was[key]} → ${now[key]}`);
  }
  const maxT = Math.max(was.tables.length, now.tables.length);
  for (let i = 0; i < maxT; i++) {
    const a = was.tables[i];
    const b = now.tables[i];
    if (!a || !b) { out.push(`${name} · таблица #${i + 1}: изменилось число таблиц`); continue; }
    if (a.rows !== b.rows) out.push(`${name} · таблица #${i + 1}: строк ${a.rows} → ${b.rows}`);
    if (a.cols.length !== b.cols.length) out.push(`${name} · таблица #${i + 1}: колонок ${a.cols.length} → ${b.cols.length}`);
    else a.cols.forEach((w, j) => { if (w !== b.cols[j]) out.push(`${name} · таблица #${i + 1}, колонка ${j + 1}: ширина ${w} → ${b.cols[j]}`); });
  }
  return out;
}

if (process.argv.includes('--save')) {
  fs.mkdirSync(baseDir, { recursive: true });
  fs.writeFileSync(baseFile, JSON.stringify({ savedAt: new Date().toISOString(), dir: path.relative(WORKSPACE, dir), pages: current }, null, 2));
  console.log(`baseline сохранён: ${path.relative(WORKSPACE, baseFile)} · страниц: ${pages.length}`);
} else if (process.argv.includes('--check')) {
  if (!fs.existsSync(baseFile)) { console.error('baseline нет — сначала --save'); process.exit(1); }
  const was = JSON.parse(fs.readFileSync(baseFile, 'utf8')).pages || {};
  const diffs = [];
  for (const f of pages) {
    if (!was[f]) { diffs.push(`${f}: новой страницы не было в baseline`); continue; }
    diffs.push(...diffPage(f, was[f], current[f]));
  }
  if (!diffs.length) { console.log('расхождений с baseline нет'); process.exitCode = 0; }
  else {
    console.log(`расхождений: ${diffs.length}`);
    for (const d of diffs) console.log(' · ' + d);
    process.exitCode = 2;
  }
} else {
  console.log(JSON.stringify(current, null, 2));
}
