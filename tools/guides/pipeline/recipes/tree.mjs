// Рецепт Tree: демо 1:1 из лаборатории рекомендаций (разметка уже на ds-tree-item),
// плюс живой выбор узла и раскрытие ветки тапом по шеврону.
import { labDemo, labHead, ibase, thumbOf } from './_lab.mjs';

const HINT_SELECT = '<p class="pg-pat__hint">Живой пример: тап по узлу выбирает его.</p>';
const HINT_CARET = '<p class="pg-pat__hint">Живой пример: тап по шеврону сворачивает и раскрывает ветку.</p>';

export default {
  slug: 'tree',
  name: 'Tree',
  folder: 'Tree_DS',

  lead: 'Дерево на телефоне: узел-строка 48 px, отступ уровня 24–40 px, ветки раскрываются на месте, выбранный узел подсвечен постоянно. Ниже — паттерны поведения из лаборатории рекомендаций: примеры живые, тап по узлу выбирает его, тап по шеврону сворачивает ветку.',

  headExtra: labHead,

  css: `
  /* Свёрнутые ветки: атрибут hidden должен побеждать display:flex узла. */
  .pat__panel .ds-tree-item[hidden] { display: none; }
  /* Выбранный узел — акцентная подложка и белый текст (те же токены, что в примере лабы). */
  .pat__panel .ds-tree-item.is-selected { background: var(--ds-color-accent-500, #448aff); color: var(--ds-color-text-inversive, #fff); }
  `,

  demo(p) {
    const body = p.body || '';
    let h = labDemo(p);
    // Иконки expand_more в библиотеке ДС нет (шеврон вниз — keyboard_arrow_down, как на
    // стенде): без замены icons.js прячет иконку и проверка спрайтов падает.
    h = h.replace(/>expand_more</g, '>keyboard_arrow_down<');
    let hint = '';
    if (/ds-tree-item/.test(body)) hint += HINT_SELECT;
    if (/expand_more/.test(body)) hint += HINT_CARET;
    return h + hint;
  },

  script: ibase + `
(function () {
  var D = window.__demo;
  /* Шеврон — раскрытие ветки на месте: сворачиваем/раскрываем строки глубже текущей.
     Выбор узла при этом не срабатывает (тап по шеврону — только раскрытие). */
  D.on(document, '.pat__panel .ds-tree-item .ds-tree__icon', 'click', function (icon, e) {
    e.stopPropagation();
    var item = icon.closest('.ds-tree-item');
    var pad = parseInt(getComputedStyle(item).paddingLeft, 10) || 0;
    var kids = [];
    var sib = item.nextElementSibling;
    while (sib && sib.classList && sib.classList.contains('ds-tree-item')) {
      var sp = parseInt(getComputedStyle(sib).paddingLeft, 10) || 0;
      if (sp <= pad) break;
      kids.push(sib);
      sib = sib.nextElementSibling;
    }
    if (!kids.length) return;
    var show = !!kids[0].hidden;
    kids.forEach(function (k) { k.hidden = !show; });
    var mi = icon.querySelector('.material-icons');
    if (mi && mi.getAttribute('data-ds-icon') === '1') {
      mi.classList.toggle('i-keyboard_arrow_down', show);
      mi.classList.toggle('i-subdirectory_arrow_right', !show);
    }
  });
  /* Выбранный узел в дереве один: подсветка переезжает на тапнутый. */
  D.on(document, '.pat__panel .ds-tree-item', 'click', function (el) {
    var panel = el.closest('.pat__panel');
    [].forEach.call(panel.querySelectorAll('.ds-tree-item'), function (x) {
      x.classList.remove('is-selected');
      if (x.style.background) { x.style.background = ''; x.style.color = ''; }
    });
    el.classList.add('is-selected');
  });
})();
`,

  checks: [
    { name: 'pat-0: узел 48 px, три уровня с отступом 40', js: `(function(){var r=document.querySelector('#pat-tree-0');var its=r.querySelectorAll('.ds-tree-item');var p=[].map.call(its,function(x){return parseInt(getComputedStyle(x).paddingLeft,10);});return its.length===3&&Math.round(its[0].getBoundingClientRect().height)===48&&p[0]===11&&p[1]===51&&p[2]===91;})()` },
    { name: 'pat-1: на мобиле шаг отступа 24 px вместо 40', js: `(function(){var its=document.querySelectorAll('#pat-tree-1 .ds-tree-item');var a=parseInt(getComputedStyle(its[0]).paddingLeft,10);var b=parseInt(getComputedStyle(its[1]).paddingLeft,10);return its.length===2&&b-a===24;})()` },
    { name: 'pat-4: маркер узла 24 px, строка 48 px', js: `(function(){var r=document.querySelector('#pat-tree-4');var it=r.querySelector('.ds-tree-item');var ic=r.querySelector('.ds-tree__icon').getBoundingClientRect();return Math.round(ic.width)===24&&Math.round(ic.height)===24&&Math.round(it.getBoundingClientRect().height)===48;})()` },
    { name: 'pat-10: шеврон сворачивает ветку и раскрывает её снова', js: `(function(){var r=document.querySelector('#pat-tree-10');var its=r.querySelectorAll('.ds-tree-item');var ic=its[0].querySelector('.ds-tree__icon');var mi=ic.querySelector('.material-icons');ic.click();var closed=its[1].hidden===true&&getComputedStyle(its[1]).display==='none'&&mi.classList.contains('i-subdirectory_arrow_right');ic.click();var open=its[1].hidden===false&&getComputedStyle(its[1]).display!=='none'&&mi.classList.contains('i-keyboard_arrow_down');return closed&&open;})()` },
    { name: 'pat-11: выбранный узел подсвечен акцентом и белым текстом', js: `(function(){var r=document.querySelector('#pat-tree-11');var sel=[].filter.call(r.querySelectorAll('.ds-tree-item'),function(x){return getComputedStyle(x).backgroundColor==='rgb(68, 138, 255)';});return sel.length===1&&/Маргарита/.test(sel[0].textContent)&&getComputedStyle(sel[0]).color==='rgb(255, 255, 255)';})()` },
    { name: 'pat-13: путь раскрыт от корня, соседняя ветка рядом', js: `(function(){var r=document.querySelector('#pat-tree-13');var its=r.querySelectorAll('.ds-tree-item');var sel=[].filter.call(its,function(x){return getComputedStyle(x).backgroundColor==='rgb(68, 138, 255)';});var last=its[its.length-1];return its.length===4&&sel.length===1&&/Маргарита/.test(sel[0].textContent)&&getComputedStyle(last).display!=='none'&&/Салаты/.test(last.textContent);})()` },
    { name: 'pat-3: один уровень — плоская строка, а не дерево', js: `(function(){var r=document.querySelector('#pat-tree-3');return !!r.querySelector('.ds-text-ui__label-up')&&!!r.querySelector('.ds-text-ui__list-item')&&!!r.querySelector('.ds-text-ui__label-down')&&r.querySelectorAll('.ds-tree-item').length===0;})()` },
    { name: 'pat-5: тап по узлу делает его выбранным', js: `(function(){var r=document.querySelector('#pat-tree-5');var its=r.querySelectorAll('.ds-tree-item');its[2].click();var ok=its[2].classList.contains('is-selected')&&getComputedStyle(its[2]).backgroundColor==='rgb(68, 138, 255)';its[2].classList.remove('is-selected');return ok;})()` }
  ],

  leadCatalog: 'Дерево на мобиле: строки 48 px, отступ уровня 24–40, раскрытие на месте, подсветка выбранного узла.',
  required: ['ds-tree-item ds-tree-item--middle', 'ds-tree__icon', 'ds-text-ui__list-item'],
  thumb: thumbOf('Tree_DS')
};
