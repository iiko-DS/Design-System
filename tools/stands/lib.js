// Общие помощники для генераторов мобильных стендов.
//
// Зачем: генераторы переделывают веб-стенд в мобильный строковыми заменами по якорям.
// Если якорь не нашёлся, `indexOf` возвращает -1, и скрипт молча пишет мусор.
// Здесь три предохранителя:
//   1. каждый якорь обязан найтись ровно один раз, иначе — внятная ошибка и выход;
//   2. emit() в режиме --check ничего не пишет, только сверяет результат с файлом на диске;
//   3. если содержимое не изменилось (якоря не совпали), emit() падает с кодом 1.
//
// Формат операции (ops в конфиге генератора):
//   { find, with, all? }                    — строковая замена; find обязан быть уникальным
//   { insertBefore, with } / { insertAfter } — вставить текст перед/после подстроки
//   { lines: from, with }                   — заменить одну строку целиком
//   { lines: [from, to], with, inclusive? } — заменить блок строк from..to;
//                                             по умолчанию to НЕ входит, inclusive: true — входит
//   { before: from, with } / { after, with } — вставить строки перед/после найденной строки
//   with может быть строкой, '@имя-файла' (файл из tools/stands/parts) или массивом из них —
//   массив склеивается, так к фрагменту добавляют перевод строки: ['@x/modes.html', '\n']
//
// Строковые операции ищут подстроку, линейные — строку по началу (префиксу), поэтому отступ
// в якоре указывается как в файле. Ошибка называет генератор и номер операции.

'use strict';

const fs = require('node:fs');
const path = require('node:path');

/** Корень репозитория Design-System. */
const REPO = path.resolve(__dirname, '..', '..');

/** Каталог с крупными фрагментами стендов (шапки, панели, скрипты). */
const PARTS = path.join(__dirname, 'parts');

const CHECK = process.argv.includes('--check');

/** Контекст для сообщений об ошибке: «генератор, операция N». */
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

function applyOp(s, op) {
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
  else fail('непонятная операция: нужен find, lines, before/after или insertBefore/insertAfter');
  return lines.join('\n');
}

/**
 * Собрать мобильный стенд из веб-стенда по конфигу.
 * @param {{name: string, src: string, out: string, ops: object[]}} config
 */
function run(config) {
  const src = path.join(REPO, config.src);
  const out = process.env.STAND_OUT || path.join(REPO, config.out);
  const source = fs.readFileSync(src, 'utf8').replace(/\r\n/g, '\n');
  let s = source;
  config.ops.forEach((op, i) => {
    where = `${config.name}, операция ${i + 1}`;
    s = applyOp(s, op);
  });
  where = '';
  if (s === source) fail(`${config.name}: генератор ничего не изменил — якоря не совпали`);
  emit({ out, content: s, sourcePath: src, check: CHECK });
  console.log(`[stand] ${config.name}: ${source.length} -> ${s.length} символов`);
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

/** Проверить, что якорь найден; иначе — внятная ошибка и выход. */
function assertAnchor(found, label, file) {
  if (!found) {
    console.error('[stand] не найден якорь: ' + label);
    console.error('[stand] файл: ' + file);
    process.exit(1);
  }
}

module.exports = { REPO, run, emit, assertAnchor, part };
