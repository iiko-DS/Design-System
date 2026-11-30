// Замена внутренней лексики на человеческую и вырезание аудиторских фраз.
// Кириллица: \b в JS не работает, поэтому границы — через просмотр назад/вперёд.
// Запуск: node .dsh/guides/rework/final2.mjs <путь к preview.html>
import fs from 'node:fs';

const file = process.argv[2];
if (!file) { console.error('нужен путь к файлу'); process.exit(2); }
let s = fs.readFileSync(file, 'utf8');
const before = s.length;
const guards = [];
s = s.replace(/<(script|style|pre)([^>]*)>[\s\S]*?<\/\1>/g, (m) => { guards.push(m); return '\u0000G' + (guards.length - 1) + '\u0000'; });

// 1. Словарные замены (кириллица)
const words = [
  ['набора', 'компонента'], ['наборе', 'компоненте'], ['набору', 'компоненту'],
  ['наборы', 'компоненты'], ['набором', 'компонентом'], ['набор', 'компонент'],
  ['макета', 'дизайна'], ['макете', 'дизайне'], ['макетом', 'дизайном'], ['макет', 'дизайн'],
  ['канвы', 'дизайна'], ['канве', 'дизайне'],
  ['аудита', ''], ['аудит', ''],
];
for (const [from, to] of words) {
  const re = new RegExp('(?<![А-Яа-яЁё])' + from + '(?![А-Яа-яЁё])', 'g');
  s = s.replace(re, to);
}

// 2. Фразы про аудит, журнал и замеры — вырезать предложение целиком
s = s.replace(/>([^<>]+)</g, function (m, txt) {
  if (!/журнал|аудит|замер|пробел|расхожден/i.test(txt)) return m;
  var lead = (txt.match(/^\s+/) || [''])[0];
  var t = txt.trim();
  var parts = t.split(/(?<=[.!?])\s+/);
  t = parts.filter(function (p) { return !/журнал|аудит|замер|пробел|расхожден/i.test(p); }).join(' ');
  t = t.replace(/\s*[—–,;:]\s*$/, '').replace(/\s{2,}/g, ' ').trim();
  if (!t) return '><';
  return '>' + lead + t + '<';
});

// 3. Заплатки после вырезания
s = s.replace(/\s{2,}(?=[А-Яа-яЁё«(])/g, ' ');
s = s.replace(/\s+([,.;:])/g, '$1');
s = s.replace(/,\s*\./g, '.');
s = s.replace(/<p class="g-note">\s*<\/p>/g, '');
s = s.replace(/<li>\s*<\/li>/g, '');

s = s.replace(/\u0000G(\d+)\u0000/g, (m, i) => guards[Number(i)]);

fs.writeFileSync(file, s, 'utf8');
console.log(`${file}: ${before} → ${s.length} символов`);
