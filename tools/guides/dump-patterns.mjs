// Полный дамп паттернов гайдов: заголовок, текст демо, текст «Примера» — для сверки глазами.
// Запуск: node tools/guides/dump-patterns.mjs
import fs from 'node:fs';
import { QUEUE } from './pipeline/queue.mjs';

const ROOT = 'C:/Users/asukharev/GitHub/iiko-DS/Design-System';
const FULL = [
  ['Button', 'Button_DS'],
  ['Button icon', 'Button-Icon_DS'],
  ['Button toggle', 'Button-Toggle_DS'],
  ['Checkbox', 'Checkbox_DS'],
  ['Radio', 'Radio-Button_DS'],
  ['Slide toggle', 'Slide-Toggle_DS'],
  ['Input', 'Form-Field-Input_DS'],
  ['Textarea', 'Textarea_DS'],
];
const COMPONENTS = [...FULL, ...QUEUE.filter((q) => !FULL.some(([, folder]) => folder === q.folder)).map((q) => [q.name, q.folder])];

const strip = (s) => s
  .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
  .replace(/&nbsp;/g, ' ')
  .replace(/&laquo;/g, '«').replace(/&raquo;/g, '»').replace(/&times;/g, '×')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"')
  .replace(/\s+/g, ' ')
  .trim();

const LINES = [];
for (const [name, folder] of COMPONENTS) {
  const html = fs.readFileSync(`${ROOT}/components-mobile/components/${folder}/preview.html`, 'utf8');
  LINES.push(`\n######## ${name}`);
  for (const chunk of html.split(/<article class="pg-pat"/).slice(1)) {
    const id = (chunk.match(/id="(pat-[^"]+)"/) || [])[1];
    if (!id) continue;
    const title = strip((chunk.match(/pg-pat__title">([\s\S]*?)<\/h[3-6]>/) || [])[1] || '');
    const stageStart = chunk.indexOf('pg-pat__stage');
    const noteStart = chunk.indexOf('<p class="pg-pat__note">');
    let stage = '';
    if (stageStart >= 0) {
      const from = chunk.indexOf('>', chunk.indexOf('class="pg-pat__stage', stageStart)) + 1;
      stage = chunk.slice(from, noteStart > from ? noteStart : chunk.length);
    }
    const notes = [...chunk.matchAll(/<p class="pg-pat__note">([\s\S]*?)<\/p>/g)].map((m) => strip(m[1]));
    LINES.push(`\n${id} «${title}»`);
    LINES.push(`  демо:   ${strip(stage).slice(0, 300)}`);
    LINES.push(`  пример: ${(notes[0] || '').replace(/^Пример:\s*/i, '').slice(0, 300)}`);
  }
}
const out = `${ROOT}/.ai/mobile-pages/patterns-all.txt`;
fs.writeFileSync(out, LINES.join('\n') + '\n', 'utf8');
console.log(out + ' · строк ' + LINES.length);
