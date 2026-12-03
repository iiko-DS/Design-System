// Общие функции пайплайна: лаборатория, стенд, служебные.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, LAB, MOB } from './queue.mjs';

export function stripTags(s) {
  return (s || '')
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
}

// Содержимое <div data-part="kind">…</div> с балансировкой вложенных div.
function partHtml(chunk, kind) {
  const re = new RegExp(`<div data-part="${kind}"[^>]*>`);
  const m = re.exec(chunk);
  if (!m) return '';
  const start = m.index + m[0].length;
  let depth = 1;
  const tag = /<div\b|<\/div>/g;
  tag.lastIndex = start;
  let t;
  while ((t = tag.exec(chunk))) {
    depth += t[0] === '</div>' ? -1 : 1;
    if (depth === 0) return chunk.slice(start, t.index);
  }
  return chunk.slice(start);
}

// Паттерны лаборатории рекомендаций — тексты карточек ДОСЛОВНО (R70).
// body/slot — готовая разметка примера на компонентах ДС (демо берётся оттуда).
export function labPatterns(slug) {
  const file = path.join(LAB, slug + '.html');
  if (!fs.existsSync(file)) throw new Error('Нет лаборатории: ' + file);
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
    out.push({
      id,
      title: stripTags(title),
      ex: stripTags(ex),
      what: stripTags(lis[0] || '').replace(/^Что происходит:\s*/i, ''),
      todo: stripTags(lis[1] || '').replace(/^Что делать нам:\s*/i, ''),
      src: stripTags(src),
      body: partHtml(chunk, 'body') || partHtml(chunk, 'slot')
    });
  }
  if (!out.length) throw new Error('В лаборатории не найдены паттерны: ' + file);
  return out;
}

// Данные стенда: имя, ссылка Figma, наличие css мобильного слоя.
export function standInfo(folder) {
  const demo = path.join(MOB, folder, 'demo.html');
  if (!fs.existsSync(demo)) throw new Error('Нет стенда: ' + demo);
  const html = fs.readFileSync(demo, 'utf8');
  const title = (html.match(/<h1 class="g-title">([\s\S]*?)<\/h1>/) || [])[1] || folder;
  const figma = (html.match(/https:\/\/www\.figma\.com\/design\/[^"']*?node-id=[0-9:-]+/) || [])[0] || '';
  const css = fs.readdirSync(path.join(MOB, folder)).filter((f) => /\.css$/.test(f));
  return { demo, html, title: stripTags(title), figma, css };
}

export function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function normWs(s) {
  return String(s || '').replace(/\s+/g, ' ').trim();
}

export function readIf(p) {
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
}
