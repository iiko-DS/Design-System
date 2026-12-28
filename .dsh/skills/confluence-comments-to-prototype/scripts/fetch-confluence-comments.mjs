#!/usr/bin/env node
// Выгрузка комментариев ревью из страницы Конфлюенса iiko (inline — жёлтые выделения — и, с --all, обычные).
// Usage: node fetch-confluence-comments.mjs <pageId|URL> [--out <каталог>] [--all]
// Токен: CONFLUENCE_TOKEN в env или строка CONFLUENCE_TOKEN=... в .env (hermes / dsh).
// Только Node fetch: PowerShell 5.1 Invoke-RestMethod ломает кириллицу в JSON без charset.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASE = (process.env.CONFLUENCE_URL || 'https://wiki.iiko.ru').replace(/\/+$/, '');

function usage() {
  console.log('Usage: node fetch-confluence-comments.mjs <pageId|URL> [--out <каталог>] [--all]');
  console.log('  <pageId|URL>  номер страницы или ссылка wiki.iiko.ru (…/pages/<id>/…, ?pageId=<id>)');
  console.log('  --out <dir>   куда сложить report.md / comments.json / page-storage.xml (по умолчанию %TEMP%\\wiki-comments-<id>)');
  console.log('  --all         включить в report.md и обычные (footer) комментарии страницы');
}

function parseArgs(argv) {
  const args = { out: '', all: false, page: '' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') { usage(); process.exit(0); }
    else if (a === '--all') args.all = true;
    else if (a === '--out') args.out = argv[++i] || '';
    else if (!args.page) args.page = a;
  }
  if (!args.page) { usage(); process.exit(2); }
  return args;
}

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
    } catch { /* нет файла — идём дальше */ }
  }
  return '';
}

function pageIdFrom(arg) {
  const s = String(arg || '').trim();
  if (/^\d+$/.test(s)) return s;
  const m = s.match(/\/pages\/(\d+)/) || s.match(/[?&]pageId=(\d+)/) || s.match(/\/content\/(\d+)/);
  return m ? m[1] : '';
}

const TOKEN = readToken();
if (!TOKEN) {
  console.error('Нет CONFLUENCE_TOKEN: задай в env или в %LOCALAPPDATA%\\hermes\\.env (строка CONFLUENCE_TOKEN=...)');
  process.exit(3);
}

const opts = parseArgs(process.argv.slice(2));
const pageId = pageIdFrom(opts.page);
if (!pageId) { console.error('Не найден pageId в аргументе: ' + opts.page); process.exit(2); }
const outDir = opts.out || path.join(os.tmpdir(), 'wiki-comments-' + pageId);
fs.mkdirSync(outDir, { recursive: true });

async function getJson(url) {
  const r = await fetch(url, { headers: { Authorization: 'Bearer ' + TOKEN, Accept: 'application/json' } });
  if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + url);
  return r.json();
}

const page = await getJson(`${BASE}/rest/api/content/${pageId}?expand=body.storage,version,space,ancestors`);
const xml = (page.body && page.body.storage && page.body.storage.value) || '';
fs.writeFileSync(path.join(outDir, 'page-storage.xml'), xml, 'utf8');

const expand = 'body.storage,history,version,extensions.inlineProperties,extensions.location,extensions.resolution,ancestors';
let comments = [];
let start = 0;
for (;;) {
  const url = `${BASE}/rest/api/content/${pageId}/child/comment?expand=${expand}&limit=100&start=${start}`;
  const r = await getJson(url);
  const batch = r.results || [];
  comments = comments.concat(batch);
  if (!batch.length || !(r._links && r._links.next)) break;
  start += batch.length;
}
fs.writeFileSync(path.join(outDir, 'comments.json'), JSON.stringify(comments, null, 2), 'utf8');

const dec = (s) => s
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
const strip = (h) => dec(h
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<\/(p|li|tr|h\d|div)>/gi, '\n')
  .replace(/<[^>]+>/g, ''))
  .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();

