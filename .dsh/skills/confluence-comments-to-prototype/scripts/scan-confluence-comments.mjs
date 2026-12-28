#!/usr/bin/env node
// Регулярный прогон (раз в два дня): комментарии ревью в Конфлюенсе → что нового → inbox для прототипов.
// Usage: node scan-confluence-comments.mjs [--dry-run] [--verbose] [--page <id>] [--review-dir <dir>]
// Файлы по умолчанию: <iiko-DS>/Design-System/.ai/confluence-review/{watchlist.json,state.json,inbox.md,runs/}
// Токен: CONFLUENCE_TOKEN в env или строка CONFLUENCE_TOKEN=... в .env (hermes / dsh).

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DS_DIR = path.resolve(__dirname, '..', '..', '..', '..');      // ...\Design-System
const ROOT = path.resolve(DS_DIR, '..');                              // ...\iiko-DS
const BASE = (process.env.CONFLUENCE_URL || 'https://wiki.iiko.ru').replace(/\/+$/, '');

function readToken() {
  if (process.env.CONFLUENCE_TOKEN) return process.env.CONFLUENCE_TOKEN.trim();
  const candidates = [
    process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'hermes', '.env') : '',
    path.join(os.homedir(), '.config', 'hermes', '.env'),
    path.join(os.homedir(), '.hermes', '.env'),
    path.join(os.homedir(), '.dsh', '.env'),
  ].filter(Boolean);
  for (const f of candidates) {
    try {
      const txt = fs.readFileSync(f, 'utf8');
      const line = txt.split(/\r?\n/).find((l) => /^\s*CONFLUENCE_TOKEN=/.test(l));
      if (line) return line.split('=').slice(1).join('=').trim().replace(/^["']|["']$/g, '');
    } catch { /* нет файла */ }
  }
  return '';
}

const TOKEN = readToken();
if (!TOKEN) { console.error('Нет CONFLUENCE_TOKEN (env или %LOCALAPPDATA%\\hermes\\.env)'); process.exit(3); }

const args = process.argv.slice(2);
let dryRun = false, verbose = false, onlyPage = '', reviewDir = path.join(DS_DIR, '.ai', 'confluence-review');
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--dry-run') dryRun = true;
  else if (args[i] === '--verbose') verbose = true;
  else if (args[i] === '--page') onlyPage = args[++i] || '';
  else if (args[i] === '--review-dir') reviewDir = args[++i] || reviewDir;
  else if (args[i] === '-h' || args[i] === '--help') {
    console.log('Usage: node scan-confluence-comments.mjs [--dry-run] [--verbose] [--page <id>] [--review-dir <dir>]');
    process.exit(0);
  }
}
const watchlistFile = path.join(reviewDir, 'watchlist.json');
const stateFile = path.join(reviewDir, 'state.json');
const inboxFile = path.join(reviewDir, 'inbox.md');
const runsDir = path.join(reviewDir, 'runs');
if (!fs.existsSync(watchlistFile)) {
  console.error('Нет watchlist: ' + watchlistFile + ' — создай список страниц {pageId, prototype}.');
  process.exit(2);
}
const watchlist = JSON.parse(fs.readFileSync(watchlistFile, 'utf8'));
const state = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : { pages: {} };
if (!state.pages) state.pages = {};

async function getJson(url) {
  const r = await fetch(url, { headers: { Authorization: 'Bearer ' + TOKEN, Accept: 'application/json' } });
  if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + url);
  return r.json();
}

const dec = (s) => s
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
const strip = (h) => dec(h
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<\/(p|li|tr|h\d|div)>/gi, '\n')
  .replace(/<[^>]+>/g, ''))
  .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
const sha = (s) => crypto.createHash('sha1').update(String(s)).digest('hex').slice(0, 16);

