'use strict';
/* Сборка мобильного демо-стенда (формат R49) по конфигу компонента.

   Что делает сборщик
   ------------------
   Берёт веб-стенд компонента как источник шапки (все стили страницы) и, если у
   компонента нет своей части контента, — разметку вкладок и панелей. Надевает
   общий каркас R49:
     · шапка (h1 + ссылки на Figma + переключатель «Гайды / Стенды»);
     · оболочка гайда: .g-page + .g-nav (список всех компонентов) + .g-main (R60);
     · вкладка «Desktop / Mobile» последней;
     · панель «Desktop / Mobile» из части компонента (полоса «Макет / Рекомендация /
       Код», таблица замеров, два режима, тач-пара, рекомендации);
     · общий набор CSS (parts/shared/kit.css) и общий скрипт вкладок с хуком замеров.

   Почему у части компонентов своя часть контента
   ----------------------------------------------
   У Button и Button toggle мобильные панели отличаются от веб-стенда не мелочами
   (Button: в наборе только M, Loading — класс ДС; Button toggle: aria-pressed у каждого
   сегмента и свой Basic example), поэтому их разметка лежит в parts/<компонент>/content.html.
   У Checkbox панели совпадают с веб-стендом — контент берётся из веб-стенда, а
   различия описаны операциями в конфиге (например, снятые «Пометки для ревью»).

   Конфиг (tools/stands/config/<slug>.js):
     name, folder, src, out, title, h1, note   — тексты и адреса стенда;
     comment   — '@файл' с шапкой-комментарием;
     css[]     — дополнительные ссылки на CSS (пути от папки мобильного стенда);
     style     — '@файл' с CSS стенда (часть);
     content   — '@файл' с содержимым .view (без платформенной панели);
     ops[]     — правки контента (формат lib.js), когда content не задан;
     platform  — '@файл' с панелью «Desktop / Mobile» (обязательно);
     viewTail  — '@файл' с хвостом .view после панели (путь к CSS компонента);
     scripts   — '@файл' со скриптами стенда (обязательно);
     viewClose — якорь конца .view в веб-стенде (по умолчанию — комментарий svg).
*/
const fs = require('node:fs');
const path = require('node:path');
const { REPO, part, emit, applyOp, fail } = require('./lib');

const CHECK = process.argv.includes('--check');

/** Левое меню — один и тот же список на всех мобильных стендах. */
const NAV = [
  ['Autocomplete_DS', 'Autocomplete'],
  ['Banners_DS', 'Banners'],
  ['Button_DS', 'Button'],
  ['Button-Icon_DS', 'Button icon'],
  ['Button-Toggle_DS', 'Button toggle'],
  ['Checkbox_DS', 'Checkbox'],
  ['Chips_DS', 'Chips'],
  ['Chips-Input_DS', 'Chips input'],
  ['Datepicker_DS', 'Datepicker'],
  ['Dialog_DS', 'Dialog'],
  ['Expansion-Panel_DS', 'Expansion panel'],
  ['Form-Field-Input_DS', 'Input'],
  ['Input-Number_DS', 'Input number'],
  ['List_DS', 'List'],
  ['Menu_DS', 'Menu'],
  ['Radio-Button_DS', 'Radio button'],
  ['Scroll_DS', 'Scroll'],
  ['Search_DS', 'Search'],
  ['Select_DS', 'Select'],
  ['Sidenav_DS', 'Sidenav'],
  ['Slide-Toggle_DS', 'Slide toggle'],
  ['Snackbar_DS', 'Snackbar'],
  ['Stepper_DS', 'Stepper'],
  ['Table_DS', 'Table'],
  ['Tabs_DS', 'Tabs'],
  ['Textarea_DS', 'Textarea'],
  ['Timepicker_DS', 'Timepicker'],
  ['Tree_DS', 'Tree'],
];

/** Переключатель разделов «Гайды / Стенды» — тот же, что в гайдах (R57/R58). */
const BRANCH = `  <span class="g-branch">
        <span class="ds-button-toggle ds-button-toggle--filled ds-button-toggle--text" role="group" aria-label="Раздел">
          <a class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" href="../index.html#guides"><span class="ds-btn__label">Гайды</span></a>
          <a class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" href="../index.html#stands" aria-current="page"><span class="ds-btn__label">Компоненты</span></a>
        </span>
      </span>`;

/** Фрагмент из parts: в конфиге пишется как '@папка/файл'. */
const partOf = (v) => part(v.startsWith('@') ? v.slice(1) : v);

/** Ровно одно вхождение якоря, иначе — внятная ошибка. */
function uniq(s, needle, label) {
  const n = s.split(needle).length - 1;
  if (n !== 1) {
    fail(`${label}: якорь «${needle.replace(/\s+/g, ' ').slice(0, 60)}» найден ${n} раз (нужен один)`);
  }
  return s.indexOf(needle);
}

/** Левое меню компонентов; текущий помечен aria-current. */
function navHtml(folder) {
  const items = NAV.map(([f, label]) =>
    `    <a href="../${f}/demo.html"${f === folder ? ' aria-current="page"' : ''}>${label}</a>`).join('\n');
  return `  <nav class="g-nav" aria-label="Компоненты">
    <p class="g-nav__title">Компоненты</p>
${items}
  </nav>`;
}

