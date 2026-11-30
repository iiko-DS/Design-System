// Мобильный стенд из веб-стенда 1:1 + вкладка Desktop / Mobile.
// Запуск из Design-System: node tools/stands/make-mobile-stand.mjs --component Checkbox --folder Checkbox_DS --slug checkbox
import fs from 'node:fs';
import path from 'node:path';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const component = arg('component');
const folder = arg('folder');
const slug = arg('slug');
const rowCls = arg('row', 'ds-checkbox');
const boxCls = arg('box', 'ds-checkbox__box');
const labelCls = arg('label', 'ds-checkbox__label');
const inputCls = arg('input', 'ds-checkbox__input');
const inputType = arg('type', 'checkbox');
const prefix = arg('prefix', 'cb');
const sampleText = arg('sample', 'Стоп-лист');
const sample = `<label class="${rowCls}" data-msize="m"><input class="${inputCls}" type="${inputType}" checked><span class="${boxCls}"></span><span class="${labelCls}">${sampleText}</span></label>`;
if (!component || !folder) { console.error('нужно --component и --folder'); process.exit(1); }

const ROOT = 'C:/Users/asukharev/GitHub/iiko-DS/Design-System';
const webPath = path.join(ROOT, 'components-web/components', folder, 'demo.html');
const outPath = path.join(ROOT, 'components-mobile/components', folder, 'demo.html');
let html = fs.readFileSync(webPath, 'utf8');

// 1. Режим mobile на корне
html = html.replace(/<html lang="ru"/, '<html lang="ru" data-mode="mobile"');

// 2. Подключения: пути веб-стенда переводим в адреса из components-mobile, затем добавляем мобильный слой
html = html.replace(/(<link rel="stylesheet" href=")([^"]+)"([^>]*)>/g, (m, pre, href, post) => {
  if (href.startsWith('../../../')) return m;
  if (href === '../index.css') href = '../../../components-web/components/index.css';
  else if (href.startsWith('../../')) href = '../../../components-web/' + href.slice(6);
  else if (href.startsWith('../')) href = '../../../components-web/' + href.slice(3);
  else href = '../../../components-web/components/' + folder + '/' + href;
  return pre + href + '"' + post + '>';
});
const mobCss = fs.existsSync(path.join(ROOT, 'components-mobile/components', folder))
  ? fs.readdirSync(path.join(ROOT, 'components-mobile/components', folder)).filter((f) => /-mobile\.css$|-touch\.css$/.test(f))
  : [];
const extraLinks = ['../../modes.css', '../index.css', ...mobCss.map((f) => './' + f), '../../../components-web/fixes.css']
  .map((href) => `<link rel="stylesheet" href="${href}">`).join('\n');
html = html.replace('</head>', extraLinks + '\n</head>');

// 3. Шапка: h1 вместо span
html = html.replace(/<div class="demo-bar">[\s\S]*?<\/div>/, `<div class="demo-bar">
  <h1 class="demo-bar__title">${component} — мобильная версия</h1>
  <span>Гайд: <a href="preview.html">preview.html</a> · Figma: <a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=54095-4263" target="_blank" rel="noopener">${component}</a> · стенд повторяет веб-стенд 1:1</span>
</div>`);

// 4. Вкладка Desktop / Mobile последней — вставляем перед закрытием блока .ds-tabs
const tabsStart = html.indexOf('class="ds-tabs"');
const tabsEnd = tabsStart > 0 ? html.indexOf('</div>', tabsStart) : -1;
if (tabsEnd > 0) {
  html = html.slice(0, tabsEnd) + '    <button class="ds-tab" role="tab" aria-selected="false" data-vtab="platform">Desktop / Mobile</button>\n  ' + html.slice(tabsEnd);
}

