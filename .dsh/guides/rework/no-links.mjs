// Убирает блок «Ссылки» и его пункт в содержании из всех гайдов.
// Запуск: node .dsh/guides/rework/no-links.mjs
import fs from 'node:fs';

const dirs = ['Button_DS', 'Button-Icon_DS', 'Button-Toggle_DS', 'Checkbox_DS', 'Radio-Button_DS', 'Slide-Toggle_DS', 'Form-Field-Input_DS', 'Textarea_DS'];
let n = 0;
for (const d of dirs) {
  const file = `components-web/components/${d}/preview.html`;
  if (!fs.existsSync(file)) { console.log('нет файла: ' + file); continue; }
  let s = fs.readFileSync(file, 'utf8');
  const before = s.length;
  s = s.replace(/\s*<section>\s*<h2 class="g-sect-title" id="links">[\s\S]*?<\/section>/g, '');
  s = s.replace(/\s*<a class="g-nav__h2" href="#links">[^<]*<\/a>/g, '');
  if (s.length !== before) { fs.writeFileSync(file, s, 'utf8'); n++; }
  console.log(`${d}: ${before} → ${s.length}`);
}
console.log('страниц без ссылок: ' + n);
