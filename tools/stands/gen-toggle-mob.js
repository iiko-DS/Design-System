'use strict';
/* Р“РµРЅРµСЂР°С‚РѕСЂ РјРѕР±РёР»СЊРЅРѕРіРѕ СЃС‚РµРЅРґР° Button toggle РёР· РІРµР±-СЃС‚РµРЅРґР° (1:1 С‚РµРєСЃС‚С‹ Рё РІРєР»Р°РґРєРё). */
const fs = require('fs');
const path = require('node:path');
const { REPO, emit } = require('./lib');
const CHECK = process.argv.includes('--check');

const SRC = path.join(REPO, 'components-web/components/Button-Toggle_DS/demo.html');
const OUT = path.join(REPO, 'components-mobile/components/Button-Toggle_DS/demo.html');

let s = fs.readFileSync(SRC, 'utf8').replace(/\r\n/g, '\n');
const orig = s.length;

function must(cond, msg) { if (!cond) { console.error('FAIL: ' + msg); process.exit(1); } }

/* 1. СЂРµР¶РёРј Рё Р·Р°РіРѕР»РѕРІРѕРє */
must(s.includes('<html lang="ru">'), 'html tag');
s = s.replace('<html lang="ru">', '<html lang="ru" data-mode="mobile">');
must(/<title>Button [Tt]oggle/.test(s), 'title');
s = s.replace('<title>Button Toggle вЂ” РґРµРјРѕ СЃС‚РµРЅРґ РєРѕРјРїРѕРЅРµРЅС‚Р°</title>', '<title>Button toggle вЂ” РјРѕР±РёР»СЊРЅР°СЏ РІРµСЂСЃРёСЏ</title>');

/* 2. С€Р°РїРєР°-РєРѕРјРјРµРЅС‚Р°СЂРёР№ */
const cStart = s.indexOf('<!--\n');
const cEnd = s.indexOf('-->', cStart);
must(cStart > -1 && cEnd > -1, 'head comment');
const newComment = `<!--
  РњРѕР±РёР»СЊРЅС‹Р№ СЃС‚РµРЅРґ Button toggle. Р’РєР»Р°РґРєРё, РјР°С‚СЂРёС†Р° Рё С‚РµРєСЃС‚С‹ UX-СЃС†РµРЅР°СЂРёРµРІ вЂ” 1:1 СЃ РІРµР±-СЃС‚РµРЅРґРѕРј
  DS/components-web/components/Button-Toggle_DS/demo.html; СЂРµР¶РёРј РїРµСЂРµРІРµРґС‘РЅ Р°С‚СЂРёР±СѓС‚РѕРј html data-mode="mobile".
  Р”РѕР±Р°РІР»РµРЅР° РІРєР»Р°РґРєР° В«Desktop / MobileВ»: РґРІРµ С‚Р°Р±Р»РёС†С‹ Р·Р°РјРµСЂРѕРІ, СЃРІРµСЂРєР° СЃ РјР°РєРµС‚РѕРј, РєРѕРЅС‚СЂР°СЃС‚ Рё РєРµР№СЃС‹.
  Figma В«Iiko Web DS (New)В», С„Р°Р№Р» CJBjyS1OnRXqiOqaXYVCVd:
    Button toggle 17039:71554 (12 РІР°СЂРёР°РЅС‚РѕРІ, РґРµСЃРєС‚РѕРї) В· Button toggle_mob 62215:10843 В· СЂРµРєРѕРјРµРЅРґР°С†РёРё 62069:2274.
  РЎРµРіРјРµРЅС‚С‹ вЂ” Button (ds-btn) Рё Button icon (ds-btn-icon); РєРѕСЂРµРЅСЊ вЂ” .ds-button-toggle.
  РњРѕР±РёР»СЊРЅС‹Р№ СЃР»РѕР№ РјРµРЅСЏРµС‚ С‚РѕР»СЊРєРѕ РїСЂРѕРєСЂСѓС‚РєСѓ РєРѕСЂРЅСЏ (components-mobile/components/Button-Toggle_DS/button-toggle-mobile.css),
  СЂР°Р·РјРµСЂС‹ СЃРµРіРјРµРЅС‚РѕРІ РїСЂРёС…РѕРґСЏС‚ РѕС‚ button-mobile.css.
-->`;
s = s.slice(0, cStart) + newComment + s.slice(cEnd + 3);

