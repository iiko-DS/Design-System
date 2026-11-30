// Общие помощники сборщика мобильных стендов (tools/stands/stand.js).
//
// Здесь три вещи:
//   1. операции над разметкой (ops) — с проверкой якорей: каждый якорь обязан найтись
//      ровно один раз, иначе — внятная ошибка и выход (а не тихий мусор от indexOf = -1);
//   2. фрагменты стендов из tools/stands/parts ('@папка/файл');
//   3. emit() — запись стенда или сверка с файлом на диске в режиме --check.
//
// Формат операции (ops в конфиге компонента):
//   { find, with, all? }                    — строковая замена; find обязан быть уникальным
//   { insertBefore, with } / { insertAfter } — вставить текст перед/после подстроки
//   { lines: from, with }                   — заменить одну строку целиком
//   { lines: [from, to], with, inclusive? } — заменить блок строк from..to;
//                                             по умолчанию to НЕ входит, inclusive: true — входит
//   { before: from, with } / { after, with } — вставить строки перед/после найденной строки
//   { drop: prefix, all? }                  — снять строки, начинающиеся с prefix
//   with может быть строкой, '@имя-файла' (файл из tools/stands/parts) или массивом из них —
//   массив склеивается, так к фрагменту добавляют перевод строки: ['@x/panels.html', '\n']
//
// Строковые операции ищут подстроку, линейные — строку по началу (префиксу), поэтому отступ
// в якоре указывается как в файле. Ошибка называет компонент и номер операции.

'use strict';

const fs = require('node:fs');
const path = require('node:path');

/** Корень репозитория Design-System. */
const REPO = path.resolve(__dirname, '..', '..');

/** Каталог с фрагментами стендов (общий каркас и части компонентов). */
const PARTS = path.join(__dirname, 'parts');

/** Контекст для сообщений об ошибке: «компонент, операция N». */
let where = '';

/** Взять содержимое фрагмента из tools/stands/parts (как есть, без правки краёв). */
function part(name) {
  const p = path.join(PARTS, name);
  if (!fs.existsSync(p)) fail(`нет фрагмента: parts/${name}`);
  return fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
}

function fail(msg) {
  console.error('[stand] ' + (where ? where + ': ' : '') + msg);
  process.exit(1);
}

/** Значение замены: строка как есть, '@файл' из parts или массив из них. */
function value(withValue) {
  if (Array.isArray(withValue)) return withValue.map(value).join('');
  if (typeof withValue !== 'string') fail('замена должна быть строкой, массивом строк или "@файл"');
  return withValue.startsWith('@') ? part(withValue.slice(1)) : withValue;
}

function snippet(text) {
  const one = text.replace(/\s+/g, ' ').trim();
  return one.length > 70 ? one.slice(0, 67) + '…' : one;
}

function occurences(haystack, needle) {
  let n = 0, i = haystack.indexOf(needle);
  while (i !== -1) { n++; i = haystack.indexOf(needle, i + needle.length); }
  return n;
}

/** Найти ровно одну строку, начинающуюся с prefix; вернуть её индекс. */
function oneLine(lines, prefix, from = 0) {
  const hits = [];
  for (let i = from; i < lines.length; i++) {
    if (lines[i].startsWith(prefix)) hits.push(i);
  }
  if (hits.length !== 1) {
    fail(`якорь строки «${snippet(prefix)}» найден ${hits.length} раз (нужен ровно один)`);
  }
  return hits[0];
}

function replaceLines(lines, op) {
  const from = op.lines;
  if (Array.isArray(from)) {
    const [start, end] = from;
    const i = oneLine(lines, start);
    const j = oneLine(lines, end, op.inclusive ? i : i + 1);
    lines.splice(i, (op.inclusive ? j : j - 1) - i + 1, ...value(op.with).split('\n'));
    return;
  }
  const i = oneLine(lines, from);
  lines.splice(i, 1, ...value(op.with).split('\n'));
}

function insertLines(lines, op) {
  const anchor = op.before || op.after;
  const i = oneLine(lines, anchor);
  const at = op.before ? i : i + 1;
  lines.splice(at, 0, ...value(op.with).split('\n'));
}

function insertText(s, op) {
  const anchor = op.insertBefore !== undefined ? op.insertBefore : op.insertAfter;
  const count = occurences(s, anchor);
  if (count !== 1) fail(`якорь «${snippet(anchor)}» найден ${count} раз (нужен ровно один)`);
  const i = s.indexOf(anchor);
  const at = op.insertBefore !== undefined ? i : i + anchor.length;
  return s.slice(0, at) + value(op.with) + s.slice(at);
}

/** Применить операцию к тексту; label — подпись для ошибки («компонент, операция N»). */
function applyOp(s, op, label) {
  if (label !== undefined) where = label;
  if (op.drop !== undefined) {
    const lines = s.split('\n');
    const hit = (l) => l.startsWith(op.drop);
    const n = lines.filter(hit).length;
    if (op.all ? n === 0 : n !== 1) {
      fail(`строка «${snippet(op.drop)}» найдена ${n} раз` + (op.all ? '' : ' (нужна ровно одна)'));
    }
    return lines.filter((l) => !hit(l)).join('\n');
  }
  if (op.insertBefore !== undefined || op.insertAfter !== undefined) return insertText(s, op);
  if (op.find !== undefined) {
    const withText = value(op.with);
    const count = occurences(s, op.find);
    if (op.all ? count === 0 : count !== 1) {
      fail(`якорь «${snippet(op.find)}» найден ${count} раз` + (op.all ? '' : ' (нужен ровно один)'));
    }
    return op.all ? s.split(op.find).join(withText) : s.replace(op.find, () => withText);
  }
  const lines = s.split('\n');
  if (op.lines !== undefined) replaceLines(lines, op);
  else if (op.before !== undefined || op.after !== undefined) insertLines(lines, op);
  else fail('непонятная операция: нужен find, lines, before/after, insertBefore/insertAfter или drop');
  return lines.join('\n');
}

/**
 * Записать или сверить готовый стенд.
 * Переводы строк сравниваются без учёта CRLF/LF: в рабочей копии на Windows часть стендов
 * лежит с CRLF, генератор пишет LF — это не расхождение по содержимому.
 * При записи сохраняется тот перевод строки, который уже был в файле.
 * @param {{out: string, content: string, check?: boolean, sourcePath?: string}} opts
 */
function emit({ out, content, check = false, sourcePath }) {
  if (process.env.STAND_OUT) out = process.env.STAND_OUT;
  const rel = path.relative(REPO, out);
  const lf = content.replace(/\r\n/g, '\n');

  if (check) {
    if (!fs.existsSync(out)) fail('нет файла для сверки: ' + rel);
    const current = fs.readFileSync(out, 'utf8').replace(/\r\n/g, '\n');
    if (current === lf) {
      console.log('[stand] OK — совпадает: ' + rel);
      return;
    }
    console.error('[stand] РАСХОЖДЕНИЕ: ' + rel);
    console.error('[stand] генератор даёт другой результат, чем лежит в репозитории.');
    process.exit(2);
  }

  fs.mkdirSync(path.dirname(out), { recursive: true });
  const eol = fs.existsSync(out) && fs.readFileSync(out, 'utf8').includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(out, eol === '\n' ? lf : lf.replace(/\n/g, eol), 'utf8');
  console.log('[stand] записано: ' + rel);
}

module.exports = { REPO, PARTS, part, applyOp, value, fail, emit };
