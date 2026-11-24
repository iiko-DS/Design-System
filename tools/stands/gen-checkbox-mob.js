'use strict';
/* Генератор мобильного стенда Checkbox из веб-стенда. */
const fs = require('fs');
const path = require('node:path');
const { REPO, emit } = require('./lib');
const CHECK = process.argv.includes('--check');

const SRC = path.join(REPO, 'components-web/components/Checkbox_DS/demo.html');
const OUT = path.join(REPO, 'components-mobile/components/Checkbox_DS/demo.html');

let s = fs.readFileSync(SRC, 'utf8').replace(/\r\n/g, '\n');
const orig = s.length;
function must(c, m) { if (!c) { console.error('FAIL: ' + m); process.exit(1); } }

/* 1. режим, заголовок */
must(s.includes('<html lang="ru">'), 'html');
s = s.replace('<html lang="ru">', '<html lang="ru" data-mode="mobile">');
must(s.includes('<title>Checkbox — демо стенд компонента</title>'), 'title');
s = s.replace('<title>Checkbox — демо стенд компонента</title>', '<title>Checkbox — мобильная версия</title>');

/* 2. подключение стилей */
const cssOld = `<link rel="stylesheet" href="../../font.css">
<link rel="stylesheet" href="../../tokens.css">
<link rel="stylesheet" href="../../styles.css">
<link rel="stylesheet" href="../index.css">`;
must(s.includes(cssOld), 'css block');
s = s.replace(cssOld, `<link rel="stylesheet" href="../../../components-web/font.css">
<link rel="stylesheet" href="../../../components-web/tokens.css">
<link rel="stylesheet" href="../../modes.css">
<link rel="stylesheet" href="../index.css">
<link rel="stylesheet" href="../../../components-web/components/index.css">`);

must(s.includes('<link rel="stylesheet" href="checkbox.css">'), 'checkbox.css');
s = s.replace('<link rel="stylesheet" href="checkbox.css">', '<link rel="stylesheet" href="../../../components-web/components/Checkbox_DS/checkbox.css">');
must(s.includes('<link rel="stylesheet" href="checkbox-icons.css">'), 'icons css');
s = s.replace('<link rel="stylesheet" href="checkbox-icons.css">', '<link rel="stylesheet" href="../../../components-web/components/Checkbox_DS/checkbox-icons.css">');
must(s.includes('<link rel="stylesheet" href="../../fixes.css">'), 'fixes');
s = s.replace('<link rel="stylesheet" href="../../fixes.css">', '<link rel="stylesheet" href="../../../components-web/fixes.css">');
s = s.replace('<link rel="stylesheet" href="../../../icons/icons.css">', '<link rel="stylesheet" href="../../../icons/icons.css">');
s = s.replace('<script src="../../../icons/icons.js" defer></script>', '<script src="../../../icons/icons.js" defer></script>');

/* 3. шапка стенда */
const dbStart = s.indexOf('<div class="demo-bar">');
const dbEnd = s.indexOf('<div class="view">');
must(dbStart > -1 && dbEnd > dbStart, 'demo bar');
const header = `<div class="demo-bar">
  <h1 class="demo-bar__title">Checkbox — мобильная версия</h1>
  <span>Замер: 23.11.2026</span>
  <span>
    Figma:
    <a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=53806-5694" target="_blank" rel="noopener">Checkbox (53806:5694)</a> ·
    <a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=53810-880" target="_blank" rel="noopener">Checkbox label (53810:880)</a> ·
    <a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=53810-889" target="_blank" rel="noopener">Checkbox group (53810:889)</a> ·
    <a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=61794-3890" target="_blank" rel="noopener">Рекомендации (61794:3890)</a> ·
    <a href="../../../components-mobile/components/index.css" target="_blank" rel="noopener">индекс компонентов</a>
  </span>
</div>
`;
s = s.slice(0, dbStart) + header + s.slice(dbEnd);

