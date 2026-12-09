// Синхронизация меню слева у ВСЕХ страниц компонентов (стенды + гайды, мобильные + десктопные)
// с единым списком `tools/components-order.mjs`.
//   node tools/sync-menus.mjs          — переписать меню
//   node tools/sync-menus.mjs --check  — только проверить (код 1, если где-то расхождение)
// Отсутствующий компонент (нет demo.html/preview.html в этом слое) — пропускается;
// когда страница появится, пункт встанет на своё место по порядку списка.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMPONENT_ORDER, PAGE_KINDS } from './components-order.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DS = path.resolve(HERE, '..');
const LAYERS = ['components-web/components', 'components-mobile/components'];
const CHECK = process.argv.includes('--check');

function navBlock(items, title, current) {
  const body = items
    .map(([dir, label, file]) => `    <a href="../${dir}/${file}"${dir === current ? ' aria-current="page"' : ''}>${label}</a>`)
    .join('\n');
  return { body, title };
}

const changed = [];
const mismatched = [];
const stats = {};

// Порядок в каноне — строго от А до Я по названию компонента (правило заказчика 30.11.2026).
const labels = COMPONENT_ORDER.map(([, label]) => label);
const sorted = [...labels].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
const orderOk = labels.every((l, i) => l === sorted[i]);
const orderBreaks = labels.map((l, i) => (l === sorted[i] ? null : `${i + 1}: ${l} (должно быть ${sorted[i]})`)).filter(Boolean);

for (const layer of LAYERS) {
  stats[layer] = {};
  for (const kind of Object.keys(PAGE_KINDS)) {
    const { file, title } = PAGE_KINDS[kind];
    const present = COMPONENT_ORDER.filter(([dir]) => fs.existsSync(path.join(DS, layer, dir, file)));
    stats[layer][kind] = present.length;
    for (const [dir] of present) {
      const page = path.join(DS, layer, dir, file);
      const html = fs.readFileSync(page, 'utf8');
      const start = html.search(/<nav class="g-nav"[^>]*>/);
      if (start === -1) { mismatched.push(path.relative(DS, page) + ' — нет .g-nav'); continue; }
      const end = html.indexOf('</nav>', start);
      const openTag = html.slice(start, html.indexOf('>', start) + 1);
      const { body } = navBlock(present.map(([d, l]) => [d, l, file]), title, dir);
      const nav = `${openTag}\n    <p class="g-nav__title">${title}</p>\n${body}\n  `;
      const next = html.slice(0, start) + nav + html.slice(end);
      // сравниваем без учёта переводов строк: в файлах CRLF, меню собирается с LF
      if (next !== html && next.replace(/\r\n/g, '\n') !== html.replace(/\r\n/g, '\n')) {
        mismatched.push(path.relative(DS, page).replace(/\\/g, '/'));
        if (!CHECK) { fs.writeFileSync(page, next, 'utf8'); changed.push(path.relative(DS, page).replace(/\\/g, '/')); }
      }
    }
  }

  // Каталог раздела: меню тоже по канону (data-guide / data-stand сохраняются)
  const catalog = path.join(DS, layer, 'index.html');
  if (fs.existsSync(catalog)) {
    const html = fs.readFileSync(catalog, 'utf8');
    const start = html.search(/<nav class="g-nav"[^>]*>/);
    if (start !== -1) {
      const end = html.indexOf('</nav>', start);
      const openTag = html.slice(start, html.indexOf('>', start) + 1);
      const lines = [];
      let shown = 0;
      for (const [dir, label] of COMPONENT_ORDER) {
        const hasGuide = fs.existsSync(path.join(DS, layer, dir, 'preview.html'));
        const hasStand = fs.existsSync(path.join(DS, layer, dir, 'demo.html'));
        if (!hasGuide && !hasStand) continue;              // компонента нет в этом слое — пропускаем
        const target = hasGuide ? `preview.html` : `demo.html`;
        const dg = hasGuide ? `${dir}/preview.html` : '';
        const ds = hasStand ? `${dir}/demo.html` : '';
        lines.push(`    <a href="${dir}/${target}" data-guide="${dg}" data-stand="${ds}">${label}</a>`);
        shown++;
      }
      stats[layer].catalog = shown;
      const nav = `${openTag}\n    <p class="g-nav__title">Компоненты</p>\n${lines.join('\n')}\n  `;
      const next = html.slice(0, start) + nav + html.slice(end);
      if (next !== html && next.replace(/\r\n/g, '\n') !== html.replace(/\r\n/g, '\n')) {
        mismatched.push(path.relative(DS, catalog).replace(/\\/g, '/'));
        if (!CHECK) { fs.writeFileSync(catalog, next, 'utf8'); changed.push(path.relative(DS, catalog).replace(/\\/g, '/')); }
      }
    }
  }
}

const result = { mode: CHECK ? 'check' : 'write', orderAlphabetical: orderOk, orderBreaks, changed: changed.length, mismatched: mismatched.length, mismatchedFiles: mismatched, stats };
console.log(JSON.stringify(result, null, 1));
try {
  fs.writeFileSync(path.resolve(DS, '../_verify-tmp/sync-menus-result.json'), JSON.stringify(result, null, 1), 'utf8');
} catch { }
if (mismatched.length) {
  if (CHECK) process.exitCode = 1;
}
