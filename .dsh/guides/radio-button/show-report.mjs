import fs from 'node:fs';
const r = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
for (const p of r.pages) {
  console.log(p.key, p.page);
  for (const v of p.viewports) {
    console.log('  ' + v.viewport.width + ' -> height ' + v.documentHeight);
    for (const c of v.checks) console.log('    [' + c.level + '] ' + String(c.text).slice(0, 220));
  }
}
