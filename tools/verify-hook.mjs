#!/usr/bin/env node
// Приёмка изменений ДС и прототипов как хук Copilot (см. .github/hooks/ds-verify.json).
//
//   sessionStart              -> node tools/verify-hook.mjs snapshot
//   postToolUse (edit/create) -> node tools/verify-hook.mjs record
//   agentStop                 -> node tools/verify-hook.mjs stop
//
// snapshot снимает mtime/размер всех HTML/CSS воркспейса, чтобы stop видел и правки скриптами.
// record копит изменённые HTML/CSS в состоянии сессии (os.tmpdir()/iiko-ds-hook).
// stop сам гоняет проверки: tokens-lint (ds_lint) для CSS компонентов (только новые
// нарушения в изменённых строках), proto-check (ds_proto) для страниц Design-System,
// rules-lint (ds_rules) для HTML прототипов вне Design-System.
// FAIL -> {"decision":"block","reason":...}; OK -> {}. Отчёт: .dsh/audit/hook-check-last.json.

import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DS = path.resolve(HERE, '..');
const WORKSPACE = path.resolve(DS, '..');
const STATE_DIR = path.join(os.tmpdir(), 'iiko-ds-hook');
const REPORT_FILE = path.join(DS, '.dsh', 'audit', 'hook-check-last.json');
const MAX_BLOCKS = 3;
const CHECK_TIMEOUT_MS = 150000;
/* у каждого запуска хука своё имя временного отчёта: параллельные сессии больше не затирают отчёты друг друга */
const RUN_ID = process.pid + '-' + Date.now();
const LOCK_FILE = path.join(STATE_DIR, 'verify.lock');
const LOCK_STALE_MS = 10 * 60 * 1000;
const LOCK_WAIT_MS = 4 * 60 * 1000;

/* другие сессии тоже запускают хук: проверки поднимают сервер и Chrome на одних портах, поэтому stop идёт по очереди */
async function acquireHookLock() {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  const t0 = Date.now();
  for (;;) {
    try {
      const fd = fs.openSync(LOCK_FILE, 'wx');
      fs.writeSync(fd, String(process.pid));
      fs.closeSync(fd);
      return () => { try { fs.rmSync(LOCK_FILE, { force: true }); } catch { } };
    } catch (e) {
      if (e.code !== 'EEXIST') return () => { };
      let stale = false;
      try {
        const st = fs.statSync(LOCK_FILE);
        if (Date.now() - st.mtimeMs > LOCK_STALE_MS) stale = true;
        else {
          const pid = Number(fs.readFileSync(LOCK_FILE, 'utf8').trim());
          if (pid > 0) { try { process.kill(pid, 0); } catch (k) { if (k.code === 'ESRCH') stale = true; } }
        }
      } catch { stale = false; }
      if (stale) { try { fs.rmSync(LOCK_FILE, { force: true }); } catch { } continue; }
      if (Date.now() - t0 > LOCK_WAIT_MS) return () => { };
      await new Promise((r) => setTimeout(r, 500));
    }
  }
}

async function readPayload() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString('utf8').replace(/^\uFEFF/, '').trim();
  if (!text) return {};
  try { return JSON.parse(text); } catch { return {}; }
}

const toPosix = (p) => p.split(path.sep).join('/');

function classify(absPath) {
  const relWs = toPosix(path.relative(WORKSPACE, absPath));
  if (!relWs || relWs.startsWith('..')) return null;
  if (/(^|\/)(node_modules|\.git|_exports|\.dsh\/audit|_wt-[^/]+)\//.test(relWs)) return null;
  const ext = path.extname(absPath).toLowerCase();
  if (ext === '.html') {
    const inDs = relWs.startsWith('Design-System/');
    return { kind: 'html', relWs, inDs, relDs: inDs ? relWs.slice('Design-System/'.length) : '' };
  }
  if (ext === '.css' && (relWs.startsWith('Design-System/components-web/components/') || relWs.startsWith('Design-System/components-mobile/components/'))) {
    return { kind: 'css', relWs, inDs: true, relDs: relWs.slice('Design-System/'.length) };
  }
  return null;
}

const PATH_KEYS = /^(path|filePath|file_path|file|filename|target_file|paths|files)$/i;
function collectPaths(value, out = new Set()) {
  if (typeof value === 'string') {
    const re = /^\*\*\* (?:Add|Update|Delete) File: (.+)$/gm;
    let m;
    while ((m = re.exec(value))) out.add(m[1].trim());
    return out;
  }
  if (Array.isArray(value)) {
    for (const v of value) {
      if (typeof v === 'string') out.add(v.trim());
      else collectPaths(v, out);
    }
    return out;
  }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (PATH_KEYS.test(k) && typeof v === 'string' && v.trim()) out.add(v.trim());
      else if (typeof v === 'string' || (v && typeof v === 'object')) collectPaths(v, out);
    }
  }
  return out;
}

