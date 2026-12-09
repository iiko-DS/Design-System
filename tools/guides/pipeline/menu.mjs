// Меню гайдов (R73) и каталог: единый список во всех гайдах + пункт и карточка в каталоге.
import fs from 'node:fs';
import path from 'node:path';
import { MOB } from './queue.mjs';
import { esc, stripTags } from './lib.mjs';

// Все страницы-гайды: папки с preview.html, имя — из шапки «Имя — мобильный гайд».
export function guideList(extra) {
  const list = [];
  for (const d of fs.readdirSync(MOB, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const f = path.join(MOB, d.name, 'preview.html');
    if (!fs.existsSync(f)) continue;
    const html = fs.readFileSync(f, 'utf8');
    const t = (html.match(/class="g-topbar__title">([^<]*)</) || [])[1] || d.name;
    list.push({ folder: d.name, name: stripTags(t).replace(/\s*—\s*мобильный гайд\s*$/, '') });
  }
  if (extra && !list.some((x) => x.folder === extra.folder)) list.push({ folder: extra.folder, name: extra.name });
  list.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  return list;
}

export function navHTML(currentFolder, extra) {
  const items = guideList(extra)
    .map((g) => {
      const cur = g.folder === currentFolder ? ' aria-current="page"' : '';
      return `    <a href="../${g.folder}/preview.html"${cur}>${esc(g.name)}</a>`;
    })
    .join('\n');
  return `<nav class="g-nav" aria-label="Гайды компонентов">\n    <p class="g-nav__title">Компоненты · гайд</p>\n${items}\n  </nav>`;
}

// Переписать меню во ВСЕХ гайдах (новый компонент появляется у всех).
export function syncMenus(extra) {
  const list = guideList(extra);
  let changed = 0;
  for (const g of list) {
    const f = path.join(MOB, g.folder, 'preview.html');
    const html = fs.readFileSync(f, 'utf8');
    const next = html.replace(/<nav class="g-nav"[\s\S]*?<\/nav>/, navHTML(g.folder, extra));
    if (next !== html) { fs.writeFileSync(f, next, 'utf8'); changed++; }
  }
  return { guides: list.length, changed };
}

// Каталог: пункт меню, карточка гайда, счётчики.
export function updateCatalog({ folder, name, lead, thumb }) {
  const f = path.join(MOB, 'index.html');
  let html = fs.readFileSync(f, 'utf8');

  // 1. пункт меню: href → preview.html, data-guide → preview.html
  const navRe = new RegExp(`<a href="${folder}/demo\\.html" data-guide="" data-stand="${folder}/demo\\.html">([^<]*)</a>`);
  if (navRe.test(html)) {
    html = html.replace(navRe, `<a href="${folder}/preview.html" data-guide="${folder}/preview.html" data-stand="${folder}/demo.html">$1</a>`);
  } else if (!html.includes(`data-guide="${folder}/preview.html"`)) {
    throw new Error('В каталоге не найден пункт меню: ' + folder);
  }

  // 2. карточка в сетке гайдов — по алфавиту
  const gridStart = html.indexOf('data-grid="guides"');
  if (gridStart < 0) throw new Error('В каталоге нет сетки гайдов');
  const gridEnd = html.indexOf('</ul>', gridStart);
  let grid = html.slice(gridStart, gridEnd);
  if (!grid.includes(`href="${folder}/preview.html"`)) {
    const card = `<li class="idx-card"><a class="idx-card__link" href="${folder}/preview.html">` +
      `<span class="idx-card__preview"><span class="idx-pv">${thumb}</span></span>` +
      `<h3 class="idx-card__name">${esc(name)}</h3>` +
      `<p class="idx-card__lead">${esc(lead)}</p>` +
      `</a></li>`;
    const cards = [...grid.matchAll(/<li class="idx-card">[\s\S]*?<\/li>/g)];
    let at = -1;
    for (const c of cards) {
      const nm = stripTags((c[0].match(/idx-card__name">([\s\S]*?)<\/h3>/) || [])[1] || '');
      if (nm.localeCompare(name, 'ru') > 0) { at = c.index; break; }
    }
    if (at < 0) at = grid.lastIndexOf('</ul>') >= 0 ? grid.lastIndexOf('</ul>') : grid.length;
    grid = grid.slice(0, at) + card + grid.slice(at);
    html = html.slice(0, gridStart) + grid + html.slice(gridEnd);
  }

  // 3. счётчики: количество карточек гайдов
  const g2 = html.indexOf('data-grid="guides"');
  const seg = html.slice(g2, html.indexOf('</ul>', g2));
  const gCount = (seg.match(/<li class="idx-card">/g) || []).length;
  html = html.replace(/Компонентов: \d+ · у каждого есть гайд/g, `Компонентов: ${gCount} · у каждого есть гайд`);
  html = html.replace(/у \d+ компонентов есть гайд/g, `у ${gCount} компонентов есть гайд`);

  fs.writeFileSync(f, html, 'utf8');
  return { guides: gCount };
}
