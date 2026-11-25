'use strict';
/* Генератор мобильного стенда семейства Button из веб-стенда.

   Прежний gen-mobile-demo-v3.js собирал стенд с нуля и разошёлся с тем, что лежит в
   репозитории: терялись Basic example, матрица Button и Button group веб-стенда.
   Теперь стенд собирается из components-web/components/Button_DS/demo.html: та же шапка,
   те же вкладки и секции, режим — data-mode="mobile". Дописаны вкладки FAB, Bottom action
   bar и Desktop / Mobile; их разметка и скрипт замеров — в tools/stands/parts/button.

   node tools/stands/gen-button-mob.js           — пересобрать стенд
   node tools/stands/gen-button-mob.js --check   — только сверить, без записи
*/
const { run } = require('./lib');

run({
  name: 'Button (семейство)',
  src: 'components-web/components/Button_DS/demo.html',
  out: 'components-mobile/components/Button_DS/demo.html',
  ops: [
    /* 1. режим на html */
    { find: '<html lang="ru">', with: '<html lang="ru" data-mode="mobile">' },

    /* 2. шапка-комментарий: стенд собран из веб-стенда, плюс мобильные вкладки */
    {
      lines: '  Демо стенд компонента Button (семейство). Папка: DS/components-web/components/Button_DS/.',
      with: '@button/comment.txt',
    },

    /* 3. подключение стилей: те же файлы components-web + мобильный modes.css */
    {
      lines: ['<link rel="stylesheet" href="../../font.css">', '<link rel="stylesheet" href="../../styles.css">'],
      inclusive: true,
      with: '@button/css-head.html',
    },
    {
      lines: '<link rel="stylesheet" href="../../fixes.css">',
      with: '@button/css-fix.html',
    },

    /* 4. стендовые стили: FAB, нижний бар, таблица замеров, режимы, кейсы */
    { after: '  @keyframes snap-spin { to { transform: rotate(360deg); } }', with: '@button/style.css' },

    /* 5. шапка стенда: заголовок и ссылки на мобильные наборы Figma */
    {
      lines: ['  <span class="demo-bar__title">Button — демо стенд</span>', '  <span>Figma: Button (17022-63091)'],
      inclusive: true,
      with: '@button/header.html',
    },

    /* 6. вкладки FAB, Bottom action bar и Desktop / Mobile */
    { after: '    <button class="ds-tab" role="tab" aria-selected="false" data-vtab="group">', with: '@button/tabs.html' },

    /* 7. матрица Button: на мобиле M = 44 */
    {
      find: '      <div class="snap-cap snap-sect__title">Button — M (36 px)</div>',
      with: '      <div class="snap-cap snap-sect__title">Button — M (44 px)</div>',
    },

    /* 8. сноска матрицы: вместо пометок канвы — замер контраста заливок */
    { lines: '    <p class="snap-note">Пометки для ревью: (а) тень «Shadows/01 dp Sl»', with: '@button/panel-note.html' },

    /* 9. хвост разметки: Button group + состояния, FAB, нижний бар, Desktop / Mobile */
    {
      lines: ['  <!-- 3. Button group', '<!-- svg-иконки'],
      with: '@button/tail.html',
    },

    /* 10. скрипт замеров вкладки Desktop / Mobile */
    { before: '</body>', with: '@button/script.js' },
  ],
});
