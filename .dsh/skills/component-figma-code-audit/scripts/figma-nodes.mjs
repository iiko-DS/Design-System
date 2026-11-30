// Figma REST: выгрузка узлов и компактная сводка вариантов.
//
//   node scripts/figma-nodes.mjs 17022:63091 10 button.json --summary
//   node scripts/figma-nodes.mjs 61827:103096,53619:15772 10 sets.json --summary
//
// Токен: env FIGMA_TOKEN_FILE или %USERPROFILE%\figma-token.txt.
// File key: env FIGMA_FILE_KEY или CJBjyS1OnRXqiOqaXYVCVd (Iiko Web DS (New)).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [idsArg, depthArg = '10', outArg = 'figma-nodes.json'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const summary = process.argv.includes('--summary');
const ids = idsArg;
if (!ids) {
  console.error('usage: node figma-nodes.mjs <ids> [depth] [out.json] [--summary]');
  process.exit(1);
}

const key = process.env.FIGMA_FILE_KEY || 'CJBjyS1OnRXqiOqaXYVCVd';
const tokenFile = process.env.FIGMA_TOKEN_FILE || path.join(os.homedir(), 'figma-token.txt');
const token = fs.readFileSync(tokenFile, 'utf8').trim();

const res = await fetch(`https://api.figma.com/v1/files/${key}/nodes?ids=${encodeURIComponent(ids)}&depth=${depthArg}`, {
  headers: { 'X-Figma-Token': token }
});
const text = await res.text();
if (!res.ok) {
  console.error('Figma error ' + res.status + ': ' + text.slice(0, 500));
  process.exit(1);
}
const data = JSON.parse(text);
fs.writeFileSync(outArg, JSON.stringify(data, null, 1));
console.log('saved ' + outArg + ' (' + fs.statSync(outArg).size + ' bytes)');

if (!summary) process.exit(0);

const hex = c => '#' + [c.r, c.g, c.b].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
const paint = p => {
  if (!p) return 'none';
  if (p.type !== 'SOLID') return p.type;
  return hex(p.color) + (p.opacity != null && p.opacity !== 1 ? '/' + p.opacity : '');
};

for (const [id, wrap] of Object.entries(data.nodes)) {
  const n = wrap.document;
  console.log('\n== ' + id + ' ' + n.name + ' (' + n.type + ') ' +
    (n.absoluteBoundingBox ? Math.round(n.absoluteBoundingBox.width) + 'x' + Math.round(n.absoluteBoundingBox.height) : '') +
    ' · children: ' + (n.children || []).length);

  if (n.componentPropertyDefinitions) {
    for (const [k, d] of Object.entries(n.componentPropertyDefinitions)) {
      console.log('   prop ' + k + ': ' + d.type + (d.variantOptions ? ' [' + d.variantOptions.join(' | ') + ']' : ''));
    }
  }

  const sizes = {};
  for (const c of n.children || []) {
    const b = c.absoluteBoundingBox;
    if (!b) continue;
    const k = Math.round(b.width) + 'x' + Math.round(b.height);
    sizes[k] = (sizes[k] || 0) + 1;
  }
  if (Object.keys(sizes).length) console.log('   sizes: ' + JSON.stringify(sizes));

  for (const c of (n.children || []).slice(0, 12)) {
    const b = c.absoluteBoundingBox;
    const rb = c.absoluteRenderBounds;
    const textNode = (c.children || []).flatMap(x => x.children || []).find(x => x.type === 'TEXT');
    console.log('   · ' + c.name +
      (b ? ' ' + Math.round(b.width) + 'x' + Math.round(b.height) : '') +
      (rb && b && c.strokes && c.strokes.length && c.strokeAlign && c.strokeAlign !== 'INSIDE' &&
        (Math.round(rb.width) !== Math.round(b.width) || Math.round(rb.height) !== Math.round(b.height))
        ? ' render ' + Math.round(rb.width) + 'x' + Math.round(rb.height) + ' (stroke ' + c.strokeAlign + ')' : '') +
      (c.layoutMode ? ' ' + c.layoutMode + ' pad ' + [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].join('/') + ' gap ' + c.itemSpacing : '') +
      (c.cornerRadius != null ? ' r' + c.cornerRadius : '') +
      (c.strokes && c.strokes.length ? ' stroke ' + c.strokes.map(paint).join(',') + ' ' + c.strokeWeight + ' ' + (c.strokeAlign || '') : '') +
      (c.fills && c.fills.length ? ' fill ' + c.fills.map(paint).join(',') : '') +
      (c.effects && c.effects.length ? ' fx' + c.effects.length : '') +
      (textNode && textNode.style ? ' text ' + textNode.style.fontSize + '/' + textNode.style.lineHeightPx + ' ' + textNode.style.fontWeight : ''));
  }
}
