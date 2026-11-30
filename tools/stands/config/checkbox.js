'use strict';
/* Конфиг мобильного стенда Checkbox (R49).
   Панели совпадают с веб-стендом — контент берётся оттуда; снимаются только
   «Пометки для ревью» (R49: на стенде остаются панели и замеры, без ревью-пометок). */

module.exports = {
  name: 'Checkbox',
  folder: 'Checkbox_DS',
  src: 'components-web/components/Checkbox_DS/demo.html',
  out: 'components-mobile/components/Checkbox_DS/demo.html',
  title: 'Checkbox — мобильная версия',
  h1: 'Checkbox — мобильная версия',
  note: 'Гайд: <a href="preview.html">preview.html</a> · Figma: <a href="https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd?node-id=53806-5694" target="_blank" rel="noopener">Checkbox</a> · стенд повторяет веб-стенд 1:1',
  comment: '@checkbox/comment.txt',
  css: [
    '../../../components-web/components/Checkbox_DS/checkbox.css',
    '../../../components-web/components/Checkbox_DS/checkbox-icons.css',
  ],
  style: '@checkbox/style.css',
  platform: '@checkbox/platform.html',
  scripts: '@checkbox/scripts.js',
  viewClose: '</div>\n\n<!-- svg-иконки чекбокса',
  ops: [
    { drop: '    <p class="snap-note">Пометки для ревью', all: true },
  ],
};