/* 3. РїРѕРґРєР»СЋС‡РµРЅРёРµ СЃС‚РёР»РµР№ */
const cssOld = `<link rel="stylesheet" href="../../font.css">
<link rel="stylesheet" href="../../tokens.css">
<link rel="stylesheet" href="../../styles.css">
<link rel="stylesheet" href="../index.css">
<link rel="stylesheet" href="../../fixes.css">`;
must(s.includes(cssOld), 'css links');
const cssNew = `<link rel="stylesheet" href="../../../components-web/font.css">
<link rel="stylesheet" href="../../../components-web/tokens.css">
<link rel="stylesheet" href="../../modes.css">
<link rel="stylesheet" href="../index.css">
<link rel="stylesheet" href="../../../components-web/components/index.css">
<link rel="stylesheet" href="../../../components-web/fixes.css">`;
s = s.replace(cssOld, cssNew);

/* 4. РґРѕР±Р°РІРєРё Рє СЃС‚РёР»СЏРј СЃС‚РµРЅРґР° */
const styleEnd = `{ border-radius: 999px; }
</style>`;
must(s.includes(styleEnd), 'style end');
s = s.replace(styleEnd, `{ border-radius: 999px; }

  /* -- РјРѕР±РёР»СЊРЅС‹Рµ РґРѕР±Р°РІРєРё СЃС‚РµРЅРґР° ---------------------------------- */
  .demo-bar a { color: var(--ds-color-text-ui-link, #448AFF); text-decoration: none; }
  .snap-frame375 { width: 375px; max-width: 100%; box-sizing: border-box; padding: 16px; margin-top: 16px; border: 1px solid var(--ds-color-stroke-default, #E0E0E0); }
  .snap-measure-wrap { max-width: 100%; overflow-x: auto; }
  .snap-measure { border-collapse: collapse; width: 100%; font-size: 12px; line-height: 16px; }
  .snap-measure th, .snap-measure td { border: 1px solid var(--ds-color-stroke-default, #E0E0E0); padding: 5px 6px; text-align: center; vertical-align: top; }
  .snap-measure thead th { background: #FAFAFA; font-weight: 500; white-space: nowrap; }
  .snap-measure tbody th { background: #FAFAFA; font-weight: 500; color: var(--ds-color-text-secondary, #616161); text-align: left; }
  .snap-measure .tok { display: block; font-size: 9px; line-height: 11px; color: #9E9E9E; white-space: nowrap; }
  .stage { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
  .mode { border: 1px solid var(--ds-color-stroke-default, #E0E0E0); box-sizing: border-box; padding: 16px; min-width: 0; }
  .mode__tag { margin: 0 0 12px; font-size: 12px; line-height: 16px; font-weight: 500; color: var(--ds-color-text-secondary, #616161); }
  .mode .snap-col + .snap-col { margin-top: 16px; }
</style>`);

/* 5. С€Р°РїРєР° СЃС‚РµРЅРґР° (h1, РґР°С‚Р°, СЃСЃС‹Р»РєРё) */
const dbStart = s.indexOf('<div class="demo-bar">');
const dbEnd = s.indexOf('<div class="view">');
must(dbStart > -1 && dbEnd > dbStart, 'demo bar');
const header = `<div class="demo-bar">
  <h1 class="demo-bar__title">Button toggle вЂ” РјРѕР±РёР»СЊРЅР°СЏ РІРµСЂСЃРёСЏ</h1>
  <span>Р—Р°РјРµСЂ: 20.11.2026</span>
  <span>
    Figma:
    <a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=17039-71554" target="_blank" rel="noopener">Button toggle (17039:71554)</a> В·
    <a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=62215-10843" target="_blank" rel="noopener">Button toggle_mob (62215:10843)</a> В·
    <a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=62069-2274" target="_blank" rel="noopener">Р РµРєРѕРјРµРЅРґР°С†РёРё (62069:2274)</a> В·
    <a href="https://iiko.atlassian.net/browse/PB-7986" target="_blank" rel="noopener">СЌРїРёРє PB-7986</a>
  </span>
</div>
`;
s = s.slice(0, dbStart) + header + s.slice(dbEnd);

