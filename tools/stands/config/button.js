'use strict';
/* Конфиг мобильного стенда Button (семейство, R49).
   Панели мобильные отличаются от веб-стенда (в наборе только M, Loading — класс ДС,
   вкладки FAB и Bottom action bar) — контент лежит в parts/button/content.html. */

module.exports = {
  name: 'Button',
  folder: 'Button_DS',
  src: 'components-web/components/Button_DS/demo.html',
  out: 'components-mobile/components/Button_DS/demo.html',
  title: 'Button — мобильная версия',
  h1: 'Button — демо стенд (mobile)',
  note: 'Гайд: <a href="preview.html">preview.html</a> · Figma: ' +
    '<a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=61827-103096" target="_blank" rel="noopener">Button_mob</a> · ' +
    '<a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=61837-4995" target="_blank" rel="noopener">Button group_mob</a> · ' +
    '<a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=61832-103569" target="_blank" rel="noopener">FAB_mob</a> · ' +
    '<a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=61832-103610" target="_blank" rel="noopener">Bottom action bar_mob</a>',
  comment: '@button/comment.txt',
  style: '@button/style.css',
  content: '@button/content.html',
  platform: '@button/platform.html',
  viewTail: '@button/view-tail.html',
  scripts: '@button/scripts.js',
  viewClose: '</div>\n\n<!-- svg-иконки — точные пути из Figma',
};
