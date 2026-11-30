// Заменяет список ссылок в каждом гайде на человеческий: стенд, спека, соседний гайд.
// Запуск: node .dsh/guides/rework/links.mjs
import fs from 'node:fs';

const base = 'components-web/components/';

const lists = {
  'Button-Icon_DS': [
    ['Стенд вариантов', './demo.html', 'все варианты и состояния кнопки-иконки'],
    ['Спека', '../../iiko-ds-spec.md', 'карточки Button icon и Button icon group'],
    ['Кнопка с подписью', '../Button_DS/preview.html', 'гайд Button'],
    ['Кнопка-переключатель', '../Button-Toggle_DS/preview.html', 'гайд Button toggle'],
  ],
  'Button-Toggle_DS': [
    ['Стенд вариантов', './demo.html', 'все варианты и состояния переключателя'],
    ['Спека', '../../iiko-ds-spec.md', 'карточка Button toggle'],
    ['Кнопка', '../Button_DS/preview.html', 'гайд Button'],
    ['Кнопка-иконка', '../Button-Icon_DS/preview.html', 'гайд Button icon'],
  ],
  'Checkbox_DS': [
    ['Стенд вариантов', './demo.html', 'все варианты и состояния флажка'],
    ['Спека', '../../iiko-ds-spec.md', 'карточки Checkbox, Checkbox label, Checkbox group'],
    ['Выбор одного варианта', '../Radio-Button_DS/preview.html', 'гайд Radio button'],
    ['Переключатель настройки', '../Slide-Toggle_DS/preview.html', 'гайд Slide toggle'],
  ],
  'Radio-Button_DS': [
    ['Стенд вариантов', './demo.html', 'все варианты и состояния радиокнопки'],
    ['Спека', '../../iiko-ds-spec.md', 'карточки Radio button, Radio button label, Radio button group'],
    ['Выбор нескольких вариантов', '../Checkbox_DS/preview.html', 'гайд Checkbox'],
  ],
  'Slide-Toggle_DS': [
    ['Стенд вариантов', './demo.html', 'все варианты и состояния переключателя'],
    ['Спека', '../../iiko-ds-spec.md', 'карточка Slide toggle'],
    ['Флажок', '../Checkbox_DS/preview.html', 'гайд Checkbox'],
    ['Кнопка-переключатель', '../Button-Toggle_DS/preview.html', 'гайд Button toggle'],
  ],
  'Form-Field-Input_DS': [
    ['Стенд вариантов', './demo.html', 'все варианты и состояния поля'],
    ['Спека', '../../iiko-ds-spec.md', 'карточка Input'],
    ['Многострочное поле', '../Textarea_DS/preview.html', 'гайд Textarea'],
  ],
};

let changed = 0;
for (const [dir, items] of Object.entries(lists)) {
  const file = base + dir + '/preview.html';
  let s = fs.readFileSync(file, 'utf8');
  const html = '<ul class="g-links">\n' + items.map(([b, href, note]) =>
    `        <li><b>${b}:</b> <a href="${href}">${href.replace('./', '')}</a> — ${note}</li>`
  ).join('\n') + '\n      </ul>';
  if (!/<ul class="g-links">[\s\S]*?<\/ul>/.test(s)) { console.log('нет списка ссылок: ' + file); continue; }
  s = s.replace(/<ul class="g-links">[\s\S]*?<\/ul>/, html);
  fs.writeFileSync(file, s, 'utf8');
  changed++;
}
console.log('обновлено страниц: ' + changed);