/* 6. РІРєР»Р°РґРєРё: + Desktop / Mobile */
const tabsOld = `    <button class="ds-tab" role="tab" aria-selected="false" data-vtab="examples">Button toggle (Examples)</button>
  </div>`;
must(s.includes(tabsOld), 'tabs');
s = s.replace(tabsOld, `    <button class="ds-tab" role="tab" aria-selected="false" data-vtab="examples">Button toggle (Examples)</button>
    <button class="ds-tab" role="tab" aria-selected="false" data-vtab="modes">Desktop / Mobile</button>
  </div>`);

/* 7. Basic example вЂ” СЂР°РјРєР° 375, РґРІР° РЅР°Р±РѕСЂР° Text (Filled Рё Outlined) */
const bStart = s.indexOf('  <!-- 1. Basic example:');
const bEnd = s.indexOf('  <!-- 3. Button toggle (Examples)');
must(bStart > -1 && bEnd > bStart, 'basic panel');
function textToggle(style, selectedIndex, labels) {
  const mod = style === 'outlined' ? 'ds-button-toggle--outlined' : 'ds-button-toggle--filled';
  let h = `          <div class="ds-button-toggle ${mod} ds-button-toggle--text" data-bt="${style}">\n`;
  labels.forEach((lab, i) => {
    const cls = style === 'outlined'
      ? (i === selectedIndex ? 'ds-btn ds-btn--m ds-btn--accent ds-btn--filled' : 'ds-btn ds-btn--m ds-btn--neutral ds-btn--text')
      : ('ds-btn ds-btn--m ds-btn--neutral ds-btn--text' + (i === selectedIndex ? ' snap-seg-sel' : ''));
    h += `            <button class="${cls}" data-seg><span class="ds-btn__label">${lab}</span></button>\n`;
  });
  return h + '          </div>\n';
}
const basic = `  <!-- 1. Basic example: Р¶РёРІРѕР№ РїРµСЂРµРєР»СЋС‡Р°С‚РµР»СЊ РІ СЂР°РјРєРµ 375 -->
  <div class="panel" data-vpanel="basic" role="tabpanel">
    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Basic example вЂ” Р¶РёРІРѕР№ РїРµСЂРµРєР»СЋС‡Р°С‚РµР»СЊ РІ СЂР°РјРєРµ 375: РєР»РёРє РїРѕ СЃРµРіРјРµРЅС‚Сѓ РїРµСЂРµРєР»СЋС‡Р°РµС‚ РІС‹Р±РѕСЂ</div>
      <div class="snap-frame375">
        <p class="snap-ex-caption">Text В· Filled В· M</p>
${textToggle('filled', 1, ['РЎРїРёСЃРѕРє', 'РЎРµС‚РєР°', 'РљР°СЂС‚Р°'])}        <p class="snap-ex-caption" style="margin-top: 20px;">Text В· Outlined В· M</p>
${textToggle('outlined', 1, ['РЎРїРёСЃРѕРє', 'РЎРµС‚РєР°', 'РљР°СЂС‚Р°'])}      </div>
      <p class="snap-cap" style="margin-top: 16px; max-width: 900px;">Р’РЅСѓС‚СЂРё РїРµСЂРµРєР»СЋС‡Р°С‚РµР»СЏ вЂ” РЅР°СЃС‚РѕСЏС‰РёРµ РєРѕРјРїРѕРЅРµРЅС‚С‹ Button; РєРѕСЂРµРЅСЊ вЂ” .ds-button-toggle. РЈ Outlined РІС‹Р±СЂР°РЅРЅС‹Р№ СЃРµРіРјРµРЅС‚ Р·Р°Р»РёС‚ Р°РєС†РµРЅС‚РѕРј, Сѓ Filled вЂ” Р°РєС†РµРЅС‚РЅС‹Р№ СЃС‚Р°РЅРѕРІРёС‚СЃСЏ РєРѕРЅС‚РµРЅС‚ СЃРµРіРјРµРЅС‚Р° РЅР° Р±РµР»РѕРј С„РѕРЅРµ.</p>
    </div>
  </div>

`;
s = s.slice(0, bStart) + basic + s.slice(bEnd);