/** Шапка стенда: h1, ссылки на Figma и переключатель раздела. */
function headerHtml(cfg) {
  return `<div class="demo-bar">
  <h1 class="demo-bar__title">${cfg.h1}</h1>
  <span>${cfg.note}</span>
${BRANCH}
  </div>`;
}

/** Ссылки на CSS: общий набор + компонентные; порядок — по components-mobile/components/index.css. */
function linksHtml(cfg) {
  const links = [
    '../../../components-web/font.css',
    '../../../components-web/tokens.css',
    '../../../components-web/styles.css',
    '../../modes.css',
    '../index.css',
    '../../../components-web/components/index.css',
    ...(cfg.css || []),
    '../../../components-web/fixes.css',
    '../../../components-web/guide/guide.css',
    '../../../icons/icons.css',
  ];
  return links.map((href) => `<link rel="stylesheet" href="${href}">`).join('\n');
}

function build(cfg) {
  const srcPath = path.join(REPO, cfg.src);
  if (!fs.existsSync(srcPath)) fail(`${cfg.name}: нет исходника ${cfg.src}`);
  const source = fs.readFileSync(srcPath, 'utf8').replace(/\r\n/g, '\n');
  let s = source;

  /* 1. Заголовок, режим и шапка-комментарий. */
  if (s.indexOf('</title>') < 0) fail(`${cfg.name}: в веб-стенде нет <title>`);
  s = s.replace('<html lang="ru"', '<html lang="ru" data-mode="mobile"');
  s = s.replace(/<title>[^<\n]*<\/title>/, `<title>${cfg.title}</title>`);
  const ci = s.indexOf('<!--', s.indexOf('</title>'));
  const ce = s.indexOf('-->', ci);
  if (ci < 0 || ce < 0) fail(`${cfg.name}: в веб-стенде нет шапки-комментария`);
  s = s.slice(0, ci) + partOf(cfg.comment).trimEnd() + s.slice(ce + 3);

  /* 2. Ссылки на CSS: снять веб-пути и поставить общий набор. */
  let first = true;
  s = s.replace(/<link rel="stylesheet" href="[^"]+">\n?/g, () => {
    if (first) { first = false; return '\u0001CSS\u0001\n'; }
    return '';
  });
  s = s.replace('\u0001CSS\u0001', linksHtml(cfg));

  /* 3. CSS стенда: общий набор R49 + правки компонента (после веб-стилей страницы). */
  const kit = part('shared/kit.css').trimEnd();
  const style = cfg.style ? partOf(cfg.style).trimEnd() : '';
  const styleBlocks = `<style>\n${kit}\n</style>\n` + (style ? `<style>\n${style}\n</style>\n` : '');
  const headEnd = uniq(s, '</head>', cfg.name);
  s = s.slice(0, headEnd) + styleBlocks + s.slice(headEnd);

  /* 4. Контент .view: часть компонента или разметка веб-стенда + правки конфига. */
  let content;
  if (cfg.content) {
    content = partOf(cfg.content).trimEnd();
  } else {
    const viewOpen = uniq(s, '<div class="view">', cfg.name);
    const viewClose = uniq(s, cfg.viewClose || '</div>\n\n<!-- svg-иконки', cfg.name);
    content = s.slice(viewOpen + '<div class="view">'.length, viewClose).replace(/^\n+|\n+$/g, '');
    (cfg.ops || []).forEach((op, i) => {
      content = applyOp(content, op, `${cfg.name}, операция ${i + 1}`);
    });
  }
  /* вкладка «Desktop / Mobile» — последней */
  const tabsStart = uniq(content, '<div class="ds-tabs"', cfg.name);
  const tabsEnd = content.indexOf('</div>', tabsStart);
  content = content.slice(0, tabsEnd) +
    '    <button class="ds-tab" role="tab" aria-selected="false" data-vtab="platform">Desktop / Mobile</button>\n  ' +
    content.slice(tabsEnd);

  /* 5. Панели: «Desktop / Mobile» → хвост .view (путь к CSS компонента). */
  const panels = [
    partOf(cfg.platform).trimEnd(),
    ...(cfg.viewTail ? [partOf(cfg.viewTail).trimEnd()] : []),
  ].join('\n\n');

  /* 6. Страница: шапка + оболочка гайда + контент + панели. */
  const bodyStart = s.indexOf('<body>');
  if (bodyStart < 0) fail(`${cfg.name}: в веб-стенде нет <body>`);
  const afterBody = s.indexOf('>', bodyStart) + 1;
  const page =
    `\n\n${headerHtml(cfg)}\n` +
    `  <div class="g-page">\n${navHtml(cfg.folder)}\n\n  <main class="g-main">\n\n` +
    `<div class="view">\n${content}\n\n${panels}\n</div>\n\n` +
    `  </main>\n  </div>\n\n`;

  /* 7. Скрипты: вместо скрипта веб-стенда — общий таб-скрипт + замеры компонента. */
  s = s.slice(0, afterBody) + page + part('shared/tabs.js').trimEnd() + '\n\n' +
    partOf(cfg.scripts).trimEnd() + '\n</body>\n</html>\n';

  const out = path.join(REPO, cfg.out);
  emit({ out, content: s, check: CHECK, sourcePath: srcPath });
  console.log(`[stand] ${cfg.name}: ${source.length} -> ${s.length} символов`);
}

module.exports = { build, NAV };
