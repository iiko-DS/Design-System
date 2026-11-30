// Факты Figma по компоненту для гайда: дерево узлов, варианты, тексты, свойства.
//
// Запуск:
//   node tools/guides/figma-guide.mjs --map checkbox
//   node tools/guides/figma-guide.mjs --ids 53806:5694,53810:880 --out .dsh/guides/figma/custom
//
// Пишет:
//   figma.json      — обрезанное дерево (id, имя, тип, габариты, тексты) + свойства наборов;
//   figma-tree.txt  — читаемый обход: отступы, тип, имя, id, размер, текст.
//
// Ничего не правит: только читает Figma REST API по токену.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : def;
}
const mapKey = arg('map', '');
const depth = parseInt(arg('depth', '4'), 10);
const tokenPath = arg('token', 'C:\\Users\\asukharev\\figma-token.txt');
const fileKey = arg('file', 'CJBjyS1OnRXqiOqaXYVCVd');
const outDir = path.resolve(arg('out', path.join(ROOT, '.dsh', 'guides', 'figma', mapKey || 'run')));

let ids = (arg('ids', '') || '').split(',').map((s) => s.trim()).filter(Boolean);
let meta = null;
if (mapKey) {
  let map = null;
  try { map = JSON.parse(fs.readFileSync(path.join(HERE, 'previews-map.json'), 'utf8'))[mapKey]; } catch { map = null; }
  if (!map) { console.error('в previews-map.json нет ключа ' + mapKey + ': ' + Object.keys(JSON.parse(fs.readFileSync(path.join(HERE, 'previews-map.json'), 'utf8'))).join(', ')); process.exit(2); }
  meta = map;
  const f = map.figma || {};
  ids = [f.page, ...(f.sets || []), ...(f.examples || []), ...(f.docs || [])].filter(Boolean);
  ids = Array.from(new Set(ids));
}
if (!ids.length) { console.error('Нужен --map <ключ> или --ids 123:456,789:012'); process.exit(2); }

let token = '';
try { token = fs.readFileSync(tokenPath, 'utf8').trim(); } catch { console.error('нет токена ' + tokenPath); process.exit(2); }
fs.mkdirSync(outDir, { recursive: true });

const url = `https://api.figma.com/v1/files/${fileKey}/nodes?ids=${encodeURIComponent(ids.join(','))}&depth=${depth}`;
const res = await fetch(url, { headers: { 'X-Figma-Token': token } });
if (!res.ok) { console.error('Figma ' + res.status + ' ' + (await res.text()).slice(0, 300)); process.exit(1); }
const json = await res.json();

function trim(node, level) {
  if (!node || level > depth) return null;
  const bb = node.absoluteBoundingBox || node.absoluteRenderBounds || null;
  const out = {
    id: node.id,
    name: node.name,
    type: node.type
  };
  if (bb) out.box = { x: Math.round(bb.x), y: Math.round(bb.y), w: Math.round(bb.width), h: Math.round(bb.height) };
  if (node.visible === false) out.visible = false;
  if (node.characters) out.chars = node.characters;
  if (node.componentId) out.componentId = node.componentId;
  if (node.componentPropertyDefinitions) {
    out.props = Object.keys(node.componentPropertyDefinitions)
      .filter((k) => !/^(count|length)$/.test(k))
      .map((k) => ({ name: k, type: node.componentPropertyDefinitions[k].type, def: node.componentPropertyDefinitions[k].defaultValue }));
  }
  if (node.description) out.description = node.description;
  if (node.children && node.children.length) out.children = node.children.map((c) => trim(c, level + 1)).filter(Boolean);
  return out;
}

const out = { file: fileKey, depth, key: mapKey || '', ids, startedAt: new Date().toISOString(), nodes: [] };
const lines = [];
function walk(node, level) {
  const pad = '  '.repeat(level);
  const box = node.box ? ` ${node.box.w}×${node.box.h}` : '';
  const text = node.chars ? ' «' + node.chars.replace(/\s+/g, ' ').trim().slice(0, 80) + '»' : '';
  const hidden = node.visible === false ? ' (hidden)' : '';
  lines.push(`${pad}${node.type} ${node.name} [${node.id}]${box}${text}${hidden}`);
  (node.children || []).forEach((c) => walk(c, level + 1));
}

for (const id of ids) {
  const found = json.nodes && json.nodes[id] && json.nodes[id].document;
  if (!found) { out.nodes.push({ id, found: false }); lines.push(`— ${id}: узел не найден`); continue; }
  const t = trim(found, 0);
  out.nodes.push({ id, found: true, root: t });
  walk(t, 0);
  lines.push('');
}

fs.writeFileSync(path.join(outDir, 'figma.json'), JSON.stringify(out, null, 2), 'utf8');
fs.writeFileSync(path.join(outDir, 'figma-tree.txt'), lines.join('\n'), 'utf8');

// краткая сводка в консоль
for (const n of out.nodes) {
  if (!n.found) { console.log(`${n.id}: узел не найден`); continue; }
  const r = n.root;
  const variants = (r.children || []).length;
  const texts = [];
  (function collect(node) {
    if (node.chars) texts.push(node.chars);
    (node.children || []).forEach(collect);
  })(r);
  console.log(`${n.id} ${r.name} [${r.type}]: ${variants} детей, текстов ${texts.length}`);
  if (r.props) console.log('  оси: ' + r.props.map((p) => p.name + '=' + p.def).join(', '));
  const first = (r.children || []).slice(0, 8).map((c) => c.name).filter(Boolean);
  if (first.length) console.log('  варианты/дети: ' + first.join(' | '));
  const uniqTexts = Array.from(new Set(texts.map((t) => t.replace(/\s+/g, ' ').trim()))).filter(Boolean).slice(0, 12);
  if (uniqTexts.length) console.log('  тексты: ' + uniqTexts.join(' | '));
}
console.log('файлы: ' + path.relative(ROOT, outDir).replace(/\\/g, '/') + '/figma.json, figma-tree.txt');
