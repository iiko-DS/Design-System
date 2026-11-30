#!/usr/bin/env node
// Генератор CSS-переменных из выгрузки Figma (ds-full.json).
//
//   node tools/tokens-build.mjs                    # собрать components-web/tokens.generated.css
//   node tools/tokens-build.mjs --check            # только сверить с текущим tokens.css
//   node tools/tokens-build.mjs --out <путь>       # свой путь вывода
//
// Вход — ds-full.json из плагина Figma «iiko DS — Variables Export».
// Выход — файл с :root и переменными --ds-*. Руками не правится.
//
// Правила имени (выведены из текущего tokens.css):
//   Base Size / Space / Radius / Base Stroke -> --ds-<имя>
//   Color / Component                        -> --ds-color-<имя>
//   Typography / Base Typography             -> --ds-typography-<имя>
//   Base Color                               -> --ds-palette-<имя>
//   Shadows                                  -> --ds-shadow-<имя>
// Имя: нижний регистр, всё не-алфавитное в "-": "Size/0,5x" -> "size-0-5x".

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..');
const SRC = path.join(repoRoot, 'ds-full.json');
const TOKENS_CSS = path.join(repoRoot, 'components-web', 'tokens.css');
const DEFAULT_OUT = path.join(repoRoot, 'components-web', 'tokens.generated.css');

const argv = process.argv.slice(2);
const checkOnly = argv.includes('--check');
const outIdx = argv.indexOf('--out');
const outPath = outIdx >= 0 ? path.resolve(argv[outIdx + 1]) : DEFAULT_OUT;

const PREFIX = {
  'Base Size': '',
  'Space': '',
  'Radius': '',
  'Base Stroke': '',
  'Color': 'color-',
  'Typography': 'typography-',
  'Base Typography': 'typography-',
  'Base Color': 'palette-',
  'Shadows': 'shadow-'
};

// у коллекции Component префикс зависит от типа: цвета — color-, размеры — без префикса
function prefixFor(collectionName, type) {
  if (collectionName === 'Component') return type === 'COLOR' ? 'color-' : '';
  return PREFIX[collectionName];
}

// числовые FLOAT в CSS идут с px; без единиц — только начертание шрифта
function needsPx(variable) {
  return !/^Font Weight\//i.test(variable.name);
}

const kebab = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const data = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const collections = new Map(data.collections.map((c) => [c.id, c]));

// какую мод-версию переменной берём в :root
function pickMode(variable, collection) {
  const values = variable.values || {};
  if (values.Default) return 'Default';
  if (collection && collection.modes && collection.modes.length) return collection.modes[0].name;
  return Object.keys(values)[0];
}

const errors = [];
const duplicates = [];
const used = new Map(); // cssName -> variable
const entries = []; // { cssName, variable, mode }

for (const variable of data.variables) {
  const collection = collections.get(variable.collectionId) || { name: variable.collection };
  const prefix = prefixFor(collection.name, variable.type);
  if (prefix === undefined) {
    errors.push('неизвестная коллекция: ' + collection.name + ' (' + variable.name + ')');
    continue;
  }
  const cssName = '--ds-' + prefix + kebab(variable.name);
  if (used.has(cssName)) {
    duplicates.push(cssName + ': ' + used.get(cssName).name + ' / ' + variable.name);
    continue;
  }
  used.set(cssName, variable);
  entries.push({ cssName, variable, mode: pickMode(variable, collection) });
}

// id переменной -> её css-имя, чтобы разворачивать алиасы
const idToCss = new Map(entries.map((e) => [e.variable.id, e.cssName]));

function formatValue(entry) {
  const raw = (entry.variable.values || {})[entry.mode];
  if (!raw) return null;

  if (raw.alias !== undefined) {
    const target = idToCss.get(raw.alias);
    if (target) return 'var(' + target + ')';
    // алиас на самого себя (дубль имени в двух коллекциях) — ссылаемся на своё же имя
    if (raw.aliasName === entry.variable.name) return 'var(' + entry.cssName + ')';
    // алиас на переменную вне выгрузки — оставляем ссылку по имени, помечаем
    errors.push('алиас вне выгрузки: ' + entry.variable.name + ' -> ' + raw.aliasName);
    const guess = '--ds-' + kebab(raw.aliasName || 'unknown');
    return 'var(' + guess + ')';
  }
  if (raw.color !== undefined) return String(raw.color);
  if (raw.value !== undefined) {
    const v = raw.value;
    if (typeof v === 'string') return v;
    if (typeof v === 'number' && entry.variable.type === 'FLOAT' && needsPx(entry.variable)) {
      return v + 'px';
    }
    return String(v);
  }
  return null;
}

