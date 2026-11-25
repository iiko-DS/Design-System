'use strict';
/* Генератор мобильного стенда Button toggle из веб-стенда.

   Берём components-web/components/Button-Toggle_DS/demo.html и якорями переводим его в
   мобильный: data-mode="mobile", подключение modes.css и components-web, вкладка
   «Desktop / Mobile» (таблица замеров + блоки desktop/mobile) и блок рекомендаций.
   Крупные фрагменты лежат в tools/stands/parts/toggle.

   node tools/stands/gen-toggle-mob.js           — пересобрать стенд
   node tools/stands/gen-toggle-mob.js --check   — только сверить, без записи
*/
const { run } = require('./lib');

run({
  name: 'Button toggle',
  src: 'components-web/components/Button-Toggle_DS/demo.html',
  out: 'components-mobile/components/Button-Toggle_DS/demo.html',
  ops: [
    /* 1. режим на html и заголовок вкладки браузера */
    { find: '<html lang="ru">', with: '<html lang="ru" data-mode="mobile">' },
    {
      find: '<title>Button Toggle — демо стенд компонента</title>',
      with: '<title>Button toggle — мобильная версия</title>',
    },

    /* 2. шапка-комментарий: мобильный стенд и ссылки на _mob-наборы Figma */
    {
      lines: ['  Демо стенд компонента Button toggle', '  «Multiple selection» и необозначенная группа «???»'],
      inclusive: true,
      with: '@toggle/comment.txt',
    },

    /* 3. подключение стилей: те же файлы components-web + мобильный modes.css */
    {
      lines: ['<link rel="stylesheet" href="../../font.css">', '<link rel="stylesheet" href="../../styles.css">'],
      inclusive: true,
      with: '<link rel="stylesheet" href="../../../components-web/font.css">\n' +
        '<link rel="stylesheet" href="../../../components-web/tokens.css">\n' +
        '<link rel="stylesheet" href="../../modes.css">',
    },
    {
      lines: '<link rel="stylesheet" href="../../fixes.css">',
      with: '<link rel="stylesheet" href="../../../components-web/components/index.css">\n' +
        '<link rel="stylesheet" href="../../../components-web/fixes.css">',
    },

    /* 4. стендовые стили: 320/375 без скролла страницы, горизонтальный скролл примеров,
          «Multiple selection» — форма компонента, а не капсула с канвы, таблица замеров */
    { after: '  .panel { width: fit-content; max-width: 1920px;', with: '@toggle/style-panel.css' },
    { after: '  .snap-btex__note ul { margin: 4px 0 0;', with: '@toggle/style-examples.css' },
    {
      lines: ['  /* «Multiple selection» на канве нарисован капсулой */', '  .snap-btex__pill > .ds-btn-icon:first-child'],
      inclusive: true,
      with: '@toggle/style-pill.css',
    },

    /* 5. шапка стенда: заголовок и ссылки на Figma + эпик */
    {
      lines: ['  <span class="demo-bar__title">Button Toggle — демо стенд</span>', '  <span>Figma: Button toggle (17039-71554, 12)'],
      inclusive: true,
      with: '@toggle/header.html',
    },

    /* 6. вкладка Desktop / Mobile — последняя */
    { after: '    <button class="ds-tab" role="tab" aria-selected="false" data-vtab="examples">', with: '@toggle/tabs.html' },

    /* 7. Basic example: один живой переключатель в рамке 375 (два набора Text) */
    {
      lines: ['  <!-- 1. Basic example', '  <!-- 3. Button toggle (Examples)'],
      with: '@toggle/basic.html',
    },

    /* 8. «Множественный выбор» — без капсулы: форма как у компонента */
    {
      find: 'ds-button-toggle ds-button-toggle--outlined ds-button-toggle--text snap-btex__pill',
      with: 'ds-button-toggle ds-button-toggle--outlined ds-button-toggle--text',
    },
    {
      find: 'ds-button-toggle ds-button-toggle--outlined ds-button-toggle--icon snap-btex__pill',
      with: 'ds-button-toggle ds-button-toggle--outlined ds-button-toggle--icon',
    },

    /* 9. сноска вкладки примеров: капсула заменена формой компонента */
    { lines: '    <p class="snap-note">Пометки для ревью: (а) вкладка повторяет', with: '@toggle/examples-note.html' },

    /* 10. панель Desktop / Mobile — перед закрытием .view, в конце разметки */
    { insertBefore: '</div>\n\n<!-- иконка add', with: ['@toggle/modes.html', '\n'] },

    /* 11. скрипт: ARIA сегментов, стрелки в табах, блоки desktop/mobile, таблица замеров */
    { before: '</body>', with: '@toggle/script.js' },
  ],
});
