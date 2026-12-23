#!/usr/bin/env node
// Предохранитель перед правкой правил (hook preToolUse, см. .github/hooks/ds-verify.json).
// Блокирует edit/create файлов правил (.github/instructions|agents|skills|prompts, .github/hooks, AGENTS.md),
// если в последнем сообщении заказчика нет прямой команды менять правила.
// Вход — payload хука в stdin (sessionId, toolCalls[{name,args}]). Выход при блоке — {"decision":"block","reason"}; иначе пусто.
// Fail-open: любая ошибка = не блокировать (не ломать работу).

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const EDIT_TOOLS = /^(edit|create|apply_patch|str_replace_editor|write|multiedit|notebook_edit)$/i;

// Сам конфиг хука не защищаем: иначе предохранитель включится на середине правки и заблокирует сам себя.
const PROTECTED = [
  /(^|\/)\.github\/(instructions|agents|skills|prompts|hooks)\//i,
  /(^|\/)AGENTS\.md$/i,
];
const SELF_CONFIG = /(^|\/)\.github\/hooks\/ds-verify\.json$/i;

const TOPIC = /(правил|инструкц|протокол|регламент|скилл|хук|hook|claim|промпт|prompt|agents\.md)/i;
const COMMAND = /(помен|измен|добав|обнов|запиш|запис|правь|поправ|исправ|убери|удал|внеси|зафиксир|перепиш|откат|верни|разреш|доработ|сдела|делай)/i;

function toPosix(p) {
  return String(p || '').replace(/\\/g, '/');
}

function isProtected(p) {
  const s = toPosix(p);
  if (!s) return false;
  if (SELF_CONFIG.test(s)) return false;
  return PROTECTED.some((re) => re.test(s));
}

function lastUserMessage(sessionId) {
  if (!sessionId) return '';
  const file = path.join(os.homedir(), '.copilot', 'session-state', sessionId, 'events.jsonl');
  let fd;
  try {
    const { size } = fs.statSync(file);
    const readSize = Math.min(size, 4 * 1024 * 1024);
    const buf = Buffer.alloc(readSize);
    fd = fs.openSync(file, 'r');
    fs.readSync(fd, buf, 0, readSize, size - readSize);
    const lines = buf.toString('utf8').split('\n');
    for (let i = lines.length - 1; i >= 0; i--) {
      const line = lines[i];
      if (!line.includes('"user.message"')) continue;
      try {
        const x = JSON.parse(line);
        if (x.type === 'user.message') return String((x.data && x.data.content) || '');
      } catch { /* обрезанная строка — идём дальше */ }
    }
  } catch { /* нет лога — считаем, что команды нет */ }
  finally { if (fd !== undefined) { try { fs.closeSync(fd); } catch { } } }
  return '';
}

function pathsOf(args) {
  if (!args || typeof args !== 'object') return [];
  const out = [];
  for (const key of ['path', 'filePath', 'file_path', 'file', 'target_file']) {
    if (typeof args[key] === 'string' && args[key]) out.push(args[key]);
  }
  if (Array.isArray(args.paths)) out.push(...args.paths.filter((p) => typeof p === 'string'));
  return out;
}

function main() {
  const payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
  const calls = Array.isArray(payload.toolCalls) ? payload.toolCalls : [];
  const hits = [];
  for (const c of calls) {
    if (!EDIT_TOOLS.test(String(c && c.name))) continue;
    for (const p of pathsOf(c.args)) if (isProtected(p)) hits.push(p);
  }
  if (!hits.length) return;

  const msg = lastUserMessage(payload.sessionId);
  const allowed = TOPIC.test(msg) && COMMAND.test(msg);
  if (allowed) return;

  const list = hits.map((h) => toPosix(h)).join(', ');
  process.stdout.write(JSON.stringify({
    decision: 'block',
    reason: `Файл правил (${list}) правкой не трогать: в последнем сообщении заказчика нет прямой команды менять правила. Спроси заказчика словами и жди «да» (rules-guard).`,
  }));
}

try { main(); } catch { /* fail-open */ }
