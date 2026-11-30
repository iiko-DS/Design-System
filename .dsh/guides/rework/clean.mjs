// Механическая чистка страницы-гайда: убрать аудит и следы Figma, оставить содержательный текст.
// Запуск: node .dsh/guides/rework/clean.mjs <путь к preview.html>
// Блоки script, style и pre не трогаем — иначе страдает JS и деревья разметки.
import fs from 'node:fs';

const file = process.argv[2];
if (!file) { console.error('нужен путь к файлу'); process.exit(2); }
let s = fs.readFileSync(file, 'utf8');
const before = s.length;

const guards = [];
s = s.replace(/<(script|style|pre)([^>]*)>[\s\S]*?<\/\1>/g, (m) => {
  guards.push(m);
  return '\u0000G' + (guards.length - 1) + '\u0000';
});

const steps = [
  // комментарии трёх видов — в них номера строк, узлы и журнал
  [/<!--[\s\S]*?-->/g, ''],
  [/\/\*[\s\S]*?\*\//g, ''],
  // блок «Открытые вопросы»
  [/<aside class="g-callout[\s\S]*?<\/aside>\s*/g, ''],
  // ссылки на Figma — развернуть в текст
  [/<a href="https:\/\/www\.figma\.com[^"]*">([\s\S]*?)<\/a>/g, '$1'],
  // пункты ссылок про Figma, журнал, fixes и контракты
  [/<li>(?:(?!<\/li>)[\s\S])*?(?:figma\.com|fixes\.(?:md|css)|contracts\/)[\s\S]*?<\/li>\s*/g, ''],
  // ссылки на номера строк в CSS и спеке
  [/\s*\(<code>[^<]*\.(?:css|md):\d[^<]*<\/code>\)/g, ''],
  [/<code>[^<]*\.(?:css|md):\d[^<]*<\/code>\s*[;,—–]?\s*/g, ''],
  // «журнал №…», «пробел ДС», приоритеты ревью, «бриф §…»
  [/\s*\(?\s*журнал[^)<]*\)/g, ''],
  [/,\s*журнал[^.;<]*/g, ''],
  [/\s*\((?:P0|P1|P2|пробел[^)]*)\)/g, ''],
  [/\s*—\s*пробел ДС[^.<]*/g, ''],
  [/;?\s*бриф\s*§?[\d\-–,\s]*§?\s*\d*/g, ''],
  // идентификаторы узлов
  [/\s*·\s*\d{4,6}:\d{3,6}/g, ''],
  [/\s*\(\s*\d{4,6}:\d{3,6}[^)]*\)/g, ''],
  [/\b\d{4,6}:\d{3,6}\b/g, ''],
  // имена свойств Figma в тексте
  [/\b(?:Style|State|Type|Size|Variant|Orientation|Margins)=([A-Za-zА-Яа-я]+)/g, '$1'],
  // опустевшие code, скобки и заплатки после вырезания
  [/<code>\s*<\/code>/g, ''],
  [/[\s;,–—-]*<code><\/code>/g, ''],
  [/\s*\(\s*(?:Figma\s*)?\)/g, ''],
  [/\s*\(\s*\)/g, ''],
  [/<td>\s*<\/td>/g, '<td>—</td>'],
  [/([^\s(>])(<(?:b|code|i)>)/g, '$1 $2'],
  [/\s*…\s*;?\s*/g, ' '],
  [/([^\s])\s*·\s*<\/(p)>/g, '$1</$2>'],
  [/\s+—\s*<\/(td|p)>/g, '</$1>'],
  [/\s+<\/(td|p)>/g, '</$1>'],
  [/\s*<\/(td|p)>\s*<\/(td|p)>/g, '</$2>'],
];

for (const [re, rep] of steps) s = s.replace(re, rep);

// точечно: выкинуть предложения и обороты, где осталась Figma (только текстовые узлы)
s = s.replace(/>([^<>]+)</g, function (m, txt) {
  if (!/Figma|фигм|Открыт|открыт(?:ый|ым|ые|ых)\s+вопрос|в открытых/i.test(txt)) return m;
  var lead = (txt.match(/^\s+/) || [''])[0];
  var t = txt.trim();
  if (/[.!?]\s/.test(t)) {
    var parts = t.split(/(?<=[.!?])\s+/);
    t = parts.filter(function (p) { return !/Figma|фигм|Открыт|открыт(?:ый|ым|ые|ых)\s+вопрос|в открытых/i.test(p); }).join(' ');
  } else {
    t = t.replace(/\s*[—–-]\s*Figma[^;]*/i, '');
    t = t.replace(/\bFigma\b/gi, '');
  }
  t = t.replace(/\s*[—–,;:]\s*$/, '').replace(/\s{2,}/g, ' ').trim();
  if (!t) return '><';
  return '>' + lead + t + '<';
});

// короткий комментарий в шапке вместо удалённого длинного
if (!/<!-- Гайд компонента/.test(s)) {
  s = s.replace('</title>', '</title>\n<!-- Гайд компонента: что это, когда использовать, анатомия, варианты и размеры, состояния, примеры, тексты, доступность, мобильное. -->');
}

s = s.replace(/\u0000G(\d+)\u0000/g, (m, i) => guards[Number(i)]);

fs.writeFileSync(file, s, 'utf8');
console.log(`${file}: ${before} → ${s.length} символов`);