// ── Классификация: комментарий относится к прототипу (интерфейс/поведение) или к тексту спеки ──
const UI_CUES = [
  [/кнопк/i, 'кнопка'], [/чекбокс/i, 'чекбокс'], [/поп-?ап|попап/i, 'попап'], [/диалог/i, 'диалог'],
  [/подсказк/i, 'подсказка'], [/тултип|tooltip/i, 'тултип'], [/панел[ьи]/i, 'панель'], [/вкладк/i, 'вкладка'],
  [/\bтаб(ы|а|ов|ах|е)?\b/i, 'таб'], [/колонк/i, 'колонка'], [/столбц/i, 'столбец'], [/экран/i, 'экран'],
  [/пол[еяю]\b/i, 'поле'], [/спис(ок|ка|ке|ки|ком)/i, 'список'], [/фильтр/i, 'фильтр'],
  [/сч[её]тчик/i, 'счётчик'], [/бейдж/i, 'бейдж'], [/иконк/i, 'иконка'], [/шапк/i, 'шапка'],
  [/хедер/i, 'хедер'], [/ячейк/i, 'ячейка'], [/выбрать все/i, 'Выбрать все'], [/выбрано\s*:/i, 'Выбрано:'],
  [/провести\s*:/i, 'Провести:'], [/выглядеть/i, 'выглядеть'], [/отображен/i, 'отображение'],
  [/состояни/i, 'состояние'], [/недоступн/i, 'недоступно'], [/задизейбл|дизейбл/i, 'задизейблен'],
  [/выделен/i, 'выделение'], [/ховер|hover/i, 'ховер'], [/скролл|прокрутк/i, 'скролл'],
  [/снекбар/i, 'снекбар'], [/тост/i, 'тост'], [/меню/i, 'меню'], [/селект/i, 'селект'],
  [/тумблер|свитч/i, 'тумблер'], [/прогресс/i, 'прогресс'], [/чипс|\bчипы?\b/i, 'чипс'], [/пагинац/i, 'пагинация'],
  [/перенос/i, 'перенос'], [/обрезк/i, 'обрезка'], [/ширин/i, 'ширина'], [/высот/i, 'высота'], [/отступ/i, 'отступ'],
  [/поведени/i, 'поведение'], [/должно происходить/i, 'что должно происходить'],
  [/как будет выглядеть/i, 'как будет выглядеть'], [/заблокирован/i, 'заблокировано'], [/disabled/i, 'disabled'],
  [/модал/i, 'модалка'], [/скроллбар/i, 'скроллбар'], [/тулбар/i, 'тулбар'], [/драг|перетаск/i, 'перетаскивание'],
];
const SPEC_CUES = [
  [/актуализир/i, 'актуализировать'], [/цель/i, 'цель'], [/лицензи/i, 'лицензии'], [/границ[ыа] задачи/i, 'границы задачи'],
  [/критери[йи] при[её]мки/i, 'критерии приёмки'], [/основные сценарии/i, 'основные сценарии'],
  [/в таблице не хватает/i, 'в таблице не хватает'], [/давай назов[её]м/i, 'давай назовём'], [/напишем/i, 'напишем'],
  [/формулировк/i, 'формулировка'], [/опечатк/i, 'опечатка'], [/в тексте/i, 'в тексте'],
];
const QUESTION_CUES = [[/\?/, '?'], [/непонятн/i, 'непонятно'], [/уточнить/i, 'уточнить'], [/что делать/i, 'что делать'], [/каким образом/i, 'каким образом']];
const SPEC_SECTIONS = [/цель/i, /лицензи/i, /границ/i, /критери/i, /основные сценарии/i, /вопросы/i, /источник/i, /контекст/i, /проблема/i];
const UI_SECTIONS = [/визуал/i, /интерфейс/i, /экран/i, /поведени/i, /состояни/i, /сценари/i, /элемент/i, /макет/i];

