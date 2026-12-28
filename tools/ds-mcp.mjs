#!/usr/bin/env node
// Харнесс iiko DS как MCP-сервер (stdio, без зависимостей).
//
// Подключение — .vscode/mcp.json в корне воркспейса:
//   { "servers": { "iiko-ds-harness": { "type": "stdio", "command": "node",
//       "args": ["${workspaceFolder}/Design-System/tools/ds-mcp.mjs"] } } }
//
// Инструменты:
//   ds_lint      — хардкод hex/px вне var(--token) в компонентном CSS
//   ds_contract  — контракт компонента ↔ CSS ↔ токены ↔ стенды
//   ds_proto     — прогон страниц прототипа в headless Chrome (стили, 404, JS-ошибки)
//   ds_skills    — каталог скиллов .dsh/skills (name + description) для выбора по задаче
//   ds_tokens    — актуальность tokens.css против ds-full.json (tokens-build --check)
//
// Самопроверка: node Design-System/tools/ds-mcp.mjs --selftest
// Отладка и проверка схем: npx @modelcontextprotocol/inspector node Design-System/tools/ds-mcp.mjs
// annotations (readOnlyHint / idempotentHint) — подсказки клиенту: какие инструменты ничего не меняют.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');           // Design-System
const SKILLS = path.join(ROOT, '.dsh', 'skills');
const log = (...a) => process.stderr.write('[ds-harness] ' + a.join(' ') + '\n');

function run(args, { timeout = 180000, cwd = ROOT } = {}) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, args, { cwd, windowsHide: true });
    let out = '';
    let err = '';
    const timer = setTimeout(() => { try { child.kill(); } catch { } }, timeout);
    child.stdout.on('data', (d) => { out += d.toString(); });
    child.stderr.on('data', (d) => { err += d.toString(); });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code, out: out.trim(), err: err.trim() });
    });
    child.on('error', (e) => { clearTimeout(timer); resolve({ code: -1, out, err: String(e) }); });
  });
}

const clip = (s, n = 12000) => (s.length > n ? s.slice(0, n) + `\n…обрезано (${s.length} символов)` : s);

function frontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const res = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z_]+):\s*(.*)$/);
    if (kv) res[kv[1]] = kv[2].replace(/^["']|["']$/g, '');
  }
  return res;
}

function listSkills() {
  if (!fs.existsSync(SKILLS)) return [];
  return fs.readdirSync(SKILLS, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const file = path.join(SKILLS, d.name, 'SKILL.md');
      if (!fs.existsSync(file)) return null;
      const fm = frontmatter(fs.readFileSync(file, 'utf8'));
      return { name: fm.name || d.name, description: fm.description || '', dir: '.dsh/skills/' + d.name };
    })
    .filter(Boolean)
    .sort((a, b) => a.name.localeCompare(b.name));
}