/* 4. вкладки: примеры остаются (1:1 с веба), Desktop / Mobile — последняя */
const tabsOld = `    <button class="ds-tab ds-tab--active" role="tab" aria-selected="true" data-vtab="basic">Basic example</button>`;
must(s.includes(tabsOld), 'tab basic');
const exTab = `    <button class="ds-tab" role="tab" aria-selected="false" data-vtab="examples">Checkbox (Examples)</button>\n`;
must(s.includes(exTab), 'tab examples');
const groupTab = `    <button class="ds-tab" role="tab" aria-selected="false" data-vtab="checkbox-group">Checkbox group</button>\n`;
must(s.includes(groupTab), 'tab group');
must(s.includes(groupTab + exTab), 'порядок вкладок групповой → примеры');
s = s.replace(exTab, exTab + `    <button class="ds-tab" role="tab" aria-selected="false" data-vtab="modes">Desktop / Mobile</button>\n`);

/* 5. панель Examples остаётся в стенде 1:1 */
const exStart = s.indexOf('  <!-- 5. Checkbox (Examples)');
const basicStart = s.indexOf('  <!-- 1. Basic example:');
must(exStart > -1 && basicStart > exStart, 'examples panel');

/* 6. панели — с data-mode="mobile" */
s = s.split('<div class="panel" data-vpanel="').join('<div class="panel" data-mode="mobile" data-vpanel="');

/* 7. стили: таблица замеров и режимы */
const styleEnd = `\n</style>`;
must(s.includes(styleEnd), 'style end');
s = s.replace(styleEnd, `
  /* -- таблица замеров и режимы (как в стендах Button / Button toggle) -- */
  .demo-bar { flex-wrap: wrap; }
  .ds-tabs { flex-wrap: wrap; }
  .demo-bar a { color: var(--ds-color-text-ui-link, #448AFF); text-decoration: none; }
  .modes-measure { border-collapse: collapse; width: 100%; table-layout: fixed; font-size: 12px; line-height: 16px; }
  .modes-measure th, .modes-measure td { border: 1px solid var(--ds-color-stroke-default, #E0E0E0); padding: 6px 10px; text-align: center; vertical-align: top; }
  .modes-measure thead th { background: #FAFAFA; font-weight: 500; white-space: nowrap; }
  .modes-measure tbody th { background: #FAFAFA; font-weight: 500; color: var(--ds-color-text-secondary, #616161); text-align: left; }
  .modes-measure .tok { display: block; font-size: 10px; line-height: 12px; color: #9E9E9E; white-space: normal; overflow-wrap: anywhere; }
  .stage { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
  .mode { border: 1px solid var(--ds-color-stroke-default, #E0E0E0); box-sizing: border-box; padding: 16px; min-width: 0; }
  .mode__tag { margin: 0 0 12px; font-size: 12px; line-height: 16px; font-weight: 500; color: var(--ds-color-text-secondary, #616161); }
  .mode .snap-col { gap: 12px; }
  .snap-frame375 { width: 375px; max-width: 100%; box-sizing: border-box; padding: 16px; border: 1px solid var(--ds-color-stroke-default, #E0E0E0); }
  /* Примеры: широкие ряды не растягивают страницу — горизонтальный скролл внутри ряда */
  .panel { max-width: 100%; }
  .snap-sect { max-width: 100%; overflow-x: auto; }
  .panel[data-vpanel="examples"] { max-width: 100%; }
  [data-vpanel="examples"] .snap-ex,
  [data-vpanel="examples"] .snap-ex__row { max-width: 100%; min-width: 0; }
  [data-vpanel="examples"] .snap-ex__row { overflow-x: auto; }
</style>`);