const safeId = (sid) => String(sid || 'unknown').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
const stateFile = (sid) => path.join(STATE_DIR, safeId(sid) + '.json');

function loadState(sid) {
  try {
    const st = JSON.parse(fs.readFileSync(stateFile(sid), 'utf8'));
    return { pending: Array.isArray(st.pending) ? st.pending : [], blockCount: st.blockCount || 0, snapshot: st.snapshot || null };
  } catch {
    return { pending: [], blockCount: 0, snapshot: null };
  }
}

function saveState(sid, state) {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.writeFileSync(stateFile(sid), JSON.stringify(state, null, 2), 'utf8');
}

function snapshotFiles() {
  const map = {};
  const skip = /[\\/](node_modules|\.git|_exports|\.dsh[\\/]audit)([\\/]|$)/;
  const walk = (dir) => {
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      const abs = path.join(dir, e.name);
      if (skip.test(abs)) continue;
      if (e.isDirectory()) { walk(abs); continue; }
      if (!e.isFile()) continue;
      const cls = classify(abs);
      if (!cls) continue;
      try {
        const st = fs.statSync(abs);
        map[cls.relWs] = Math.round(st.mtimeMs) + ':' + st.size;
      } catch { }
    }
  };
  walk(WORKSPACE);
  return map;
}

async function snapshot() {
  const input = await readPayload();
  const sid = input.sessionId || input.session_id || 'unknown';
  const state = loadState(sid);
  state.snapshot = snapshotFiles();
  saveState(sid, state);
}

async function record() {
  const input = await readPayload();
  const sid = input.sessionId || input.session_id || 'unknown';
  const cwd = input.cwd || WORKSPACE;
  const args = input.toolArgs ?? input.tool_input ?? {};
  const state = loadState(sid);
  const pending = Array.isArray(state.pending) ? [...state.pending] : [];
  const seen = new Set(pending);
  let added = 0;
  for (const raw of collectPaths(args)) {
    const abs = path.isAbsolute(raw) ? path.resolve(raw) : path.resolve(cwd, raw);
    const cls = classify(abs);
    if (!cls || seen.has(cls.relWs)) continue;
    seen.add(cls.relWs);
    pending.push(cls.relWs);
    added++;
  }
  if (!added) return;
  saveState(sid, { pending, blockCount: 0, updatedAt: new Date().toISOString() });
}

function clip(text, n = 1500) {
  const s = (text || '').trim();
  if (s.length <= n) return s;
  return s.slice(0, n - 350) + '\n…\n' + s.slice(-300);
}

// Асинхронный запуск: независимые проверки в stop() идут параллельно (время хука ≈ самой долгой проверке).
function runCheck(script, args) {
  return new Promise((resolve) => {
    const started = Date.now();
    const child = spawn(process.execPath, [path.join(DS, 'tools', script), ...args], {
      cwd: DS,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let out = '';
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; child.kill(); }, CHECK_TIMEOUT_MS);
    const collect = (d) => { if (out.length < 8 * 1024 * 1024) out += d.toString('utf8'); };
    child.stdout.on('data', collect);
    child.stderr.on('data', collect);
    child.on('error', (e) => {
      clearTimeout(timer);
      resolve({ ok: false, code: -1, ms: Date.now() - started, out: String((e && e.message) || e) });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      const text = out.trim() + (timedOut ? '\nтаймаут ' + CHECK_TIMEOUT_MS + ' мс' : '');
      resolve({ ok: code === 0 && !timedOut, code: timedOut ? -1 : code, ms: Date.now() - started, out: text });
    });
  });
}

function git(args) {
  const r = spawnSync('git', ['-C', DS, ...args], { encoding: 'utf8', timeout: 15000, windowsHide: true });
  return { ok: r.status === 0, out: (r.stdout || '').trim() };
}

// null — считать изменёнными все строки (файл не в git / новый); иначе — номера строк из git diff HEAD.
function changedLines(relDs) {
  if (!git(['ls-files', '--error-unmatch', '--', relDs]).ok) return null;
  const diff = git(['diff', '-U0', 'HEAD', '--', relDs]);
  if (!diff.ok) return null;
  const lines = new Set();
  const re = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm;
  let m;
  while ((m = re.exec(diff.out))) {
    const start = Number(m[1]);
    const count = m[2] === undefined ? 1 : Number(m[2]);
    for (let i = 0; i < count; i++) lines.add(start + i);
  }
  return lines;
}

