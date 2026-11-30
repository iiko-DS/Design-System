'use strict';
/* Конфиг мобильного стенда Button toggle (R49).
   Панели мобильные отличаются от веб-стенда (aria-pressed у каждого сегмента, свой
   Basic example, снята капсула у «Multiple selection») — контент в parts/toggle/content.html. */

module.exports = {
  name: 'Button toggle',
  folder: 'Button-Toggle_DS',
  src: 'components-web/components/Button-Toggle_DS/demo.html',
  out: 'components-mobile/components/Button-Toggle_DS/demo.html',
  title: 'Button toggle — мобильная версия',
  h1: 'Button toggle — мобильная версия',
  note: 'Figma: ' +
    '<a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=17039-71554" target="_blank" rel="noopener">Button toggle (17039:71554)</a> · ' +
    '<a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=62215-10843" target="_blank" rel="noopener">Button toggle_mob (62215:10843)</a> · ' +
    '<a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=62069-2274" target="_blank" rel="noopener">Рекомендации (62069:2274)</a> · ' +
    '<a href="https://iiko.atlassian.net/browse/PB-7986" target="_blank" rel="noopener">эпик PB-7986</a>',
  comment: '@toggle/comment.txt',
  style: '@toggle/style.css',
  content: '@toggle/content.html',
  platform: '@toggle/platform.html',
  scripts: '@toggle/scripts.js',
  viewClose: '</div>\n\n<!-- иконка add',
};