/* 8. РјР°С‚СЂРёС†Р°: СЃС‚СЂРѕРєР° СЂР°Р·РјРµСЂРѕРІ Рё РїРѕРјРµС‚РєР° S/XS */
const noteAnchor = '    <p class="snap-note">РџРѕРјРµС‚РєРё РґР»СЏ СЂРµРІСЊСЋ: (Р°) РІРёС‚СЂРёРЅР° = 12 РІР°СЂРёР°РЅС‚РѕРІ';
must(s.includes(noteAnchor), 'matrix note');
s = s.replace(noteAnchor, `    <p class="snap-cap" style="margin-top: 20px;">52 / 48 В· СЃРµРіРјРµРЅС‚ 44 / 40 В· pad 16/12 В· gap 4 В· r12/8</p>
    <p class="snap-cap">S/XS вЂ” СЂРµС€РµРЅРёРµ РєРѕРґР°: РІ РјР°РєРµС‚Рµ _mob S Рё XS СЃРѕР±СЂР°РЅС‹ РѕС‚ M, РѕС‚РґРµР»СЊРЅС‹С… РјРѕР±РёР»СЊРЅС‹С… Р·РЅР°С‡РµРЅРёР№ Сѓ РЅРёС… РЅРµС‚.</p>

${noteAnchor}`);

