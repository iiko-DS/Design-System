// Сверка паттернов поведения: текст в гайде ↔ лаборатория ↔ живой пример под текстом.
// Запуск: node tools/guides/check-patterns.mjs
// Итог: .ai/mobile-pages/patterns-report.json + краткий вывод в консоль.
import fs from 'node:fs';
import path from 'node:path';
import { QUEUE } from './pipeline/queue.mjs';
import { applyOverrides, GUIDE_ONLY_CARDS } from './pipeline/text-overrides.mjs';

const ROOT = 'C:/Users/asukharev/GitHub/iiko-DS/Design-System';
const LAB = path.join(ROOT, 'components-mobile/prototypes/recommendations-lab');
const OUT_JSON = path.join(ROOT, '.ai/mobile-pages/patterns-report.json');
const OUT_TXT = path.join(ROOT, '.ai/mobile-pages/patterns-report.txt');

// Полные гайды 8 компонентов + гайды «только паттерны» из очереди конвейера.
const FULL = [
  ['Button', 'Button_DS', 'button.html'],
  ['Button icon', 'Button-Icon_DS', 'button-icon.html'],
  ['Button toggle', 'Button-Toggle_DS', 'button-toggle.html'],
  ['Checkbox', 'Checkbox_DS', 'checkbox.html'],
  ['Radio', 'Radio-Button_DS', 'radio.html'],
  ['Slide toggle', 'Slide-Toggle_DS', 'slide-toggle.html'],
  ['Input', 'Form-Field-Input_DS', 'form-field.html'],
  ['Textarea', 'Textarea_DS', 'textarea.html'],
];
const PATTERN_ONLY = QUEUE
  .filter((q) => !FULL.some(([, folder]) => folder === q.folder))
  .map((q) => [q.name, q.folder, q.slug + '.html']);
const COMPONENTS = [...FULL, ...PATTERN_ONLY];

const strip = (s) => s
  .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
  .replace(/&nbsp;/g, ' ')
  .replace(/&laquo;/g, '«')
  .replace(/&raquo;/g, '»')
  .replace(/&times;/g, '×')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"')
  .replace(/\s+/g, ' ')
  .trim();