function hits(list, text) {
  const out = [];
  for (const [re, label] of list) if (re.test(text) && !out.includes(label)) out.push(label);
  return out;
}
function classify(c) {
  const selBody = [(c.selection || ''), (c.body || '')].join('\n');
  const heading = c.heading || '';
  const uiSelBody = hits(UI_CUES, selBody);
  const uiHead = hits(UI_CUES, heading);
  const specSelBody = hits(SPEC_CUES, selBody);
  const specHeadHits = hits(SPEC_CUES, heading);
  const specSect = SPEC_SECTIONS.some((re) => re.test(heading)) ? ['раздел спеки: ' + heading] : [];
  const uiSect = UI_SECTIONS.some((re) => re.test(heading)) ? ['раздел прототипа: ' + heading] : [];
  const question = hits(QUESTION_CUES, c.body || '').length > 0;
  const protoScore = uiSelBody.length * 2 + uiHead.length + uiSect.length;
  const specScore = specSelBody.length * 2 + specHeadHits.length + specSect.length;
  let bucket;
  if (protoScore > 0 && protoScore >= specScore) bucket = 'prototype';
  else if (specScore > 0) bucket = 'spec';
  else if (question) bucket = 'question';
  else bucket = 'spec';
  const reasons = [];
  if (protoScore > 0) reasons.push('интерфейс: ' + [...uiSelBody, ...uiHead, ...uiSect].join(', '));
  if (specScore > 0) reasons.push('спека: ' + [...specSelBody, ...specHeadHits, ...specSect].join(', '));
  if (question) reasons.push('вопрос');
  if (!protoScore && !specScore && !question) reasons.push('признаков нет — по умолчанию текст спеки');
  const confidence = (protoScore >= 2 || specScore >= 2) ? 'высокая' : 'низкая';
  return { bucket, question, confidence, reasons };
}

const stamp = (d = new Date()) => {
  const p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
};
const fileStamp = (d = new Date()) => {
  const p = (n) => String(n).padStart(2, '0');
  return stamp(d).replace(/[: ]/g, '-') + '-' + p(d.getSeconds());
};
const now = stamp();

const expand = 'body.storage,history,version,extensions.inlineProperties,extensions.location,extensions.resolution,ancestors';
const pages = (watchlist.pages || []).filter((p) => !onlyPage || String(p.pageId) === String(onlyPage));
const changes = [];   // { pageId, title, prototype, kind, comment, cls }
const errors = [];
const freshIds = new Set();

for (const wp of pages) {
  const pageId = String(wp.pageId);
  try {
    const page = await getJson(`${BASE}/rest/api/content/${pageId}?expand=body.storage,version`);
    const xml = (page.body && page.body.storage && page.body.storage.value) || '';
    const prev = state.pages[pageId] || { version: null, comments: {} };
    if (prev.version !== page.version.number) {
      changes.push({ pageId, title: page.title, prototype: wp.prototype, kind: 'version', from: prev.version, to: page.version.number, when: page.version.when });
    }
    let raw = [];
    let start = 0;
    for (;;) {
      const r = await getJson(`${BASE}/rest/api/content/${pageId}/child/comment?expand=${expand}&limit=100&start=${start}`);
      const batch = r.results || [];
      raw = raw.concat(batch);
      if (!batch.length || !(r._links && r._links.next)) break;
      start += batch.length;
    }
    const fresh = { title: page.title, version: page.version.number, comments: {} };
    for (const c of raw) {
      const ext = c.extensions || {};
      const ip = ext.inlineProperties || {};
      let heading = '', ctx = '';
      if (ip.markerRef) {
        const re = new RegExp('<ac:inline-comment-marker[^>]*ac:ref="' + ip.markerRef + '"[^>]*>[\\s\\S]*?<\\/ac:inline-comment-marker>');
        const m = re.exec(xml);
        if (m) {
          const before = xml.slice(Math.max(0, m.index - 900), m.index);
          const after = xml.slice(m.index + m[0].length, Math.min(xml.length, m.index + m[0].length + 350));
          const heads = [...before.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g)];
          if (heads.length) heading = strip(heads[heads.length - 1][2]);
          const bTxt = strip(before).split('\n').filter(Boolean).slice(-2).join(' / ');
          const aTxt = strip(after).split('\n').filter(Boolean).slice(0, 1).join(' ');
          ctx = ('…' + bTxt + ' ').trim() + '⟦' + strip(m[0]) + '⟧' + (aTxt ? ' ' + aTxt + '…' : '');
          ctx = ctx.replace(/\s+/g, ' ').trim();
        } else {
          ctx = '(маркер не найден в актуальном теле страницы)';
        }
      }
      const item = {
        id: String(c.id),
        location: ext.location || 'footer',
        markerRef: ip.markerRef || '',
        selection: ip.originalSelection || '',
        heading,
        ctx,
        body: strip((c.body && c.body.storage && c.body.storage.value) || ''),
        author: (c.history && c.history.createdBy && c.history.createdBy.displayName) || (c.version && c.version.by && c.version.by.displayName) || '',
        username: (c.history && c.history.createdBy && c.history.createdBy.username) || (c.version && c.version.by && c.version.by.username) || '',
        date: (c.history && c.history.createdDate) || (c.version && c.version.when) || '',
        resolved: (ext.resolution && ext.resolution.status) || 'n/a',
      };
      const cls = classify(item);
      const hash = sha([item.body, item.selection, item.resolved, item.markerRef, item.heading].join('\u0001'));
      const old = prev.comments && prev.comments[item.id];
      if (!old) {
        changes.push({ pageId, title: page.title, prototype: wp.prototype, kind: 'new', comment: item, cls });
        freshIds.add(pageId + ':' + item.id);
      } else if (old.hash !== hash) {
        changes.push({ pageId, title: page.title, prototype: wp.prototype, kind: 'changed', comment: item, cls, old });
        freshIds.add(pageId + ':' + item.id);
      }
      fresh.comments[item.id] = {
        ...item, bucket: cls.bucket, question: cls.question, confidence: cls.confidence, reasons: cls.reasons,
        hash, firstSeen: (old && old.firstSeen) || now, lastChange: (old && old.hash === hash && old.lastChange) || now,
      };
    }
    for (const oldId of Object.keys(prev.comments || {})) {
      if (!fresh.comments[oldId]) {
        const oc = prev.comments[oldId];
        changes.push({ pageId, title: page.title, prototype: wp.prototype, kind: 'gone', comment: oc, cls: { bucket: oc.bucket || 'spec', reasons: [] } });
      }
    }
    state.pages[pageId] = fresh;
    if (verbose) console.log('ok ' + pageId + ' «' + page.title + '» v' + page.version.number + ' comments=' + raw.length);
  } catch (e) {
    errors.push(pageId + ': ' + e.message);
    console.error('FAIL ' + pageId + ': ' + e.message);
  }
}