/* 9. РІРєР»Р°РґРєР° Desktop / Mobile */
const modesPanel = `  <!-- 4. Desktop / Mobile: С‚Р°Р±Р»РёС†С‹ Р·Р°РјРµСЂРѕРІ РїРµСЂРІС‹РјРё -->
  <div class="panel" data-vpanel="modes" role="tabpanel" hidden>
    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">РЎРµРіРјРµРЅС‚С‹ Text</div>
      <div class="snap-measure-wrap"><table class="snap-measure" id="measure-text"></table></div>
    </div>
    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">РЎРµРіРјРµРЅС‚С‹ Icon</div>
      <div class="snap-measure-wrap"><table class="snap-measure" id="measure-icon"></table></div>
    </div>
    <div class="snap-sect">
      <p class="snap-cap">РЎРІРµСЂРєР° СЃ РјР°РєРµС‚РѕРј: Text M 52/52 вЂ” ok; Icon M РјР°РєРµС‚ 44 (СЃРµРіРјРµРЅС‚ 36), РєРѕРґ 48 (СЃРµРіРјРµРЅС‚ 40) вЂ” СЂР°СЃС…РѕР¶РґРµРЅРёРµ; S/XS вЂ” СЂРµС€РµРЅРёРµ РєРѕРґР°; СЃС‚СЂРѕРєР° S/XS вЂ” СЂР°СЃС…РѕР¶РґРµРЅРёРµ Р±Р°Р·РѕРІРѕРіРѕ Button (line-height: 1), РЅРµ РјРѕР±РёР»СЊРЅРѕРіРѕ СЃР»РѕСЏ.</p>
    </div>
    <div class="snap-sect">
      <p class="snap-cap">РљРѕРЅС‚СЂР°СЃС‚: Р°РєС†РµРЅС‚ #448AFF РЅР° Р±РµР»РѕРј 3.32:1 (AA 4.5 вЂ” РЅРµ РїСЂРѕС…РѕРґРёС‚), neutral #333 РЅР° Р±РµР»РѕРј 12.63, disable #9E9E9E РЅР° #EBEBEB 2.25, РіСЂР°РЅРёС†Р° Outlined #E0E0E0 РЅР° Р±РµР»РѕРј 1.32 (1.4.11 вЂ” РЅРµ РїСЂРѕС…РѕРґРёС‚). Р­С‚Рѕ С‚РѕРєРµРЅС‹, РЅРµ РјРѕР±РёР»СЊРЅС‹Р№ СЃР»РѕР№.</p>
    </div>
    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">РљРµР№СЃС‹</div>
      <div class="snap-frame375">
        <p class="snap-ex-caption">Р”Р»РёРЅРЅР°СЏ РїРѕРґРїРёСЃСЊ вЂ” toggle РїСЂРѕРєСЂСѓС‡РёРІР°РµС‚СЃСЏ, С‚РµРєСЃС‚ РЅРµ РѕР±СЂРµР·Р°РµС‚СЃСЏ</p>
        <div class="ds-button-toggle ds-button-toggle--outlined ds-button-toggle--text" data-bt="outlined" style="margin-top: 8px;">
          <button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" data-seg><span class="ds-btn__label">РџСЂРѕРІРµСЃС‚Рё Рё Р·Р°РєСЂС‹С‚СЊ СЃС‡С‘С‚</span></button>
          <button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" data-seg><span class="ds-btn__label">РћС‚РјРµРЅР°</span></button>
          <button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" data-seg><span class="ds-btn__label">РЎРѕС…СЂР°РЅРёС‚СЊ</span></button>
        </div>
        <p class="snap-ex-caption" style="margin-top: 20px;">5 СЃРµРіРјРµРЅС‚РѕРІ РЅР° 375 вЂ” СЃРєСЂРѕР»Р» РІРЅСѓС‚СЂРё toggle, СЃС‚СЂР°РЅРёС†Р° РЅРµ РµРґРµС‚</p>
        <div class="ds-button-toggle ds-button-toggle--outlined ds-button-toggle--text" data-bt="outlined" style="margin-top: 8px;">
          <button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" data-seg><span class="ds-btn__label">РџРµСЂРІС‹Р№</span></button>
          <button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" data-seg><span class="ds-btn__label">Р’С‚РѕСЂРѕР№</span></button>
          <button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" data-seg><span class="ds-btn__label">РўСЂРµС‚РёР№</span></button>
          <button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" data-seg><span class="ds-btn__label">Р§РµС‚РІС‘СЂС‚С‹Р№</span></button>
          <button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" data-seg><span class="ds-btn__label">РџСЏС‚С‹Р№</span></button>
        </div>
        <p class="snap-ex-caption" style="margin-top: 20px;">РћРґРёРЅ СЃРµРіРјРµРЅС‚ Р·Р°Р±Р»РѕРєРёСЂРѕРІР°РЅ</p>
        <div class="ds-button-toggle ds-button-toggle--outlined ds-button-toggle--text" data-bt="outlined" style="margin-top: 8px;">
          <button class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" data-seg><span class="ds-btn__label">РџРµСЂРІС‹Р№</span></button>
          <button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" data-seg><span class="ds-btn__label">Р’С‚РѕСЂРѕР№</span></button>
          <button class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text ds-btn--disabled" disabled data-seg><span class="ds-btn__label">РўСЂРµС‚РёР№</span></button>
        </div>
      </div>
      <p class="snap-cap" style="margin-top: 16px;">200% С‚РµРєСЃС‚Р° (РјР°СЃС€С‚Р°Р± Р±СЂР°СѓР·РµСЂР°) вЂ” РІС‹СЃРѕС‚Р° СЂР°СЃС‚С‘С‚, РѕР±СЂРµР·РєРё РЅРµС‚: РєРѕСЂРµРЅСЊ С‚СЏРЅРµС‚СЃСЏ РїРѕ СЃРµРіРјРµРЅС‚Сѓ, РїРµСЂРµРЅРѕСЃР° СЃС‚СЂРѕРєРё РІ РїРѕРґРїРёСЃРё РЅРµС‚.</p>
    </div>
    <div class="snap-sect">
      <div class="snap-cap snap-sect__title">Р РµР¶РёРјС‹ (РёСЃС‚РѕС‡РЅРёРє Р·Р°РјРµСЂРѕРІ)</div>
      <div class="stage">
        <section class="mode" data-mode="desktop" id="mode-desktop"></section>
        <section class="mode" data-mode="mobile" id="mode-mobile"></section>
      </div>
    </div>
  </div>
`;
const ins = s.indexOf('</div>\n\n<!-- РёРєРѕРЅРєР° add: РїСѓС‚СЊ РёР· СЌРєСЃРїРѕСЂС‚Р° Figma');
must(ins > -1, 'insert point');
s = s.slice(0, ins) + modesPanel + s.slice(ins);