/* 8. вкладка Desktop / Mobile — последняя в разметке */
const modesPanel = `  <!-- 5. Desktop / Mobile -->
  <div class="panel" data-mode="mobile" data-vpanel="modes" role="tabpanel" hidden>
    <div class="snap-sect">
      <table class="modes-measure" id="modes-measure"></table>
      <p class="snap-cap" style="margin-top: 12px;">Высота: десктоп 20 — ok, мобильного сета нет — решение кода 48.</p>
      <p class="snap-cap">Паддинги 0 — высота от min-height, паддинги не добавляются.</p>
      <p class="snap-cap">Кегль, строка, иконка и gap совпадают с макетом.</p>
    </div>
    <div class="snap-sect">
      <div class="stage">
        <section class="mode" data-mode="desktop" id="mode-desktop"></section>
        <section class="mode" data-mode="mobile" id="mode-mobile"></section>
      </div>
    </div>
    <div class="snap-sect">
      <p class="snap-cap">Рекомендации по мобильной адаптации (Figma «📱 Мобильные рекомендации — Checkbox label» 61794:3890; источники: Material Design 3, Angular Material, Apple HIG, WCAG 2.2):</p>
      <p class="snap-cap">— Тач-цель 20 → 48: принято, строка чекбокса min-height 48 (MD3 тач-таргет 48, Angular checkbox-touch-target-size 48).</p>
      <p class="snap-cap">— Маркер 20 → 24: отклонено — в M3 контейнер 18 dp, 24 — старый M2; маркер ДС остаётся 20.</p>
      <p class="snap-cap">— Подпись 14/20 → 16/24: отклонено — 16 нужен только полям ввода (авто-зум Safari); M3 body-medium 14/20.</p>
      <p class="snap-cap">— Gap 8 → 12 и support 28 → 32: отклонено — цифры выведены из маркера 24; при маркере 20 остаются 8 и 28.</p>
      <p class="snap-cap">— Support 12/16, gap 4 — без изменений.</p>
      <p class="snap-cap">— Группа gap 8 → 12: отклонено — при строке 48 шаг 56, тач-цели не перекрываются.</p>
      <p class="snap-cap">— Hover/Haptic/Focus — не в мобильном слое: подложка hover/press 28 уже в fixes.css п. 38; haptic в вебе нет; focus-visible — отдельный дефект ДС.</p>
      <p class="snap-cap">— Full-width строка: отклонено — правило раскладки родителя, не свойство компонента.</p>
      <p class="snap-cap">— Подпись 2 строки + ellipsis: отклонено — обрезка недопустима, подпись переносится и строка растёт.</p>
      <p class="snap-cap">— Мобильных _mob-сетов чекбокса в Figma нет: мобильные значения — решение кода.</p>
    </div>
  </div>
`;
const insPoint = s.indexOf('</div>\n\n<!-- svg-иконки чекбокса');
must(insPoint > -1, 'insert point');
s = s.slice(0, insPoint) + modesPanel + s.slice(insPoint);

