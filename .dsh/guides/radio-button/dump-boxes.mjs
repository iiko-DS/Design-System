// Точные габариты узлов радиокнопки: варианты, слот State, лейбл, группы
import fs from 'node:fs';

const j = JSON.parse(fs.readFileSync('.dsh/guides/figma/radio-button/figma.json', 'utf8'));
const set = j.nodes.find((n) => n.id === '54095:4263').root;

function flat(n, out = []) {
  out.push(n);
  for (const c of n.children || []) flat(c, out);
  return out;
}

const all = flat(set);
console.log('--- варианты Radio button (20×20) и State/иконки внутри ---');
for (const v of (set.children || [])) {
  const kids = flat(v).slice(1);
  const st = kids.find((k) => k.name === 'State');
  const ic = kids.find((k) => /radio_button_(un)?checked/.test(k.name));
  const b = v.box || {};
  console.log(`${v.name}\n  box ${b.x},${b.y} ${b.w}×${b.h}`);
  if (ic) {
    const ib = ic.box;
    const sb = st ? st.box : null;
    console.log(`  icon ${ic.name} ${ib.x},${ib.y} ${ib.w}×${ib.h}`);
    if (sb) {
      console.log(`  state ${st.visible === false ? 'hidden' : 'visible'} ${sb.x},${sb.y} ${sb.w}×${sb.h}  dX=${sb.x - ib.x} dY=${sb.y - ib.y}  центры: icon(${(ib.x + ib.w / 2)},${(ib.y + ib.h / 2)}) state(${sb.x + sb.w / 2},${sb.y + sb.h / 2})`);
    }
  }
}

const label = j.nodes.find((n) => n.id === '54095:4306').root;
console.log('\n--- Radio button label: состав одного варианта ---');
const v0 = label.children.find((c) => c.name.includes('Normal, Type=Deselected'));
for (const k of flat(v0)) {
  const b = k.box || {};
  console.log(`  ${k.type} ${k.name} ${b.x},${b.y} ${b.w}×${b.h}${k.visible === false ? ' hidden' : ''}`);
}

const grp = j.nodes.find((n) => n.id === '54095:4392').root;
console.log('\n--- Radio button group: варианты ---');
for (const v of grp.children) {
  const b = v.box || {};
  console.log(`  ${v.name} ${b.w}×${b.h}`);
  for (const k of flat(v).slice(1)) {
    const kb = k.box || {};
    console.log(`    ${k.type} ${k.name} ${kb.x},${kb.y} ${kb.w}×${kb.h}${k.visible === false ? ' hidden' : ''}`);
  }
}

const ex = j.nodes.find((n) => n.id === '58346:3220').root;
console.log('\n--- Примеры: группы и слоты ---');
for (const k of flat(ex)) {
  if (k.name === 'Radio button group' || k.name === 'Radio button label' || /^Slot /.test(k.name) || /^Support/.test(k.name)) {
    const b = k.box || {};
    console.log(`  ${k.type} ${k.name} ${b.x},${b.y} ${b.w}×${b.h}${k.visible === false ? ' hidden' : ''}`);
  }
}