const items = comments.map((c) => {
  const ext = c.extensions || {};
  const ip = ext.inlineProperties || {};
  const anc = Array.isArray(c.ancestors) ? c.ancestors : [];
  const parent = anc.length && anc[anc.length - 1].type === 'comment' ? anc[anc.length - 1].id : null;
  return {
    id: c.id,
    location: ext.location || 'footer',
    markerRef: ip.markerRef || null,
    selection: ip.originalSelection || null,
    author: (c.history && c.history.createdBy && c.history.createdBy.displayName) || (c.version && c.version.by && c.version.by.displayName) || '',
    username: (c.history && c.history.createdBy && c.history.createdBy.username) || (c.version && c.version.by && c.version.by.username) || '',
    date: (c.history && c.history.createdDate) || (c.version && c.version.when) || '',
    resolved: (ext.resolution && ext.resolution.status) || 'n/a',
    body: strip((c.body && c.body.storage && c.body.storage.value) || ''),
    parentId: parent,
  };
});

const allMarkers = [...xml.matchAll(/<ac:inline-comment-marker[^>]*ac:ref="([^"]+)"/g)].map((m) => m[1]);
const uniqMarkers = new Set(allMarkers);

for (const c of items) {
  let ctx = '';
  let heading = '';
  if (c.markerRef) {
    const re = new RegExp('<ac:inline-comment-marker[^>]*ac:ref="' + c.markerRef + '"[^>]*>[\\s\\S]*?<\\/ac:inline-comment-marker>');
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
      ctx = '(маркер не найден в актуальном теле страницы — выделение могли удалить, см. историю версий)';
    }
  }
  c.ctx = ctx;
  c.heading = heading;
}

const inline = items.filter((c) => c.location === 'inline');
const shown = (opts.all ? items : inline).slice();
const posOf = (c) => {
  if (!c.markerRef) return Number.MAX_SAFE_INTEGER;
  const i = xml.indexOf('ac:ref="' + c.markerRef + '"');
  return i < 0 ? Number.MAX_SAFE_INTEGER : i;
};
shown.sort((a, b) => posOf(a) - posOf(b) || String(a.date).localeCompare(String(b.date)));

const orphans = inline.filter((c) => c.ctx.startsWith('(маркер не найден'));
const uniq = (arr) => [...new Set(arr.filter(Boolean))];
const lines = [];
lines.push('# Комментарии ревью — «' + page.title + '» (' + (page.space ? page.space.key : '') + ', pageId ' + page.id + ', v' + page.version.number + ' от ' + page.version.when + ', ' + (page.version.by ? page.version.by.displayName : '') + ')');
lines.push('');
lines.push('Комментариев в REST: ' + items.length + ' (inline: ' + inline.length + ', footer: ' + (items.length - inline.length) + ') · маркеров inline в body.storage: ' + allMarkers.length + ' (уникальных: ' + uniqMarkers.size + ') · сирот: ' + orphans.length);
lines.push('Авторы: ' + uniq(items.map((i) => i.author)).join(', ') + ' · статусы: ' + uniq(items.map((i) => i.resolved)).join(', '));
lines.push('');
let n = 0;
for (const c of shown) {
  n++;
  lines.push('## ' + n + '. ' + (c.selection ? '«' + c.selection + '»' : '(без выделения)'));
  lines.push('- Автор: ' + c.author + ' (@' + c.username + ') · ' + c.date + ' · статус: ' + c.resolved + ' · id: ' + c.id);
  if (c.heading) lines.push('- Раздел: ' + c.heading);
  if (c.parentId) lines.push('- Ответ на комментарий id: ' + c.parentId);
  if (c.ctx) lines.push('- В тексте страницы: ' + c.ctx);
  lines.push('');
  lines.push('**Комментарий:**');
  lines.push(c.body);
  lines.push('');
  lines.push('---');
  lines.push('');
}
fs.writeFileSync(path.join(outDir, 'report.md'), lines.join('\n'), 'utf8');

console.log('page: ' + pageId + ' «' + page.title + '» v' + page.version.number + ' (' + page.version.when + ')');
console.log('comments: ' + items.length + ' · inline: ' + inline.length + ' · footer: ' + (items.length - inline.length) + ' · markers: ' + allMarkers.length + ' (unique ' + uniqMarkers.size + ') · orphans: ' + orphans.length);
console.log('authors: ' + uniq(items.map((i) => i.author)).join(', ') + ' · statuses: ' + uniq(items.map((i) => i.resolved)).join(', '));
console.log('report: ' + path.join(outDir, 'report.md'));
