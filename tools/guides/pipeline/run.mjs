// Пайплайн гайда «только паттерны»: ИНПУТЫ → СБОРКА → МЕНЮ → ПРОВЕРКА → ОТЧЁТ.
//
//   node tools/guides/pipeline/run.mjs select     — один компонент
//   node tools/guides/pipeline/run.mjs --next     — первый из очереди без PASS
//   node tools/guides/pipeline/run.mjs --list     — состояние очереди
import fs from 'node:fs';
import path from 'node:path';
import { QUEUE, entryOf, STATUS, MOB } from './queue.mjs';
import { labPatterns, standInfo } from './lib.mjs';
import { applyOverrides } from './text-overrides.mjs';
import { renderPage, renderCard } from './shell.mjs';
import { syncMenus, updateCatalog } from './menu.mjs';
import { staticCheck, liveCheck } from './verify.mjs';

const arg = process.argv[2] || '--list';

function readStatus(slug) {
  const f = path.join(STATUS, slug + '.json');
  if (!fs.existsSync(f)) return null;
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; }
}

function printQueue() {
  console.log('Очередь (R70):');
  QUEUE.forEach((c, i) => {
    const st = readStatus(c.slug);
    const mark = st ? (st.pass ? 'PASS' : 'FAIL') : '—';
    console.log(`  ${String(i + 1).padStart(2)}. ${c.name.padEnd(18)} ${mark}${st && st.date ? '  ' + st.date : ''}`);
  });
}

async function build(slug) {
  const entry = entryOf(slug);
  if (!entry) throw new Error('Нет в очереди: ' + slug);
  const recipePath = path.resolve('tools/guides/pipeline/recipes', slug + '.mjs');
  if (!fs.existsSync(recipePath)) throw new Error('Нет рецепта демо: ' + recipePath + ' — сначала описать демо компонента');

  // ── 1. ИНПУТЫ (лаборатория только читается; наши правки текста — в text-overrides.mjs)
  const patterns = applyOverrides(slug, labPatterns(slug));
  const stand = standInfo(entry.folder);
  console.log(`[1/5] ИНПУТЫ  ${entry.name}: паттернов ${patterns.length} · стенд ${entry.folder} · css [${stand.css.join(', ')}]`);
  console.log(`      Figma: ${stand.figma || 'нет ссылки в стенде'}`);

  // ── 2. СБОРКА
  const recipe = (await import('file://' + recipePath.replace(/\\/g, '/'))).default;
  const cards = patterns.map((p, i) => renderCard(p, recipe.demo(p, i))).join('\n\n');
  const html = renderPage({
    name: entry.name,
    folder: entry.folder,
    figma: stand.figma,
    lead: recipe.lead,
    patterns,
    cards,
    css: recipe.css,
    script: recipe.script,
    headExtra: recipe.headExtra
  });
  const out = path.join(MOB, entry.folder, 'preview.html');
  fs.writeFileSync(out, html, 'utf8');
  console.log(`[2/5] СБОРКА  ${path.relative('C:/Users/asukharev/GitHub/iiko-DS/Design-System', out)} · ${Math.round(html.length / 1024)} КБ`);

  // ── 3. МЕНЮ
  const menus = syncMenus({ folder: entry.folder, name: entry.name });
  const cat = updateCatalog({ folder: entry.folder, name: entry.name, lead: recipe.leadCatalog, thumb: recipe.thumb });
  try {
    const { execSync } = await import('node:child_process');
    execSync('node tools/home-counts.mjs', { cwd: process.cwd(), stdio: 'ignore' });
  } catch (e) { /* счётчики главной — не блокер */ }
  console.log(`[3/5] МЕНЮ    гайдов ${menus.guides}, обновлено файлов ${menus.changed}; каталог: гайдов ${cat.guides}`);

  // ── 4. ПРОВЕРКА
  const stat = staticCheck({ patterns, html, name: entry.name, required: recipe.required });
  console.log(`[4/5] СТАТИКА ${stat.issues.length ? 'FAIL: ' + stat.issues.join(' ; ') : 'OK'}`);
  const live = await liveCheck({ rel: `components-mobile/components/${entry.folder}/preview.html`, checks: recipe.checks });
  const overflow = live.sizes.filter((s) => s.over);
  console.log(`      ШИРИНЫ ${live.sizes.map((s) => s.w + (s.over ? ':OVERFLOW' : ':ok')).join(' | ')}`);
  console.log(`      ЯКОРЯ ${live.anchors.length ? 'битые: ' + live.anchors.join(',') : 'ok'} | JS ${live.errors.length} | иконки ${live.icons.total} промахов ${live.icons.miss}`);
  const badChecks = live.results.filter((r) => !r.ok);
  console.log(`      ИНТЕРАКТИВ ${live.results.length - badChecks.length}/${live.results.length}`);
  if (badChecks.length) badChecks.forEach((r) => console.log(`        FAIL ${r.name} → ${JSON.stringify(r.val)}`));
  if (live.shots && live.shots.length) console.log('      СКРИНШОТЫ ' + live.shots.map((s) => path.basename(s)).join(', '));

  // ── 5. ОТЧЁТ
  const pass = !stat.issues.length && !overflow.length && !live.anchors.length && !live.errors.length && !live.icons.miss && !badChecks.length;
  fs.mkdirSync(STATUS, { recursive: true });
  const report = {
    slug, name: entry.name, folder: entry.folder, date: new Date().toISOString().slice(0, 16).replace('T', ' '),
    pass, patterns: patterns.length, cards: live.cards,
    facts: stat.facts, staticIssues: stat.issues,
    sizes: live.sizes, anchors: live.anchors, jsErrors: live.errors, icons: live.icons,
    checks: live.results
  };
  report.shots = live.shots || [];
  fs.writeFileSync(path.join(STATUS, slug + '.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(`[5/5] ОТЧЁТ   ${pass ? 'PASS' : 'FAIL'} · ${STATUS.replace(/\\/g, '/')}/${slug}.json`);
  return pass;
}

if (arg === '--list') {
  printQueue();
} else if (arg === '--next') {
  const next = QUEUE.find((c) => { const st = readStatus(c.slug); return !st || !st.pass; });
  if (!next) { console.log('Все компоненты очереди прошли проверку.'); }
  else { console.log('Следующий: ' + next.name); await build(next.slug); }
} else {
  await build(arg);
}
