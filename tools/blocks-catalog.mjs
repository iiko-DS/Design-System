#!/usr/bin/env node
/* Генератор и валидатор каталога DSBlocks: blocks/catalog.json.
   Сканирует manifest.js в molecules/ и organisms/, собирает метаданные в формате DSBlocks.catalog(),
   проверяет id ↔ путь, parent/deps, ресурсы, демо/гайд/readme/for-ai.
   Запуск: node tools/blocks-catalog.mjs [--check]
     без флага — пишет blocks/catalog.json; с --check — только проверка (exit 1 при ошибках). */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const OUT = path.join(ROOT, 'blocks', 'catalog.json');
const CHECK_ONLY = process.argv.includes('--check');
const LEVELS = ['molecule', 'organism'];
const FIXTURE_PREFIX = 'ds-blocks-demo';

function toPosix(p) { return p.replace(/\\/g, '/'); }
function isObj(v) { return v && typeof v === 'object' && Object.prototype.toString.call(v) !== '[object Array]'; }
function clone(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
function deepMerge(target, source) {
  for (const k of Object.keys(source || {})) {
    if (isObj(source[k]) && isObj(target[k])) deepMerge(target[k], source[k]);
    else target[k] = clone(source[k]);
  }
  return target;
}
function listManifests(dir, out) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) listManifests(full, out);
    else if (ent.name === 'manifest.js') out.push(full);
  }
}
function expectedPathFor(id) {
  const m = /^(molecules|organisms)\.([a-z0-9-]+)\.([a-z0-9-]+)$/.exec(id);
  if (!m) return null;
  return m[1] + '/' + m[2] + '/' + m[3] + '/';
}
function levelFromId(id) {
  const m = /^(molecules|organisms)\./.exec(id);
  return m ? (m[1] === 'molecules' ? 'molecule' : 'organism') : null;
}

const errors = [];
const warnings = [];
let fixtureCount = 0;
const manifests = [];
listManifests(path.join(ROOT, 'molecules'), manifests);
listManifests(path.join(ROOT, 'organisms'), manifests);

const registry = {};
for (const file of manifests) {
  const rel = toPosix(path.relative(ROOT, file));
  const src = fs.readFileSync(file, 'utf8');
  let def = null;
  const sandbox = {
    DSBlocks: {
      register(d) { def = d; },
      define(d) { def = d; }
    },
    console: { warn() {}, log() {}, error() {} }
  };
  try {
    vm.runInNewContext(src, sandbox, { filename: rel });
  } catch (e) {
    errors.push(rel + ': ошибка выполнения manifest.js: ' + e.message);
    continue;
  }
  if (!def || !def.id) { errors.push(rel + ': manifest.js не вызвал DSBlocks.register({...})'); continue; }
  const dir = path.dirname(rel) + '/';
  if (registry[def.id]) errors.push(rel + ': дублирующийся id ' + def.id);
  def.path = dir;
  def.manifest = rel;
  registry[def.id] = def;
}

