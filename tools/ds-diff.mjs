#!/usr/bin/env node
// Сводка изменений по всем репозиториям воркспейса: что изменено, что добавлено, что удалено.
// Корневого git в iiko-DS нет — смотрим каждый репозиторий отдельно.
//
//   node tools/ds-diff.mjs
//   node tools/ds-diff.mjs --stat          # только счётчики
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE = path.resolve(HERE, '..', '..');
const statOnly = process.argv.includes('--stat');

const REPOS = ['Design-System', 'Prototype-Guide', 'ProtoApp-Draft', 'Prototype-App'];

const git = (repo, args) => new Promise((resolve) => {
  const p = spawn('git', ['-C', path.join(WORKSPACE, repo), ...args], { windowsHide: true });
  let out = '';
  p.stdout.on('data', (d) => { out += d.toString(); });
  p.stderr.on('data', (d) => { out += d.toString(); });
  p.on('close', (code) => resolve(code === 0 ? out : null));
});

const lines = [];
let total = 0;

for (const repo of REPOS) {
  const dir = path.join(WORKSPACE, repo);
  if (!fs.existsSync(dir)) { lines.push(`${repo}: папки нет`); continue; }
  if (!fs.existsSync(path.join(dir, '.git'))) { lines.push(`${repo}: не git-репозиторий`); continue; }

  const status = await git(repo, ['status', '--porcelain']);
  if (status === null) { lines.push(`${repo}: git status не выполнился`); continue; }
  const rows = status.split(/\r?\n/).filter(Boolean);
  if (!rows.length) { lines.push(`${repo}: чисто`); continue; }

  const counts = { M: 0, A: 0, '??': 0, D: 0, other: 0 };
  const detail = [];
  for (const row of rows) {
    const code = row.slice(0, 2).trim();
    const file = row.slice(3);
    if (code === 'M') counts.M++;
    else if (code === 'A') counts.A++;
    else if (code === '??') counts['??']++;
    else if (code === 'D') counts.D++;
    else counts.other++;
    detail.push(`   ${code.padEnd(2)} ${file}`);
  }
  total += rows.length;
  lines.push(`${repo}: изменено ${counts.M}, добавлено ${counts.A}, новых ${counts['??']}, удалено ${counts.D}${counts.other ? ', прочее ' + counts.other : ''}`);
  if (!statOnly) lines.push(...detail);
}

lines.push(`итого файлов с изменениями: ${total}`);
console.log(lines.join('\n'));