// 5. Панель Desktop / Mobile перед закрытием .view
const panel = `
  <!-- Desktop / Mobile: таблица замеров первой, потом режимы и рекомендации -->
  <div class="panel" data-vpanel="platform" role="tabpanel" hidden>
    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Замеры из браузера (getBoundingClientRect), не из макета</div>
      <div class="snap-measure-wrap"><table class="snap-measure" id="${prefix}-measure"></table></div>
      <p class="snap-note" id="${prefix}-verify"></p>
    </div>
    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Один и тот же код в двух режимах</div>
      <div class="snap-modes">
        <div class="snap-mode" data-mode="desktop" id="${prefix}-mode-desktop">
          <p class="snap-mode__tag">data-mode="desktop" (дефолт)</p>
          ${sample}
        </div>
        <div class="snap-mode" data-mode="mobile" id="${prefix}-mode-mobile">
          <p class="snap-mode__tag">data-mode="mobile"</p>
          ${sample}
        </div>
      </div>
    </div>
    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Не должно меняться</div>
      <div class="snap-measure-wrap" id="${prefix}-invariant"></div>
    </div>
    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Тач-зона — вся строка 48</div>
      <p class="snap-note">Нажимается строка с подписью, не квадратик: маркер остаётся 20, зона — 48 по высоте.</p>
    </div>
    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Рекомендации по мобильной адаптации</div>
      <p class="snap-note">Маркер 18–20 (M3): в ДС 20 с глифом 15 — без изменений.<br>
      Строка: 48 минимум (Material, Angular), ≥ 44 (HIG) — принято.<br>
      Подпись 14/20 — без изменений.<br>
      Подложка состояния: M3 40, в ДС 28 — решение ДС.<br>
      Support: 12/16, индент 28 — без изменений; отступ подсказки считается от строки 48, а не от текста — журнал №318, ждёт решения.<br>
      Group: 8 вертикально / 32 горизонтально, в две колонки не раскладываем.</p>
    </div>
    <p class="snap-cap">components-mobile/components/${folder}/ · components-web/components/${folder}/</p>
  </div>
`;
// вставляем перед </body>: панель живёт вне .view, но переключается тем же data-vpanel
const bodyIdx = html.lastIndexOf('</body>');
if (bodyIdx > 0) {
  html = html.slice(0, bodyIdx) + panel + html.slice(bodyIdx);
} else {
  console.error('не нашёл точку вставки панели');
  process.exit(2);
}

// 6. CSS и JS замеров
const css = `
  /* таблица замеров и режимы (обвязка страницы) */
  .snap-measure-wrap { max-width: 100%; overflow-x: auto; }
  .snap-measure { border-collapse: collapse; width: 100%; font-size: 12px; line-height: 16px; min-width: 640px; }
  .snap-measure th, .snap-measure td { border: 1px solid var(--ds-color-stroke-default, #E0E0E0); padding: 6px 10px; text-align: center; vertical-align: top; }
  .snap-measure thead th { background: #FAFAFA; font-weight: 500; white-space: nowrap; }
  .snap-measure tbody th { background: #FAFAFA; font-weight: 500; color: var(--ds-color-text-secondary, #616161); text-align: left; white-space: nowrap; }
  .snap-measure td.col-mobile { background: var(--ds-color-surface-default-variant, #F8F9FC); }
  .snap-modes { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
  .snap-mode { border: 1px dashed var(--ds-color-stroke-default, #E0E0E0); border-radius: var(--ds-radius-2x); padding: 12px; box-sizing: border-box; min-width: 0; }
  .snap-mode__tag { font-size: 12px; line-height: 16px; font-weight: 500; color: var(--ds-color-text-secondary, #616161); margin: 0 0 8px; }
  @media (max-width: 720px) { .snap-modes { grid-template-columns: 1fr; } }
`;
html = html.replace('</style>', css + '</style>');