const TOOLS = [
  {
    name: 'ds_lint',
    description: 'Хардкод hex/px вне var(--token) в компонентном CSS. Без аргументов — все компоненты web и mobile.',
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        files: { type: 'array', items: { type: 'string' }, description: 'Пути файлов относительно Design-System (например components-web/components/Button_DS/button.css)' },
      },
    },
    async handle(args) {
      let files = Array.isArray(args.files) ? args.files.filter(Boolean) : [];
      if (!files.length) files = defaultCssTargets();
      const r = await run(['tools/tokens-lint.mjs', ...files, '--warn']);
      return [`файлов: ${files.length}`, r.out || r.err || '(нет вывода)', r.code !== 0 ? `код выхода: ${r.code}` : ''].filter(Boolean).join('\n');
    },
  },
  {
    name: 'ds_contract',
    description: 'Проверка контракта компонента: contracts/*.json ↔ CSS ↔ токены ↔ стенды.',
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: { component: { type: 'string', description: 'Имя компонента (Button, Checkbox…) — без аргумента проверяются все контракты' } },
    },
    async handle(args) {
      const r = await run(['tools/contract-check.mjs', ...(args.component ? [args.component] : [])]);
      return [`код выхода: ${r.code}`, clip(r.out || '(пусто)'), r.err].filter(Boolean).join('\n');
    },
  },
  {
    name: 'ds_proto',
    description: 'Прогон HTML-страниц прототипа в headless Chrome: грузятся ли стили и скрипты, нет ли 404 и ошибок JS. Отчёт пишется в .dsh/audit/proto-check.json.',
    annotations: { readOnlyHint: false, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        dir: { type: 'string', description: 'Папка со страницами, относительно Design-System (например components-mobile/prototypes/recommendations-lab)' },
        chrome: { type: 'string', description: 'Путь к chrome.exe, если не стандартный' },
      },
      required: ['dir'],
    },
    async handle(args) {
      if (!args.dir) return 'нужен параметр dir';
      const extra = args.chrome ? ['--chrome', args.chrome] : [];
      const r = await run(['tools/proto-check.mjs', '--dir', args.dir, ...extra], { timeout: 300000 });
      return [`код выхода: ${r.code}`, clip(r.out || '(пусто)'), r.err].filter(Boolean).join('\n');
    },
  },
  {
    name: 'ds_tokens',
    description: 'Актуальность tokens.css против ds-full.json (tokens-build --check).',
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: { type: 'object', properties: {} },
    async handle() {
      const r = await run(['tools/tokens-build.mjs', '--check']);
      return [`код выхода: ${r.code}`, clip(r.out || '(пусто)'), r.err].filter(Boolean).join('\n');
    },
  },
  {
    name: 'ds_skills',
    description: 'Каталог скиллов .dsh/skills: имя + когда применять. Используй, чтобы выбрать скилл по задаче, а затем прочитай его SKILL.md.',
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: { filter: { type: 'string', description: 'Подстрока для отбора по имени или описанию' } },
    },
    async handle(args) {
      const f = (args.filter || '').toLowerCase();
      const all = listSkills();
      const rows = f ? all.filter((s) => (s.name + ' ' + s.description).toLowerCase().includes(f)) : all;
      return `всего: ${all.length}, отобрано: ${rows.length}\n` +
        rows.map((s) => `- ${s.name} — ${s.description || '(без описания)'}  [${s.dir}]`).join('\n');
    },
  },
  {
    name: 'ds_rules',
    description: 'Линтер инвариантов прототипа (.dsh/rules/rules.json) по живой странице: иконки редактирования, контент ячеек к верху, шапка выше табов, ссылка-название, спрайты, inline-хардкод, битые картинки, демо-контент.',
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        dir: { type: 'string', description: 'Папка со страницами, относительно корня iiko-DS (например ProtoApp-Draft/VIT/Banners)' },
        file: { type: 'string', description: 'Одна страница, относительно корня iiko-DS' },
      },
    },
    async handle(args) {
      if (!args.dir && !args.file) return 'нужен dir или file';
      const target = args.dir ? ['--dir', args.dir] : ['--file', args.file];
      const r = await run(['tools/rules-lint.mjs', ...target], { timeout: 300000 });
      return [`код выхода: ${r.code}`, clip(r.out || '(пусто)'), r.err].filter(Boolean).join('\n');
    },
  },
  {
    name: 'ds_baseline',
    description: 'Baseline-замеры страниц: --save снимает снимок метрик (ширины колонок, высоты строк, переполнения), --check сравнивает с ним после правок.',
    annotations: { readOnlyHint: false, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        dir: { type: 'string', description: 'Папка со страницами, относительно корня iiko-DS' },
        mode: { type: 'string', enum: ['save', 'check'], description: 'save — снять снимок, check — сравнить с последним снимком' },
      },
      required: ['dir', 'mode'],
    },
    async handle(args) {
      if (!args.dir || !args.mode) return 'нужны dir и mode';
      const r = await run(['tools/proto-baseline.mjs', '--dir', args.dir, '--' + args.mode], { timeout: 300000 });
      return [`код выхода: ${r.code}`, clip(r.out || '(пусто)'), r.err].filter(Boolean).join('\n');
    },
  },
  {
    name: 'ds_diff',
    description: 'Что изменено в четырёх репозиториях воркспейса (Design-System, Prototype-Guide, ProtoApp-Draft, Prototype-App) — сводка незакоммиченных правок.',
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: { stat: { type: 'boolean', description: 'true — только счётчики без списка файлов' } },
    },
    async handle(args) {
      const r = await run(['tools/ds-diff.mjs', ...(args.stat ? ['--stat'] : [])]);
      return clip(r.out || r.err || '(пусто)');
    },
  },
];

function defaultCssTargets() {
  const out = [];
  for (const base of ['components-web', 'components-mobile']) {
    const comps = path.join(ROOT, base, 'components');
    if (!fs.existsSync(comps)) continue;
    for (const d of fs.readdirSync(comps, { withFileTypes: true })) {
      if (!d.isDirectory()) continue;
      const sub = path.join(comps, d.name);
      for (const f of fs.readdirSync(sub)) {
        if (f.endsWith('.css')) out.push(path.posix.join(base, 'components', d.name, f));
      }
    }
  }
  return out;
}

// ——— MCP stdio (построчный JSON-RPC 2.0) ———
function send(msg) { process.stdout.write(JSON.stringify(msg) + '\n'); }

if (process.argv.includes('--selftest')) {
  (async () => {
    const skills = listSkills();
    console.log('skills:', skills.length);
    const lint = await TOOLS.find((t) => t.name === 'ds_lint').handle({ files: ['components-web/components/Button_DS/button.css'] });
    console.log('--- ds_lint ---\n' + lint.slice(0, 600));
    const cat = await TOOLS.find((t) => t.name === 'ds_skills').handle({ filter: 'prototype' });
    console.log('--- ds_skills ---\n' + cat.slice(0, 800));
  })();
} else {
  const rl = readline.createInterface({ input: process.stdin });
  rl.on('line', async (line) => {
    const s = line.trim();
    if (!s) return;
    let msg;
    try { msg = JSON.parse(s); } catch { log('битый JSON'); return; }
    const { id, method, params } = msg;
    if (method === 'initialize') {
      send({ jsonrpc: '2.0', id, result: {
        protocolVersion: params?.protocolVersion || '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'iiko-ds-harness', version: '1.0.0' },
      } });
      return;
    }
    if (method === 'notifications/initialized' || method === 'notifications/cancelled') return;
    if (method === 'ping') { send({ jsonrpc: '2.0', id, result: {} }); return; }
    if (method === 'tools/list') {
      send({ jsonrpc: '2.0', id, result: { tools: TOOLS.map(({ name, description, inputSchema, annotations }) => ({ name, description, inputSchema, ...(annotations ? { annotations } : {}) })) } });
      return;
    }
    if (method === 'tools/call') {
      const tool = TOOLS.find((t) => t.name === params?.name);
      if (!tool) { send({ jsonrpc: '2.0', id, error: { code: -32602, message: 'нет инструмента ' + params?.name } }); return; }
      try {
        const text = await tool.handle(params?.arguments || {});
        send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text }], isError: false } });
      } catch (e) {
        send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: 'ошибка: ' + String(e) }], isError: true } });
      }
      return;
    }
    if (id !== undefined) send({ jsonrpc: '2.0', id, error: { code: -32601, message: 'нет метода ' + method } });
  });
}