/* 9. скрипт: перенос горизонтальной группы в 375, режимы, таблица */
const script = `
<script>
(function () {
  'use strict';

  /* та же горизонтальная группа в контейнере 375 — где она переносится */
  var groupPanel = document.querySelector('[data-vpanel="checkbox-group"]');
  if (groupPanel) {
    var horiz = groupPanel.querySelector('.ds-checkbox-group--horizontal');
    if (horiz) {
      var frame = document.createElement('div');
      frame.className = 'snap-frame375';
      frame.style.marginTop = '16px';
      frame.appendChild(horiz.cloneNode(true));
      groupPanel.querySelector('.snap-sect').appendChild(frame);
    }
  }

  /* блоки desktop и mobile — один и тот же код */
  var LONG = 'Согласен с условиями обработки персональных данных';
  function block(mode) {
    var root = document.getElementById('mode-' + mode);
    if (!root) return;
    root.innerHTML = '<p class="mode__tag">data-mode="' + mode + '"</p>' +
      '<div class="snap-col">' +
      '<label class="ds-checkbox"><input class="ds-checkbox__input" type="checkbox"><span class="ds-checkbox__box"></span><span class="ds-checkbox__label">Checkbox label</span></label>' +
      '<label class="ds-checkbox"><input class="ds-checkbox__input" type="checkbox" checked><span class="ds-checkbox__box"></span><span class="ds-checkbox__label">' + LONG + '</span></label>' +
      '<div class="snap-label-slot"></div>' +
      '</div>';
    var slot = root.querySelector('.snap-label-slot');
    var src = document.querySelector('[data-vpanel="checkbox-label"] .ds-checkbox-label');
    if (slot && src) slot.appendChild(src.cloneNode(true));
  }
  block('desktop');
  block('mobile');

  /* замеры из браузера */
  var ROWS = [
    { key: 'height', label: 'Высота' },
    { key: 'padTop', label: 'pad-top' },
    { key: 'padRight', label: 'pad-right' },
    { key: 'padBottom', label: 'pad-bottom' },
    { key: 'padLeft', label: 'pad-left' },
    { key: 'font', label: 'Кегль · вес', tok: '--ds-typography-font-size-3-5x' },
    { key: 'line', label: 'Строка', tok: '--ds-typography-line-height-5x' },
    { key: 'icon', label: 'Иконка', tok: '--ds-size-5x' },
    { key: 'radius', label: 'Радиус' },
    { key: 'gap', label: 'Gap', tok: '--ds-space-2x' },
    { key: 'touch', label: 'Тач-зона' }
  ];

  function read(mode) {
    var root = document.querySelector('#mode-' + mode + ' .ds-checkbox');
    if (!root) return null;
    var box = root.querySelector('.ds-checkbox__box');
    var lab = root.querySelector('.ds-checkbox__label');
    var cs = getComputedStyle(root), bs = getComputedStyle(box), ls = getComputedStyle(lab);
    var px = function (v) { return Math.round(parseFloat(v)); };
    var gap = cs.columnGap && cs.columnGap !== 'normal' && parseFloat(cs.columnGap) > 0
      ? px(cs.columnGap)
      : Math.round(lab.getBoundingClientRect().left - box.getBoundingClientRect().right);
    return {
      height: Math.round(root.getBoundingClientRect().height),
      padTop: px(cs.paddingTop), padRight: px(cs.paddingRight),
      padBottom: px(cs.paddingBottom), padLeft: px(cs.paddingLeft),
      font: px(ls.fontSize), weight: ls.fontWeight, line: px(ls.lineHeight),
      icon: Math.round(box.getBoundingClientRect().width),
      radius: px(bs.borderTopLeftRadius),
      gap: gap,
      touch: mode === 'mobile' ? 'строка 48 (min-height)' : null
    };
  }

  function cell(rec, row) {
    if (!rec) return '<td>—</td>';
    var v;
    if (row.key === 'font') v = rec.font + ' · ' + rec.weight;
    else if (row.key === 'touch') v = rec.touch || '—';
    else v = rec[row.key] == null ? '—' : rec[row.key];
    return '<td>' + v + (row.tok && v !== '—' ? '<span class="tok">' + row.tok + '</span>' : '') + '</td>';
  }

  function fill() {
    var table = document.getElementById('modes-measure');
    var panel = document.querySelector('[data-vpanel="modes"]');
    if (!table || !panel || panel.hidden) return;
    var head = '<colgroup><col style="width: 110px;"><col><col></colgroup>' +
      '<thead><tr><th rowspan="2">Свойство</th><th colspan="2">M</th></tr>' +
      '<tr><th>Desktop</th><th>Mobile</th></tr></thead>';
    var d = read('desktop'), m = read('mobile');
    var body = ROWS.map(function (row) {
      return '<tr><th scope="row">' + row.label + '</th>' + cell(d, row) + cell(m, row) + '</tr>';
    }).join('');
    table.innerHTML = head + '<tbody>' + body + '</tbody>';
  }

  window.__checkboxMeasure = function () { fill(); };

  /* пересчёт при открытии вкладки Desktop / Mobile */
  var modesTab = document.querySelector('.ds-tab[data-vtab="modes"]');
  if (modesTab) modesTab.addEventListener('click', function () { setTimeout(fill, 0); });
})();
</script>
`;
must(s.includes('</body>'), 'body');
s = s.replace('</body>', script + '</body>');

/* 9. шапка-комментарий: примеры теперь в стенде */
const exNote = `  Блок примеров «Checkbox (Examples)» (58195:5346) на стенде НЕ воспроизводим — компонент динамический,
  в «Basic example» — только живой чекбокс (§4).`;
must(s.includes(exNote), 'note about examples');
s = s.replace(exNote, `  Вкладка «Checkbox (Examples)» (кадр 58195:5346) перенесена 1:1 с веб-стенда: 9 блоков-подписей и две
  группы Checkbox внизу кадра; разметка, классы и тексты — без правок.`);

emit({ out: OUT, content: s, sourcePath: SRC, check: CHECK });
console.log('OK ' + orig + ' -> ' + s.length);
