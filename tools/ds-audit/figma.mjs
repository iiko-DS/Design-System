// Сводка по наборам Figma для аудита: варианты, оси, габариты, состояния.
// Запуск: node tools/ds-audit/figma.mjs --ids 54095:4263,54095:4306 --out .dsh/audit/radio
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : def;
}
const mapKey = arg('map', '');
const layer = arg('layer', 'all');
let ids = (arg('ids', '') || '').split(',').map((s) => s.trim()).filter(Boolean);
if (mapKey) {
  let map = null;
  try { map = JSON.parse(fs.readFileSync(path.join(HERE, 'components-map.json'), 'utf8'))[mapKey]; } catch { map = null; }
  if (!map) { console.error('в components-map.json нет ключа ' + mapKey); process.exit(2); }
  const f = map.figma || {};
  const keys = layer === 'all' ? ['web', 'mobile', 'recs'] : [layer];
  ids = keys.flatMap((k) => f[k] || []);
}
const outDir = path.resolve(arg('out', '.dsh/audit/' + (mapKey || 'run')));
const tokenPath = arg('token', 'C:\\Users\\asukharev\\figma-token.txt');
const fileKey = arg('file', 'CJBjyS1OnRXqiOqaXYVCVd');

if (!ids.length) { console.error('Нужен --ids 123:456 или --map <ключ>'); process.exit(2); }
fs.mkdirSync(outDir, { recursive: true });

let token = '';
try { token = fs.readFileSync(tokenPath, 'utf8').trim(); } catch { console.error('нет токена ' + tokenPath); process.exit(2); }

const url = `https://api.figma.com/v1/files/${fileKey}/nodes?ids=${encodeURIComponent(ids.join(','))}&depth=1`;
const res = await fetch(url, { headers: { 'X-Figma-Token': token } });
if (!res.ok) { console.error('Figma ' + res.status + ' ' + (await res.text()).slice(0, 200)); process.exit(1); }
const json = await res.json();

const out = { file: fileKey, nodes: [], startedAt: new Date().toISOString() };
for (const id of ids) {
  const node = json.nodes && json.nodes[id] && json.nodes[id].document;
  if (!node) { out.nodes.push({ id, found: false }); continue; }
  const children = node.children || [];
  const sizes = new Map();
  const states = new Set();
  for (const c of children) {
    const bb = c.absoluteBoundingBox;
    if (bb) {
      const k = Math.round(bb.width) + '×' + Math.round(bb.height);
      sizes.set(k, (sizes.get(k) || 0) + 1);
    }
    const m = /State=([^,]+)/.exec(c.name || '');
    if (m) states.add(m[1].trim());
  }
  const props = node.componentPropertyDefinitions || {};
  const axes = Object.keys(props).filter((k) => !/^(count|length)$/.test(k)).map((k) => ({
    axis: k.replace(/#.*$/, ''),
    type: props[k].type,
    default: props[k].defaultValue,
  }));
  out.nodes.push({
    id, found: true, name: node.name, type: node.type,
    variants: children.length,
    sizes: [...sizes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([size, n]) => ({ size, n })),
    states: [...states].sort(),
    axes,
    variantNames: children.slice(0, 12).map((c) => c.name),
  });
}

fs.writeFileSync(path.join(outDir, 'figma.json'), JSON.stringify(out, null, 2), 'utf8');
for (const n of out.nodes) {
  if (!n.found) { console.log(`${n.id}: узел не найден`); continue; }
  console.log(`${n.id} ${n.name}: ${n.variants} вариантов`);
  console.log('  габариты: ' + n.sizes.map((s) => s.size + ' (' + s.n + ')').join(', '));
  console.log('  состояния: ' + (n.states.length ? n.states.join(', ') : '—'));
  if (n.axes.length) console.log('  оси: ' + n.axes.map((a) => a.axis + '=' + a.default).join(', '));
}
console.log('файл: ' + path.join(outDir, 'figma.json'));
