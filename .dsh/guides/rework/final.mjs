// Финальная зачистка: убрать остатки Figma и «открытых вопросов» из видимого текста и комментариев стилей.
// Запуск: node .dsh/guides/rework/final.mjs <путь к preview.html>
import fs from 'node:fs';

const file = process.argv[2];
if (!file) { console.error('нужен путь к файлу'); process.exit(2); }
let s = fs.readFileSync(file, 'utf8');
const before = s.length;

// комментарии внутри <style> — их не видно, но в них остались имена и номера
s = s.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (m, a, b, c) => a + b.replace(/\/\*[\s\S]*?\*\//g, '') + c);

const fixes = [
  [/,\s*это в «Открытых вопросах»/g, ''],
  [/\s*[—-]\s*это в «Открытых вопросах»/g, ''],
  [/\s*в «Открытых вопросах»/g, ''],
  [/\s*«Открытых вопросах»/g, ''],
  [/\s*—\s*журнал[^.<]*\./g, '.'],
  [/\s*,\s*журнал[^.<]*\./g, '.'],
  [/\s*и открытый вопрос\./g, '.'],
  [/\s*[—-]\s*открытый вопрос\./g, '.'],
  [/\bоткрытый вопрос\b\.?/g, ''],
  [/\bкак в Figma\b/g, 'как в дизайне'],
  [/\s*по Figma\b/g, ''],
  [/\bFigma\b/g, ''],
  [/\s*\((?:P0|P1|P2)\)/g, ''],
  [/\s*иза\s+/g, ' из '],
  [/\s*§\s*[\d.,–\-\s]+/g, ' '],
  [/\s*Оговорка:[^<]*/g, ''],
  [/<td>\s*<\/td>/g, '<td>—</td>'],  [/\s+\./g, '.'],
  [/\s+,/g, ','],
];

for (const [re, rep] of fixes) s = s.replace(re, rep);

fs.writeFileSync(file, s, 'utf8');
console.log(`${file}: ${before} → ${s.length} символов`);