/* 10. СЃРєСЂРёРїС‚: ARIA, СЃС‚СЂРµР»РєРё РІ С‚Р°Р±Р°С…, СЂРµР¶РёРјС‹ Рё С‚Р°Р±Р»РёС†С‹ Р·Р°РјРµСЂРѕРІ */
const extraScript = `
<script>
(function () {
  'use strict';
  var SIZES = ['m', 's', 'xs'];

  /* ARIA: РєРѕСЂРµРЅСЊ вЂ” РіСЂСѓРїРїР°, СЃРµРіРјРµРЅС‚С‹ вЂ” РєРЅРѕРїРєРё СЃ aria-pressed */
  function isSel(seg) {
    return seg.classList.contains('snap-seg-sel') ||
      seg.classList.contains('ds-btn--accent') || seg.classList.contains('ds-btn-icon--accent');
  }
  function syncPressed(seg) { seg.setAttribute('aria-pressed', isSel(seg) ? 'true' : 'false'); }
  function initAria() {
    document.querySelectorAll('.ds-button-toggle').forEach(function (root) {
      if (!root.hasAttribute('role')) root.setAttribute('role', 'group');
      if (!root.getAttribute('aria-label')) root.setAttribute('aria-label', 'Button toggle');
    });
    document.querySelectorAll('[data-seg]').forEach(function (seg) {
      if (!seg.getAttribute('type')) seg.setAttribute('type', 'button');
      syncPressed(seg);
    });
  }
  document.addEventListener('click', function (e) {
    var seg = e.target.closest && e.target.closest('[data-seg]');
    if (seg) setTimeout(function () {
      seg.parentNode.querySelectorAll('[data-seg]').forEach(syncPressed);
    }, 0);
  }, true);

  /* СЃС‚СЂРµР»РєРё РІ С‚Р°Р±Р°С… */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.ds-tab[data-vtab]'));
  tabs.forEach(function (tab, i) {
    tab.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : (e.key === 'ArrowLeft' ? -1 : 0);
      if (!d) return;
      e.preventDefault();
      var next = tabs[(i + d + tabs.length) % tabs.length];
      next.focus();
      next.click();
    });
  });

  /* СЂРµР¶РёРјС‹: С‚РѕС‚ Р¶Рµ РЅР°Р±РѕСЂ РІ РґРІСѓС… data-mode */
  function toggle(size, type) {
    var icon = type === 'icon';
    var style = 'filled';
    var mods = 'ds-button-toggle--' + style + ' ds-button-toggle--' + type + (size === 'm' ? '' : ' ds-button-toggle--' + size);
    var html = '<div class="ds-button-toggle ' + mods + '" data-bt="' + style + '" data-msize="' + size + '" data-mt="' + type + '" data-bt-static>';
    for (var i = 0; i < 3; i++) {
      var sel = i === 0;
      if (icon) {
        html += '<button class="ds-btn-icon ds-btn-icon--' + size + ' ' +
          (sel ? 'ds-btn-icon--accent ds-btn-icon--filled' : 'ds-btn-icon--neutral ds-btn-icon--text') +
          '" data-seg><span class="ds-btn-icon__icon"><svg class="i-add" data-ds-icon="1" aria-hidden="true" focusable="false"></svg></span></button>';
      } else {
        html += '<button class="ds-btn ds-btn--' + size + ' ' +
          (sel ? 'ds-btn--accent ds-btn--filled' : 'ds-btn--neutral ds-btn--text') +
          '" data-seg><span class="ds-btn__label">Button</span></button>';
      }
    }
    return html + '</div>';
  }
  function buildModes() {
    ['desktop', 'mobile'].forEach(function (mode) {
      var root = document.getElementById('mode-' + mode);
      if (!root) return;
      var html = '<p class="mode__tag">data-mode="' + mode + '"</p>';
      SIZES.forEach(function (size) {
        html += '<div class="snap-col">' +
          '<p class="snap-cap">Text В· ' + size.toUpperCase() + '</p>' + toggle(size, 'text') +
          '<p class="snap-cap">Icon В· ' + size.toUpperCase() + '</p>' + toggle(size, 'icon') +
          '</div>';
      });
      root.innerHTML = html;
    });
  }

  /* Р·Р°РјРµСЂС‹ РёР· Р±СЂР°СѓР·РµСЂР° */
  var SPACE = { 4: '--ds-space-1x', 6: '--ds-space-1-5x', 8: '--ds-space-2x', 10: '--ds-space-2-5x', 12: '--ds-space-3x', 14: '--ds-space-3-5x', 16: '--ds-space-4x' };
  var SIZE_TOKEN = { 16: '--ds-size-4x', 20: '--ds-size-5x' };
  var RADIUS = { 8: '--ds-radius-2x', 12: '--ds-radius-3x' };
  var FONT = { m: '--ds-button-m-size-text-size', s: '--ds-button-s-size-text-size', xs: '--ds-button-xs-size-text-size' };
  var ROWS = [
    { key: 'rootHeight', label: 'Р’С‹СЃРѕС‚Р° РєРѕСЂРЅСЏ' },
    { key: 'rootPadTop', label: 'pad-top РєРѕСЂРЅСЏ', tok: 'space' },
    { key: 'rootPadRight', label: 'pad-right РєРѕСЂРЅСЏ', tok: 'space' },
    { key: 'rootPadBottom', label: 'pad-bottom РєРѕСЂРЅСЏ', tok: 'space' },
    { key: 'rootPadLeft', label: 'pad-left РєРѕСЂРЅСЏ', tok: 'space' },
    { key: 'gap', label: 'Gap', tok: 'space' },
    { key: 'rootRadius', label: 'Р Р°РґРёСѓСЃ РєРѕСЂРЅСЏ', tok: 'radius' },
    { key: 'segHeight', label: 'Р’С‹СЃРѕС‚Р° СЃРµРіРјРµРЅС‚Р°' },
    { key: 'segPadTop', label: 'pad-top СЃРµРіРјРµРЅС‚Р°', tok: 'space' },
    { key: 'segPadRight', label: 'pad-right СЃРµРіРјРµРЅС‚Р°', tok: 'space' },
    { key: 'segPadBottom', label: 'pad-bottom СЃРµРіРјРµРЅС‚Р°', tok: 'space' },
    { key: 'segPadLeft', label: 'pad-left СЃРµРіРјРµРЅС‚Р°', tok: 'space' },
    { key: 'font', label: 'РљРµРіР»СЊ В· РІРµСЃ', tok: 'font' },
    { key: 'line', label: 'РЎС‚СЂРѕРєР°' },
    { key: 'icon', label: 'РРєРѕРЅРєР°', tok: 'size' },
    { key: 'segRadius', label: 'Р Р°РґРёСѓСЃ СЃРµРіРјРµРЅС‚Р°', tok: 'radius' },
    { key: 'touch', label: 'РўР°С‡-Р·РѕРЅР°' }
  ];

  function read(mode, size, type) {
    var root = document.querySelector('#mode-' + mode + ' .ds-button-toggle[data-msize="' + size + '"][data-mt="' + type + '"]');
    if (!root) return null;
    var seg = root.querySelector('[data-seg]');
    var label = seg.querySelector('.ds-btn__label');
    var iconEl = seg.querySelector('.ds-btn-icon__icon');
    var rc = getComputedStyle(root), sc = getComputedStyle(seg);
    var after = getComputedStyle(seg, '::after');
    var px = function (v) { return Math.round(parseFloat(v)); };
    return {
      rootHeight: Math.round(root.getBoundingClientRect().height),
      rootPadTop: px(rc.paddingTop), rootPadRight: px(rc.paddingRight),
      rootPadBottom: px(rc.paddingBottom), rootPadLeft: px(rc.paddingLeft),
      gap: px(rc.columnGap || rc.gap),
      rootRadius: px(rc.borderTopLeftRadius),
      segHeight: Math.round(seg.getBoundingClientRect().height),
      segPadTop: px(sc.paddingTop), segPadRight: px(sc.paddingRight),
      segPadBottom: px(sc.paddingBottom), segPadLeft: px(sc.paddingLeft),
      font: label ? px(getComputedStyle(label).fontSize) : null,
      weight: label ? getComputedStyle(label).fontWeight : null,
      line: label ? px(getComputedStyle(label).lineHeight) : null,
      icon: iconEl ? px(getComputedStyle(iconEl).width) : null,
      segRadius: px(sc.borderTopLeftRadius),
      touch: (after.content && after.content !== 'none') ? '48Г—48, СЃР»РѕР№ ::after' : null,
      size: size
    };
  }

  function tokFor(row, rec, mode) {
    if (!rec) return '';
    if (row.tok === 'space') return SPACE[rec[row.key]] || '';
    if (row.tok === 'radius') return RADIUS[rec[row.key]] || '';
    if (row.tok === 'size') return SIZE_TOKEN[rec[row.key]] || '';
    if (row.tok === 'font') return rec.font == null ? '' : (FONT[rec.size] || '');
    if (row.key === 'line') return rec.line === 20 ? '--ds-typography-body-line-height-s' : '';
    return '';
  }

  function cell(rec, row, mode) {
    if (!rec) return '<td>вЂ”</td>';
    var v;
    if (row.key === 'font') v = rec.font == null ? 'вЂ”' : rec.font + ' В· ' + rec.weight;
    else if (row.key === 'touch') v = rec.touch || 'вЂ”';
    else v = rec[row.key] == null ? 'вЂ”' : rec[row.key];
    var tok = tokFor(row, rec, mode);
    return '<td>' + v + (tok ? '<span class="tok">' + tok + '</span>' : '') + '</td>';
  }

  function fillTable(id, type) {
    var table = document.getElementById(id);
    if (!table) return;
    var head = '<thead><tr><th>РЎРІРѕР№СЃС‚РІРѕ</th><th>M Desktop</th><th>M Mobile</th><th>S Desktop</th><th>S Mobile</th><th>XS Desktop</th><th>XS Mobile</th></tr></thead>';
    var body = ROWS.map(function (row) {
      var cells = '';
      SIZES.forEach(function (size) {
        cells += cell(read('desktop', size, type), row, 'desktop');
        cells += cell(read('mobile', size, type), row, 'mobile');
      });
      return '<tr><th scope="row">' + row.label + '</th>' + cells + '</tr>';
    }).join('');
    table.innerHTML = head + '<tbody>' + body + '</tbody>';
  }

  function measure() {
    var panel = document.querySelector('[data-vpanel="modes"]');
    if (!panel || panel.hidden) return;
    fillTable('measure-text', 'text');
    fillTable('measure-icon', 'icon');
  }

  buildModes();
  initAria();
  if (window.DSIcons) window.DSIcons.apply();
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      if (t.getAttribute('data-vtab') === 'modes') measure();
    });
  });
  window.__measure = function () { measure(); };
})();
</script>
`;
must(s.includes('</body>'), 'body end');
s = s.replace('</body>', extraScript + '</body>');

emit({ out: OUT, content: s, sourcePath: SRC, check: CHECK });
console.log('OK: ' + orig + ' -> ' + s.length + ' bytes');