// ── inbox.md: актуальный список комментариев (open), по корзинам ──
const esc = (s) => String(s || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
const openItems = [];
for (const wp of (watchlist.pages || [])) {
  const pid = String(wp.pageId);
  const pg = state.pages[pid];
  if (!pg) continue;
  for (const c of Object.values(pg.comments)) {
    if (c.resolved === 'open' || c.resolved === 'n/a') openItems.push({ ...c, pageId: pid, pageTitle: pg.title, prototype: wp.prototype || '', isFresh: freshIds.has(pid + ':' + c.id) });
  }
}
const link = (it) => `${BASE}/pages/viewpage.action?pageId=${it.pageId}&focusedCommentId=${it.id}#comment-${it.id}`;
function table(rows) {
  if (!rows.length) return '_нет_\n';
  const out = ['| Прототип | Страница · раздел | Выделено | Комментарий | Автор · дата | id |', '|---|---|---|---|---|---|'];
  for (const it of rows) {
    out.push('| ' + [esc(it.prototype || '—'), esc(it.pageTitle + (it.heading ? ' · ' + it.heading : '')), esc(it.selection || '—'), esc(it.body) + (it.isFresh ? ' 🆕' : ''), esc(it.author + ' · ' + String(it.date).slice(0, 16).replace('T', ' ')), '[' + it.id + '](' + link(it) + ')'].join(' | ') + ' |');
  }
  return out.join('\n') + '\n';
}
const protoRows = openItems.filter((i) => i.bucket === 'prototype');
const specRows = openItems.filter((i) => i.bucket === 'spec');
const questRows = openItems.filter((i) => i.bucket === 'question');
const inbox = [];
inbox.push('# Inbox: комментарии ревью спеки → прототип');
inbox.push('');
inbox.push('Обновлён: ' + now + ' · страниц: ' + (watchlist.pages || []).length + ' · открытых комментариев: ' + openItems.length + ' (к прототипу: ' + protoRows.length + ', текст спеки: ' + specRows.length + ', вопросы: ' + questRows.length + ') · 🆕 = новый или изменённый с прошлого прогона.');
inbox.push('Генерируется скриптом `Design-System/.dsh/skills/confluence-comments-to-prototype/scripts/scan-confluence-comments.mjs` — руками не править; прототип правится только по прямой команде, порядок — скилл `confluence-comments-to-prototype`.');
inbox.push('');
inbox.push('## 1. К прототипу (' + protoRows.length + ')');
inbox.push('');
inbox.push(table(protoRows));
inbox.push('## 2. Текст спеки (' + specRows.length + ')');
inbox.push('');
inbox.push(table(specRows));
inbox.push('## 3. Вопросы (' + questRows.length + ')');
inbox.push('');
inbox.push(table(questRows));

// ── датированный отчёт прогона ──
const runLines = [];
runLines.push('# Прогон ' + now);
runLines.push('');
const newCount = changes.filter((c) => c.kind === 'new').length;
const chgCount = changes.filter((c) => c.kind === 'changed').length;
const verCount = changes.filter((c) => c.kind === 'version').length;
const goneCount = changes.filter((c) => c.kind === 'gone').length;
runLines.push('Страниц: ' + pages.length + ' (ошибок: ' + errors.length + ') · новых комментариев: ' + newCount + ' · изменённых: ' + chgCount + ' · версий страниц: ' + verCount + ' · исчезло: ' + goneCount);
runLines.push('');
if (errors.length) { runLines.push('## Ошибки'); runLines.push(''); for (const e of errors) runLines.push('- ' + e); runLines.push(''); }
runLines.push('## Изменения');
runLines.push('');
if (!changes.length) runLines.push('_изменений нет_');
for (const ch of changes) {
  const md = ch.kind === 'version'
    ? '- **страница** ' + ch.pageId + ' «' + ch.title + '» — версия ' + ch.from + ' → ' + ch.to + ' (' + ch.when + ')'
    : ch.kind === 'gone'
      ? '- **исчез** [' + ch.cls.bucket + '] ' + ch.comment.id + ' «' + (ch.comment.selection || '—') + '»'
      : '- **' + (ch.kind === 'new' ? 'новый' : 'изменён') + '** [' + ch.cls.bucket + (ch.cls.question ? ', вопрос' : '') + '] ' + ch.pageId + ' «' + ch.title + '» · выделено: «' + (ch.comment.selection || '—') + '» — ' + ch.comment.body.replace(/\s+/g, ' ').slice(0, 240) + ' (' + ch.comment.author + ', ' + String(ch.comment.date).slice(0, 10) + ', id ' + ch.comment.id + ') — ' + ch.cls.reasons.join('; ');
  runLines.push(md);
}

if (!dryRun) {
  fs.mkdirSync(runsDir, { recursive: true });
  fs.writeFileSync(stateFile, JSON.stringify({ updatedAt: now, pages: state.pages }, null, 2), 'utf8');
  fs.writeFileSync(inboxFile, inbox.join('\n') + '\n', 'utf8');
  fs.writeFileSync(path.join(runsDir, fileStamp() + '.md'), runLines.join('\n') + '\n', 'utf8');
}

console.log('run ' + now + ': pages=' + pages.length + ' changes=' + changes.length + ' (new ' + newCount + ', changed ' + chgCount + ', version ' + verCount + ', gone ' + goneCount + ') errors=' + errors.length + (dryRun ? ' [dry-run]' : ''));
console.log('open: ' + openItems.length + ' -> prototype ' + protoRows.length + ', spec ' + specRows.length + ', question ' + questRows.length);
if (verbose) for (const c of changes) if (c.comment) console.log('  ' + c.kind + ' [' + c.cls.bucket + '] ' + c.comment.id + ' «' + (c.comment.selection || '').slice(0, 40) + '» :: ' + String(c.comment.body || '').replace(/\s+/g, ' ').slice(0, 80));
if (!dryRun) console.log('inbox: ' + inboxFile + ' · runs: ' + runsDir);
