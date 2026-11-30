// Глубокий разбор Figma по Button toggle для гайда: габариты, паддинги, зазоры,
// заливки/рамки, тексты, а также какие именно варианты Button / Button icon стоят сегментами.
// Только читает Figma REST. Пишет .dsh/guides/button-toggle/figma-deep.json + печатает сводку.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'C:/Users/asukharev/GitHub/iiko-DS/Design-System';
const OUT = path.join(ROOT, '.dsh', 'guides', 'button-toggle');
const token = fs.readFileSync('C:/Users/asukharev/figma-token.txt', 'utf8').trim();
const FILE = 'CJBjyS1OnRXqiOqaXYVCVd';

const targets = [
  { id: '17039:71554', depth: 4, key: 'set' },
  { id: '53553:42223', depth: 6, key: 'examples' },
  { id: '61875:1992', depth: 6, key: 'ux' },
  { id: '62215:10843', depth: 4, key: 'mob' },
  { id: '62069:2274', depth: 4, key: 'mobile-rec' },
  { id: '62092:1251', depth: 5, key: 'compare' }
];

const headers = { 'X-Figma-Token': token };

async function fetchNodes(ids, depth) {
  const url = `https://api.figma.com/v1/files/${FILE}/nodes?ids=${encodeURIComponent(ids.join(','))}&depth=${depth}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error('Figma ' + res.status + ' ' + (await res.text()).slice(0, 300));
  return res.json();
}

function color(c) {
  if (!c) return null;
  const hex = '#' + [c.r, c.g, c.b].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  return c.a === undefined || c.a === 1 ? hex : hex + ' ' + Number(c.a.toFixed(3));
}
function paint(p) {
  if (!p) return null;
  if (p.type === 'SOLID') return { type: 'SOLID', color: color(p.color), opacity: p.opacity, visible: p.visible };
  return { type: p.type, visible: p.visible, opacity: p.opacity };
}
function paints(arr) {
  return (arr || []).filter((p) => p.visible !== false).map(paint);
}
function box(n) {
  const b = n.absoluteBoundingBox || n.absoluteRenderBounds;
  return b ? { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } : null;
}
function layout(n) {
  const out = {};
  if (n.layoutMode && n.layoutMode !== 'NONE') {
    out.mode = n.layoutMode;
    out.pad = [n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft];
    out.gap = n.itemSpacing;
    out.primaryAxis = n.primaryAxisAlignItems;
    out.counterAxis = n.counterAxisAlignItems;
    out.sizing = { h: n.layoutSizingHorizontal || n.layoutGrow, v: n.layoutSizingVertical };
  }
  if (n.cornerRadius) out.radius = n.cornerRadius;
  if (n.rectangleCornerRadii) out.radii = n.rectangleCornerRadii;
  if (n.strokes && n.strokes.length) {
    out.stroke = { paints: paints(n.strokes), weight: n.strokeWeight, align: n.strokeAlign, dashes: n.strokeDashes };
  }
  if (n.fills && n.fills.length) out.fills = paints(n.fills);
  if (n.effects && n.effects.length) out.effects = n.effects.filter((e) => e.visible !== false).map((e) => ({ type: e.type, radius: e.radius, offset: e.offset, color: e.color ? color(e.color) : null }));
  if (n.opacity !== undefined && n.opacity !== 1) out.opacity = n.opacity;
  if (n.visible === false) out.hidden = true;
  return out;
}
function flat(node, level, arr, prefix) {
  const item = {
    id: node.id,
    name: node.name,
    type: node.type,
    box: box(node),
    level,
    path: prefix ? prefix + ' / ' + node.name : node.name
  };
  if (node.characters !== undefined) item.chars = node.characters;
  if (node.componentId) item.componentId = node.componentId;
  if (node.componentSetId) item.componentSetId = node.componentSetId;
  Object.assign(item, layout(node));
  arr.push(item);
  (node.children || []).forEach((c) => flat(c, level + 1, arr, item.path));
  return arr;
}

const result = { file: FILE, startedAt: new Date().toISOString(), targets: {}, components: {} };
const allComponentIds = new Set();

for (const t of targets) {
  const json = await fetchNodes([t.id], t.depth);
  const doc = json.nodes && json.nodes[t.id] && json.nodes[t.id].document;
  if (!doc) { result.targets[t.key] = { id: t.id, found: false }; continue; }
  const nodes = flat(doc, 0, [], '');
  nodes.forEach((n) => { if (n.componentId) allComponentIds.add(n.componentId); });
  result.targets[t.key] = { id: t.id, name: doc.name, box: box(doc), style: layout(doc), nodes };
  console.log(`${t.key} ${t.id} «${doc.name}»: ${nodes.length} узлов`);
}

// resolve component names for every instance found
const ids = Array.from(allComponentIds);
for (let i = 0; i < ids.length; i += 40) {
  const batch = ids.slice(i, i + 40);
  const json = await fetchNodes(batch, 1);
  for (const id of batch) {
    const doc = json.nodes && json.nodes[id] && json.nodes[id].document;
    if (!doc) { result.components[id] = { found: false }; continue; }
    result.components[id] = {
      name: doc.name,
      type: doc.type,
      props: doc.componentPropertyDefinitions
        ? Object.fromEntries(Object.entries(doc.componentPropertyDefinitions).map(([k, v]) => [k, v.defaultValue]))
        : null
    };
  }
}

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'figma-deep.json'), JSON.stringify(result, null, 2), 'utf8');
console.log('\nкомпонентов разрешено: ' + Object.keys(result.components).length);
console.log('файл: .dsh/guides/button-toggle/figma-deep.json');