const blocks = [];
for (const id of Object.keys(registry).sort()) {
  const d = registry[id];
  const isFixture = String(id).includes(FIXTURE_PREFIX);
  const base = path.join(ROOT, ...d.path.split('/').filter(Boolean));

  if (!/^(molecules|organisms)\.[a-z0-9-]+\.[a-z0-9-]+$/.test(id)) errors.push(id + ': некорректный id (ожидается <level>s.<scope>.<name>)');
  const expected = expectedPathFor(id);
  if (expected && d.path !== expected) errors.push(id + ': путь ' + d.path + ' не совпадает с id (ожидается ' + expected + ')');
  const lvl = levelFromId(id);
  if (lvl && d.level !== lvl) errors.push(id + ': level "' + d.level + '" не совпадает с id (' + lvl + ')');
  if (!d.title) errors.push(id + ': нет title');
  if (!d.description) errors.push(id + ': нет description');
  if (!d.scope) errors.push(id + ': нет scope');
  if (!Array.isArray(d.deps)) errors.push(id + ': deps должен быть массивом');
  if (!d.resources || !Array.isArray(d.resources.css) || !Array.isArray(d.resources.js) || !Array.isArray(d.resources.assets)) errors.push(id + ': resources {css,js,assets} обязательны');
  if (d.scope === 'base') {
    if (d.parent) errors.push(id + ': у базового блока parent должен быть null');
  } else {
    if (!d.parent) errors.push(id + ': у продуктовой разновидности обязателен parent');
    else {
      const p = registry[d.parent];
      if (!p) errors.push(id + ': parent ' + d.parent + ' не найден');
      else {
        if (p.scope !== 'base') errors.push(id + ': parent ' + d.parent + ' должен быть базовым (scope: base)');
        if (p.level !== d.level) errors.push(id + ': parent ' + d.parent + ' другого уровня (' + p.level + ')');
      }
    }
  }
  for (const dep of d.deps || []) if (!registry[dep]) errors.push(id + ': зависимость ' + dep + ' не найдена');
  for (const key of ['css', 'js', 'assets']) {
    for (const relFile of (d.resources && d.resources[key]) || []) {
      if (!fs.existsSync(path.join(base, relFile))) errors.push(id + ': не найден ресурс ' + key + '/' + relFile);
    }
  }
  const checkFile = (field, label, optional) => {
    if (!d[field]) {
      if (!optional) (isFixture ? warnings : errors).push(id + ': нет ' + label + ' (' + field + ')');
      return null;
    }
    if (d[field].indexOf('/') !== -1) return d[field];
    const relFile = d.path + d[field];
    if (!fs.existsSync(path.join(ROOT, ...relFile.split('/')))) (isFixture ? warnings : errors).push(id + ': файл не найден ' + relFile);
    return relFile;
  };
  const demo = checkFile('demo', 'демо', false);
  const guide = checkFile('guide', 'гайд', isFixture);
  const forAi = checkFile('forAi', 'выжимка для ИИ', isFixture);
  const readmeRel = d.path + 'readme.md';
  if (!fs.existsSync(path.join(base, 'readme.md'))) (isFixture ? warnings : errors).push(id + ': нет readme.md');
  if (!d.guide && !isFixture) errors.push(id + ': в manifest не указан guide');
  if (isFixture) { fixtureCount++; continue; }

  const cfg = {};
  if (d.parent && registry[d.parent]) deepMerge(cfg, clone(registry[d.parent].settings || {}));
  deepMerge(cfg, clone(d.settings || {}));

  blocks.push({
    id: d.id,
    title: d.title,
    description: d.description,
    level: d.level,
    scope: d.scope,
    app: d.scope === 'base' ? null : d.scope,
    parent: d.parent || null,
    deps: (d.deps || []).slice(),
    version: d.version || null,
    path: d.path,
    manifest: d.manifest,
    resources: clone(d.resources || { css: [], js: [], assets: [] }),
    keywords: (d.keywords || []).slice(),
    platforms: (d.platforms || ['desktop']).slice(),
    demo,
    guide,
    forAi,
    readme: readmeRel,
    config: cfg
  });
}

const catalog = { schemaVersion: 1, generator: 'DSBlocks', blocks };
if (!CHECK_ONLY) {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
}

const baseCount = blocks.filter(b => b.scope === 'base').length;
const variantCount = blocks.length - baseCount;
console.log('DSBlocks catalog: blocks=' + blocks.length + ' (base=' + baseCount + ', variants=' + variantCount + '); fixtures=' + fixtureCount + ' (не входят в каталог)');
console.log('Docs/guides: demo=' + blocks.filter(b => b.demo).length + ', guide=' + blocks.filter(b => b.guide).length + ', forAi=' + blocks.filter(b => b.forAi).length + ', readme=' + blocks.filter(b => fs.existsSync(path.join(ROOT, ...b.readme.split('/')))).length);
if (warnings.length) {
  console.log('WARNINGS: ' + warnings.length);
  for (const w of warnings) console.log('  WARN ' + w);
}
if (errors.length) {
  console.log('ERRORS: ' + errors.length);
  for (const e of errors) console.log('  FAIL ' + e);
  process.exit(1);
}
console.log('ERRORS: 0' + (CHECK_ONLY ? ' (check only)' : '; written ' + toPosix(path.relative(ROOT, OUT))));
