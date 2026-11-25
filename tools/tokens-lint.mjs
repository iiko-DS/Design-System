#!/usr/bin/env node
// Линтер токенов: ищет hex и px вне var(--token) в компонентном CSS.
//
//   node tools/tokens-lint.mjs components-web/components/Button_DS/button.css --warn
//   node tools/tokens-lint.mjs <files...>            # падает при находках
//
// Значения внутри var(--token, #fallback) не считаются нарушением.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const warnOnly = args.includes('--warn');
const files = args.filter(a => !a.startsWith('--'));

const targets = files.length
  ? files
  : ['components-web/components/Button_DS/button.css'];

let violations = 0;

for (const rel of targets) {
  const file = path.isAbsolute(rel) ? rel : path.join(repoRoot, rel);
  if (!fs.existsSync(file)) {
    console.error('нет файла: ' + rel);
    process.exitCode = 1;
    continue;
  }
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  let inComment = false;
  lines.forEach((raw, i) => {
    let line = raw;
    // блочные комментарии
    if (inComment) {
      const end = line.indexOf('*/');
      if (end < 0) return;
      line = line.slice(end + 2);
      inComment = false;
    }
    line = line.replace(/\/\*[\s\S]*?\*\//g, '');
    if (line.includes('/*')) { inComment = true; line = line.slice(0, line.indexOf('/*')); }
    // var(--token, fallback) — разрешено
    line = line.replace(/var\([^()]*\)/g, 'var(...)');
    const hex = line.match(/#[0-9a-fA-F]{3,8}\b/g);
    const px = line.match(/\b\d*\.?\d+px\b/g);
    const found = [...(hex || []), ...(px || [])];
    if (found.length) {
      violations += found.length;
      console.log(`${rel}:${i + 1}: ${found.join(', ')}  →  ${raw.trim().slice(0, 120)}`);
    }
  });
}

console.log(`\nнарушений: ${violations}`);
if (violations && !warnOnly) process.exitCode = 1;
