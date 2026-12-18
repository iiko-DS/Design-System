#!/usr/bin/env node
// Линтер инвариантов прототипа: правила из .dsh/rules/rules.json против живой страницы.
//
//   node tools/rules-lint.mjs --dir ../../ProtoApp-Draft/VIT/Banners
//   node tools/rules-lint.mjs --file components-web/components/Button_DS/demo.html
//   node tools/rules-lint.mjs --file <path> --json
//   node tools/rules-lint.mjs --file a.html --file b.html --json
//   node tools/rules-lint.mjs --files a.html,b.html --json
//
// Корень сервера — папка iiko-DS, чтобы относительные пути ../Design-System/... работали.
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

const rulesFile = path.join(DS, '.dsh', 'rules', 'rules.json');
const { rules } = JSON.parse(fs.readFileSync(rulesFile, 'utf8'));

const dirArg = arg('dir', null);
// Все --file (можно повторять) + --files a.html,b.html — один запуск Chrome на весь список.
const fileArgs = [];
for (let i = 2; i < process.argv.length - 1; i++) {
  if (process.argv[i] === '--file') fileArgs.push(process.argv[i + 1]);
}
const filesCsv = arg('files', null);
const asJson = process.argv.includes('--json');

let pages = [];
if (fileArgs.length || filesCsv) {
  const list = [...fileArgs, ...(filesCsv ? filesCsv.split(',') : [])].map((f) => f.trim()).filter(Boolean);
  pages = [...new Set(list.map((f) => path.resolve(WORKSPACE, f)))];
} else if (dirArg) {
  const dir = path.resolve(WORKSPACE, dirArg);
  if (!fs.existsSync(dir)) { console.error('нет папки: ' + dir); process.exit(1); }
  pages = fs.readdirSync(dir).filter((f) => f.endsWith('.html')).sort().map((f) => path.join(dir, f));
} else {
  console.error('нужен --dir <папка> или --file <страница>');
  process.exit(1);
}
if (!pages.length) { console.error('страницы не найдены'); process.exit(1); }

const rel = (abs) => path.relative(WORKSPACE, abs).split(path.sep).join('/');

const { server, port } = await startServer(WORKSPACE);
const browser = await openBrowser(arg('chrome', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'));

const report = [];
let errors = 0;
let warns = 0;

for (const page of pages) {
  const url = `http://127.0.0.1:${port}/${rel(page)}`;
  const pageReport = { page: rel(page), violations: [] };
  try {
    await browser.goto(url);
    for (const rule of rules) {
      let found = [];
      try { found = await browser.eval(rule.expr) || []; } catch (e) { found = ['проверка не выполнилась: ' + String(e).slice(0, 120)]; }
      if (found.length) {
        pageReport.violations.push({ id: rule.id, title: rule.title, severity: rule.severity, found });
        if (rule.severity === 'error') errors++; else warns++;
      }
    }
  } catch (e) {
    pageReport.violations.push({ id: 'load', title: 'страница не открылась', severity: 'error', found: [String(e).slice(0, 200)] });
    errors++;
  }
  report.push(pageReport);
}

browser.close();
server.close();

if (asJson) {
  console.log(JSON.stringify({ pages: report.length, errors, warns, report }, null, 2));
} else {
  console.log(`страниц: ${pages.length} · ошибок: ${errors} · предупреждений: ${warns}`);
  for (const p of report) {
    if (!p.violations.length) { console.log(`✓ ${p.page}`); continue; }
    console.log(`✗ ${p.page}`);
    for (const v of p.violations) {
      console.log(`   [${v.severity}] ${v.id} — ${v.title}`);
      for (const line of v.found.slice(0, 6)) console.log('      · ' + line);
      if (v.found.length > 6) console.log(`      …ещё ${v.found.length - 6}`);
    }
  }
}
process.exitCode = errors ? 1 : 0;
