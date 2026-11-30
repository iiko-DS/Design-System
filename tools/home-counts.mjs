// Счётчики на главной ДС — из фактических карточек каталогов.
// Каталог = источник: components-web/components/index.html (десктоп),
// components-mobile/components/index.html (мобайл). Гайд = карточка *preview.html,
// стенд = карточка *demo.html. Скрипт переписывает числа в двух карточках
// Design-System/index.html (элементы .home-card__num по порядку: гайды, стенды).
//
// Запуск из Design-System:
//   node tools/home-counts.mjs           — переписать числа
//   node tools/home-counts.mjs --check   — только проверить (код 1 при расхождении)
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'C:/Users/asukharev/GitHub/iiko-DS/Design-System';
const HOME = path.join(ROOT, 'index.html');
const CATALOGS = {
  web: path.join(ROOT, 'components-web/components/index.html'),
  mobile: path.join(ROOT, 'components-mobile/components/index.html'),
};

function countCards(file) {
  const html = fs.readFileSync(file, 'utf8');
  const grid = (name) => {
    const start = html.indexOf(`data-grid="${name}"`);
    if (start < 0) return 0;
    const end = html.indexOf('</ul>', start);
    const block = html.slice(start, end < 0 ? html.length : end);
    return (block.match(/idx-card__link" href="[^"]*(?:preview|demo)\.html"/g) || []).length;
  };
  const guides = (html.match(/idx-card__link" href="[^"]*preview\.html"/g) || []).length;
  const stands = (html.match(/idx-card__link" href="[^"]*demo\.html"/g) || []).length;
  return { guides, stands, guidesGrid: grid('guides'), standsGrid: grid('stands') };
}

const plural = (n, one, few, many) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};

const counts = {};
for (const [k, f] of Object.entries(CATALOGS)) counts[k] = countCards(f);

const label = (k) => ({
  guides: `${counts[k].guides} ${plural(counts[k].guides, 'гайд', 'гайда', 'гайдов')}`,
  stands: `${counts[k].stands} ${plural(counts[k].stands, 'стенд', 'стенда', 'стендов')}`,
});

let home = fs.readFileSync(HOME, 'utf8');
const before = home;
let mismatches = [];

for (const key of ['web', 'mobile']) {
  const anchor = key === 'web' ? 'components-web/components/index.html#guides' : 'components-mobile/components/index.html#guides';
  const at = home.indexOf(`class="idx-card home-card" href="${anchor}"`);
  if (at < 0) { console.error('не найдена карточка ' + key + ' на главной'); process.exit(2); }
  const cardEnd = home.indexOf('</a>', at);
  let block = home.slice(at, cardEnd);
  const orig = block;
  let idx = 0;
  block = block.replace(/<span class="home-card__num">[^<]*<\/span>/g, () => {
    const txt = idx++ === 0 ? label(key).guides : label(key).stands;
    return `<span class="home-card__num">${txt}</span>`;
  });
  if (block === orig) mismatches.push(key);
  home = home.slice(0, at) + block + home.slice(cardEnd);
}

const changed = home !== before;
const report = ['web  ' + label('web').guides + ' / ' + label('web').stands, 'mobile  ' + label('mobile').guides + ' / ' + label('mobile').stands];

if (process.argv.includes('--check')) {
  console.log(report.join('\n'));
  if (changed) { console.log('ГЛАВНАЯ УСТАРЕЛА: числа не совпадают с каталогами'); process.exit(1); }
  console.log('OK: счётчики главной совпадают с каталогами');
} else {
  if (changed) { fs.writeFileSync(HOME, home, 'utf8'); console.log(report.join('\n') + '\nобновлено: index.html'); }
  else console.log(report.join('\n') + '\nбез изменений: index.html актуален');
}
