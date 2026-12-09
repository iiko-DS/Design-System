// Единый вход проверок ДС (в духе harness): одна команда — вся картина.
// Запуск из Design-System: node tools/check-all.mjs [--quick] [--with-web]
// Отчёт: .ai/mobile-pages/runs/<дата>.json + latest.json (история прогонов).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'C:/Users/asukharev/GitHub/iiko-DS/Design-System';
const RUNS = path.join(ROOT, '.ai/mobile-pages/runs');
const args = process.argv.slice(2);
const quick = args.includes('--quick');
const withWeb = args.includes('--with-web');

const MOB = path.join(ROOT, 'components-mobile/components');
const dirs = fs.readdirSync(MOB, { withFileTypes: true }).filter((d) => d.isDirectory() && /_DS$/.test(d.name));
const rel = (d, file) => `components-mobile/components/${d.name}/${file}`;
const GUIDE_FILES = dirs.filter((d) => fs.existsSync(path.join(MOB, d.name, 'preview.html'))).map((d) => rel(d, 'preview.html'));
const STAND_FILES = dirs.filter((d) => fs.existsSync(path.join(MOB, d.name, 'demo.html'))).map((d) => rel(d, 'demo.html'));

const steps = [
  { id: 'tokens', title: 'Токены: сборка сходится', cmd: 'tools/tokens-build.mjs', args: ['--check'] },
  { id: 'contracts', title: 'Контракты компонентов', cmd: 'tools/contract-check.mjs', args: [] },
  { id: 'home-counts', title: 'Главная: счётчики гайдов и стендов из каталогов', cmd: 'tools/home-counts.mjs', args: ['--check'] },
  ...(quick ? [] : [
    { id: 'rules-guides', title: `Правила: гайды (${GUIDE_FILES.length} файлов)`, cmd: 'tools/rules-lint.mjs', args: ['--json', ...GUIDE_FILES.flatMap((f) => ['--file', f])], optional: true },
    { id: 'rules-stands', title: `Правила: стенды (${STAND_FILES.length} файлов)`, cmd: 'tools/rules-lint.mjs', args: ['--json', ...STAND_FILES.flatMap((f) => ['--file', f])], optional: true },
    { id: 'rules-patterns', title: 'Паттерны: текст, демо и лаборатория (все гайды)', cmd: 'tools/guides/check-patterns.mjs', args: [] },
    { id: 'pages-guides', title: 'Страницы: все гайды (4 ширины, консоль, якоря)', cmd: 'tools/check-pages.mjs', args: ['guide'] },
    { id: 'pages-stands', title: 'Страницы: все стенды (вкладки, таблица, ширины)', cmd: 'tools/check-pages.mjs', args: ['stand'] },
  ]),
  ...(withWeb ? [
    { id: 'web-guides', title: 'Веб-гайды: check-preview --all', cmd: 'tools/guides/check-preview.mjs', args: ['--all'], optional: true, timeout: 300000 },
  ] : []),
];

const results = [];
for (const s of steps) {
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [path.join(ROOT, s.cmd), ...s.args], {
    cwd: ROOT, encoding: 'utf8', timeout: s.timeout || 240000, maxBuffer: 16 * 1024 * 1024,
  });
  const out = ((r.stdout || '') + (r.stderr || '')).trim();
  const ok = r.status === 0;
  results.push({
    id: s.id, title: s.title, ok, optional: !!s.optional,
    ms: Date.now() - t0,
    tail: out.split('\n').slice(-6).join('\n').slice(0, 1200),
  });
  const mark = ok ? 'OK  ' : (s.optional ? 'WARN' : 'FAIL');
  console.log(mark + ' ' + s.title + '  (' + ((Date.now() - t0) / 1000).toFixed(1) + ' с)');
}

const failed = results.filter((r) => !r.ok && !r.optional);
const report = {
  at: new Date().toISOString(),
  mode: quick ? 'quick' : 'full',
  ok: failed.length === 0,
  failed: failed.map((r) => r.id),
  results,
};
fs.mkdirSync(RUNS, { recursive: true });
const stamp = report.at.replace(/[:.]/g, '-').slice(0, 19);
fs.writeFileSync(path.join(RUNS, stamp + '.json'), JSON.stringify(report, null, 2), 'utf8');
fs.writeFileSync(path.join(RUNS, 'latest.json'), JSON.stringify(report, null, 2), 'utf8');

console.log('\n' + (report.ok ? 'ИТОГ: всё зелёное' : 'ИТОГ: падают — ' + report.failed.join(', ')) + ' · отчёт: .ai/mobile-pages/runs/latest.json');
process.exit(report.ok ? 0 : 1);