const lines = [];
const byCollection = new Map();
for (const entry of entries) {
  const name = (collections.get(entry.variable.collectionId) || { name: 'other' }).name;
  if (!byCollection.has(name)) byCollection.set(name, []);
  byCollection.get(name).push(entry);
}

let written = 0;
for (const [collectionName, list] of byCollection) {
  lines.push('  /* ' + collectionName + ' */');
  for (const entry of list) {
    const value = formatValue(entry);
    if (value === null) {
      errors.push('нет значения: ' + entry.variable.name + ' (mode ' + entry.mode + ')');
      continue;
    }
    lines.push('  ' + entry.cssName + ': ' + value + ';');
    written++;
  }
  lines.push('');
}

const header = [
  '/* ============================================================',
  '   iiko DS — переменные из Figma Variables.',
  '   СГЕНЕРИРОВАНО: tools/tokens-build.mjs. Руками не править.',
  '   Источник: ds-full.json (' + (data.exportedAt || '?') + ')',
  '   Переменных: ' + written + ' из ' + data.variables.length + ' · коллекций: ' + byCollection.size,
  '   ============================================================ */',
  ''
];
const css = header.join('\n') + ':root {\n' + lines.join('\n').replace(/\n+$/, '') + '\n}\n';

// ---- сверка с текущим tokens.css ----
function parseExisting(file) {
  if (!fs.existsSync(file)) return new Map();
  const text = fs.readFileSync(file, 'utf8');
  const map = new Map();
  for (const m of text.matchAll(/(--ds-[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    map.set(m[1], m[2].trim().replace(/\s+/g, ' '));
  }
  return map;
}

const existing = parseExisting(TOKENS_CSS);
const generated = new Map();
for (const line of lines) {
  const m = line.match(/^\s*(--ds-[a-z0-9-]+):\s*(.+);$/);
  if (m) generated.set(m[1], m[2].trim());
}

let same = 0;
const missingInExisting = [];
const valueDiff = [];
for (const [name, value] of generated) {
  if (!existing.has(name)) {
    missingInExisting.push(name);
    continue;
  }
  const cur = existing.get(name);
  if (cur === value) same++;
  else valueDiff.push(name + ': сейчас "' + cur + '" -> генератор "' + value + '"');
}

const onlyInExisting = [...existing.keys()].filter((n) => !generated.has(n));

console.log('=== генерация ===');
console.log('переменных в выгрузке: ' + data.variables.length);
console.log('записано в CSS:        ' + written);
console.log('коллекций:             ' + byCollection.size);
console.log('предупреждений:        ' + errors.length);
for (const e of errors.slice(0, 10)) console.log('  ! ' + e);
if (duplicates.length) {
  console.log('одноимённых переменных: ' + duplicates.length + ' (взята первая)');
  for (const d of duplicates.slice(0, 5)) console.log('  = ' + d);
}

console.log('\n=== сверка с components-web/tokens.css ===');
console.log('совпало по значению:   ' + same + ' из ' + generated.size);
console.log('нет в tokens.css:      ' + missingInExisting.length);
console.log('отличается значение:   ' + valueDiff.length);
console.log('есть только в tokens.css (стили/ручное): ' + onlyInExisting.length);
for (const d of valueDiff.slice(0, 10)) console.log('  ~ ' + d);
for (const d of missingInExisting.slice(0, 10)) console.log('  + ' + d);

if (!checkOnly) {
  fs.writeFileSync(outPath, css, 'utf8');
  console.log('\nзаписано: ' + outPath);
} else {
  console.log('\n--check: файл не писали');
  // CI: устаревшие токены — ошибка; ручные записи в tokens.css проверяются отдельно.
  if (missingInExisting.length || valueDiff.length) {
    console.error('--check: tokens.css расходится с выгрузкой Figma');
    process.exitCode = 1;
  }
}
