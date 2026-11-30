// Применяет список правок к странице-гайду.
// Запуск: node .dsh/guides/rework/apply.mjs .dsh/guides/rework/button.json
// Пары: { old } — точная строка, или { re } — регулярное выражение (флаг g).
import fs from 'node:fs';

const jsonPath = process.argv[2];
if (!jsonPath) { console.error('нужен путь к json'); process.exit(2); }
const cfg = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
let s = fs.readFileSync(cfg.file, 'utf8');
const before = s.length;
let done = 0;
const missed = [];

for (const item of cfg.replacements) {
  if (item.re) {
    const re = new RegExp(item.re, 'g');
    const hits = (s.match(re) || []).length;
    if (hits) { s = s.replace(re, item.new ?? ''); done++; }
    else missed.push('re: ' + item.re.slice(0, 80));
  } else {
    if (s.includes(item.old)) { s = s.split(item.old).join(item.new ?? ''); done++; }
    else missed.push('old: ' + item.old.slice(0, 80).replace(/\s+/g, ' '));
  }
}

fs.writeFileSync(cfg.file, s, 'utf8');
console.log(`${cfg.file}: заменено ${done} из ${cfg.replacements.length}, было ${before} → стало ${s.length} символов`);
for (const m of missed) console.log('  НЕ НАЙДЕНО — ' + m);
if (missed.length) process.exitCode = 1;