// ds_lint: старые нарушения вне изменённых строк не блокируют — иначе правка любого legacy-CSS невозможна.
async function runCssCheck(rels) {
  const r = await runCheck('tokens-lint.mjs', [...rels, '--warn']);
  const fresh = [];
  let legacy = 0;
  for (const line of r.out.split(/\r?\n/)) {
    const m = line.match(/^(.+):(\d+):\s*(.*?)\s+→\s/);
    if (!m) continue;
    const [, rel, num] = m;
    const changed = changedLines(rel);
    if (changed === null || changed.has(Number(num))) fresh.push(line);
    else legacy++;
  }
  const note = legacy ? `\n(вне изменённых строк старых нарушений: ${legacy} — не блокируют)` : '';
  const out = fresh.length ? fresh.join('\n') + note : `ds_lint: новых нарушений нет: 0, файлов: ${rels.length}` + note;
  return { ok: r.code === 0 && fresh.length === 0, code: fresh.length ? 1 : r.code, ms: r.ms, out: clip(out) };
}

// Внешние запросы страницы (например ntfy.sh) не должны блокировать правку из-за чужих 429.
function isExternalFail(entry) {
  const m = String(entry).match(/https?:\/\/([^/:\s]+)/);
  if (!m) return false;
  const host = m[1].toLowerCase();
  return host !== '127.0.0.1' && host !== 'localhost' && host !== '::1';
}

// ds_proto: proto-check.mjs не выставляет exit code, поэтому проблемы читаем из его JSON-отчёта.
// У каждого каталога свой временный отчёт (idx) — проверки каталогов идут параллельно.
async function runProtoCheck(dir, idx) {
  const outRel = `.dsh/audit/hook-proto-check.${RUN_ID}.${idx}.json`;
  const abs = path.join(DS, outRel);
  fs.rmSync(abs, { force: true });
  const r = await runCheck('proto-check.mjs', ['--dir', dir, '--out', outRel]);
  let rep = null;
  let bad = [];
  try {
    rep = JSON.parse(fs.readFileSync(abs, 'utf8'));
    bad = (rep.pages || [])
      .map((p) => ({
        file: p.file,
        failed: (p.failed || []).filter((e) => !isExternalFail(e)),
        errors: (p.errors || []).filter((e) => !isExternalFail(e) && !/^log: Failed to load resource: the server responded with a status of \d+/.test(String(e))),
      }))
      .filter((p) => p.failed.length || p.errors.length);
  } catch (e) {
    return { ok: false, code: r.code, ms: r.ms, out: clip(r.out + '\nне прочитан отчёт proto-check: ' + e), report: null };
  }
  const details = bad.map((p) => `${p.file}: failed=[${p.failed.join('; ')}] errors=[${p.errors.join('; ')}]`).join('\n');
  return { ok: r.code === 0 && bad.length === 0, code: bad.length ? 1 : r.code, ms: r.ms, out: clip(r.out + (details ? '\n' + details : '')), report: rep };
}

async function stop() {
  const release = await acquireHookLock();
  try {
    await stopChecked();
  } finally {
    release();
  }
}

