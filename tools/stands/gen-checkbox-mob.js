'use strict';
/* Генератор мобильного стенда Checkbox из веб-стенда.

   Стенд не пишется с нуля: берём components-web/components/Checkbox_DS/demo.html и
   якорями переводим его в мобильный — data-mode="mobile", подключение modes.css и
   components-web, вкладка «Desktop / Mobile» с таблицей замеров из браузера и блоком
   рекомендаций. Крупные фрагменты (шапка, панель, скрипт) лежат в tools/stands/parts/checkbox.

   node tools/stands/gen-checkbox-mob.js           — пересобрать стенд
   node tools/stands/gen-checkbox-mob.js --check   — только сверить, без записи
*/
const { run } = require('./lib');

run({
  name: 'Checkbox',
  src: 'components-web/components/Checkbox_DS/demo.html',
  out: 'components-mobile/components/Checkbox_DS/demo.html',
  ops: [
    /* 1. режим на html и заголовок вкладки браузера */
    { find: '<html lang="ru">', with: '<html lang="ru" data-mode="mobile">' },
    {
      find: '<title>Checkbox — демо стенд компонента</title>',
      with: '<title>Checkbox — мобильная версия</title>',
    },

    /* 2. шапка-комментарий: примеры теперь на стенде, а не «не воспроизводимы» */
    {
      lines: ['  Блок примеров «Checkbox (Examples)»', '  в «Basic example» — только живой чекбокс (§4).'],
      inclusive: true,
      with: '  Вкладка «Checkbox (Examples)» (кадр 58195:5346) перенесена 1:1 с веб-стенда: 9 блоков-подписей и две\n' +
        '  группы Checkbox внизу кадра; разметка, классы и тексты — без правок.',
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
      after: '<link rel="stylesheet" href="../index.css">',
      with: '<link rel="stylesheet" href="../../../components-web/components/index.css">',
    },
    {
      lines: ['<link rel="stylesheet" href="checkbox.css">', '<link rel="stylesheet" href="../../fixes.css">'],
      inclusive: true,
      with: '<link rel="stylesheet" href="../../../components-web/components/Checkbox_DS/checkbox.css">\n' +
        '<link rel="stylesheet" href="../../../components-web/components/Checkbox_DS/checkbox-icons.css">\n' +
        '<link rel="stylesheet" href="../../../components-web/fixes.css">',
    },

    /* 4. стендовые стили: таблица замеров, режимы, горизонтальный скролл примеров */
    { before: '</style>', with: '@checkbox/style.css' },

    /* 5. шапка стенда: заголовок и ссылки на Figma (кроме «Замер: 23.11.2026») */
    {
      lines: ['  <span class="demo-bar__title">Checkbox — демо стенд</span>', '  <span>Figma: Checkbox (53806-5694, 21)'],
      inclusive: true,
      with: '@checkbox/header.html',
    },

    /* 6. вкладка Desktop / Mobile — последняя */
    {
      after: '    <button class="ds-tab" role="tab" aria-selected="false" data-vtab="examples">',
      with: '    <button class="ds-tab" role="tab" aria-selected="false" data-vtab="modes">Desktop / Mobile</button>',
    },

    /* 7. панели переводим в мобильный режим целиком */
    {
      find: '<div class="panel" data-vpanel="checkbox" role="tabpanel" hidden>',
      with: '<div class="panel" data-mode="mobile" data-vpanel="checkbox" role="tabpanel" hidden>',
    },
    {
      find: '<div class="panel" data-vpanel="checkbox-label" role="tabpanel" hidden>',
      with: '<div class="panel" data-mode="mobile" data-vpanel="checkbox-label" role="tabpanel" hidden>',
    },
    {
      find: '<div class="panel" data-vpanel="checkbox-group" role="tabpanel" hidden>',
      with: '<div class="panel" data-mode="mobile" data-vpanel="checkbox-group" role="tabpanel" hidden>',
    },
    {
      find: '<div class="panel" data-vpanel="examples" role="tabpanel" hidden>',
      with: '<div class="panel" data-mode="mobile" data-vpanel="examples" role="tabpanel" hidden>',
    },
    {
      find: '<div class="panel" data-vpanel="basic" role="tabpanel">',
      with: '<div class="panel" data-mode="mobile" data-vpanel="basic" role="tabpanel">',
    },

    /* 8. панель Desktop / Mobile — перед закрытием .view, в конце разметки */
    { insertBefore: '</div>\n\n<!-- svg-иконки чекбокса', with: ['@checkbox/modes.html', '\n'] },

    /* 9. скрипт: перенос горизонтальной группы в 375, режимы, таблица замеров */
    { before: '</body>', with: '@checkbox/script.js' },
  ],
});
