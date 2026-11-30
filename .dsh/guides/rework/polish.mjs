// Убирает из страницы таблицы-аудиты и правит мелкие огрехи механической чистки.
// Запуск: node .dsh/guides/rework/polish.mjs <путь к preview.html>
import fs from 'node:fs';

const file = process.argv[2];
if (!file) { console.error('нужен путь к файлу'); process.exit(2); }
let s = fs.readFileSync(file, 'utf8');
const before = s.length;

// деревья разметки не трогаем: в них значимы пробелы
const guards = [];
s = s.replace(/<pre([^>]*)>[\s\S]*?<\/pre>/g, (m) => {
  guards.push(m);
  return '\u0000P' + (guards.length - 1) + '\u0000';
});

// 1. Таблицы-аудиты целиком
s = s.replace(/<table[\s\S]*?<\/table>/g, (m) => (/<th scope="col">Узел<\/th>|<th scope="col">В Figma<\/th>/.test(m) ? '' : m));

// 2. Мелкие заплатки текста
const fixes = [
  [/\s+([,.;:])/g, '$1'],
  [/([,;:])(?=[А-Яа-яЁёA-Za-z])/g, '$1 '],
  [/\bни в наборе\s*,\s*ни в\s*стили\b/g, 'ни в компоненте, ни в разметке'],
  [/\bв наборе\b/g, 'в компоненте'],
  [/\bнаборе\b/g, 'компоненте'],
  [/\bнабора\b/g, 'компонента'],
  [/\bнабор\b/g, 'компонент'],
  [/\bв макете\b/g, 'в дизайне'],
  [/\bс макетом\b/g, 'с дизайном'],
  [/\bмакете\b/g, 'дизайне'],
  [/\bмакета\b/g, 'дизайна'],
  [/\bмакет\b/g, 'дизайн'],
  [/\bканв[аыуе]\b/gi, 'странице'],
  [/\bвеб-стили\b/gi, 'разметке'],
  [/\bв стили\b/gi, 'в разметке'],
  [/\bиза\b/g, 'из'],
  [/\bиз\.\s*/g, ''],
  [/\s+—\s+—/g, ' —'],
];

for (const [re, rep] of fixes) s = s.replace(re, rep);

// 3. Пустые абзацы и висячие точки в заголовках шагов
s = s.replace(/<p class="g-note">\s*<\/p>/g, '');
s = s.replace(/([^\s>])\s*·\s*<\/p>/g, '$1</p>');
s = s.replace(/([^\s>])\s*·\s*<\/h3>/g, '$1</h3>');
s = s.replace(/<td>\s*<\/td>/g, '<td>—</td>');
s = s.replace(/\s{2,}\n/g, '\n');

s = s.replace(/\u0000P(\d+)\u0000/g, (m, i) => guards[Number(i)]);

fs.writeFileSync(file, s, 'utf8');
console.log(`${file}: ${before} → ${s.length} символов`);
