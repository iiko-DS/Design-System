// Выгрузка текстов и структуры из figma.json (локальный артефакт figma-guide.mjs)
import fs from 'node:fs';

const j = JSON.parse(fs.readFileSync('.dsh/guides/figma/radio-button/figma.json', 'utf8'));

function texts(n, out = []) {
  if (n.type === 'TEXT' && n.characters) out.push({ id: n.id, text: n.characters, w: n.box?.w ?? 0, h: n.box?.h ?? 0 });
  for (const c of n.children || []) texts(c, out);
  return out;
}

function tree(n, depth = 0, out = []) {
  const pad = '  '.repeat(depth);
  const b = n.box || {};
  const sz = b.w != null ? ` ${Math.round(b.w)}x${Math.round(b.h)}` : '';
  const hid = n.visible === false ? ' (hidden)' : '';
  out.push(`${pad}${n.type} ${n.name}${sz}${hid}${n.characters ? ' «' + n.characters + '»' : ''}`);
  for (const c of n.children || []) tree(c, depth + 1, out);
  return out;
}

const want = { radio: '54095:4263', label: '54095:4306', group: '54095:4392', examples: '58346:3220' };
for (const [k, id] of Object.entries(want)) {
  const node = j.nodes.find((n) => n.id === id);
  if (!node) { console.log(`\n=== ${k} ${id}: НЕ НАЙДЕНО`); continue; }
  console.log(`\n=== ${k} ${id} root=${node.root.name.trim()} ===`);
  if (k === 'examples' || k === 'group') {
    console.log(tree(node.root).slice(0, 120).join('\n'));
  }
  console.log('— тексты:');
  for (const t of texts(node.root)) console.log(`  ${t.id} ${Math.round(t.w)}x${Math.round(t.h)} «${t.text}»`);
}