async function stopChecked() {
  const input = await readPayload();
  const sid = input.sessionId || input.session_id || 'unknown';
  const state = loadState(sid);
  const pendingSet = new Set(state.pending || []);
  const currentSnap = snapshotFiles();

  if (state.snapshot) {
    for (const [relWs, sig] of Object.entries(currentSnap)) {
      if (state.snapshot[relWs] !== sig) pendingSet.add(relWs);
    }
  }

  const files = [...pendingSet]
    .map((relWs) => {
      const abs = path.join(WORKSPACE, relWs);
      const cls = classify(abs);
      return cls && fs.existsSync(abs) ? { ...cls, relWs } : null;
    })
    .filter(Boolean);

  if (!files.length) {
    saveState(sid, { pending: [], blockCount: 0, snapshot: currentSnap, updatedAt: new Date().toISOString() });
    console.log('{}');
    return;
  }

  const startedAll = Date.now();
  const jobs = [];
  const css = files.filter((f) => f.kind === 'css').map((f) => f.relDs);
  if (css.length) {
    jobs.push(() => runCssCheck(css).then((r) => [{
      label: 'ds_lint (tokens-lint): ' + css.length + ' CSS',
      ok: r.ok, code: r.code, ms: r.ms, tail: r.out,
    }]));
  }

  const protoDirs = [...new Set(files.filter((f) => f.kind === 'html' && f.inDs).map((f) => path.posix.dirname(f.relDs)))];
  const protoReports = new Array(protoDirs.length).fill(null);
  protoDirs.forEach((dir, i) => {
    jobs.push(() => runProtoCheck(dir, i).then((r) => {
      protoReports[i] = r.report;
      return [{ label: 'ds_proto (proto-check): ' + dir, ok: r.ok, code: r.code, ms: r.ms, tail: r.out }];
    }));
  });

  // rules-lint — про инварианты прототипов; на страницах-гайдах/стендах Design-System он даёт ложные срабатывания.
  // Один запуск Chrome на все изменённые HTML (было: отдельный браузер на каждый файл).
  const protoHtml = files.filter((x) => x.kind === 'html' && !x.inDs).map((f) => f.relWs);
  if (protoHtml.length) {
    jobs.push(() => runCheck('rules-lint.mjs', [...protoHtml.flatMap((rel) => ['--file', rel]), '--json']).then((r) => {
      let parsed = null;
      try { parsed = JSON.parse(r.out); } catch { }
      if (parsed && Array.isArray(parsed.report)) {
        const perMs = Math.round(r.ms / Math.max(1, parsed.report.length));
        return parsed.report.map((p) => {
          const bad = (p.violations || []).filter((v) => v.severity === 'error');
          const warn = (p.violations || []).filter((v) => v.severity !== 'error');
          const lines = [
            ...bad.map((v) => `[error] ${v.id} — ${v.title}: ${(v.found || []).slice(0, 3).join('; ')}`),
            ...warn.map((v) => `[warn] ${v.id} — ${v.title}: ${(v.found || []).slice(0, 3).join('; ')}`),
          ];
          return {
            label: 'ds_rules (rules-lint): ' + p.page,
            ok: bad.length === 0,
            code: bad.length ? 1 : 0,
            ms: perMs,
            tail: clip(lines.join('\n') || 'нарушений нет'),
          };
        });
      }
      return [{
        label: 'ds_rules (rules-lint): ' + protoHtml.length + ' HTML',
        ok: r.ok,
        code: r.code,
        ms: r.ms,
        tail: clip(r.out),
      }];
    }));
  }

  // Последовательно: proto-check и rules-lint поднимают локальный сервер и Chrome на одних и тех же
  // стартовых портах (8900/9360) — параллельный запуск ловит гонку портов и заканчивается таймаутом.
  const results = [];
  for (const job of jobs) results.push(...(await job()));
  for (let i = 0; i < protoDirs.length; i++) {
    fs.rmSync(path.join(DS, `.dsh/audit/hook-proto-check.${RUN_ID}.${i}.json`), { force: true });
  }
  if (protoDirs.length) {
    const merged = {
      at: new Date().toISOString(),
      dirs: protoDirs,
      pages: protoReports.flatMap((r) => (r && Array.isArray(r.pages) ? r.pages : [])),
    };
    try {
      fs.mkdirSync(path.dirname(path.join(DS, '.dsh/audit/hook-proto-check.json')), { recursive: true });
      fs.writeFileSync(path.join(DS, '.dsh/audit/hook-proto-check.json'), JSON.stringify(merged, null, 2), 'utf8');
    } catch { }
  }
  const failed = results.filter((r) => !r.ok);

  const report = {
    at: new Date().toISOString(),
    ms: Date.now() - startedAll,
    ok: failed.length === 0,
    counts: { files: files.length, checks: results.length, failed: failed.length },
    files: files.map((f) => f.relWs),
    checks: results,
  };
  fs.mkdirSync(path.dirname(REPORT_FILE), { recursive: true });
  fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2), 'utf8');

  if (!failed.length) {
    saveState(sid, { pending: [], blockCount: 0, snapshot: currentSnap, updatedAt: new Date().toISOString() });
    console.log('{}');
    return;
  }

  const blockCount = (state.blockCount || 0) + 1;
  saveState(sid, { pending: files.map((f) => f.relWs), blockCount, snapshot: state.snapshot, updatedAt: new Date().toISOString() });
  if (blockCount > MAX_BLOCKS) {
    console.log('{}');
    return;
  }

  const details = failed.map((r) => `--- ${r.label} (код ${r.code}) ---\n${r.tail || '(нет вывода)'}`).join('\n');
  const reason =
    `Автоприёмка iiko-DS не пройдена: FAIL (файлов: ${files.length}, проверок: ${results.length}, провалено: ${failed.length}). ` +
    'Исправь и заверши снова; в ответе приведи факты проверки из отчёта Design-System/.dsh/audit/hook-check-last.json.\n' +
    details;
  console.log(JSON.stringify({ decision: 'block', reason }));
}

const mode = process.argv[2];
if (mode === 'snapshot') await snapshot();
else if (mode === 'record') await record();
else if (mode === 'stop') await stop();
else {
  console.error('использование: node verify-hook.mjs snapshot|record|stop (JSON на stdin)');
  process.exit(2);
}