const norm = (s) => strip(s)
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/`/g, '')
  .replace(/["“”„]/g, '')
  .replace(/[«»]/g, '')
  .replace(/зазор/g, 'отступ')
  .replace(/[–—−]/g, '-')  .replace(/\s*\(\s*/g, ' (')
  .replace(/\s*\)\s*/g, ') ')  .replace(/\s*([,.;:!?])\s*/g, '$1 ')
  .replace(/\s+/g, ' ')
  .trim();

const sameText = (a, b) => norm(a) === norm(b);

function labPatterns(file) {
  const html = fs.readFileSync(file, 'utf8');
  const parts = html.split(/<div data-set="(pat-[^"]+)" data-kind="(?:slot|body)">/).slice(1);
  const out = [];
  for (let i = 0; i < parts.length; i += 2) {
    const id = parts[i];
    const chunk = parts[i + 1] || '';
    const title = (chunk.match(/screens__note-title">([\s\S]*?)<\/h3>/) || [])[1] || '';
    const ex = (chunk.match(/pat__ex-note">([\s\S]*?)<\/p>/) || [])[1] || '';
    const lis = [...chunk.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
    const src = (chunk.match(/plat__src">([\s\S]*?)<\/p>/) || [])[1] || '';
    out.push({ id, title: strip(title), ex: strip(ex), what: strip(lis[0] || '').replace(/^Что происходит:\s*/i, ''), todo: strip(lis[1] || '').replace(/^Что делать нам:\s*/i, ''), src: strip(src) });
  }
  return out;
}

function guidePatterns(file) {
  const html = fs.readFileSync(file, 'utf8');
  const chunks = html.split(/<article class="pg-pat"/).slice(1);
  const out = [];
  for (const chunk of chunks) {
    const id = (chunk.match(/id="(pat-[^"]+)"/) || [])[1];
    if (!id) continue;
    const title = (chunk.match(/pg-pat__title">([\s\S]*?)<\/h[3-6]>/) || [])[1] || '';
    const stageStart = chunk.indexOf('pg-pat__stage');
    const noteStart = chunk.indexOf('<p class="pg-pat__note">');
    let stage = '';
    if (stageStart >= 0) {
      const from = chunk.indexOf('>', chunk.indexOf('class="pg-pat__stage', stageStart)) + 1;
      stage = chunk.slice(from, noteStart > from ? noteStart : chunk.length);
    }
    const notes = [...chunk.matchAll(/<p class="pg-pat__note">([\s\S]*?)<\/p>/g)].map((m) => strip(m[1]));
    const src = strip((chunk.match(/pg-pat__src">([\s\S]*?)<\/p>/) || [])[1] || '');
    out.push({
      id,
      title: strip(title),
      stage: strip(stage),
      stageRaw: stage,
      ex: (notes[0] || '').replace(/^Пример:\s*/i, ''),
      what: (notes[1] || '').replace(/^Что происходит:\s*/i, ''),
      todo: (notes[2] || '').replace(/^Что делать нам:\s*/i, ''),
      src,
    });
  }
  return out;
}

// слова, которые в «Примере» не называют элемент интерфейса: образные или отрицаемые («обрезки … нет», «группа не плывёт»)
const FIGURATIVE = new Set(['плывёт', 'кнопка', 'простыни', 'включить всё / часть', 'частично', 'маленького']);
const quotes = (text) => [...text.matchAll(/(.{0,20})«([^»]{2,50})»/g)]
  .filter((m) => {
    const q = m[2];
    const before = m[1].toLowerCase();
    if (!/[а-я]/i.test(q)) return false;      // англоязычные цитаты-источники — не подписи в демо
    if (q === '⋯' || q.endsWith('…')) return false;
    if (FIGURATIVE.has(q.toLowerCase())) return false;
    // отрицание/сравнение: «ни «Отмены»», «без кнопки «Сохранить»», «вместо «…»»
    return !/(ни|без|вместо|нет)(\s+\S+){0,3}\s*$/.test(before);
  })
  .map((m) => m[2]);
const numbers = (text) => [...new Set([...text.matchAll(/(?<![\w.,])(\d{2,4})(?![\w])/g)].map((m) => m[1]))];
const ALIASES = { 'карандаш': ['edit', 'pencil'], 'корзина': ['delete', 'trash'], 'крестик': ['close'], 'звёздочка': ['star'], 'галочка': ['check'], 'самолёт': ['send'] };
const stem = (w) => w.toLowerCase().slice(0, 5);
const inStage = (stage, q) => {
  const s = norm(stage);
  const parts = q.split(/\s*\/\s*|\s*,\s*/).filter(Boolean);
  return parts.every((part) => {
    if (s.includes(norm(part))) return true;
    const st = stem(part.replace(/[^\wа-яё-]/gi, ''));
    if (st.length >= 4 && s.includes(st)) return true;
    return (ALIASES[part.toLowerCase()] || []).some((alias) => s.includes(alias));
  });
};
const stageText = (raw) => strip(raw) + ' ' + [...raw.matchAll(/(?:value|placeholder|aria-label|title)="([^"]*)"/g)].map((m) => m[1]).join(' ');

const REPORT = [];
const LINES = [];
for (const [name, folder, labFile] of COMPONENTS) {
  // Лаборатория — источник данных; наши правки текста живут в text-overrides.mjs (R102).
  const lab = applyOverrides(labFile.replace(/\.html$/, ''), labPatterns(path.join(LAB, labFile)));
  const guide = guidePatterns(path.join(ROOT, 'components-mobile/components', folder, 'preview.html'));
  const guideOnly = (GUIDE_ONLY_CARDS[name] || []);
  const row = { name, folder, lab: lab.length, guide: guide.length, unmatchedLab: [], unmatchedGuide: [], issues: [], notes: [] };
  const used = new Set();
  for (const g of guide) {
    if (guideOnly.includes(g.id)) continue; // наша собственная карточка гайда, в лаборатории её нет
    let idx = lab.findIndex((l, i) => !used.has(i) && sameText(l.title, g.title));
    if (idx < 0) {
      const gi = guide.indexOf(g);
      if (gi < lab.length && !used.has(gi)) idx = gi;
    }
    if (idx < 0) { row.unmatchedGuide.push(`${g.id} «${g.title}»`); continue; }
    used.add(idx);
    const l = lab[idx];
    const issues = [];
    const notes = [];
    if (!sameText(g.title, l.title)) issues.push({ kind: 'title', lab: l.title, guide: g.title });
    if (!sameText(g.ex, l.ex)) issues.push({ kind: 'example-text', lab: l.ex, guide: g.ex });
    if (!sameText(g.what, l.what)) issues.push({ kind: 'what-happens', lab: l.what, guide: g.what });
    if (!sameText(g.todo, l.todo)) issues.push({ kind: 'what-to-do', lab: l.todo, guide: g.todo });
    const srcLab = norm(l.src).replace(/^источники:\s*/, '').split('(')[0].split('·')[0].trim();
    if (srcLab && !norm(g.src).includes(srcLab)) issues.push({ kind: 'source', lab: l.src, guide: g.src });
    const demo = stageText(g.stageRaw);
    const missingQuotes = quotes(g.ex).filter((q) => !inStage(demo, q));
    if (missingQuotes.length) issues.push({ kind: 'quotes-not-in-demo', quotes: missingQuotes, demo });
    const numbersNotShown = numbers(g.ex).filter((n) => !new RegExp(`(^|\\D)${n}(\\D|$)`).test(demo));
    if (numbersNotShown.length) notes.push({ kind: 'numbers-not-printed', numbers: numbersNotShown });
    if (issues.length) row.issues.push({ id: g.id, title: g.title, labId: l.id, issues });
    else if (notes.length) row.notes.push({ id: g.id, title: g.title, notes });
  }
  lab.forEach((l, i) => { if (!used.has(i)) row.unmatchedLab.push(`${l.id} «${l.title}»`); });
  REPORT.push(row);
  LINES.push(`${name}: лаборатория ${row.lab} · гайд ${row.guide} · расхождений ${row.issues.length} · без чисел в демо ${row.notes.length}` +
    (row.unmatchedLab.length ? ` · нет в гайде: ${row.unmatchedLab.join(', ')}` : '') +
    (row.unmatchedGuide.length ? ` · лишние: ${row.unmatchedGuide.join(', ')}` : ''));
  for (const card of row.issues) {
    LINES.push(`  ${card.id} «${card.title}»`);
    for (const it of card.issues) {
      if (it.kind === 'quotes-not-in-demo') LINES.push(`    в примере нет фрагментов: ${it.quotes.join(' | ')}`);
      else if (it.kind === 'numbers-not-in-demo') LINES.push(`    в примере нет чисел: ${it.numbers.join(', ')}`);
      else LINES.push(`    ${it.kind}: лаборатория «${String(it.lab).slice(0, 150)}» / гайд «${String(it.guide).slice(0, 150)}»`);
    }
    const demoIssue = card.issues.find((it) => it.demo);
    if (demoIssue) LINES.push(`    демо: ${demoIssue.demo.slice(0, 260)}`);
  }
  for (const card of row.notes) {
    LINES.push(`  ${card.id} «${card.title}» · числа в тексте, в демо не напечатаны: ${card.notes.flatMap((n) => n.numbers).join(', ')}`);
  }
}

fs.writeFileSync(OUT_JSON, JSON.stringify(REPORT, null, 2), 'utf8');
fs.writeFileSync(OUT_TXT, LINES.join('\n') + '\n', 'utf8');
console.log(LINES.join('\n'));
const totalIssues = REPORT.reduce((n, r) => n + r.issues.length, 0);
console.log('\nPATTERNS: ' + (totalIssues ? 'расхождений ' + totalIssues : 'текст = демо = лаборатория'));
process.exit(totalIssues ? 1 : 0);