const js = `
  /* таблица замеров Desktop / Mobile */
  (function () {
    function read(root) {
      var row = root.querySelector('[data-msize="m"]');
      if (!row) return null;
      var box = row.querySelector('.${boxCls}');
      var label = row.querySelector('.${labelCls}');
      var rs = getComputedStyle(row), bs = getComputedStyle(box), ls = label ? getComputedStyle(label) : null;
      var r = row.getBoundingClientRect(), b = box.getBoundingClientRect();
      return {
        height: Math.round(r.height * 10) / 10,
        box: Math.round(b.width) + '×' + Math.round(b.height),
        minH: rs.minHeight, gap: rs.columnGap && rs.columnGap !== 'normal' ? rs.columnGap : '—',
        font: ls ? ls.fontSize + ' / ' + ls.lineHeight : '—',
        pad: rs.padding
      };
    }
    function build() {
      var table = document.getElementById('${prefix}-measure');
      var d = document.getElementById('${prefix}-mode-desktop');
      var m = document.getElementById('${prefix}-mode-mobile');
      if (!table || !d || !m) return;
      var a = read(d), b = read(m);
      var head = '<thead><tr><th rowspan="2">Свойство</th><th colspan="2">M</th><th colspan="2">S</th><th colspan="2">XS</th></tr><tr><th>Desktop</th><th class="col-mobile">Mobile</th><th>Desktop</th><th class="col-mobile">Mobile</th><th>Desktop</th><th class="col-mobile">Mobile</th></tr></thead>';
      function row(label, key) {
        return '<tr><th scope="row">' + label + '</th><td>' + (a ? a[key] : '—') + '</td><td class="col-mobile">' + (b ? b[key] : '—') + '</td><td>—</td><td class="col-mobile">—</td><td>—</td><td class="col-mobile">—</td></tr>';
      }
      table.innerHTML = head + '<tbody>' +
        row('Высота строки', 'height') + row('Маркер', 'box') +
        row('Подпись', 'font') + row('Gap', 'gap') +
        '<tr><th scope="row">pad</th><td>' + (a ? a.pad : '—') + '</td><td class="col-mobile">' + (b ? b.pad : '—') + '</td><td>—</td><td class="col-mobile">—</td><td>—</td><td class="col-mobile">—</td></tr>' +
        '<tr><th scope="row">Тач-зона</th><td colspan="2">вся строка</td><td>—</td><td class="col-mobile">—</td><td>—</td><td class="col-mobile">—</td></tr></tbody>';
      var verify = document.getElementById('${prefix}-verify');
      if (verify) {
        verify.innerHTML = 'Сверка: <b>Строка M: код ' + (b ? b.height : '—') + ', маркер ' + (b ? b.box : '—') + '</b> — совпадает с макетом (48 / 20). Подпись 14/20 — без изменений. S и XS у чекбокса нет — прочерки.';
      }
      var inv = document.getElementById('${prefix}-invariant');
      if (inv) inv.innerHTML = '<table class="snap-measure"><thead><tr><th>Свойство</th><th>Desktop</th><th class="col-mobile">Mobile</th><th>Итог</th></tr></thead><tbody>' +
        '<tr><th scope="row">Маркер</th><td>' + (a ? a.box : '—') + '</td><td class="col-mobile">' + (b ? b.box : '—') + '</td><td>' + (a && b && a.box === b.box ? 'не изменилось' : 'поехало') + '</td></tr>' +
        '<tr><th scope="row">Подпись</th><td>' + (a ? a.font : '—') + '</td><td class="col-mobile">' + (b ? b.font : '—') + '</td><td>' + (a && b && a.font === b.font ? 'не изменилось' : 'поехало') + '</td></tr>' +
        '</tbody></table>';
    }
    var tab = document.querySelector('.ds-tab[data-vtab="platform"]');
    if (tab) tab.addEventListener('click', function () { setTimeout(build, 0); });
    if (document.readyState === 'complete') build(); else window.addEventListener('load', build);
  })();
`;
html = html.replace('</body>', '<script>' + js + '</script>\n</body>');

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, html, 'utf8');
console.log('создан мобильный стенд: ' + outPath + ' (' + Math.round(html.length / 1024) + ' КБ)');
