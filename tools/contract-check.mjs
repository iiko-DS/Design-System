#!/usr/bin/env node
// Проверка контракта компонента: контракт ↔ CSS ↔ токены ↔ стенды.
//
//   node tools/contract-check.mjs                 # все contracts/*.json
//   node tools/contract-check.mjs Button          # один компонент
//
// Сейчас проверяет структуру: оси, классы, токены по состояниям, стенды.
// Значения (высоты/паддинги) — предмет аудита, не этой проверки.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contractsDir = path.join(repoRoot, 'contracts');
const tokensCss = fs.readFileSync(path.join(repoRoot, 'components-web', 'tokens.css'), 'utf8');
const fixesCss = fs.existsSync(path.join(repoRoot, 'components-web', 'fixes.css'))
  ? fs.readFileSync(path.join(repoRoot, 'components-web', 'fixes.css'), 'utf8')
  : '';
const declaredTokens = new Set([...tokensCss.matchAll(/(--ds-[a-z0-9-]+)\s*:/g)].map(m => m[1]));
const fixesTokens = new Set([...fixesCss.matchAll(/(--ds-[a-z0-9-]+)\s*:/g)].map(m => m[1]));

const only = process.argv[2];
const files = fs.existsSync(contractsDir)
  ? fs.readdirSync(contractsDir).filter(f => f.endsWith('.json') && (!only || f === only + '.json'))
  : [];

if (!files.length) {
  console.error('нет контрактов: ' + contractsDir);
  process.exit(1);
}

let totalErrors = 0;
let totalWarns = 0;

for (const file of files) {
  const c = JSON.parse(fs.readFileSync(path.join(contractsDir, file), 'utf8'));
  const errors = [];
  const warns = [];

  for (const key of ['name', 'axes', 'slots', 'sizes', 'tokens', 'demo']) {
    if (!c[key]) errors.push('нет поля ' + key);
  }
  if (errors.length) {
    report(c.name || file, errors, warns);
    totalErrors += errors.length;
    continue;
  }

  for (const [kind, demo] of Object.entries(c.demo)) {
    if (!fs.existsSync(path.join(repoRoot, demo))) errors.push('нет стенда ' + kind + ': ' + demo);
  }

  const cssText = Object.values(c.css || {})
    .filter(p => fs.existsSync(path.join(repoRoot, p)))
    .map(p => fs.readFileSync(path.join(repoRoot, p), 'utf8'))
    .join('\n');
  if (!cssText) errors.push('нет CSS компонента (поле css)');

  const has = (text, cls) => new RegExp('\\.' + cls.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=[\\s,{:.])').test(text);
  if (!has(cssText, 'ds-btn')) errors.push('нет базового класса .ds-btn');

  for (const size of c.axes.size) {
    const cls = 'ds-btn--' + size.toLowerCase();
    if (!has(cssText, cls)) errors.push('нет класса размера .' + cls);
  }
  for (const type of c.axes.type) {
    const cls = 'ds-btn--' + type;
    if (!has(cssText, cls)) errors.push('нет класса типа .' + cls);
  }
  for (const color of c.axes.color) {
    if (color === 'disable') continue;
    const cls = 'ds-btn--' + color;
    if (!has(cssText, cls)) errors.push('нет класса цвета .' + cls);
  }

  const colors = c.axes.color.filter(x => x !== 'disable');
  const states = c.axes.state.filter(s => ['default', 'hover', 'press'].includes(s));
  let tokenChecks = 0;
  for (const color of colors) {
    for (const type of c.axes.type) {
      for (const state of states) {
        for (const slot of c.tokens.slots) {
          const t = `--ds-color-button-${color}-${type}-${state}-${slot}`;
          tokenChecks++;
          if (!declaredTokens.has(t)) errors.push('нет токена ' + t);
        }
        if (type === 'outlined') {
          const t = `--ds-color-button-${color}-outlined-${state}-border-color`;
          tokenChecks++;
          if (!declaredTokens.has(t)) errors.push('нет токена ' + t);
        }
      }
    }
  }
  for (const t of c.tokens.disable || []) {
    tokenChecks++;
    if (!declaredTokens.has(t)) errors.push('нет токена ' + t);
  }

  for (const t of c.codeFirst || []) {
    if (!fixesTokens.has(t) && !declaredTokens.has(t)) warns.push('code-first ещё не заведён: ' + t);
  }
  for (const gap of c.knownGaps || []) warns.push('известный пробел: ' + gap);

  report(c.name || file, errors, warns, tokenChecks);
  totalErrors += errors.length;
  totalWarns += warns.length;
}

console.log(`\nитого: ошибок ${totalErrors}, предупреждений ${totalWarns}`);
if (totalErrors) process.exitCode = 1;

function report(name, errors, warns, tokenChecks) {
  console.log(`\n== ${name} ==`);
  if (tokenChecks != null) console.log('токенов проверено: ' + tokenChecks);
  for (const e of errors) console.log('  ✗ ' + e);
  for (const w of warns) console.log('  ! ' + w);
  if (!errors.length) console.log('  ✓ структура контракта в порядке');
}
