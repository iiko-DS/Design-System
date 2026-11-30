#!/usr/bin/env node
// Устанавливает скиллы DSH из репозитория (<repo>/.dsh/skills) в профиль пользователя (~/.dsh/skills).
//
//   node tools/install-dsh-skills.mjs            # установить/обновить
//   node tools/install-dsh-skills.mjs --dry-run  # показать, что изменится
//   node tools/install-dsh-skills.mjs --clean    # удалить скиллы, которых больше нет в репозитории
//
// Канонические файлы живут в репозитории и версионируются. Копия в профиле — рабочая:
// DSH читает её каталог при старте сессии.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..');
const srcRoot = path.join(repoRoot, '.dsh', 'skills');
const dstRoot = path.join(os.homedir(), '.dsh', 'skills');

const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run');
const clean = args.has('--clean');

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

if (!fs.existsSync(srcRoot)) {
  console.error('Нет каталога скиллов: ' + srcRoot);
  process.exit(1);
}

function entries(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .filter((n) => fs.existsSync(path.join(dir, n, 'SKILL.md')));
}

function countFiles(dir) {
  let n = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    n += e.isDirectory() ? countFiles(p) : 1;
  }
  return n;
}

const wanted = entries(srcRoot);
const present = entries(dstRoot);

if (!fs.existsSync(dstRoot)) {
  if (!dryRun) fs.mkdirSync(dstRoot, { recursive: true });
}

let copied = 0;
const skipped = [];

for (const name of wanted) {
  if (!KEBAB.test(name)) {
    skipped.push(name + ' (имя не kebab-case)');
    continue;
  }
  const src = path.join(srcRoot, name);
  const dst = path.join(dstRoot, name);
  if (dryRun) {
    console.log('would install ' + name + ' (' + countFiles(src) + ' файлов)');
    copied++;
    continue;
  }
  if (fs.existsSync(dst)) fs.rmSync(dst, { recursive: true, force: true });
  fs.cpSync(src, dst, { recursive: true });
  copied++;
}

const removed = [];
if (clean) {
  for (const name of present) {
    if (!wanted.includes(name)) {
      removed.push(name);
      if (!dryRun) fs.rmSync(path.join(dstRoot, name), { recursive: true, force: true });
    }
  }
}

console.log((dryRun ? 'DRY-RUN: ' : '') + 'установлено ' + copied + ' из ' + wanted.length + ' в ' + dstRoot);
if (skipped.length) console.log('пропущено: ' + skipped.join(', '));
if (removed.length) console.log('удалено (нет в репозитории): ' + removed.join(', '));
console.log('оригиналы Hermes не изменялись: ' + path.join(os.homedir(), 'AppData', 'Local', 'hermes', 'skills'));
